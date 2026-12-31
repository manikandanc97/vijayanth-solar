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
  ALLOWED_GROUPS_BY_BUSINESS,
  BUSINESS_ALLOWED_FIELDS,
  BUSINESS_FEATURE_ALLOWED_FIELDS,
  type BusinessFeatureCreateInput,
  type BusinessFeatureReorderInput,
  type BusinessFeatureUpdateInput,
  type BusinessUpdateInput,
  type FixedBusinessSlug,
} from "@/lib/validations/businesses";
import {
  assertApprovedMediaIds,
  MEDIA_ASSET_SELECT,
  type PageRow,
  type PageSectionRow,
  type RelatedFaqSummary,
  type RelatedProjectSummary,
} from "@/services/admin-pages.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type {
  Json,
  Tables,
  TablesInsert,
  TablesUpdate,
} from "@/types/database";

export type BusinessRow = Tables<"businesses">;
export type BusinessFeatureRow = Tables<"business_features">;

export interface BusinessListItem extends BusinessRow {
  feature_count: number;
  project_count: number;
  page_status: PageRow["status"] | null;
  page_route: string | null;
}

export interface BusinessEditorData {
  business: BusinessRow;
  page: PageRow;
  sections: PageSectionRow[];
  features: BusinessFeatureRow[];
  mediaAssets: MediaAssetOption[];
  projects: RelatedProjectSummary[];
  faqs: RelatedFaqSummary[];
}

const BUSINESS_SELECT =
  "id, slug, page_slug, title, short_title, category_label, summary, description, icon_name, image_id, cta_label, cta_href, display_order, is_visible, status, is_placeholder, created_at, updated_at";

const BUSINESS_FEATURE_SELECT =
  "id, business_id, feature_group, item_number, tag, label, title, subtitle, description, highlights, icon_name, image_id, display_order, is_visible, status, created_at, updated_at";

const PAGE_SELECT =
  "id, slug, route_path, title, hero_eyebrow, hero_heading, hero_heading_accent, hero_description, hero_image_id, breadcrumbs, seo_title, seo_description, canonical_path, og_image_id, no_index, status, is_placeholder, published_at, created_at, updated_at";

const PAGE_SECTION_SELECT =
  "id, page_id, section_key, eyebrow, heading, heading_accent, description, content, cta_label, cta_href, secondary_cta_label, secondary_cta_href, image_id, is_visible, display_order, status, is_placeholder, created_at, updated_at";

function resolveBusinessPaths(slug: string): string[] {
  return [PUBLIC_ROUTE_PATHS.home, `/businesses/${slug}`];
}

export async function listBusinesses(
  supabase: TypedSupabaseClient,
): Promise<BusinessListItem[]> {
  const [businessesRes, featuresRes, projectsRes, pagesRes] = await Promise.all(
    [
      supabase
        .from("businesses")
        .select(BUSINESS_SELECT)
        .in("slug", ["solar-plant", "wind-mill", "power-sales"])
        .order("display_order", { ascending: true }),
      supabase.from("business_features").select("business_id"),
      supabase.from("projects").select("business_id"),
      supabase
        .from("pages")
        .select("slug, status, route_path")
        .in("slug", ["solar-plant", "wind-mill", "power-sales"]),
    ],
  );

  if (businessesRes.error) {
    throw mapSupabaseError(businessesRes.error, "Failed to load businesses.");
  }
  if (featuresRes.error) {
    throw mapSupabaseError(
      featuresRes.error,
      "Failed to load business features.",
    );
  }
  if (projectsRes.error) {
    throw mapSupabaseError(
      projectsRes.error,
      "Failed to load business project counts.",
    );
  }
  if (pagesRes.error) {
    throw mapSupabaseError(pagesRes.error, "Failed to load business pages.");
  }

  const featureCounts = new Map<string, number>();
  for (const row of featuresRes.data ?? []) {
    featureCounts.set(
      row.business_id,
      (featureCounts.get(row.business_id) ?? 0) + 1,
    );
  }

  const projectCounts = new Map<string, number>();
  for (const row of projectsRes.data ?? []) {
    projectCounts.set(
      row.business_id,
      (projectCounts.get(row.business_id) ?? 0) + 1,
    );
  }

  const pageMap = new Map(
    (pagesRes.data ?? []).map((p) => [
      p.slug,
      { status: p.status, route_path: p.route_path },
    ]),
  );

  return (businessesRes.data ?? []).map((biz) => {
    const linkedPage = biz.page_slug ? pageMap.get(biz.page_slug) : undefined;
    return {
      ...biz,
      feature_count: featureCounts.get(biz.id) ?? 0,
      project_count: projectCounts.get(biz.id) ?? 0,
      page_status: linkedPage?.status ?? null,
      page_route: linkedPage?.route_path ?? `/businesses/${biz.slug}`,
    };
  });
}

