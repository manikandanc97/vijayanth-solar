import {
  ApiError,
  buildPaginationMeta,
  getPaginationRange,
  mapSupabaseError,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
  recordAuditLog,
  invalidatePublicContent,
  resolveSortColumn,
  runSafeMutation,
  sanitizeSearchTerm,
  type AdminApiContext,
  type PaginationMeta,
  type TypedSupabaseClient,
} from "@/lib/api";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  PROJECT_ALLOWED_FIELDS,
  PROJECT_IMAGE_ALLOWED_FIELDS,
  PROJECT_SORT_FIELDS,
  type ProjectCreateInput,
  type ProjectImageCreateInput,
  type ProjectImagesReorderInput,
  type ProjectImageUpdateInput,
  type ProjectListQuery,
  type ProjectUpdateInput,
} from "@/lib/validations/projects";
import {
  assertApprovedMediaIds,
  MEDIA_ASSET_SELECT,
} from "@/services/admin-pages.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type {
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/types/database";

export type ProjectRow = Tables<"projects">;
export type ProjectImageRow = Tables<"project_images">;

export interface ProjectBusinessOption {
  id: string;
  slug: string;
  title: string;
  category_label: string;
  status: Tables<"businesses">["status"];
}

export interface ProjectListItem extends ProjectRow {
  business_slug: string | null;
  business_title: string | null;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  gallery_count: number;
}

export interface ProjectCounts {
  total: number;
  published: number;
  draft: number;
  archived: number;
}

export interface ProjectCapacityTotals {
  publishedInstalledKw: number;
  publishedPlannedKw: number;
  publishedInstalledCount: number;
  publishedPlannedCount: number;
  draftInstalledKw: number;
  draftPlannedKw: number;
}

export interface ProjectListResult {
  items: ProjectListItem[];
  pagination: PaginationMeta;
  counts: ProjectCounts;
  capacity: ProjectCapacityTotals;
  businesses: ProjectBusinessOption[];
}

export interface ProjectImageWithAsset extends ProjectImageRow {
  media_asset: MediaAssetOption | null;
}

export interface ProjectEditorData {
  project: ProjectRow;
  images: ProjectImageWithAsset[];
  businesses: ProjectBusinessOption[];
  mediaAssets: MediaAssetOption[];
  nextDisplayOrder: number;
}

export interface ProjectNewFormData {
  businesses: ProjectBusinessOption[];
  mediaAssets: MediaAssetOption[];
  nextDisplayOrder: number;
}

const PROJECT_SELECT =
  "id, business_id, slug, title, category_label, project_status, location, capacity_type, capacity_value, capacity_unit, capacity_kw, summary, href, icon_name, cover_image_id, is_featured, display_order, status, is_placeholder, published_at, created_at, updated_at";

const PROJECT_IMAGE_SELECT =
  "id, project_id, media_asset_id, alt_text_override, caption, is_cover, display_order, created_at";

const APPROVED_IMAGE_MIMES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

async function listBusinessOptions(
  supabase: TypedSupabaseClient,
): Promise<ProjectBusinessOption[]> {
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, title, category_label, status")
    .order("display_order", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load business categories.");
  }

  return data ?? [];
}

async function listApprovedRasterMedia(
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

async function assertValidBusiness(
  supabase: TypedSupabaseClient,
  businessId: string,
): Promise<ProjectBusinessOption> {
  const { data, error } = await supabase
    .from("businesses")
    .select("id, slug, title, category_label, status")
    .eq("id", businessId)
    .maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Failed to validate business category.");
  }

  if (!data) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Selected business category does not exist.",
      fieldErrors: {
        business_id: ["Selected business category does not exist."],
      },
    });
  }

  return data;
}

async function assertUniqueSlug(
  supabase: TypedSupabaseClient,
  slug: string,
  excludeProjectId?: string,
): Promise<void> {
  let query = supabase.from("projects").select("id").eq("slug", slug);

  if (excludeProjectId) {
    query = query.neq("id", excludeProjectId);
  }

  const { data, error } = await query.maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Failed to verify project slug uniqueness.");
  }

  if (data) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `A project with slug "${slug}" already exists.`,
      fieldErrors: {
        slug: [`Slug "${slug}" is already in use.`],
      },
    });
  }
}

