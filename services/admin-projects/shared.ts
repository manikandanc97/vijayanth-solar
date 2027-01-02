import {
  ApiError,
  PUBLIC_ROUTE_PATHS,
  mapSupabaseError,
  type PaginationMeta,
  type TypedSupabaseClient,
} from "@/lib/api";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { Tables } from "@/types/database";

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

export const PROJECT_SELECT =
  "id, business_id, slug, title, category_label, project_status, location, capacity_type, capacity_value, capacity_unit, capacity_kw, summary, href, icon_name, cover_image_id, is_featured, display_order, status, is_placeholder, published_at, created_at, updated_at";

export const PROJECT_IMAGE_SELECT =
  "id, project_id, media_asset_id, alt_text_override, caption, is_cover, display_order, created_at";

export async function listBusinessOptions(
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

export async function assertValidBusiness(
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

export async function assertUniqueSlug(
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

export function resolveProjectPaths(businessSlug?: string | null): string[] {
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
