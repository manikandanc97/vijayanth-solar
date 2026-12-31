import type { SupabaseClient } from "@supabase/supabase-js";
import type { AdminApiContext } from "@/lib/api/auth";
import { PUBLIC_CACHE_TAGS, PUBLIC_ROUTE_PATHS } from "@/lib/api/cache";
import { ApiError, mapSupabaseError } from "@/lib/api/errors";
import { runSafeMutation } from "@/lib/api/mutation";
import {
  buildPaginationMeta,
  getPaginationRange,
  resolveSortColumn,
  sanitizeSearchTerm,
} from "@/lib/api/query";
import type { PaginationMeta } from "@/lib/api/response";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  isBusinessFaqScope,
  type FaqCreateInput,
  type FaqListQuery,
  type FaqReorderInput,
  type FaqScope,
  type FaqUpdateInput,
} from "@/lib/validations/faqs";
import type { Database, Json } from "@/types/database";

export type FaqRow = Database["public"]["Tables"]["faqs"]["Row"];

export interface FaqPageOption {
  id: string;
  slug: string;
  title: string;
}

export interface FaqBusinessOption {
  id: string;
  slug: string;
  name: string;
}

export interface FaqListItem extends FaqRow {
  page_title: string | null;
  page_slug: string | null;
  business_name: string | null;
  business_slug: string | null;
}

export interface FaqCounts {
  total: number;
  published: number;
  draft: number;
  archived: number;
  visible: number;
  placeholder: number;
}

export interface FaqListResult {
  items: FaqListItem[];
  pagination: PaginationMeta;
  counts: FaqCounts;
  options: {
    pages: FaqPageOption[];
    businesses: FaqBusinessOption[];
  };
}

const FAQ_SORT_ALLOWLIST = [
  "display_order",
  "updated_at",
  "created_at",
  "question",
  "status",
] as const;

const FAQ_UPDATE_ALLOWLIST = [
  "scope",
  "page_id",
  "business_id",
  "question",
  "answer",
  "display_order",
  "is_visible",
  "status",
  "is_placeholder",
] as const;

function getAffectedPathsForScope(scope: FaqScope): string[] {
  switch (scope) {
    case "home":
      return [PUBLIC_ROUTE_PATHS.home];
    case "contact":
      return [PUBLIC_ROUTE_PATHS.contact];
    case "solar-plant":
      return [PUBLIC_ROUTE_PATHS.solarPlant];
    case "wind-mill":
      return [PUBLIC_ROUTE_PATHS.windMill];
    case "power-sales":
      return [PUBLIC_ROUTE_PATHS.powerSales];
    case "global":
    default:
      return [
        PUBLIC_ROUTE_PATHS.home,
        PUBLIC_ROUTE_PATHS.contact,
        PUBLIC_ROUTE_PATHS.solarPlant,
        PUBLIC_ROUTE_PATHS.windMill,
        PUBLIC_ROUTE_PATHS.powerSales,
      ];
  }
}

async function fetchFaqScopeOptions(supabase: SupabaseClient<Database>) {
  const [pagesResult, businessesResult] = await Promise.all([
    supabase
      .from("pages")
      .select("id, slug, title")
      .order("slug", { ascending: true }),
    supabase
      .from("businesses")
      .select("id, slug, title")
      .order("display_order", { ascending: true }),
  ]);

  if (pagesResult.error) {
    throw mapSupabaseError(
      pagesResult.error,
      "Unable to load page options for FAQ scoping.",
    );
  }

  if (businessesResult.error) {
    throw mapSupabaseError(
      businessesResult.error,
      "Unable to load business options for FAQ scoping.",
    );
  }

  return {
    pages: (pagesResult.data ?? []) as FaqPageOption[],
    businesses: (businessesResult.data ?? []).map((b) => ({
      id: b.id,
      slug: b.slug,
      name: b.title,
    })) as FaqBusinessOption[],
  };
}

async function countFaqs(
  supabase: SupabaseClient<Database>,
  filter?: (query: ReturnType<SupabaseClient<Database>["from"]>) => unknown,
): Promise<number> {
  let query = supabase
    .from("faqs")
    .select("id", { count: "exact", head: true });

  if (filter) {
    query = filter(query as never) as typeof query;
  }

  const { count, error } = await query;
  if (error) {
    throw mapSupabaseError(error, "Unable to count FAQ records.");
  }

  return count ?? 0;
}

