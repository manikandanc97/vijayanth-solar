import type { AdminApiContext } from "@/lib/api/auth";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import { ApiError, mapSupabaseError } from "@/lib/api/errors";
import { runSafeMutation } from "@/lib/api/mutation";
import { pickDefinedFields } from "@/lib/validations/api";
import type {
  FaqCreateInput,
  FaqReorderInput,
  FaqScope,
  FaqUpdateInput,
} from "@/lib/validations/faqs";
import type { Database, Json } from "@/types/database";
import {
  getAffectedPathsForScope,
  validateFaqScopeRelations,
  type FaqRow,
} from "./queries";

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
