import {
  ApiError,
  buildPaginationMeta,
  invalidatePublicContent,
  mapSupabaseError,
  PUBLIC_CACHE_TAGS,
  recordAuditLog,
  runSafeMutation,
  sanitizeSearchTerm,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import {
  buildUniqueStoragePath,
  computeBufferSha256,
  PUBLIC_MEDIA_BUCKET,
  validateRasterUpload,
} from "@/lib/media/validate";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  MEDIA_UPDATE_ALLOWED_FIELDS,
  type MediaListQuery,
  type MediaUpdateInput,
} from "@/lib/validations/media";
import type { AdminListResult } from "@/services/admin-service.types";
import type { Json, Tables, TablesUpdate } from "@/types/database";

export type MediaAssetRow = Tables<"media_assets">;

export interface MediaUsageReference {
  entity:
    | "site_settings"
    | "pages"
    | "page_sections"
    | "businesses"
    | "business_features"
    | "projects"
    | "project_images"
    | "blogs";
  field: string;
  recordId: string;
  label: string;
  source: "relational" | "jsonb";
}

export interface MediaAssetWithUsage extends MediaAssetRow {
  usageCount: number;
  usages: MediaUsageReference[];
}

export interface MediaListSummary {
  total: number;
  used: number;
  unused: number;
  illustrative: number;
  totalBytes: number;
}

export interface MediaListResult extends AdminListResult<MediaAssetWithUsage> {
  summary: MediaListSummary;
}

const MEDIA_SELECT =
  "id, bucket_id, storage_path, public_url, file_name, alt_text, caption, mime_type, byte_size, width, height, is_public, is_illustrative, uploaded_by, created_at, updated_at";

const APPROVED_MIME_FILTER = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

function collectJsonStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonStrings(item, out);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const entry of Object.values(value)) {
      collectJsonStrings(entry, out);
    }
  }
}

/**
 * Computes usage references across all relational media foreign keys and
 * structured JSONB fields (`page_sections.content_json`, `blogs.content_blocks`).
 */