function resolveProjectPaths(businessSlug?: string | null): string[] {
  const paths = new Set<string>([PUBLIC_ROUTE_PATHS.home]);
  if (businessSlug) {
    paths.add(`/businesses/${businessSlug}`);
  } else {
    paths.add(PUBLIC_ROUTE_PATHS.solarPlant);
    paths.add(PUBLIC_ROUTE_PATHS.windMill);
    paths.add(PUBLIC_ROUTE_PATHS.powerSales);
  }
  return Array.from(paths);
}

export async function getProjectById(
  supabase: TypedSupabaseClient,
  projectId: string,
): Promise<ProjectRow> {
  const { data, error } = await supabase
    .from("projects")
    .select(PROJECT_SELECT)
    .eq("id", projectId)
    .single();

  if (error) {
    throw mapSupabaseError(error, "Project not found.");
  }

  return data;
}

export async function listProjects(
  supabase: TypedSupabaseClient,
  query: ProjectListQuery,
): Promise<ProjectListResult> {
  const { from, to } = getPaginationRange(query.page, query.pageSize);
  const sortColumn = resolveSortColumn(
    query.sortBy,
    PROJECT_SORT_FIELDS,
    "display_order",
  );
  const ascending = query.sortOrder === "asc";

  let listQuery = supabase
    .from("projects")
    .select(PROJECT_SELECT, { count: "exact" });

  if (query.businessId) {
    listQuery = listQuery.eq("business_id", query.businessId);
  }
  if (query.projectStatus) {
    listQuery = listQuery.eq("project_status", query.projectStatus);
  }
  if (query.capacityType) {
    listQuery = listQuery.eq("capacity_type", query.capacityType);
  }
  if (query.status) {
    listQuery = listQuery.eq("status", query.status);
  }
  if (query.isFeatured === "true") {
    listQuery = listQuery.eq("is_featured", true);
  } else if (query.isFeatured === "false") {
    listQuery = listQuery.eq("is_featured", false);
  }

  const term = sanitizeSearchTerm(query.search);
  if (term) {
    listQuery = listQuery.or(
      `title.ilike.%${term}%,slug.ilike.%${term}%,location.ilike.%${term}%,category_label.ilike.%${term}%`,
    );
  }

  const [listRes, businesses, allStatsRes, summaryViewRes] = await Promise.all([
    listQuery
      .order(sortColumn, { ascending, nullsFirst: false })
      .order("display_order", { ascending: true })
      .range(from, to),
    listBusinessOptions(supabase),
    supabase.from("projects").select("status, capacity_type, capacity_kw"),
    supabase
      .from("project_capacity_summary")
      .select(
        "capacity_type, project_count, verified_capacity_count, total_kw",
      ),
  ]);

  if (listRes.error) {
    throw mapSupabaseError(listRes.error, "Failed to load projects.");
  }
  if (allStatsRes.error) {
    throw mapSupabaseError(allStatsRes.error, "Failed to load project counts.");
  }
  if (summaryViewRes.error) {
    throw mapSupabaseError(
      summaryViewRes.error,
      "Failed to load capacity summary.",
    );
  }

  const rows = listRes.data ?? [];
  const totalFiltered = listRes.count ?? 0;

  const projectIds = rows.map((row) => row.id);
  const coverImageIds = Array.from(
    new Set(
      rows
        .map((row) => row.cover_image_id)
        .filter((id): id is string => typeof id === "string"),
    ),
  );

  const [mediaRes, galleryCountsRes] = await Promise.all([
    coverImageIds.length > 0
      ? supabase
          .from("media_assets")
          .select("id, public_url, alt_text")
          .in("id", coverImageIds)
      : Promise.resolve({ data: [], error: null }),
    projectIds.length > 0
      ? supabase
          .from("project_images")
          .select("project_id")
          .in("project_id", projectIds)
      : Promise.resolve({ data: [], error: null }),
  ]);

  if (mediaRes.error) {
    throw mapSupabaseError(
      mediaRes.error,
      "Failed to load project thumbnails.",
    );
  }
  if (galleryCountsRes.error) {
    throw mapSupabaseError(
      galleryCountsRes.error,
      "Failed to load project gallery counts.",
    );
  }

  const businessById = new Map(businesses.map((b) => [b.id, b]));
  const mediaById = new Map((mediaRes.data ?? []).map((m) => [m.id, m]));
  const galleryCountByProject = new Map<string, number>();

  for (const row of galleryCountsRes.data ?? []) {
    galleryCountByProject.set(
      row.project_id,
      (galleryCountByProject.get(row.project_id) ?? 0) + 1,
    );
  }

  const items: ProjectListItem[] = rows.map((row) => {
    const business = businessById.get(row.business_id);
    const cover = row.cover_image_id
      ? mediaById.get(row.cover_image_id)
      : undefined;

    return {
      ...row,
      business_slug: business?.slug ?? null,
      business_title: business?.title ?? null,
      cover_image_url: cover?.public_url ?? null,
      cover_image_alt: cover?.alt_text ?? null,
      gallery_count: galleryCountByProject.get(row.id) ?? 0,
    };
  });

  const counts: ProjectCounts = {
    total: 0,
    published: 0,
    draft: 0,
    archived: 0,
  };

  let draftInstalledKw = 0;
  let draftPlannedKw = 0;

  for (const row of allStatsRes.data ?? []) {
    counts.total += 1;
    if (row.status === "published") counts.published += 1;
    else if (row.status === "draft") counts.draft += 1;
    else if (row.status === "archived") counts.archived += 1;

    if (row.status === "draft" && typeof row.capacity_kw === "number") {
      if (row.capacity_type === "installed") {
        draftInstalledKw += row.capacity_kw;
      } else {
        draftPlannedKw += row.capacity_kw;
      }
    }
  }

  let publishedInstalledKw = 0;
  let publishedPlannedKw = 0;
  let publishedInstalledCount = 0;
  let publishedPlannedCount = 0;

  for (const row of summaryViewRes.data ?? []) {
    if (row.capacity_type === "installed") {
      publishedInstalledKw += Number(row.total_kw ?? 0);
      publishedInstalledCount += Number(row.project_count ?? 0);
    } else if (row.capacity_type === "planned") {
      publishedPlannedKw += Number(row.total_kw ?? 0);
      publishedPlannedCount += Number(row.project_count ?? 0);
    }
  }

  return {
    items,
    pagination: buildPaginationMeta(query.page, query.pageSize, totalFiltered),
    counts,
    capacity: {
      publishedInstalledKw,
      publishedPlannedKw,
      publishedInstalledCount,
      publishedPlannedCount,
      draftInstalledKw,
      draftPlannedKw,
    },
    businesses,
  };
}