async function fetchFaqCounts(
  supabase: SupabaseClient<Database>,
): Promise<FaqCounts> {
  const [total, published, draft, archived, visible, placeholder] =
    await Promise.all([
      countFaqs(supabase),
      supabase
        .from("faqs")
        .select("id", { count: "exact", head: true })
        .eq("status", "published")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count FAQs.");
          return count ?? 0;
        }),
      supabase
        .from("faqs")
        .select("id", { count: "exact", head: true })
        .eq("status", "draft")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count FAQs.");
          return count ?? 0;
        }),
      supabase
        .from("faqs")
        .select("id", { count: "exact", head: true })
        .eq("status", "archived")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count FAQs.");
          return count ?? 0;
        }),
      supabase
        .from("faqs")
        .select("id", { count: "exact", head: true })
        .eq("is_visible", true)
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count FAQs.");
          return count ?? 0;
        }),
      supabase
        .from("faqs")
        .select("id", { count: "exact", head: true })
        .eq("is_placeholder", true)
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count FAQs.");
          return count ?? 0;
        }),
    ]);

  return { total, published, draft, archived, visible, placeholder };
}

/**
 * Validates that FAQ scope, page_id, and business_id form a coherent,
 * existing relationship matching the canonical slugs.
 */
async function validateFaqScopeRelations(
  supabase: SupabaseClient<Database>,
  input: {
    scope: FaqScope;
    page_id: string | null;
    business_id: string | null;
  },
): Promise<{ page_id: string | null; business_id: string | null }> {
  const { scope } = input;
  let { page_id, business_id } = input;

  if (scope === "global") {
    if (page_id || business_id) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Global FAQs cannot be linked to a specific page or business.",
        fieldErrors: {
          scope: [
            "Clear page and business assignments when using Global scope.",
          ],
        },
      });
    }
    return { page_id: null, business_id: null };
  }

  if (scope === "home" || scope === "contact") {
    if (business_id) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Page-scoped FAQs (Home or Contact) cannot be linked to a business.",
        fieldErrors: {
          business_id: [
            "Remove the business assignment for Home or Contact scope.",
          ],
        },
      });
    }

    if (page_id) {
      const { data: page, error } = await supabase
        .from("pages")
        .select("id, slug")
        .eq("id", page_id)
        .maybeSingle();

      if (error) {
        throw mapSupabaseError(error, "Unable to validate page assignment.");
      }

      if (!page) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: "The selected page does not exist.",
          fieldErrors: { page_id: ["Select a valid page."] },
        });
      }

      if (page.slug !== scope) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: `The selected page (${page.slug}) does not match the "${scope}" scope.`,
          fieldErrors: {
            page_id: [`Only the "${scope}" page matches this scope.`],
          },
        });
      }
    }

    return { page_id, business_id: null };
  }

  if (isBusinessFaqScope(scope)) {
    if (business_id) {
      const { data: business, error } = await supabase
        .from("businesses")
        .select("id, slug")
        .eq("id", business_id)
        .maybeSingle();

      if (error) {
        throw mapSupabaseError(
          error,
          "Unable to validate business assignment.",
        );
      }

      if (!business) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: "The selected business does not exist.",
          fieldErrors: { business_id: ["Select a valid business."] },
        });
      }

      if (business.slug !== scope) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: `The selected business (${business.slug}) does not match the "${scope}" scope.`,
          fieldErrors: {
            business_id: [`Only the "${scope}" business matches this scope.`],
          },
        });
      }
    }

    if (page_id) {
      const { data: page, error } = await supabase
        .from("pages")
        .select("id, slug")
        .eq("id", page_id)
        .maybeSingle();

      if (error) {
        throw mapSupabaseError(error, "Unable to validate page assignment.");
      }

      if (!page) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: "The selected page does not exist.",
          fieldErrors: { page_id: ["Select a valid page."] },
        });
      }

      if (page.slug !== scope) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: `The selected page (${page.slug}) does not match the "${scope}" business scope.`,
          fieldErrors: {
            page_id: [`Only the "${scope}" page matches this business scope.`],
          },
        });
      }
    }

    return { page_id, business_id };
  }

  page_id = null;
  business_id = null;
  return { page_id, business_id };
}

function enrichFaqItem(
  row: FaqRow,
  pageMap: Map<string, FaqPageOption>,
  businessMap: Map<string, FaqBusinessOption>,
): FaqListItem {
  const page = row.page_id ? pageMap.get(row.page_id) : null;
  const business = row.business_id ? businessMap.get(row.business_id) : null;

  return {
    ...row,
    page_title: page?.title ?? null,
    page_slug: page?.slug ?? null,
    business_name: business?.name ?? null,
    business_slug: business?.slug ?? null,
  };
}

