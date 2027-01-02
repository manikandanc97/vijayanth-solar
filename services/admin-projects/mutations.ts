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
import { pickDefinedFields } from "@/lib/validations/api";
import {
  PROJECT_ALLOWED_FIELDS,
  PROJECT_IMAGE_ALLOWED_FIELDS,
  type ProjectCreateInput,
  type ProjectImageCreateInput,
  type ProjectImageUpdateInput,
  type ProjectImagesReorderInput,
  type ProjectUpdateInput,
} from "@/lib/validations/projects";
import {
  assertApprovedMediaIds,
  MEDIA_ASSET_SELECT,
} from "@/services/admin-media-checks";
import type { Json, TablesInsert, TablesUpdate } from "@/types/database";
import { getProjectById, listProjectImages } from "./queries";
import {
  assertUniqueSlug,
  assertValidBusiness,
  PROJECT_IMAGE_SELECT,
  PROJECT_SELECT,
  resolveProjectPaths,
  type ProjectImageWithAsset,
  type ProjectRow,
} from "./shared";

export async function createProject(
  ctx: AdminApiContext,
  input: ProjectCreateInput,
): Promise<ProjectRow> {
  const business = await assertValidBusiness(ctx.supabase, input.business_id);
  await assertUniqueSlug(ctx.supabase, input.slug);

  if (input.status === "published" && input.is_placeholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder projects cannot be published. Verify project data before publishing.",
      fieldErrors: {
        status: ["Placeholder projects cannot be published."],
      },
    });
  }

  if (typeof input.cover_image_id === "string") {
    await assertApprovedMediaIds(ctx.supabase, [input.cover_image_id]);
  }

  const payload: TablesInsert<"projects"> = {
    business_id: input.business_id,
    slug: input.slug,
    title: input.title,
    category_label: input.category_label,
    project_status: input.project_status,
    location: input.location,
    capacity_type: input.capacity_type,
    capacity_value: input.capacity_value ?? null,
    capacity_unit: input.capacity_unit,
    summary: input.summary,
    href: input.href ?? null,
    icon_name: input.icon_name ?? null,
    cover_image_id: input.cover_image_id ?? null,
    is_featured: input.is_featured,
    display_order: input.display_order,
    status: input.status,
    is_placeholder: input.is_placeholder,
    published_at:
      input.status === "published" ? new Date().toISOString() : null,
  };

  return runSafeMutation({
    ctx,
    action: "create",
    tableName: "projects",
    getRecordId: (result) => result.id,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [
      PUBLIC_CACHE_TAGS.projects,
      PUBLIC_CACHE_TAGS.businesses,
      PUBLIC_CACHE_TAGS.pages,
    ],
    revalidatePaths: resolveProjectPaths(business.slug),
    errorMessage: "Failed to create project.",
    execute: async () =>
      ctx.supabase
        .from("projects")
        .insert(payload)
        .select(PROJECT_SELECT)
        .single(),
  });
}

export async function updateProject(
  ctx: AdminApiContext,
  projectId: string,
  input: ProjectUpdateInput,
): Promise<ProjectRow> {
  const existing = await getProjectById(ctx.supabase, projectId);

  const patch = pickDefinedFields(
    input,
    PROJECT_ALLOWED_FIELDS,
  ) as TablesUpdate<"projects">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid project fields were provided to update.",
    });
  }

  let businessSlug: string | null = null;
  if (patch.business_id) {
    const business = await assertValidBusiness(ctx.supabase, patch.business_id);
    businessSlug = business.slug;
  }

  if (patch.slug && patch.slug !== existing.slug) {
    await assertUniqueSlug(ctx.supabase, patch.slug, existing.id);
  }

  const nextStatus = patch.status ?? existing.status;
  const nextPlaceholder = patch.is_placeholder ?? existing.is_placeholder;
  if (nextStatus === "published" && nextPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder projects cannot be published. Verify project data before publishing.",
      fieldErrors: {
        status: ["Placeholder projects cannot be published."],
      },
    });
  }

  if (typeof patch.cover_image_id === "string") {
    await assertApprovedMediaIds(ctx.supabase, [patch.cover_image_id]);
  }

  if (patch.status === "published" && !existing.published_at) {
    patch.published_at = new Date().toISOString();
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "projects",
    recordId: existing.id,
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [
      PUBLIC_CACHE_TAGS.projects,
      PUBLIC_CACHE_TAGS.businesses,
      PUBLIC_CACHE_TAGS.pages,
    ],
    revalidatePaths: resolveProjectPaths(businessSlug),
    errorMessage: "Failed to save project changes.",
    execute: async () =>
      ctx.supabase
        .from("projects")
        .update(patch)
        .eq("id", existing.id)
        .select(PROJECT_SELECT)
        .single(),
  });
}

