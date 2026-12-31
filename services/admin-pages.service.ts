import {
  ApiError,
  mapSupabaseError,
  PUBLIC_CACHE_TAGS,
  PUBLIC_ROUTE_PATHS,
  runSafeMutation,
  type AdminApiContext,
  type TypedSupabaseClient,
} from "@/lib/api";
import { pickDefinedFields } from "@/lib/validations/api";
import {
  PAGE_ALLOWED_FIELDS,
  PAGE_SECTION_ALLOWED_FIELDS,
  validateSectionContent,
  type PageSectionUpdateInput,
  type PageUpdateInput,
} from "@/lib/validations/pages";
import { isApprovedImageMimeType } from "@/lib/validations/settings";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { Json, Tables, TablesUpdate } from "@/types/database";

export type PageRow = Tables<"pages">;
export type PageSectionRow = Tables<"page_sections">;

export interface RelatedBusinessSummary {
  id: string;
  slug: string;
  title: string;
  category_label: string;
  status: Tables<"businesses">["status"];
  is_visible: boolean;
  is_placeholder: boolean;
  display_order: number;
}

export interface RelatedProjectSummary {
  id: string;
  slug: string;
  title: string;
  category_label: string;
  project_status: Tables<"projects">["project_status"];
  capacity_type: Tables<"projects">["capacity_type"];
  capacity_value: number | null;
  capacity_unit: Tables<"projects">["capacity_unit"];
  capacity_kw: number | null;
  is_featured: boolean;
  status: Tables<"projects">["status"];
  is_placeholder: boolean;
}

export interface RelatedBlogSummary {
  id: string;
  slug: string;
  title: string;
  is_featured: boolean;
  status: Tables<"blogs">["status"];
  is_placeholder: boolean;
  published_at: string | null;
}

export interface RelatedReviewSummary {
  id: string;
  reviewer_name: string;
  rating: number | null;
  source_label: string;
  is_verified: boolean;
  is_placeholder: boolean;
  is_visible: boolean;
  status: Tables<"reviews">["status"];
}

export interface RelatedFaqSummary {
  id: string;
  question: string;
  scope: Tables<"faqs">["scope"];
  display_order: number;
  is_visible: boolean;
  status: Tables<"faqs">["status"];
  is_placeholder: boolean;
}

export interface CapacitySummaryTotals {
  publishedInstalledKw: number;
  publishedPlannedKw: number;
  draftInstalledKw: number;
  draftPlannedKw: number;
  publishedCount: number;
  draftCount: number;
}

export interface PageRelatedRecords {
  businesses: RelatedBusinessSummary[];
  projects: RelatedProjectSummary[];
  capacity: CapacitySummaryTotals;
  blogs: RelatedBlogSummary[];
  reviews: RelatedReviewSummary[];
  faqs: RelatedFaqSummary[];
}

export interface PageEditorData {
  page: PageRow;
  sections: PageSectionRow[];
  mediaAssets: MediaAssetOption[];
  related: PageRelatedRecords;
}

const PAGE_SELECT =
  "id, slug, route_path, title, hero_eyebrow, hero_heading, hero_heading_accent, hero_description, hero_image_id, breadcrumbs, seo_title, seo_description, canonical_path, og_image_id, no_index, status, is_placeholder, published_at, created_at, updated_at";

const PAGE_SECTION_SELECT =
  "id, page_id, section_key, eyebrow, heading, heading_accent, description, content, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_id, is_visible, display_order, status, is_placeholder, created_at, updated_at";

export const MEDIA_ASSET_SELECT =
  "id, bucket_id, storage_path, public_url, file_name, alt_text, mime_type, width, height, is_illustrative, is_public";

export interface SiteSettingsReference {
  phone: string | null;
  email: string | null;
  whatsapp_number: string | null;
  address: string | null;
  working_hours: string | null;
  map_title: string | null;
  map_description: string | null;
  map_status_label: string | null;
  map_directions_url: string | null;
  map_latitude: number | null;
  map_longitude: number | null;
  is_verified: boolean;
}

export async function getSiteSettingsReference(
  supabase: TypedSupabaseClient,
): Promise<SiteSettingsReference | null> {
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      "phone, email, whatsapp_number, address, working_hours, map_title, map_description, map_status_label, map_directions_url, map_latitude, map_longitude, is_verified",
    )
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Failed to load site settings reference.");
  }

  return data;
}

