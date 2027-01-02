import {
  ApiError,
  mapSupabaseError,
  type TypedSupabaseClient,
} from "@/lib/api";
import { isApprovedImageMimeType } from "@/lib/validations/settings";
import type { MediaAssetOption } from "@/services/admin-settings.service";

export const MEDIA_ASSET_SELECT =
  "id, bucket_id, storage_path, public_url, file_name, alt_text, mime_type, width, height, is_illustrative, is_public";

export const APPROVED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

/**
 * Validates that every supplied media asset ID exists, is public, resides in
 * the `public-media` bucket, and uses an approved raster image MIME type.
 */
export async function assertApprovedMediaIds(
  supabase: TypedSupabaseClient,
  mediaIds: readonly string[],
): Promise<Map<string, { id: string; public_url: string | null }>> {
  const uniqueIds = Array.from(new Set(mediaIds));
  const byId = new Map<string, { id: string; public_url: string | null }>();
  if (uniqueIds.length === 0) return byId;

  const { data, error } = await supabase
    .from("media_assets")
    .select("id, is_public, mime_type, bucket_id, public_url")
    .in("id", uniqueIds);

  if (error) {
    throw mapSupabaseError(error, "Failed to validate selected media assets.");
  }

  const rowsById = new Map((data ?? []).map((item) => [item.id, item]));

  for (const row of data ?? []) {
    byId.set(row.id, { id: row.id, public_url: row.public_url });
  }

  for (const id of uniqueIds) {
    const asset = rowsById.get(id);
    if (!asset) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "One or more selected media assets do not exist.",
      });
    }
    if (
      !asset.is_public ||
      asset.bucket_id !== "public-media" ||
      !isApprovedImageMimeType(asset.mime_type)
    ) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message:
          "Selected media assets must be public raster images (JPEG, PNG, WebP, or AVIF).",
      });
    }
  }

  return byId;
}

/**
 * Lists all public approved raster image assets ordered by file name.
 */
export async function listApprovedRasterMedia(
  supabase: TypedSupabaseClient,
): Promise<MediaAssetOption[]> {
  const { data, error } = await supabase
    .from("media_assets")
    .select(MEDIA_ASSET_SELECT)
    .eq("is_public", true)
    .in("mime_type", [...APPROVED_IMAGE_MIMES])
    .order("file_name", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load media assets.");
  }

  return data ?? [];
}