export async function getBusinessBySlug(
  supabase: TypedSupabaseClient,
  slug: FixedBusinessSlug,
): Promise<BusinessRow> {
  const { data, error } = await supabase
    .from("businesses")
    .select(BUSINESS_SELECT)
    .eq("slug", slug)
    .single();

  if (error) {
    throw mapSupabaseError(error, `Business "${slug}" not found.`);
  }

  return data;
}

export async function getBusinessEditorDataBySlug(
  supabase: TypedSupabaseClient,
  slug: FixedBusinessSlug,
): Promise<BusinessEditorData> {
  const business = await getBusinessBySlug(supabase, slug);

  const [pageRes, featuresRes, mediaRes, projectsRes, faqsRes] =
    await Promise.all([
      supabase.from("pages").select(PAGE_SELECT).eq("slug", slug).single(),
      supabase
        .from("business_features")
        .select(BUSINESS_FEATURE_SELECT)
        .eq("business_id", business.id)
        .order("feature_group", { ascending: true })
        .order("display_order", { ascending: true }),
      supabase
        .from("media_assets")
        .select(MEDIA_ASSET_SELECT)
        .eq("is_public", true)
        .in("mime_type", [
          "image/jpeg",
          "image/png",
          "image/webp",
          "image/avif",
        ])
        .order("file_name", { ascending: true }),
      supabase
        .from("projects")
        .select(
          "id, slug, title, category_label, project_status, capacity_type, capacity_value, capacity_unit, capacity_kw, is_featured, status, is_placeholder",
        )
        .eq("business_id", business.id)
        .order("display_order", { ascending: true }),
      supabase
        .from("faqs")
        .select(
          "id, question, scope, display_order, is_visible, status, is_placeholder",
        )
        .or(`business_id.eq.${business.id},scope.eq.${slug}`)
        .order("display_order", { ascending: true }),
    ]);

  if (pageRes.error) {
    throw mapSupabaseError(pageRes.error, `Business page "${slug}" not found.`);
  }
  if (featuresRes.error) {
    throw mapSupabaseError(
      featuresRes.error,
      "Failed to load business features.",
    );
  }
  if (mediaRes.error) {
    throw mapSupabaseError(mediaRes.error, "Failed to load media assets.");
  }
  if (projectsRes.error) {
    throw mapSupabaseError(projectsRes.error, "Failed to load projects.");
  }
  if (faqsRes.error) {
    throw mapSupabaseError(faqsRes.error, "Failed to load FAQs.");
  }

  const { data: sections, error: sectionsErr } = await supabase
    .from("page_sections")
    .select(PAGE_SECTION_SELECT)
    .eq("page_id", pageRes.data.id)
    .order("display_order", { ascending: true })
    .order("section_key", { ascending: true });

  if (sectionsErr) {
    throw mapSupabaseError(sectionsErr, "Failed to load page sections.");
  }

  return {
    business,
    page: pageRes.data,
    sections: sections ?? [],
    features: featuresRes.data ?? [],
    mediaAssets: mediaRes.data ?? [],
    projects: projectsRes.data ?? [],
    faqs: faqsRes.data ?? [],
  };
}