function resolveRoutePathForPage(page: Pick<PageRow, "route_path">): string[] {
  const paths = new Set<string>([page.route_path]);
  if (page.route_path === "/") {
    paths.add(PUBLIC_ROUTE_PATHS.home);
  }
  return Array.from(paths);
}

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

  for (const row of data ?? []) {
    byId.set(row.id, { id: row.id, public_url: row.public_url });
  }

  for (const id of uniqueIds) {
    const asset = (data ?? []).find((item) => item.id === id);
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

export async function getPageById(
  supabase: TypedSupabaseClient,
  pageId: string,
): Promise<PageRow> {
  const { data, error } = await supabase
    .from("pages")
    .select(PAGE_SELECT)
    .eq("id", pageId)
    .single();

  if (error) {
    throw mapSupabaseError(error, "Page not found.");
  }

  return data;
}

export async function getPageBySlug(
  supabase: TypedSupabaseClient,
  slug: string,
): Promise<PageRow> {
  const { data, error } = await supabase
    .from("pages")
    .select(PAGE_SELECT)
    .eq("slug", slug)
    .single();

  if (error) {
    throw mapSupabaseError(error, `Page "${slug}" not found.`);
  }

  return data;
}

export async function getPageSections(
  supabase: TypedSupabaseClient,
  pageId: string,
): Promise<PageSectionRow[]> {
  // Confirm page exists so invalid IDs return 404 instead of empty array
  await getPageById(supabase, pageId);

  const { data, error } = await supabase
    .from("page_sections")
    .select(PAGE_SECTION_SELECT)
    .eq("page_id", pageId)
    .order("display_order", { ascending: true })
    .order("section_key", { ascending: true });

  if (error) {
    throw mapSupabaseError(error, "Failed to load page sections.");
  }

  return data ?? [];
}

async function getRelatedRecordsForPage(
  supabase: TypedSupabaseClient,
  page: PageRow,
): Promise<PageRelatedRecords> {
  const faqScope =
    page.slug === "home" || page.slug === "contact" ? page.slug : null;

  const [
    businessesResult,
    projectsResult,
    capacityViewResult,
    blogsResult,
    reviewsResult,
    faqsResult,
  ] = await Promise.all([
    supabase
      .from("businesses")
      .select(
        "id, slug, title, category_label, status, is_visible, is_placeholder, display_order",
      )
      .order("display_order", { ascending: true }),
    supabase
      .from("projects")
      .select(
        "id, slug, title, category_label, project_status, capacity_type, capacity_value, capacity_unit, capacity_kw, is_featured, status, is_placeholder",
      )
      .order("display_order", { ascending: true }),
    supabase.from("project_capacity_summary").select("*").maybeSingle(),
    supabase
      .from("blogs")
      .select(
        "id, slug, title, is_featured, status, is_placeholder, published_at",
      )
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(10),
    supabase
      .from("reviews")
      .select(
        "id, reviewer_name, rating, source_label, is_verified, is_placeholder, is_visible, status",
      )
      .order("display_order", { ascending: true }),
    faqScope
      ? supabase
          .from("faqs")
          .select(
            "id, question, scope, display_order, is_visible, status, is_placeholder",
          )
          .or(`page_id.eq.${page.id},scope.eq.${faqScope}`)
          .order("display_order", { ascending: true })
      : supabase
          .from("faqs")
          .select(
            "id, question, scope, display_order, is_visible, status, is_placeholder",
          )
          .eq("page_id", page.id)
          .order("display_order", { ascending: true }),
  ]);

  if (businessesResult.error) {
    throw mapSupabaseError(
      businessesResult.error,
      "Failed to load linked businesses.",
    );
  }
  if (projectsResult.error) {
    throw mapSupabaseError(
      projectsResult.error,
      "Failed to load linked projects.",
    );
  }
  if (blogsResult.error) {
    throw mapSupabaseError(blogsResult.error, "Failed to load linked blogs.");
  }
  if (reviewsResult.error) {
    throw mapSupabaseError(
      reviewsResult.error,
      "Failed to load linked reviews.",
    );
  }
  if (faqsResult.error) {
    throw mapSupabaseError(faqsResult.error, "Failed to load linked FAQs.");
  }

  const projects = projectsResult.data ?? [];
  const capRow = capacityViewResult.data as {
    total_installed_kw?: number | null;
    total_planned_kw?: number | null;
    installed_project_count?: number | null;
    planned_project_count?: number | null;
  } | null;

  let draftInstalledKw = 0;
  let draftPlannedKw = 0;
  let draftCount = 0;
  let publishedCount = 0;

  for (const project of projects) {
    const kw = Number(project.capacity_kw ?? 0);
    if (project.status === "published") {
      publishedCount += 1;
    } else if (project.status === "draft") {
      draftCount += 1;
      if (project.capacity_type === "installed") {
        draftInstalledKw += kw;
      } else {
        draftPlannedKw += kw;
      }
    }
  }

  return {
    businesses: businessesResult.data ?? [],
    projects,
    capacity: {
      publishedInstalledKw: Number(capRow?.total_installed_kw ?? 0),
      publishedPlannedKw: Number(capRow?.total_planned_kw ?? 0),
      draftInstalledKw,
      draftPlannedKw,
      publishedCount,
      draftCount,
    },
    blogs: blogsResult.data ?? [],
    reviews: reviewsResult.data ?? [],
    faqs: faqsResult.data ?? [],
  };
}

export async function getPageEditorDataBySlug(
  supabase: TypedSupabaseClient,
  slug: string,
): Promise<PageEditorData> {
  const page = await getPageBySlug(supabase, slug);

  const [sectionsResult, mediaResult, related] = await Promise.all([
    supabase
      .from("page_sections")
      .select(PAGE_SECTION_SELECT)
      .eq("page_id", page.id)
      .order("display_order", { ascending: true })
      .order("section_key", { ascending: true }),
    supabase
      .from("media_assets")
      .select(MEDIA_ASSET_SELECT)
      .eq("is_public", true)
      .in("mime_type", ["image/jpeg", "image/png", "image/webp", "image/avif"])
      .order("file_name", { ascending: true }),
    getRelatedRecordsForPage(supabase, page),
  ]);

  if (sectionsResult.error) {
    throw mapSupabaseError(
      sectionsResult.error,
      "Failed to load page sections.",
    );
  }
  if (mediaResult.error) {
    throw mapSupabaseError(
      mediaResult.error,
      "Failed to load approved media assets.",
    );
  }

  return {
    page,
    sections: sectionsResult.data ?? [],
    mediaAssets: mediaResult.data ?? [],
    related,
  };
}

export async function updatePage(
  ctx: AdminApiContext,
  pageId: string,
  input: PageUpdateInput,
): Promise<PageRow> {
  const existing = await getPageById(ctx.supabase, pageId);

  const patch = pickDefinedFields(
    input,
    PAGE_ALLOWED_FIELDS,
  ) as TablesUpdate<"pages">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid page fields were provided to update.",
    });
  }

  const nextStatus = patch.status ?? existing.status;
  const nextPlaceholder = patch.is_placeholder ?? existing.is_placeholder;
  if (nextStatus === "published" && nextPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder pages cannot be published. Verify content before publishing.",
      fieldErrors: {
        status: ["Placeholder pages cannot be published."],
      },
    });
  }

  const mediaIdsToValidate: string[] = [];
  if (typeof patch.hero_image_id === "string") {
    mediaIdsToValidate.push(patch.hero_image_id);
  }
  if (typeof patch.og_image_id === "string") {
    mediaIdsToValidate.push(patch.og_image_id);
  }
  await assertApprovedMediaIds(ctx.supabase, mediaIdsToValidate);

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "pages",
    recordId: pageId,
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.pages],
    revalidatePaths: resolveRoutePathForPage(existing),
    errorMessage: "Failed to save page details.",
    execute: async () =>
      ctx.supabase
        .from("pages")
        .update(patch)
        .eq("id", pageId)
        .select(PAGE_SELECT)
        .single(),
  });
}

