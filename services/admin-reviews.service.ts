import type { SupabaseClient } from "@supabase/supabase-js";
import { recordAuditLog } from "@/lib/api/audit";
import type { AdminApiContext } from "@/lib/api/auth";
import {
  invalidatePublicContent,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
} from "@/lib/api/cache";
import { ApiError, mapSupabaseError } from "@/lib/api/errors";
import { runSafeMutation } from "@/lib/api/mutation";
import {
  buildPaginationMeta,
  getPaginationRange,
  resolveSortColumn,
  sanitizeSearchTerm,
} from "@/lib/api/query";
import type { PaginationMeta } from "@/lib/api/response";
import {
  fetchGooglePlaceDetails,
  isGooglePlacesConfigured,
} from "@/lib/integrations/google-places";
import { pickDefinedFields } from "@/lib/validations/api";
import type {
  ReviewCreateInput,
  ReviewListQuery,
  ReviewUpdateInput,
} from "@/lib/validations/reviews";
import type { Database, Json } from "@/types/database";

export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];

export interface ReviewCounts {
  total: number;
  verified: number;
  published: number;
  draft: number;
  archived: number;
  placeholder: number;
}

export interface ReviewListResult {
  items: ReviewRow[];
  pagination: PaginationMeta;
  counts: ReviewCounts;
}

const REVIEW_SORT_ALLOWLIST = [
  "display_order",
  "updated_at",
  "created_at",
  "reviewed_at",
  "rating",
  "reviewer_name",
] as const;

const REVIEW_UPDATE_ALLOWLIST = [
  "reviewer_name",
  "quote",
  "rating",
  "source_label",
  "source_url",
  "display_order",
  "is_verified",
  "is_placeholder",
  "is_visible",
  "status",
  "reviewed_at",
] as const;

function enforceReviewGuards(state: {
  reviewer_name: string;
  quote: string;
  source_label: string;
  source_url: string | null;
  is_verified: boolean;
  is_placeholder: boolean;
  status: "draft" | "published" | "archived";
}) {
  if (state.is_placeholder && state.is_verified) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Placeholder reviews cannot be marked as verified.",
      fieldErrors: {
        is_verified: ["Uncheck placeholder before verifying this review."],
      },
    });
  }

  if (state.is_verified) {
    if (!state.source_label.trim() || !state.source_url?.trim()) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "A valid source label and source URL are required before verifying a review.",
        fieldErrors: {
          source_url: [
            "Provide an http:// or https:// source link as verification evidence.",
          ],
        },
      });
    }
  }

  if (state.status === "published") {
    if (state.is_placeholder) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Placeholder reviews cannot be published. Replace with a genuine verified review first.",
        fieldErrors: {
          status: ["Placeholder reviews must remain Draft or Archived."],
        },
      });
    }

    if (!state.is_verified) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Unverified reviews cannot be published. Verify the review with source evidence first.",
        fieldErrors: {
          status: ["Mark the review as verified before publishing."],
        },
      });
    }

    if (!state.source_label.trim() || !state.source_url?.trim()) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Published reviews require verified source evidence (source label and URL).",
        fieldErrors: {
          source_url: ["Provide a valid source URL before publishing."],
        },
      });
    }
  }
}

async function fetchReviewCounts(
  supabase: SupabaseClient<Database>,
): Promise<ReviewCounts> {
  const [total, verified, published, draft, archived, placeholder] =
    await Promise.all([
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("is_verified", true)
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("status", "published")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("status", "draft")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("status", "archived")
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("is_placeholder", true)
        .then(({ count, error }) => {
          if (error) throw mapSupabaseError(error, "Unable to count reviews.");
          return count ?? 0;
        }),
    ]);

  return { total, verified, published, draft, archived, placeholder };
}

export async function listReviews(
  supabase: SupabaseClient<Database>,
  query: ReviewListQuery,
): Promise<ReviewListResult> {
  const { from, to } = getPaginationRange(query.page, query.pageSize);
  const sortColumn = resolveSortColumn(
    query.sortBy,
    REVIEW_SORT_ALLOWLIST,
    "display_order",
  );
  const ascending = query.sortOrder === "asc";
  const search = sanitizeSearchTerm(query.search);

  let builder = supabase.from("reviews").select("*", { count: "exact" });

  if (query.status) {
    builder = builder.eq("status", query.status);
  }
  if (typeof query.is_verified === "boolean") {
    builder = builder.eq("is_verified", query.is_verified);
  }
  if (typeof query.is_visible === "boolean") {
    builder = builder.eq("is_visible", query.is_visible);
  }
  if (typeof query.is_placeholder === "boolean") {
    builder = builder.eq("is_placeholder", query.is_placeholder);
  }
  if (typeof query.rating === "number") {
    builder = builder.eq("rating", query.rating);
  }
  if (search) {
    builder = builder.or(
      `reviewer_name.ilike.%${search}%,quote.ilike.%${search}%,source_label.ilike.%${search}%`,
    );
  }

  const [listResult, counts] = await Promise.all([
    builder
      .order(sortColumn, { ascending })
      .order("display_order", { ascending: true })
      .order("updated_at", { ascending: false })
      .range(from, to),
    fetchReviewCounts(supabase),
  ]);

  if (listResult.error) {
    throw mapSupabaseError(listResult.error, "Unable to load review records.");
  }

  return {
    items: listResult.data ?? [],
    pagination: buildPaginationMeta(
      query.page,
      query.pageSize,
      listResult.count ?? 0,
    ),
    counts,
  };
}