export async function listFaqs(
  supabase: SupabaseClient<Database>,
  query: FaqListQuery,
): Promise<FaqListResult> {
  const { from, to } = getPaginationRange(query.page, query.pageSize);
  const sortColumn = resolveSortColumn(
    query.sortBy,
    FAQ_SORT_ALLOWLIST,
    "display_order",
  );
  const ascending = query.sortOrder === "asc";
  const search = sanitizeSearchTerm(query.search);

  let builder = supabase.from("faqs").select("*", { count: "exact" });

  if (query.scope) {
    builder = builder.eq("scope", query.scope);
  }
  if (query.page_id) {
    builder = builder.eq("page_id", query.page_id);
  }
  if (query.business_id) {
    builder = builder.eq("business_id", query.business_id);
  }
  if (query.status) {
    builder = builder.eq("status", query.status);
  }
  if (typeof query.is_visible === "boolean") {
    builder = builder.eq("is_visible", query.is_visible);
  }
  if (typeof query.is_placeholder === "boolean") {
    builder = builder.eq("is_placeholder", query.is_placeholder);
  }
  if (search) {
    builder = builder.or(`question.ilike.%${search}%,answer.ilike.%${search}%`);
  }

  const [listResult, counts, options] = await Promise.all([
    builder
      .order(sortColumn, { ascending })
      .order("display_order", { ascending: true })
      .order("updated_at", { ascending: false })
      .range(from, to),
    fetchFaqCounts(supabase),
    fetchFaqScopeOptions(supabase),
  ]);

  if (listResult.error) {
    throw mapSupabaseError(listResult.error, "Unable to load FAQ records.");
  }

  const pageMap = new Map(options.pages.map((p) => [p.id, p]));
  const businessMap = new Map(options.businesses.map((b) => [b.id, b]));
  const items = (listResult.data ?? []).map((row) =>
    enrichFaqItem(row, pageMap, businessMap),
  );

  return {
    items,
    pagination: buildPaginationMeta(
      query.page,
      query.pageSize,
      listResult.count ?? 0,
    ),
    counts,
    options,
  };
}

export async function getFaqById(
  supabase: SupabaseClient<Database>,
  id: string,
): Promise<FaqListItem> {
  const [faqResult, options] = await Promise.all([
    supabase.from("faqs").select("*").eq("id", id).maybeSingle(),
    fetchFaqScopeOptions(supabase),
  ]);

  if (faqResult.error) {
    throw mapSupabaseError(faqResult.error, "Unable to load the FAQ record.");
  }

  if (!faqResult.data) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested FAQ was not found.",
    });
  }

  const pageMap = new Map(options.pages.map((p) => [p.id, p]));
  const businessMap = new Map(options.businesses.map((b) => [b.id, b]));

  return enrichFaqItem(faqResult.data, pageMap, businessMap);
}

export async function createFaq(
  ctx: AdminApiContext,
  input: FaqCreateInput,
): Promise<FaqRow> {
  const validatedLinks = await validateFaqScopeRelations(ctx.supabase, {
    scope: input.scope,
    page_id: input.page_id ?? null,
    business_id: input.business_id ?? null,
  });

  if (input.status === "published" && input.is_placeholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder FAQs cannot be published. Mark as non-placeholder after verification first.",
      fieldErrors: {
        status: ["Uncheck placeholder before publishing this FAQ."],
      },
    });
  }

  const insertPayload: Database["public"]["Tables"]["faqs"]["Insert"] = {
    scope: input.scope,
    page_id: validatedLinks.page_id,
    business_id: validatedLinks.business_id,
    question: input.question,
    answer: input.answer,
    display_order: input.display_order,
    is_visible: input.is_visible,
    status: input.status,
    is_placeholder: input.is_placeholder,
  };

  return runSafeMutation<FaqRow>({
    ctx,
    action: "create",
    tableName: "faqs",
    getRecordId: (row) => row.id,
    getNewData: (row) => row as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.faqs],
    revalidatePaths: getAffectedPathsForScope(input.scope),
    errorMessage: "Unable to create FAQ.",
    execute: async () =>
      ctx.supabase.from("faqs").insert(insertPayload).select("*").single(),
  });
}