export async function updatePageSection(
  ctx: AdminApiContext,
  pageId: string,
  sectionId: string,
  input: PageSectionUpdateInput,
): Promise<PageSectionRow> {
  // Confirm page exists and get route path for cache invalidation
  const page = await getPageById(ctx.supabase, pageId);

  // Enforce page -> section ownership check
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("page_sections")
    .select(PAGE_SECTION_SELECT)
    .eq("id", sectionId)
    .eq("page_id", pageId)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load page section.");
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Section not found for the specified page.",
    });
  }

  const patch = pickDefinedFields(
    input,
    PAGE_SECTION_ALLOWED_FIELDS,
  ) as TablesUpdate<"page_sections">;

  const nextStatus = patch.status ?? existing.status;
  const nextPlaceholder = patch.is_placeholder ?? existing.is_placeholder;
  if (nextStatus === "published" && nextPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder sections cannot be published. Verify content before publishing.",
      fieldErrors: {
        status: ["Placeholder sections cannot be published."],
      },
    });
  }

  const mediaIdsToValidate: string[] = [];
  if (typeof patch.image_id === "string") {
    mediaIdsToValidate.push(patch.image_id);
  }

  if (input.content !== undefined) {
    const existingContent =
      existing.content &&
      typeof existing.content === "object" &&
      !Array.isArray(existing.content)
        ? (existing.content as Record<string, unknown>)
        : {};

    const mergedContent: Record<string, unknown> = {
      ...existingContent,
      ...input.content,
    };

    const validated = validateSectionContent(
      existing.section_key,
      mergedContent,
      page.slug,
    );
    if (!validated.ok) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Section content validation failed.",
        fieldErrors: validated.fieldErrors,
      });
    }

    const nextContent = { ...validated.data };

    // Validate optional nested media IDs and keep src URLs in sync
    if (existing.section_key === "about_preview") {
      if (typeof nextContent.secondaryImageId === "string") {
        mediaIdsToValidate.push(nextContent.secondaryImageId);
      }
      if (typeof nextContent.supportingImageId === "string") {
        mediaIdsToValidate.push(nextContent.supportingImageId);
      }

      const mediaMap = await assertApprovedMediaIds(
        ctx.supabase,
        mediaIdsToValidate,
      );

      if (typeof nextContent.secondaryImageId === "string") {
        const asset = mediaMap.get(nextContent.secondaryImageId);
        if (asset?.public_url) {
          nextContent.secondaryImageSrc = asset.public_url;
        }
      } else if (nextContent.secondaryImageId === null) {
        nextContent.secondaryImageSrc = null;
      }

      if (typeof nextContent.supportingImageId === "string") {
        const asset = mediaMap.get(nextContent.supportingImageId);
        if (asset?.public_url) {
          nextContent.supportingImageSrc = asset.public_url;
        }
      } else if (nextContent.supportingImageId === null) {
        nextContent.supportingImageSrc = null;
      }
    } else if (page.slug === "about" && existing.section_key === "story") {
      if (typeof nextContent.secondaryImageId === "string") {
        mediaIdsToValidate.push(nextContent.secondaryImageId);
      }
      const mediaMap = await assertApprovedMediaIds(
        ctx.supabase,
        mediaIdsToValidate,
      );
      if (typeof nextContent.secondaryImageId === "string") {
        const asset = mediaMap.get(nextContent.secondaryImageId);
        if (asset?.public_url) {
          nextContent.secondaryImageSrc = asset.public_url;
        }
      } else if (nextContent.secondaryImageId === null) {
        nextContent.secondaryImageSrc = null;
      }
    } else if (page.slug === "about" && existing.section_key === "portfolio") {
      const items = Array.isArray(nextContent.items)
        ? (nextContent.items as Array<Record<string, unknown>>)
        : [];
      for (const item of items) {
        if (typeof item.imageId === "string") {
          mediaIdsToValidate.push(item.imageId);
        }
      }
      const mediaMap = await assertApprovedMediaIds(
        ctx.supabase,
        mediaIdsToValidate,
      );
      nextContent.items = items.map((item) => {
        if (typeof item.imageId === "string") {
          const asset = mediaMap.get(item.imageId);
          const imageObj =
            item.image &&
            typeof item.image === "object" &&
            !Array.isArray(item.image)
              ? (item.image as Record<string, unknown>)
              : {};
          if (asset?.public_url) {
            return {
              ...item,
              image: { ...imageObj, src: asset.public_url },
            };
          }
        }
        return item;
      });
    } else if (mediaIdsToValidate.length > 0) {
      await assertApprovedMediaIds(ctx.supabase, mediaIdsToValidate);
    }

    patch.content = nextContent as NonNullable<Json>;
  } else if (mediaIdsToValidate.length > 0) {
    await assertApprovedMediaIds(ctx.supabase, mediaIdsToValidate);
  }

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid section fields were provided to update.",
    });
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "page_sections",
    recordId: sectionId,
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.pages],
    revalidatePaths: resolveRoutePathForPage(page),
    errorMessage: "Failed to save section changes.",
    execute: async () =>
      ctx.supabase
        .from("page_sections")
        .update(patch)
        .eq("id", sectionId)
        .eq("page_id", pageId)
        .select(PAGE_SECTION_SELECT)
        .single(),
  });
}