export async function buildMediaUsageMap(
  supabase: TypedSupabaseClient,
  assets: readonly Pick<MediaAssetRow, "id" | "storage_path" | "public_url">[],
): Promise<Map<string, MediaUsageReference[]>> {
  const usageMap = new Map<string, MediaUsageReference[]>();
  if (assets.length === 0) {
    return usageMap;
  }

  for (const asset of assets) {
    usageMap.set(asset.id, []);
  }

  const pushUsage = (
    mediaId: string | null | undefined,
    ref: MediaUsageReference,
  ) => {
    if (!mediaId) return;
    const list = usageMap.get(mediaId);
    if (!list) return;
    const exists = list.some(
      (item) =>
        item.entity === ref.entity &&
        item.recordId === ref.recordId &&
        item.field === ref.field,
    );
    if (!exists) {
      list.push(ref);
    }
  };

  const [
    settingsRes,
    pagesRes,
    sectionsRes,
    businessesRes,
    featuresRes,
    projectsRes,
    projectImagesRes,
    blogsRes,
  ] = await Promise.all([
    supabase
      .from("site_settings")
      .select("id, logo_media_id, logo_dark_media_id, default_og_media_id"),
    supabase
      .from("pages")
      .select("id, title, slug, hero_image_id, og_image_id"),
    supabase
      .from("page_sections")
      .select("id, page_id, section_key, heading, image_id, content"),
    supabase.from("businesses").select("id, title, slug, image_id"),
    supabase
      .from("business_features")
      .select("id, business_id, title, image_id"),
    supabase.from("projects").select("id, title, slug, cover_image_id"),
    supabase
      .from("project_images")
      .select("id, project_id, media_asset_id, alt_text_override"),
    supabase
      .from("blogs")
      .select("id, title, slug, cover_image_id, hero_image_id, content_blocks"),
  ]);

  if (settingsRes.data) {
    for (const row of settingsRes.data) {
      pushUsage(row.logo_media_id, {
        entity: "site_settings",
        field: "logo_media_id",
        recordId: String(row.id),
        label: "Site Settings — Light Logo",
        source: "relational",
      });
      pushUsage(row.logo_dark_media_id, {
        entity: "site_settings",
        field: "logo_dark_media_id",
        recordId: String(row.id),
        label: "Site Settings — Dark Logo",
        source: "relational",
      });
      pushUsage(row.default_og_media_id, {
        entity: "site_settings",
        field: "default_og_media_id",
        recordId: String(row.id),
        label: "Site Settings — Default OG Image",
        source: "relational",
      });
    }
  }

  if (pagesRes.data) {
    for (const row of pagesRes.data) {
      pushUsage(row.hero_image_id, {
        entity: "pages",
        field: "hero_image_id",
        recordId: row.id,
        label: `Page: ${row.title} (Hero)`,
        source: "relational",
      });
      pushUsage(row.og_image_id, {
        entity: "pages",
        field: "og_image_id",
        recordId: row.id,
        label: `Page: ${row.title} (OG Image)`,
        source: "relational",
      });
    }
  }

  if (sectionsRes.data) {
    for (const row of sectionsRes.data) {
      const sectionLabel = `Section: ${row.heading || row.section_key}`;
      pushUsage(row.image_id, {
        entity: "page_sections",
        field: "image_id",
        recordId: row.id,
        label: sectionLabel,
        source: "relational",
      });

      if (row.content) {
        const strings: string[] = [];
        collectJsonStrings(row.content, strings);
        if (strings.length > 0) {
          const joined = strings.join("\n");
          for (const asset of assets) {
            if (
              joined.includes(asset.id) ||
              (asset.storage_path && joined.includes(asset.storage_path)) ||
              (asset.public_url && joined.includes(asset.public_url))
            ) {
              pushUsage(asset.id, {
                entity: "page_sections",
                field: "content",
                recordId: row.id,
                label: `${sectionLabel} (Structured Content)`,
                source: "jsonb",
              });
            }
          }
        }
      }
    }
  }

  if (businessesRes.data) {
    for (const row of businessesRes.data) {
      pushUsage(row.image_id, {
        entity: "businesses",
        field: "image_id",
        recordId: row.id,
        label: `Business: ${row.title}`,
        source: "relational",
      });
    }
  }

  if (featuresRes.data) {
    for (const row of featuresRes.data) {
      pushUsage(row.image_id, {
        entity: "business_features",
        field: "image_id",
        recordId: row.id,
        label: `Business Feature: ${row.title}`,
        source: "relational",
      });
    }
  }

  if (projectsRes.data) {
    for (const row of projectsRes.data) {
      pushUsage(row.cover_image_id, {
        entity: "projects",
        field: "cover_image_id",
        recordId: row.id,
        label: `Project: ${row.title} (Cover)`,
        source: "relational",
      });
    }
  }

  if (projectImagesRes.data) {
    const projectTitleById = new Map(
      (projectsRes.data ?? []).map((p) => [p.id, p.title]),
    );
    for (const row of projectImagesRes.data) {
      const title = projectTitleById.get(row.project_id) ?? "Project";
      pushUsage(row.media_asset_id, {
        entity: "project_images",
        field: "media_asset_id",
        recordId: row.id,
        label: `Project Gallery: ${title}`,
        source: "relational",
      });
    }
  }

  if (blogsRes.data) {
    for (const row of blogsRes.data) {
      pushUsage(row.cover_image_id, {
        entity: "blogs",
        field: "cover_image_id",
        recordId: row.id,
        label: `Blog: ${row.title} (Cover)`,
        source: "relational",
      });
      pushUsage(row.hero_image_id, {
        entity: "blogs",
        field: "hero_image_id",
        recordId: row.id,
        label: `Blog: ${row.title} (Hero)`,
        source: "relational",
      });

      if (row.content_blocks) {
        const strings: string[] = [];
        collectJsonStrings(row.content_blocks, strings);
        if (strings.length > 0) {
          const joined = strings.join("\n");
          for (const asset of assets) {
            if (
              joined.includes(asset.id) ||
              (asset.storage_path && joined.includes(asset.storage_path)) ||
              (asset.public_url && joined.includes(asset.public_url))
            ) {
              pushUsage(asset.id, {
                entity: "blogs",
                field: "content_blocks",
                recordId: row.id,
                label: `Blog: ${row.title} (Content Block)`,
                source: "jsonb",
              });
            }
          }
        }
      }
    }
  }

  return usageMap;
}