export async function getReviewById(
  supabase: SupabaseClient<Database>,
  id: string,
): Promise<ReviewRow> {
  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Unable to load the review record.");
  }

  if (!data) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested review was not found.",
    });
  }

  return data;
}

export async function createReview(
  ctx: AdminApiContext,
  input: ReviewCreateInput,
): Promise<ReviewRow> {
  const sourceUrl = input.source_url ?? null;

  enforceReviewGuards({
    reviewer_name: input.reviewer_name,
    quote: input.quote,
    source_label: input.source_label,
    source_url: sourceUrl,
    is_verified: input.is_verified,
    is_placeholder: input.is_placeholder,
    status: input.status,
  });

  const insertPayload: Database["public"]["Tables"]["reviews"]["Insert"] = {
    reviewer_name: input.reviewer_name,
    quote: input.quote,
    rating: input.rating ?? null,
    source_label: input.source_label,
    source_url: sourceUrl,
    display_order: input.display_order,
    is_verified: input.is_verified,
    is_placeholder: input.is_placeholder,
    is_visible: input.is_visible,
    status: input.status,
    reviewed_at: input.reviewed_at ?? null,
  };

  return runSafeMutation<ReviewRow>({
    ctx,
    action: "create",
    tableName: "reviews",
    getRecordId: (row) => row.id,
    getNewData: (row) => row as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.reviews],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.home],
    errorMessage: "Unable to create review.",
    execute: async () =>
      ctx.supabase.from("reviews").insert(insertPayload).select("*").single(),
  });
}

export async function updateReview(
  ctx: AdminApiContext,
  id: string,
  input: ReviewUpdateInput,
): Promise<ReviewRow> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("reviews")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(
      fetchError,
      "Unable to load review before updating.",
    );
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested review was not found.",
    });
  }

  const mergedState = {
    reviewer_name: input.reviewer_name ?? existing.reviewer_name,
    quote: input.quote ?? existing.quote,
    source_label: input.source_label ?? existing.source_label,
    source_url:
      input.source_url !== undefined ? input.source_url : existing.source_url,
    is_verified: input.is_verified ?? existing.is_verified,
    is_placeholder: input.is_placeholder ?? existing.is_placeholder,
    status: input.status ?? existing.status,
  };

  enforceReviewGuards(mergedState);

  const updatePayload = pickDefinedFields(
    input as Record<string, unknown>,
    REVIEW_UPDATE_ALLOWLIST,
  ) as Database["public"]["Tables"]["reviews"]["Update"];

  const auditAction =
    existing.status !== mergedState.status
      ? mergedState.status === "published"
        ? "publish"
        : mergedState.status === "archived"
          ? "archive"
          : existing.status === "published"
            ? "unpublish"
            : "status_change"
      : "update";

  return runSafeMutation<ReviewRow>({
    ctx,
    action: auditAction,
    tableName: "reviews",
    recordId: id,
    oldData: existing as unknown as Json,
    getNewData: (row) => row as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.reviews],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.home],
    errorMessage: "Unable to update review.",
    execute: async () =>
      ctx.supabase
        .from("reviews")
        .update(updatePayload)
        .eq("id", id)
        .select("*")
        .single(),
  });
}

export async function deleteReview(
  ctx: AdminApiContext,
  id: string,
): Promise<{ deleted: true; id: string }> {
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("reviews")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(
      fetchError,
      "Unable to load review before deleting.",
    );
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "The requested review was not found.",
    });
  }

  return runSafeMutation<{ deleted: true; id: string }>({
    ctx,
    action: "delete",
    tableName: "reviews",
    recordId: id,
    oldData: existing as unknown as Json,
    getNewData: () => ({ deleted: true, id }),
    revalidateTags: [PUBLIC_CACHE_TAGS.reviews],
    revalidatePaths: [PUBLIC_ROUTE_PATHS.home],
    errorMessage: "Unable to delete review.",
    execute: async () => {
      const { error } = await ctx.supabase
        .from("reviews")
        .delete()
        .eq("id", id);
      if (error) return { data: null, error };
      return { data: { deleted: true as const, id }, error: null };
    },
  });
}