export async function deleteProject(
  ctx: AdminApiContext,
  projectId: string,
): Promise<{ id: string; slug: string }> {
  const existing = await getProjectById(ctx.supabase, projectId);

  return runSafeMutation({
    ctx,
    action: "delete",
    tableName: "projects",
    recordId: existing.id,
    oldData: existing as unknown as Json,
    getNewData: () => null,
    revalidateTags: [
      PUBLIC_CACHE_TAGS.projects,
      PUBLIC_CACHE_TAGS.businesses,
      PUBLIC_CACHE_TAGS.pages,
    ],
    revalidatePaths: resolveProjectPaths(null),
    errorMessage: "Failed to delete project.",
    execute: async () =>
      ctx.supabase
        .from("projects")
        .delete()
        .eq("id", existing.id)
        .select("id, slug")
        .single(),
  });
}

async function syncProjectCoverFromGallery(
  supabase: TypedSupabaseClient,
  projectId: string,
  activeImageId: string,
  mediaAssetId: string,
): Promise<void> {
  const clearRes = await supabase
    .from("project_images")
    .update({ is_cover: false })
    .eq("project_id", projectId)
    .neq("id", activeImageId);

  if (clearRes.error) {
    throw mapSupabaseError(
      clearRes.error,
      "Failed to update existing cover flags.",
    );
  }

  const updateProjectRes = await supabase
    .from("projects")
    .update({ cover_image_id: mediaAssetId })
    .eq("id", projectId);

  if (updateProjectRes.error) {
    throw mapSupabaseError(
      updateProjectRes.error,
      "Failed to sync project cover image.",
    );
  }
}

export async function addProjectImage(
  ctx: AdminApiContext,
  projectId: string,
  input: ProjectImageCreateInput,
): Promise<ProjectImageWithAsset> {
  const project = await getProjectById(ctx.supabase, projectId);
  await assertApprovedMediaIds(ctx.supabase, [input.media_asset_id]);

  const { data: existingPair, error: pairErr } = await ctx.supabase
    .from("project_images")
    .select("id")
    .eq("project_id", project.id)
    .eq("media_asset_id", input.media_asset_id)
    .maybeSingle();

  if (pairErr) {
    throw mapSupabaseError(pairErr, "Failed to validate gallery image.");
  }
  if (existingPair) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: "This image is already attached to the project gallery.",
    });
  }

  let displayOrder = input.display_order;
  if (displayOrder === undefined) {
    const { data: maxRow, error: maxErr } = await ctx.supabase
      .from("project_images")
      .select("display_order")
      .eq("project_id", project.id)
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (maxErr) {
      throw mapSupabaseError(maxErr, "Failed to determine gallery order.");
    }
    displayOrder = (maxRow?.display_order ?? -1) + 1;
  }

  const { data: created, error: insertErr } = await ctx.supabase
    .from("project_images")
    .insert({
      project_id: project.id,
      media_asset_id: input.media_asset_id,
      alt_text_override: input.alt_text_override ?? null,
      caption: input.caption ?? null,
      is_cover: input.is_cover,
      display_order: displayOrder,
    })
    .select(PROJECT_IMAGE_SELECT)
    .single();

  if (insertErr) {
    throw mapSupabaseError(insertErr, "Failed to add gallery image.");
  }

  if (input.is_cover) {
    await syncProjectCoverFromGallery(
      ctx.supabase,
      project.id,
      created.id,
      created.media_asset_id,
    );
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "create",
    tableName: "project_images",
    recordId: created.id,
    newData: created as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.projects, PUBLIC_CACHE_TAGS.media],
    paths: resolveProjectPaths(null),
  });

  const { data: mediaAsset } = await ctx.supabase
    .from("media_assets")
    .select(MEDIA_ASSET_SELECT)
    .eq("id", created.media_asset_id)
    .maybeSingle();

  return {
    ...created,
    media_asset: mediaAsset ?? null,
  };
}