/**
 * Finds an existing public-media asset with identical SHA-256 content.
 * Pre-filters by `byte_size` and `mime_type` so only exact-size candidates are
 * downloaded from Supabase Storage for hashing.
 */
async function findDuplicateBySha256(
  supabase: TypedSupabaseClient,
  byteSize: number,
  mimeType: string,
  sha256: string,
  excludeId?: string,
): Promise<MediaAssetRow | null> {
  let query = supabase
    .from("media_assets")
    .select(MEDIA_SELECT)
    .eq("bucket_id", PUBLIC_MEDIA_BUCKET)
    .eq("byte_size", byteSize)
    .eq("mime_type", mimeType);

  if (excludeId) {
    query = query.neq("id", excludeId);
  }

  const { data: candidates, error } = await query;
  if (error || !candidates || candidates.length === 0) {
    return null;
  }

  for (const candidate of candidates) {
    const { data: blob, error: downloadError } = await supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .download(candidate.storage_path);

    if (downloadError || !blob) {
      continue;
    }

    const candidateBuffer = Buffer.from(await blob.arrayBuffer());
    const candidateHash = computeBufferSha256(candidateBuffer);
    if (candidateHash === sha256) {
      return candidate;
    }
  }

  return null;
}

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

export async function uploadMediaAsset(
  ctx: AdminApiContext,
  file: File,
  metadata: {
    altText?: string;
    caption?: string | null;
    isIllustrative?: boolean;
  } = {},
): Promise<MediaAssetWithUsage> {
  const validation = await validateRasterUpload(file);
  if (!validation.ok) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: validation.message,
    });
  }

  const { image } = validation;

  const duplicate = await findDuplicateBySha256(
    ctx.supabase,
    image.byteSize,
    image.mimeType,
    image.sha256,
  );
  if (duplicate) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `An identical image already exists in the Media Library as "${duplicate.file_name}".`,
      fieldErrors: {
        duplicateAssetId: [duplicate.id],
      },
    });
  }

  const storagePath = buildUniqueStoragePath(
    image.sanitizedBaseName,
    image.extension,
  );

  const { error: uploadError } = await ctx.supabase.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .upload(storagePath, image.buffer, {
      contentType: image.mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    throw new ApiError({
      status: 500,
      code: "INTERNAL_ERROR",
      message: `Failed to upload image to storage: ${uploadError.message}`,
    });
  }

  const { data: pubUrlData } = ctx.supabase.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .getPublicUrl(storagePath);

  const { data: inserted, error: insertError } = await ctx.supabase
    .from("media_assets")
    .insert({
      bucket_id: PUBLIC_MEDIA_BUCKET,
      storage_path: storagePath,
      public_url: pubUrlData.publicUrl,
      file_name: image.fileName,
      alt_text: (metadata.altText ?? "").trim(),
      caption: metadata.caption?.trim() || null,
      mime_type: image.mimeType,
      byte_size: image.byteSize,
      width: image.width,
      height: image.height,
      is_public: true,
      is_illustrative: metadata.isIllustrative ?? false,
      uploaded_by: ctx.session.userId,
    })
    .select(MEDIA_SELECT)
    .single();

  if (insertError || !inserted) {
    // Safe rollback: remove orphaned storage object if DB insert failed.
    await ctx.supabase.storage.from(PUBLIC_MEDIA_BUCKET).remove([storagePath]);
    throw mapSupabaseError(
      insertError ?? { code: "PGRST116" },
      "Failed to save uploaded media metadata.",
    );
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "create",
    tableName: "media_assets",
    recordId: inserted.id,
    newData: {
      file_name: inserted.file_name,
      storage_path: inserted.storage_path,
      mime_type: inserted.mime_type,
      byte_size: inserted.byte_size,
    } as Json,
  });

  return {
    ...inserted,
    usageCount: 0,
    usages: [],
  };
}