export async function updateBusinessBySlug(
  ctx: AdminApiContext,
  slug: FixedBusinessSlug,
  input: BusinessUpdateInput,
): Promise<BusinessRow> {
  const existing = await getBusinessBySlug(ctx.supabase, slug);

  const patch = pickDefinedFields(
    input,
    BUSINESS_ALLOWED_FIELDS,
  ) as TablesUpdate<"businesses">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid business fields were provided to update.",
    });
  }

  const nextStatus = patch.status ?? existing.status;
  const nextPlaceholder = patch.is_placeholder ?? existing.is_placeholder;
  if (nextStatus === "published" && nextPlaceholder) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Placeholder businesses cannot be published. Verify content before publishing.",
      fieldErrors: {
        status: ["Placeholder businesses cannot be published."],
      },
    });
  }

  if (typeof patch.image_id === "string") {
    await assertApprovedMediaIds(ctx.supabase, [patch.image_id]);
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "businesses",
    recordId: existing.id,
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.businesses, PUBLIC_CACHE_TAGS.pages],
    revalidatePaths: resolveBusinessPaths(slug),
    errorMessage: "Failed to save business details.",
    execute: async () =>
      ctx.supabase
        .from("businesses")
        .update(patch)
        .eq("id", existing.id)
        .select(BUSINESS_SELECT)
        .single(),
  });
}

function assertAllowedFeatureGroup(
  slug: FixedBusinessSlug,
  group: BusinessFeatureCreateInput["feature_group"],
) {
  const allowed = ALLOWED_GROUPS_BY_BUSINESS[slug];
  if (!allowed.includes(group)) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: `Feature group "${group}" is not supported for ${slug}.`,
      fieldErrors: {
        feature_group: [`Allowed groups: ${allowed.join(", ")}.`],
      },
    });
  }
}

export async function createBusinessFeature(
  ctx: AdminApiContext,
  slug: FixedBusinessSlug,
  input: BusinessFeatureCreateInput,
): Promise<BusinessFeatureRow> {
  const business = await getBusinessBySlug(ctx.supabase, slug);
  assertAllowedFeatureGroup(slug, input.feature_group);

  if (typeof input.image_id === "string") {
    await assertApprovedMediaIds(ctx.supabase, [input.image_id]);
  }

  let displayOrder = input.display_order;
  if (displayOrder === undefined) {
    const { data: last } = await ctx.supabase
      .from("business_features")
      .select("display_order")
      .eq("business_id", business.id)
      .eq("feature_group", input.feature_group)
      .order("display_order", { ascending: false })
      .limit(1)
      .maybeSingle();
    displayOrder = (last?.display_order ?? 0) + 1;
  }

  const row: TablesInsert<"business_features"> = {
    business_id: business.id,
    feature_group: input.feature_group,
    item_number: input.item_number ?? null,
    tag: input.tag ?? null,
    label: input.label ?? null,
    title: input.title,
    subtitle: input.subtitle ?? null,
    description: input.description,
    highlights: input.highlights as unknown as NonNullable<Json>,
    icon_name: input.icon_name ?? null,
    image_id: input.image_id ?? null,
    display_order: displayOrder,
    is_visible: input.is_visible,
    status: input.status,
  };

  return runSafeMutation({
    ctx,
    action: "create",
    tableName: "business_features",
    getRecordId: (result) => result.id,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.businesses],
    revalidatePaths: resolveBusinessPaths(slug),
    errorMessage: "Failed to add business feature.",
    execute: async () =>
      ctx.supabase
        .from("business_features")
        .insert(row)
        .select(BUSINESS_FEATURE_SELECT)
        .single(),
  });
}

export async function updateBusinessFeature(
  ctx: AdminApiContext,
  slug: FixedBusinessSlug,
  featureId: string,
  input: BusinessFeatureUpdateInput,
): Promise<BusinessFeatureRow> {
  const business = await getBusinessBySlug(ctx.supabase, slug);

  // Ownership check: feature must belong to the requested business
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("business_features")
    .select(BUSINESS_FEATURE_SELECT)
    .eq("id", featureId)
    .eq("business_id", business.id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load business feature.");
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Feature not found for the specified business.",
    });
  }

  const patch = pickDefinedFields(
    input,
    BUSINESS_FEATURE_ALLOWED_FIELDS,
  ) as TablesUpdate<"business_features">;

  if (Object.keys(patch).length === 0) {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "No valid feature fields were provided to update.",
    });
  }

  if (typeof patch.image_id === "string") {
    await assertApprovedMediaIds(ctx.supabase, [patch.image_id]);
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "business_features",
    recordId: featureId,
    oldData: existing as unknown as Json,
    getNewData: (result) => result as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.businesses],
    revalidatePaths: resolveBusinessPaths(slug),
    errorMessage: "Failed to save business feature.",
    execute: async () =>
      ctx.supabase
        .from("business_features")
        .update(patch)
        .eq("id", featureId)
        .eq("business_id", business.id)
        .select(BUSINESS_FEATURE_SELECT)
        .single(),
  });
}