export async function updateProjectImage(
  ctx: AdminApiContext,
  projectId: string,
  imageId: string,
  input: ProjectImageUpdateInput,
): Promise<ProjectImageWithAsset> {
  const project = await getProjectById(ctx.supabase, projectId);

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("project_images")
    .select(PROJECT_IMAGE_SELECT)
    .eq("id", imageId)
    .eq("project_id", project.id)
    .single();

  if (fetchErr) {
    throw mapSupabaseError(
      fetchErr,
      "Gallery image not found for this project.",
    );
  }

  const patch = pickDefinedFields(
    input,
    PROJECT_IMAGE_ALLOWED_FIELDS,
  ) as TablesUpdate<"project_images">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid gallery image fields were provided to update.",
    });
  }

  const { data: updated, error: updateErr } = await ctx.supabase
    .from("project_images")
    .update(patch)
    .eq("id", existing.id)
    .eq("project_id", project.id)
    .select(PROJECT_IMAGE_SELECT)
    .single();

  if (updateErr) {
    throw mapSupabaseError(updateErr, "Failed to update gallery image.");
  }

  if (patch.is_cover === true) {
    await syncProjectCoverFromGallery(
      ctx.supabase,
      project.id,
      updated.id,
      updated.media_asset_id,
    );
  } else if (
    patch.is_cover === false &&
    existing.is_cover &&
    project.cover_image_id === existing.media_asset_id
  ) {
    await ctx.supabase
      .from("projects")
      .update({ cover_image_id: null })
      .eq("id", project.id);
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "project_images",
    recordId: updated.id,
    oldData: existing as unknown as Json,
    newData: updated as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.projects, PUBLIC_CACHE_TAGS.media],
    paths: resolveProjectPaths(null),
  });

  const { data: mediaAsset } = await ctx.supabase
    .from("media_assets")
    .select(MEDIA_ASSET_SELECT)
    .eq("id", updated.media_asset_id)
    .maybeSingle();

  return {
    ...updated,
    media_asset: mediaAsset ?? null,
  };
}

export async function deleteProjectImage(
  ctx: AdminApiContext,
  projectId: string,
  imageId: string,
): Promise<{ id: string }> {
  const project = await getProjectById(ctx.supabase, projectId);

  const { data: existing, error: fetchErr } = await ctx.supabase
    .from("project_images")
    .select(PROJECT_IMAGE_SELECT)
    .eq("id", imageId)
    .eq("project_id", project.id)
    .single();

  if (fetchErr) {
    throw mapSupabaseError(
      fetchErr,
      "Gallery image not found for this project.",
    );
  }

  const { error: deleteErr } = await ctx.supabase
    .from("project_images")
    .delete()
    .eq("id", existing.id)
    .eq("project_id", project.id);

  if (deleteErr) {
    throw mapSupabaseError(deleteErr, "Failed to remove gallery image.");
  }

  if (project.cover_image_id === existing.media_asset_id) {
    await ctx.supabase
      .from("projects")
      .update({ cover_image_id: null })
      .eq("id", project.id);
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "delete",
    tableName: "project_images",
    recordId: existing.id,
    oldData: existing as unknown as Json,
    newData: null,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.projects, PUBLIC_CACHE_TAGS.media],
    paths: resolveProjectPaths(null),
  });

  return { id: existing.id };
}

export async function reorderProjectImages(
  ctx: AdminApiContext,
  projectId: string,
  input: ProjectImagesReorderInput,
): Promise<ProjectImageWithAsset[]> {
  const project = await getProjectById(ctx.supabase, projectId);

  const { data: existingRows, error: fetchErr } = await ctx.supabase
    .from("project_images")
    .select("id, display_order")
    .eq("project_id", project.id);

  if (fetchErr) {
    throw mapSupabaseError(fetchErr, "Failed to load gallery images.");
  }

  const existingIds = new Set((existingRows ?? []).map((row) => row.id));
  const uniqueOrdered = Array.from(new Set(input.ordered_ids));

  if (uniqueOrdered.length !== input.ordered_ids.length) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Duplicate image IDs are not allowed when reordering.",
    });
  }

  if (
    uniqueOrdered.length !== existingIds.size ||
    !uniqueOrdered.every((id) => existingIds.has(id))
  ) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Reorder list must contain every image ID belonging to this project.",
    });
  }

  const updateResults = await Promise.all(
    uniqueOrdered.map((id, index) =>
      ctx.supabase
        .from("project_images")
        .update({ display_order: index })
        .eq("id", id)
        .eq("project_id", project.id),
    ),
  );

  const failed = updateResults.find((res) => res.error);
  if (failed?.error) {
    throw mapSupabaseError(failed.error, "Failed to reorder gallery images.");
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action: "update",
    tableName: "project_images",
    recordId: project.id,
    oldData: existingRows as unknown as Json,
    newData: { ordered_ids: uniqueOrdered } as unknown as Json,
  });

  invalidatePublicContent({
    tags: [PUBLIC_CACHE_TAGS.projects],
    paths: resolveProjectPaths(null),
  });

  return listProjectImages(ctx.supabase, project.id);
}