export async function updateMediaAsset(
  ctx: AdminApiContext,
  id: string,
  input: MediaUpdateInput,
): Promise<MediaAssetWithUsage> {
  const existing = await getAdminMediaAssetById(ctx.supabase, id);
  const patch = pickDefinedFields(
    input,
    MEDIA_UPDATE_ALLOWED_FIELDS,
  ) as TablesUpdate<"media_assets">;

  if (Object.keys(patch).length === 0) {
    return existing;
  }

  const updated = await runSafeMutation<MediaAssetRow>({
    ctx,
    action: "update",
    tableName: "media_assets",
    recordId: id,
    oldData: {
      file_name: existing.file_name,
      alt_text: existing.alt_text,
      caption: existing.caption,
      is_illustrative: existing.is_illustrative,
    } as Json,
    getNewData: (row) =>
      ({
        file_name: row.file_name,
        alt_text: row.alt_text,
        caption: row.caption,
        is_illustrative: row.is_illustrative,
      }) as Json,
    revalidateTags: [
      PUBLIC_CACHE_TAGS.media,
      PUBLIC_CACHE_TAGS.settings,
      PUBLIC_CACHE_TAGS.pages,
      PUBLIC_CACHE_TAGS.businesses,
      PUBLIC_CACHE_TAGS.projects,
      PUBLIC_CACHE_TAGS.blogs,
    ],
    errorMessage: "Failed to update media asset metadata.",
    execute: async () =>
      ctx.supabase
        .from("media_assets")
        .update(patch)
        .eq("id", id)
        .eq("bucket_id", PUBLIC_MEDIA_BUCKET)
        .select(MEDIA_SELECT)
        .single(),
  });

  return {
    ...updated,
    usageCount: existing.usageCount,
    usages: existing.usages,
  };
}

/**
 * Replaces an asset's image file while preserving `media_assets.id` and all
 * relational references. Uploads to a brand-new unique storage path to prevent
 * stale CDN/browser caching, then cleans up the old storage object.
 */