export async function getProjectNewFormData(
  supabase: TypedSupabaseClient,
): Promise<ProjectNewFormData> {
  const [businesses, mediaAssets, maxOrderRes] = await Promise.all([
    listBusinessOptions(supabase),
    listApprovedRasterMedia(supabase),
    supabase
      .from("projects")
      .select("display_order")
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  if (maxOrderRes.error) {
    throw mapSupabaseError(
      maxOrderRes.error,
      "Failed to determine next project order.",
    );
  }

  return {
    businesses,
    mediaAssets,
    nextDisplayOrder: (maxOrderRes.data?.display_order ?? -1) + 1,
  };
}

export async function listProjectImages(
  supabase: TypedSupabaseClient,
  projectId: string,
): Promise<ProjectImageWithAsset[]> {
  await getProjectById(supabase, projectId);

  const { data: images, error } = await supabase
    .from("project_images")
    .select(PROJECT_IMAGE_SELECT)
    .eq("project_id", projectId)
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load project gallery images.");
  }

  const rows = images ?? [];
  const mediaIds = Array.from(new Set(rows.map((img) => img.media_asset_id)));

  if (mediaIds.length === 0) {
    return [];
  }

  const { data: mediaRows, error: mediaErr } = await supabase
    .from("media_assets")
    .select(MEDIA_ASSET_SELECT)
    .in("id", mediaIds);

  if (mediaErr) {
    throw mapSupabaseError(mediaErr, "Failed to load gallery media details.");
  }

  const mediaById = new Map((mediaRows ?? []).map((m) => [m.id, m]));

  return rows.map((img) => ({
    ...img,
    media_asset: mediaById.get(img.media_asset_id) ?? null,
  }));
}

export async function getProjectEditorData(
  supabase: TypedSupabaseClient,
  projectId: string,
): Promise<ProjectEditorData> {
  const [project, images, businesses, mediaAssets] = await Promise.all([
    getProjectById(supabase, projectId),
    listProjectImages(supabase, projectId),
    listBusinessOptions(supabase),
    listApprovedRasterMedia(supabase),
  ]);

  const maxOrder = images.reduce(
    (max, item) => Math.max(max, item.display_order),
    -1,
  );

  return {
    project,
    images,
    businesses,
    mediaAssets,
    nextDisplayOrder: maxOrder + 1,
  };
}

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

  // Only remove the join row in `project_images`; never delete shared `media_assets`.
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
