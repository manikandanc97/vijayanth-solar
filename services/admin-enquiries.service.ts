import {
  buildPaginationMeta,
  getPaginationRange,
  mapSupabaseError,
  resolveSortColumn,
  runSafeMutation,
  sanitizeSearchTerm,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  ADMIN_ENQUIRY_UPDATE_ALLOWED_FIELDS,
  ENQUIRY_SORT_COLUMNS,
  type AdminEnquiryListQuery,
  type AdminEnquiryUpdateInput,
} from "@/lib/validations/enquiry";
import type { AdminListResult } from "@/services/admin-service.types";
import type { Json, Tables, TablesUpdate } from "@/types/database";

export type EnquiryRow = Tables<"enquiries">;

export interface EnquiryCounts {
  total: number;
  new: number;
  inReview: number;
  contacted: number;
  resolved: number;
  spam: number;
}

export interface AdminEnquiryListResult extends AdminListResult<EnquiryRow> {
  counts: EnquiryCounts;
  categories: string[];
}

const ENQUIRY_SELECT =
  "id, full_name, email, phone, business_category, message, source, enquiry_status, assigned_to, admin_notes, created_at, updated_at";

export async function listAdminEnquiries(
  supabase: TypedSupabaseClient,
  query: AdminEnquiryListQuery,
): Promise<AdminEnquiryListResult> {
  const { from, to } = getPaginationRange(query.page, query.pageSize);
  const sortColumn = resolveSortColumn(
    query.sortBy,
    ENQUIRY_SORT_COLUMNS,
    "created_at",
  );
  const sanitizedSearch = sanitizeSearchTerm(query.search);

  let dataQuery = supabase
    .from("enquiries")
    .select(ENQUIRY_SELECT, { count: "exact" });

  if (query.status !== "all") {
    dataQuery = dataQuery.eq("enquiry_status", query.status);
  }

  if (query.category !== "all" && query.category.trim().length > 0) {
    dataQuery = dataQuery.eq("business_category", query.category.trim());
  }

  if (sanitizedSearch) {
    dataQuery = dataQuery.or(
      `full_name.ilike.%${sanitizedSearch}%,email.ilike.%${sanitizedSearch}%,phone.ilike.%${sanitizedSearch}%,message.ilike.%${sanitizedSearch}%`,
    );
  }

  const [listRes, allMetaRes] = await Promise.all([
    dataQuery
      .order(sortColumn, { ascending: query.sortOrder === "asc" })
      .range(from, to),
    supabase.from("enquiries").select("enquiry_status, business_category"),
  ]);

  if (listRes.error) {
    throw mapSupabaseError(listRes.error, "Failed to load enquiries.");
  }

  if (allMetaRes.error) {
    throw mapSupabaseError(allMetaRes.error, "Failed to load enquiry counts.");
  }

  const counts: EnquiryCounts = {
    total: 0,
    new: 0,
    inReview: 0,
    contacted: 0,
    resolved: 0,
    spam: 0,
  };
  const categorySet = new Set<string>();

  for (const row of allMetaRes.data ?? []) {
    counts.total += 1;
    switch (row.enquiry_status) {
      case "new":
        counts.new += 1;
        break;
      case "in_review":
        counts.inReview += 1;
        break;
      case "contacted":
        counts.contacted += 1;
        break;
      case "closed":
        counts.resolved += 1;
        break;
      case "spam":
        counts.spam += 1;
        break;
    }
    if (row.business_category && row.business_category.trim()) {
      categorySet.add(row.business_category.trim());
    }
  }

  return {
    items: listRes.data ?? [],
    pagination: buildPaginationMeta(
      query.page,
      query.pageSize,
      listRes.count ?? 0,
    ),
    counts,
    categories: Array.from(categorySet).sort((a, b) => a.localeCompare(b)),
  };
}

export async function getAdminEnquiryById(
  supabase: TypedSupabaseClient,
  id: string,
): Promise<EnquiryRow> {
  const { data, error } = await supabase
    .from("enquiries")
    .select(ENQUIRY_SELECT)
    .eq("id", id)
    .single();

  if (error || !data) {
    throw mapSupabaseError(error ?? { code: "PGRST116" }, "Enquiry not found.");
  }

  return data;
}

export async function updateAdminEnquiry(
  ctx: AdminApiContext,
  id: string,
  input: AdminEnquiryUpdateInput,
): Promise<EnquiryRow> {
  const existing = await getAdminEnquiryById(ctx.supabase, id);
  const patch = pickDefinedFields(
    input,
    ADMIN_ENQUIRY_UPDATE_ALLOWED_FIELDS,
  ) as TablesUpdate<"enquiries">;

  if (Object.keys(patch).length === 0) {
    return existing;
  }

  return runSafeMutation<EnquiryRow>({
    ctx,
    action: "update",
    tableName: "enquiries",
    recordId: id,
    oldData: {
      enquiry_status: existing.enquiry_status,
      admin_notes: existing.admin_notes,
      assigned_to: existing.assigned_to,
    } as Json,
    getNewData: (row) =>
      ({
        enquiry_status: row.enquiry_status,
        admin_notes: row.admin_notes,
        assigned_to: row.assigned_to,
      }) as Json,
    errorMessage: "Failed to update enquiry.",
    execute: async () =>
      ctx.supabase
        .from("enquiries")
        .update(patch)
        .eq("id", id)
        .select(ENQUIRY_SELECT)
        .single(),
  });
}

export async function deleteAdminEnquiry(
  ctx: AdminApiContext,
  id: string,
): Promise<{ id: string }> {
  const existing = await getAdminEnquiryById(ctx.supabase, id);

  await runSafeMutation<{ id: string }>({
    ctx,
    action: "delete",
    tableName: "enquiries",
    recordId: id,
    oldData: {
      enquiry_status: existing.enquiry_status,
      business_category: existing.business_category,
      created_at: existing.created_at,
    } as Json,
    errorMessage: "Failed to delete enquiry.",
    execute: async () =>
      ctx.supabase
        .from("enquiries")
        .delete()
        .eq("id", id)
        .select("id")
        .single(),
  });

  return { id };
}