export interface GoogleReviewsSyncResult {
  fetched: number;
  inserted: number;
  updated: number;
  skipped: number;
  placeRating: number | null;
  placeReviewCount: number | null;
  googleMapsUrl: string | null;
}

/**
 * Fetches live reviews from Google Places API (New) and upserts them into
 * `public.reviews` using existing schema columns (zero migration required).
 *
 * - Newly synced reviews default to `status: "draft"` so the admin curates
 *   what goes live on the public website.
 * - Existing matching reviews preserve the admin's `status`, `is_visible`,
 *   and `display_order` choices.
 */
export async function syncGoogleReviews(
  ctx: AdminApiContext,
): Promise<GoogleReviewsSyncResult> {
  if (!isGooglePlacesConfigured()) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Google Places API is not configured. Add GOOGLE_PLACES_API_KEY and GOOGLE_PLACE_ID to your server environment variables and restart the server.",
    });
  }

  let details;
  try {
    details = await fetchGooglePlaceDetails();
  } catch (error) {
    throw new ApiError({
      status: 502,
      code: "INTERNAL_ERROR",
      message:
        error instanceof Error
          ? error.message
          : "Unable to fetch reviews from Google Places API.",
    });
  }

  const { data: existingRows, error: fetchError } = await ctx.supabase
    .from("reviews")
    .select("*");

  if (fetchError) {
    throw mapSupabaseError(
      fetchError,
      "Unable to inspect existing reviews before syncing.",
    );
  }

  const existing = existingRows ?? [];
  const bySourceUrl = new Map<string, ReviewRow>();
  const byNameDate = new Map<string, ReviewRow>();
  let nextOrder = 0;

  for (const row of existing) {
    if (row.display_order >= nextOrder) {
      nextOrder = row.display_order + 1;
    }
    if (row.source_url) {
      bySourceUrl.set(row.source_url.trim().toLowerCase(), row);
    }
    const key = `${row.reviewer_name.trim().toLowerCase()}::${row.reviewed_at ?? ""}`;
    byNameDate.set(key, row);
  }

  let inserted = 0;
  let updated = 0;
  let skipped = 0;

  for (const item of details.reviews) {
    const urlKey = item.sourceUrl?.trim().toLowerCase() ?? "";
    const nameDateKey = `${item.reviewerName.trim().toLowerCase()}::${item.reviewedAt ?? ""}`;
    const match =
      (urlKey ? bySourceUrl.get(urlKey) : undefined) ??
      byNameDate.get(nameDateKey);

    if (match) {
      const hasChanges =
        match.quote !== item.quote ||
        match.rating !== item.rating ||
        match.source_url !== item.sourceUrl ||
        match.reviewer_name !== item.reviewerName ||
        match.reviewed_at !== item.reviewedAt ||
        !match.is_verified ||
        match.is_placeholder;

      if (!hasChanges) {
        skipped += 1;
        continue;
      }

      const { error: updateError } = await ctx.supabase
        .from("reviews")
        .update({
          reviewer_name: item.reviewerName,
          quote: item.quote,
          rating: item.rating,
          source_label: item.sourceLabel,
          source_url: item.sourceUrl,
          reviewed_at: item.reviewedAt,
          is_verified: true,
          is_placeholder: false,
        })
        .eq("id", match.id);

      if (updateError) {
        throw mapSupabaseError(
          updateError,
          "Unable to update a synced Google review.",
        );
      }

      updated += 1;
      continue;
    }

    const { data: created, error: insertError } = await ctx.supabase
      .from("reviews")
      .insert({
        reviewer_name: item.reviewerName,
        quote: item.quote,
        rating: item.rating,
        source_label: item.sourceLabel,
        source_url: item.sourceUrl,
        reviewed_at: item.reviewedAt,
        display_order: nextOrder,
        is_verified: true,
        is_placeholder: false,
        is_visible: true,
        status: "draft",
      })
      .select("*")
      .single();

    if (insertError) {
      throw mapSupabaseError(
        insertError,
        "Unable to insert a synced Google review.",
      );
    }

    nextOrder += 1;
    inserted += 1;
    if (created.source_url) {
      bySourceUrl.set(created.source_url.trim().toLowerCase(), created);
    }
    byNameDate.set(nameDateKey, created);
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "reviews",
    newData: {
      source: "google_places",
      fetched: details.reviews.length,
      inserted,
      updated,
      skipped,
      placeRating: details.rating,
      placeReviewCount: details.userRatingCount,
    } as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.reviews],
    paths: [PUBLIC_ROUTE_PATHS.home],
  });

  return {
    fetched: details.reviews.length,
    inserted,
    updated,
    skipped,
    placeRating: details.rating,
    placeReviewCount: details.userRatingCount,
    googleMapsUrl: details.googleMapsUri,
  };
}
