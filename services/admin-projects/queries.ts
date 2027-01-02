import {
  buildPaginationMeta,
  getPaginationRange,
  mapSupabaseError,
  resolveSortColumn,
  sanitizeSearchTerm,
  type TypedSupabaseClient,
} from "@/lib/api";
import {
  PROJECT_SORT_FIELDS,
  type ProjectListQuery,
} from "@/lib/validations/projects";
import {
  listApprovedRasterMedia,
  MEDIA_ASSET_SELECT,
} from "@/services/admin-media-checks";
import {
  listBusinessOptions,
  PROJECT_IMAGE_SELECT,
  PROJECT_SELECT,
  type ProjectCounts,
  type ProjectEditorData,
  type ProjectImageWithAsset,
  type ProjectListItem,
  type ProjectListResult,
  type ProjectNewFormData,
  type ProjectRow,
} from "./shared";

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
