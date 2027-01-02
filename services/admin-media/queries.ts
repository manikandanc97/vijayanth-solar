import {
  buildPaginationMeta,
  mapSupabaseError,
  sanitizeSearchTerm,
  type TypedSupabaseClient,
} from "@/lib/api";
import { PUBLIC_MEDIA_BUCKET } from "@/lib/media/validate";
import type { MediaListQuery } from "@/lib/validations/media";
import {
  APPROVED_MIME_FILTER,
  buildMediaUsageMap,
  MEDIA_SELECT,
  type MediaAssetWithUsage,
  type MediaListResult,
  type MediaListSummary,
} from "./usage";

export async function listAdminMediaAssets(
  supabase: TypedSupabaseClient,
  query: MediaListQuery,
): Promise<MediaListResult> {
  const { data: allRows, error } = await supabase
    .from("media_assets")
    .select(MEDIA_SELECT)
    .eq("bucket_id", PUBLIC_MEDIA_BUCKET)
    .eq("is_public", true)
    .in("mime_type", APPROVED_MIME_FILTER)
    .order("created_at", { ascending: false });

  if (error) {
    throw mapSupabaseError(error, "Failed to load media library.");
  }

  const rows = allRows ?? [];
  const usageMap = await buildMediaUsageMap(supabase, rows);

  const enriched: MediaAssetWithUsage[] = rows.map((row) => {
    const usages = usageMap.get(row.id) ?? [];
    return {
      ...row,
      usageCount: usages.length,
      usages,
    };
  });

  const summary: MediaListSummary = {
    total: enriched.length,
    used: enriched.filter((item) => item.usageCount > 0).length,
    unused: enriched.filter((item) => item.usageCount === 0).length,
    illustrative: enriched.filter((item) => item.is_illustrative).length,
    totalBytes: enriched.reduce((sum, item) => sum + (item.byte_size || 0), 0),
  };

  const sanitizedSearch = (
    sanitizeSearchTerm(query.search ?? "") ?? ""
  ).toLowerCase();
  const filtered = enriched.filter((item) => {
    if (query.mimeType !== "all" && item.mime_type !== query.mimeType) {
      return false;
    }
    if (query.illustrative === "true" && !item.is_illustrative) {
      return false;
    }
    if (query.illustrative === "false" && item.is_illustrative) {
      return false;
    }
    if (query.usage === "used" && item.usageCount === 0) {
      return false;
    }
    if (query.usage === "unused" && item.usageCount > 0) {
      return false;
    }
    if (sanitizedSearch) {
      const hay = [
        item.file_name,
        item.alt_text,
        item.caption ?? "",
        item.storage_path,
      ]
        .join(" ")
        .toLowerCase();
      if (!hay.includes(sanitizedSearch)) {
        return false;
      }
    }
    return true;
  });

  const direction = query.sortOrder === "asc" ? 1 : -1;
  filtered.sort((a, b) => {
    switch (query.sortBy) {
      case "file_name":
        return a.file_name.localeCompare(b.file_name) * direction;
      case "byte_size":
        return ((a.byte_size || 0) - (b.byte_size || 0)) * direction;
      case "updated_at":
        return (
          (new Date(a.updated_at).getTime() -
            new Date(b.updated_at).getTime()) *
          direction
        );
      case "created_at":
      default:
        return (
          (new Date(a.created_at).getTime() -
            new Date(b.created_at).getTime()) *
          direction
        );
    }
  });

  const start = (query.page - 1) * query.pageSize;
  const paged = filtered.slice(start, start + query.pageSize);

  return {
    items: paged,
    pagination: buildPaginationMeta(
      query.page,
      query.pageSize,
      filtered.length,
    ),
    summary,
  };
}

export async function getAdminMediaAssetById(
  supabase: TypedSupabaseClient,
  id: string,
): Promise<MediaAssetWithUsage> {
  const { data, error } = await supabase
    .from("media_assets")
    .select(MEDIA_SELECT)
    .eq("id", id)
    .eq("bucket_id", PUBLIC_MEDIA_BUCKET)
    .single();

  if (error || !data) {
    throw mapSupabaseError(
      error ?? { code: "PGRST116" },
      "Media asset not found.",
    );
  }

  const usageMap = await buildMediaUsageMap(supabase, [data]);
  const usages = usageMap.get(data.id) ?? [];

  return {
    ...data,
    usageCount: usages.length,
    usages,
  };
}