export async function updateFaq(
  ctx: AdminApiContext,
  id: string,
  input: FaqUpdateInput,
): Promise<FaqRow> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("faqs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Unable to load FAQ before updating.");
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested FAQ was not found.",
    });
  }

  const mergedScope: FaqScope = input.scope ?? existing.scope;
  const mergedPageId =
    input.page_id !== undefined ? input.page_id : existing.page_id;
  const mergedBusinessId =
    input.business_id !== undefined ? input.business_id : existing.business_id;
  const mergedStatus = input.status ?? existing.status;
  const mergedPlaceholder = input.is_placeholder ?? existing.is_placeholder;

  const validatedLinks = await validateFaqScopeRelations(ctx.supabase, {
    scope: mergedScope,
    page_id: mergedPageId,
    business_id: mergedBusinessId,
  });

  if (mergedStatus === "published" && mergedPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder FAQs cannot be published. Mark as non-placeholder after verification first.",
      fieldErrors: {
        status: ["Uncheck placeholder before publishing this FAQ."],
      },
    });
  }

  const updatePayload = pickDefinedFields(
    input as Record<string, unknown>,
    FAQ_UPDATE_ALLOWLIST,
  ) as Database["public"]["Tables"]["faqs"]["Update"];

  // Ensure validated scope links remain coherent when scope changes.
  if (input.scope !== undefined || input.page_id !== undefined) {
    updatePayload.page_id = validatedLinks.page_id;
  }
  if (input.scope !== undefined || input.business_id !== undefined) {
    updatePayload.business_id = validatedLinks.business_id;
  }

  const auditAction =
    existing.status !== mergedStatus
      ? mergedStatus === "published"
        ? "publish"
        : mergedStatus === "archived"
          ? "archive"
          : existing.status === "published"
            ? "unpublish"
            : "status_change"
      : "update";

  const affectedPaths = Array.from(
    new Set([
      ...getAffectedPathsForScope(existing.scope),
      ...getAffectedPathsForScope(mergedScope),
    ]),
  );

  return runSafeMutation<FaqRow>({
    ctx,
    action: auditAction,
    tableName: "faqs",
    recordId: id,
    oldData: existing as unknown as Json,
    getNewData: (row) => row as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.faqs],
    revalidatePaths: affectedPaths,
    errorMessage: "Unable to update FAQ.",
    execute: async () =>
      ctx.supabase
        .from("faqs")
        .update(updatePayload)
        .eq("id", id)
        .select("*")
        .single(),
  });
}

export async function deleteFaq(
  ctx: AdminApiContext,
  id: string,
): Promise<{ deleted: true; id: string }> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("faqs")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Unable to load FAQ before deleting.");
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested FAQ was not found.",
    });
  }

  return runSafeMutation<{ deleted: true; id: string }>({
    ctx,
    action: "delete",
    tableName: "faqs",
    recordId: id,
    oldData: existing as unknown as Json,
    getNewData: () => ({ deleted: true, id }),
    revalidateTags: [PUBLIC_CACHE_TAGS.faqs],
    revalidatePaths: getAffectedPathsForScope(existing.scope),
    errorMessage: "Unable to delete FAQ.",
    execute: async () => {
      const { error } = await ctx.supabase.from("faqs").delete().eq("id", id);
      if (error) return { data: null, error };
      return { data: { deleted: true as const, id }, error: null };
    },
  });
}

export async function reorderFaqs(
  ctx: AdminApiContext,
  input: FaqReorderInput,
): Promise<{ updated: number; items: FaqRow[] }> {
  const ids = input.items.map((item) => item.id);

  const { data: existingRows, error: fetchError } = await ctx.supabase
    .from("faqs")
    .select("id, scope, display_order")
    .in("id", ids);

  if (fetchError) {
    throw mapSupabaseError(
      fetchError,
      "Unable to verify FAQs before reordering.",
    );
  }

  const foundMap = new Map((existingRows ?? []).map((row) => [row.id, row]));
  const missingIds = ids.filter((id) => !foundMap.has(id));

  if (missingIds.length > 0) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "One or more FAQs in the reorder request do not exist.",
    });
  }

  const affectedScopes = new Set<FaqScope>(
    (existingRows ?? []).map((row) => row.scope),
  );
  const affectedPaths = Array.from(
    new Set(
      Array.from(affectedScopes).flatMap((scope) =>
        getAffectedPathsForScope(scope),
      ),
    ),
  );

  return runSafeMutation<{ updated: number; items: FaqRow[] }>({
    ctx,
    action: "update",
    tableName: "faqs",
    oldData: existingRows as unknown as Json,
    getNewData: (result) =>
      ({
        reordered_count: result.updated,
        order: input.items,
      }) as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.faqs],
    revalidatePaths: affectedPaths,
    errorMessage: "Unable to reorder FAQs.",
    execute: async () => {
      const updatedItems: FaqRow[] = [];

      for (const item of input.items) {
        const { data, error } = await ctx.supabase
          .from("faqs")
          .update({ display_order: item.display_order })
          .eq("id", item.id)
          .select("*")
          .single();

        if (error) {
          return { data: null, error };
        }
        updatedItems.push(data);
      }

      return {
        data: { updated: updatedItems.length, items: updatedItems },
        error: null,
      };
    },
  });
}
