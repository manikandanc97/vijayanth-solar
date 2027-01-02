import {
  ApiError,
  PUBLIC_CACHE_TAGS,
  invalidatePublicContent,
  mapSupabaseError,
  recordAuditLog,
  runSafeMutation,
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
  type MediaUpdateInput,
} from "@/lib/validations/media";
import type { Json, TablesUpdate } from "@/types/database";
import { getAdminMediaAssetById } from "./queries";
import {
  MEDIA_SELECT,
  type MediaAssetRow,
  type MediaAssetWithUsage,
} from "./usage";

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
    await ctx.supabase.storage
      .from(PUBLIC_MEDIA_BUCKET)
      .remove([newStoragePath]);
    throw mapSupabaseError(
      updateError ?? { code: "PGRST116" },
      "Failed to update media record with replacement image.",
    );
  }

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