export async function deleteBusinessFeature(
  ctx: AdminApiContext,
  slug: FixedBusinessSlug,
  featureId: string,
): Promise<{ id: string }> {
  const business = await getBusinessBySlug(ctx.supabase, slug);

  // Ownership check
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("business_features")
    .select(BUSINESS_FEATURE_SELECT)
    .eq("id", featureId)
    .eq("business_id", business.id)
    .maybeSingle();

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load business feature.");
  }

  if (!existing) {
    throw new ApiError({
      status: 404,
      code: "NOT_FOUND",
      message: "Feature not found for the specified business.",
    });
  }

  return runSafeMutation({
    ctx,
    action: "delete",
    tableName: "business_features",
    recordId: featureId,
    oldData: existing as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.businesses],
    revalidatePaths: resolveBusinessPaths(slug),
    errorMessage: "Failed to delete business feature.",
    execute: async () => {
      const { error } = await ctx.supabase
        .from("business_features")
        .delete()
        .eq("id", featureId)
        .eq("business_id", business.id);
      return { data: { id: featureId }, error };
    },
  });
}

export async function reorderBusinessFeatures(
  ctx: AdminApiContext,
  slug: FixedBusinessSlug,
  input: BusinessFeatureReorderInput,
): Promise<BusinessFeatureRow[]> {
  const business = await getBusinessBySlug(ctx.supabase, slug);
  assertAllowedFeatureGroup(slug, input.feature_group);

  // Verify every ID belongs to this business and feature group
  const { data: existing, error: fetchError } = await ctx.supabase
    .from("business_features")
    .select(BUSINESS_FEATURE_SELECT)
    .eq("business_id", business.id)
    .eq("feature_group", input.feature_group)
    .order("display_order", { ascending: true });

  if (fetchError) {
    throw mapSupabaseError(fetchError, "Failed to load business features.");
  }

  const existingIds = new Set((existing ?? []).map((r) => r.id));
  const uniqueRequested = new Set(input.ordered_ids);
  if (
    uniqueRequested.size !== input.ordered_ids.length ||
    input.ordered_ids.length !== existingIds.size ||
    !input.ordered_ids.every((id) => existingIds.has(id))
  ) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message:
        "Reorder list must include every feature belonging to this group exactly once.",
    });
  }

  return runSafeMutation({
    ctx,
    action: "update",
    tableName: "business_features",
    recordId: business.id,
    oldData: {
      feature_group: input.feature_group,
      ordered_ids: (existing ?? []).map((r) => r.id),
    } as unknown as Json,
    getNewData: () =>
      ({
        feature_group: input.feature_group,
        ordered_ids: input.ordered_ids,
      }) as unknown as Json,
    revalidateTags: [PUBLIC_CACHE_TAGS.businesses],
    revalidatePaths: resolveBusinessPaths(slug),
    errorMessage: "Failed to reorder business features.",
    execute: async () => {
      for (let i = 0; i < input.ordered_ids.length; i += 1) {
        const id = input.ordered_ids[i]!;
        const { error } = await ctx.supabase
          .from("business_features")
          .update({
            display_order: i + 1,
            item_number: String(i + 1).padStart(2, "0"),
          })
          .eq("id", id)
          .eq("business_id", business.id)
          .eq("feature_group", input.feature_group);
        if (error) {
          return { data: null, error };
        }
      }

      return ctx.supabase
        .from("business_features")
        .select(BUSINESS_FEATURE_SELECT)
        .eq("business_id", business.id)
        .eq("feature_group", input.feature_group)
        .order("display_order", { ascending: true });
    },
  });
}