export async function replaceMediaAsset(
  ctx: AdminApiContext,
  id: string,
  file: File,
  metadata: {
    altText?: string;
    caption?: string | null;
    isIllustrative?: boolean;
  } = {},
): Promise<MediaAssetWithUsage> {
  const existing = await getAdminMediaAssetById(ctx.supabase, id);

  const validation = await validateRasterUpload(file);
  if (!validation.ok) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: validation.message,
    });
  }

  const { image } = validation;

  const duplicate = await findDuplicateBySha256(
    ctx.supabase,
    image.byteSize,
    image.mimeType,
    image.sha256,
    id,
  );
  if (duplicate) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `An identical image already exists in the Media Library as "${duplicate.file_name}".`,
      fieldErrors: {
        duplicateAssetId: [duplicate.id],
      },
    });
  }

  const newStoragePath = buildUniqueStoragePath(
    image.sanitizedBaseName,
    image.extension,
  );

  const { error: uploadError } = await ctx.supabase.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .upload(newStoragePath, image.buffer, {
      contentType: image.mimeType,
      upsert: false,
      cacheControl: "31536000",
    });

  if (uploadError) {
    throw new ApiError({
      status: 500,
      code: "INTERNAL_ERROR",
      message: `Failed to upload replacement image: ${uploadError.message}`,
    });
  }

  const { data: pubUrlData } = ctx.supabase.storage
    .from(PUBLIC_MEDIA_BUCKET)
    .getPublicUrl(newStoragePath);

  const updatePayload: TablesUpdate<"media_assets"> = {
    storage_path: newStoragePath,
    public_url: pubUrlData.publicUrl,
    file_name: image.fileName,
    mime_type: image.mimeType,
    byte_size: image.byteSize,
    width: image.width,
    height: image.height,
  };

  if (metadata.altText !== undefined) {
    updatePayload.alt_text = metadata.altText.trim();
  }
  if (metadata.caption !== undefined) {
    updatePayload.caption = metadata.caption ? metadata.caption.trim() : null;
  }
  if (metadata.isIllustrative !== undefined) {
    updatePayload.is_illustrative = metadata.isIllustrative;
  }

  const { data: updated, error: updateError } = await ctx.supabase
    .from("media_assets")
    .update(updatePayload)
    .eq("id", id)
    .eq("bucket_id", PUBLIC_MEDIA_BUCKET)
    .select(MEDIA_SELECT)
    .single();

  if (updateError || !updated) {
    // Roll back new storage object if DB update fails.
    await ctx.supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .remove([newStoragePath]);
    throw mapSupabaseError(
      updateError ?? { code: "PGRST116" },
      "Failed to update media record with replacement image.",
    );
  }

  // Clean up old storage object (best-effort after DB reference has moved).
  if (existing.storage_path && existing.storage_path !== newStoragePath) {
    await ctx.supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .remove([existing.storage_path]);
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "media_assets",
    recordId: id,
    oldData: {
      storage_path: existing.storage_path,
      file_name: existing.file_name,
      mime_type: existing.mime_type,
      byte_size: existing.byte_size,
    } as Json,
    newData: {
      storage_path: updated.storage_path,
      file_name: updated.file_name,
      mime_type: updated.mime_type,
      byte_size: updated.byte_size,
      replaced: true,
    } as Json,
  });

  invalidatePublicContent({
    tags: [
      PUBLIC_CACHE_TAGS.media,
      PUBLIC_CACHE_TAGS.settings,
      PUBLIC_CACHE_TAGS.pages,
      PUBLIC_CACHE_TAGS.businesses,
      PUBLIC_CACHE_TAGS.projects,
      PUBLIC_CACHE_TAGS.blogs,
    ],
  });

  return {
    ...updated,
    usageCount: existing.usageCount,
    usages: existing.usages,
  };
}

export async function deleteMediaAsset(
  ctx: AdminApiContext,
  id: string,
): Promise<{ id: string; deletedStoragePath: string }> {
  const existing = await getAdminMediaAssetById(ctx.supabase, id);

  if (existing.usageCount > 0) {
    const sample = existing.usages
      .slice(0, 3)
      .map((u) => u.label)
      .join(", ");
    const extra =
      existing.usageCount > 3 ? ` (+${existing.usageCount - 3} more)` : "";
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `Cannot delete "${existing.file_name}" because it is referenced by ${existing.usageCount} content item(s): ${sample}${extra}. Replace or unlink it first.`,
    });
  }

  const { error: deleteRowError } = await ctx.supabase
    .from("media_assets")
    .delete()
    .eq("id", id)
    .eq("bucket_id", PUBLIC_MEDIA_BUCKET);

  if (deleteRowError) {
    throw mapSupabaseError(
      deleteRowError,
      "Cannot delete this media asset because it is still referenced.",
    );
  }

  // Remove backing storage object (best-effort).
  if (existing.storage_path) {
    await ctx.supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .remove([existing.storage_path]);
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "delete",
    tableName: "media_assets",
    recordId: id,
    oldData: {
      file_name: existing.file_name,
      storage_path: existing.storage_path,
      mime_type: existing.mime_type,
      byte_size: existing.byte_size,
    } as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.media],
  });

  return {
    id,
    deletedStoragePath: existing.storage_path,
  };
}
