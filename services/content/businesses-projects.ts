import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import {
  getDemoFeaturedProjects,
  getDemoProjectsByCategory,
  isDemoPreviewEnabled,
} from "@/lib/demo/sample-projects";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  BusinessCategory,
  BusinessSlug,
  CapacityUnit,
  ProjectCapacityType,
  ProjectRecord,
} from "@/types/content";
import {
  mapBusinessIcon,
  mapCategoryToDbBusinessSlugs,
  mapDbBusinessSlugToCategory,
  toMediaAsset,
  type BusinessFeatureRow,
  type BusinessRow,
  type MediaJoin,
  type ProjectRow,
} from "./shared";

export async function getBusinessCategories(): Promise<BusinessCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.businesses, PUBLIC_CACHE_TAGS.media);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("businesses")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error("[public-content] Failed to load businesses:", error.message);
    return [];
  }

  return (data ?? []).map((row: BusinessRow) => ({
    id: row.id,
    slug: mapDbBusinessSlugToCategory(row.slug),
    title: row.title,
    shortTitle: row.short_title,
    summary: row.summary,
    icon: mapBusinessIcon(row.icon_name),
    order: row.display_order,
    published: row.status === "published",
    isPlaceholder: row.is_placeholder,
  }));
}

export async function fetchPublishedBusinessesWithImages(): Promise<
  Array<BusinessRow & { image: MediaJoin }>
> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.businesses, PUBLIC_CACHE_TAGS.media);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("businesses")
    .select(
      `
      *,
      image:media_assets!businesses_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      "[public-content] Failed to load businesses with images:",
      error.message,
    );
    return [];
  }

  return (data ?? []) as Array<BusinessRow & { image: MediaJoin }>;
}

export async function fetchPublishedBusinessFeatures(
  businessSlug: string,
): Promise<{
  business: (BusinessRow & { image: MediaJoin }) | null;
  features: Array<BusinessFeatureRow & { image: MediaJoin }>;
}> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.businesses, PUBLIC_CACHE_TAGS.media);

  const supabase = createPublicClient();
  const { data: biz, error: bizError } = await supabase
    .from("businesses")
    .select(
      `
      *,
      image:media_assets!businesses_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("slug", businessSlug)
    .maybeSingle();

  if (bizError || !biz) {
    if (bizError) {
      console.error(
        `[public-content] Failed to load business "${businessSlug}":`,
        bizError.message,
      );
    }
    return { business: null, features: [] };
  }

  const { data: features, error: featError } = await supabase
    .from("business_features")
    .select(
      `
      *,
      image:media_assets!business_features_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("business_id", biz.id)
    .order("display_order", { ascending: true });

  if (featError) {
    console.error(
      `[public-content] Failed to load business_features for "${businessSlug}":`,
      featError.message,
    );
    return {
      business: biz as BusinessRow & { image: MediaJoin },
      features: [],
    };
  }

  return {
    business: biz as BusinessRow & { image: MediaJoin },
    features: (features ?? []) as Array<
      BusinessFeatureRow & { image: MediaJoin }
    >,
  };
}

function mapProjectRow(
  row: ProjectRow & {
    business: { slug: string } | null;
    cover_image: MediaJoin;
  },
): ProjectRecord {
  const category = mapDbBusinessSlugToCategory(row.business?.slug ?? "");
  const unit = row.capacity_unit as CapacityUnit;
  const formattedCap = `${Number(row.capacity_value)} ${unit}`;
  const coverImage = toMediaAsset(row.cover_image, row.title);

  return {
    id: row.id,
    slug: row.slug,
    order: row.display_order,
    title: row.title,
    category,
    categoryLabel: row.category_label,
    status: row.project_status,
    location: row.location,
    capacityType: row.capacity_type as ProjectCapacityType,
    capacityValue: Number(row.capacity_value),
    capacityLabel: formattedCap,
    capacityUnit: unit,
    summary: row.summary,
    href: row.href ?? `/businesses/${row.business?.slug ?? "solar-plant"}`,
    icon: row.icon_name === "wind" ? "wind" : "solar",
    featured: row.is_featured,
    published: row.status === "published",
    isPlaceholder: row.is_placeholder,
    imageSrc: coverImage?.src ?? "",
    imageAlt: coverImage?.alt ?? row.title,
    isIllustrativeImage: coverImage?.isIllustrative ?? true,
  };
}

export async function getProjects(): Promise<ProjectRecord[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.projects,
    PUBLIC_CACHE_TAGS.businesses,
    PUBLIC_CACHE_TAGS.media,
  );

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("projects")
    .select(
      `
      *,
      business:businesses!projects_business_id_fkey(slug),
      cover_image:media_assets!projects_cover_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .order("display_order", { ascending: true });

  if (error) {
    console.error("[public-content] Failed to load projects:", error.message);
    return [];
  }

  return (data ?? []).map((row) =>
    mapProjectRow(
      row as ProjectRow & {
        business: { slug: string } | null;
        cover_image: MediaJoin;
      },
    ),
  );
}

export async function getFeaturedProjects(): Promise<ProjectRecord[]> {
  const projects = await getProjects();
  const published = projects
    .filter((item) => item.featured)
    .sort((a, b) => a.order - b.order);

  if (published.length === 0 && isDemoPreviewEnabled()) {
    return getDemoFeaturedProjects();
  }

  return published;
}

export async function getProjectsByCategory(
  category: BusinessSlug,
): Promise<ProjectRecord[]> {
  const dbSlugs = mapCategoryToDbBusinessSlugs(category);
  const projects = await getProjects();
  const published = projects
    .filter(
      (item) =>
        item.category === category ||
        dbSlugs.some((slug) => item.href.includes(slug)),
    )
    .sort((a, b) => a.order - b.order);

  if (published.length === 0 && isDemoPreviewEnabled()) {
    return getDemoProjectsByCategory(category);
  }

  return published;
}
