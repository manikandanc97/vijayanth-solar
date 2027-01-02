import {
  ApiError,
  mapSupabaseError,
  type PaginationMeta,
  type TypedSupabaseClient,
} from "@/lib/api";
import { blogContentBlocksSchema } from "@/lib/validations/blogs";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { BlogContentBlock } from "@/types/content";
import type { Json, Tables } from "@/types/database";

export type BlogRow = Tables<"blogs">;
export type BlogCategoryRow = Tables<"blog_categories">;

export interface BlogCategoryWithCount extends BlogCategoryRow {
  article_count: number;
}

export interface BlogListItem extends BlogRow {
  category_name: string | null;
  category_slug: string | null;
  category_is_visible: boolean;
  cover_image_url: string | null;
  cover_image_alt: string | null;
  word_count: number;
}

export interface BlogCounts {
  total: number;
  published: number;
  draft: number;
  archived: number;
}

export interface BlogListResult {
  items: BlogListItem[];
  pagination: PaginationMeta;
  counts: BlogCounts;
  categories: BlogCategoryWithCount[];
}

export interface BlogNewFormData {
  categories: BlogCategoryWithCount[];
  mediaAssets: MediaAssetOption[];
}

export interface BlogEditorData {
  blog: BlogRow;
  blocks: BlogContentBlock[];
  wordCount: number;
  categories: BlogCategoryWithCount[];
  mediaAssets: MediaAssetOption[];
}

export const BLOG_SELECT =
  "id, category_id, author_id, slug, title, excerpt, content_blocks, reading_time_minutes, cover_image_id, hero_image_id, seo_title, seo_description, is_featured, is_placeholder, status, published_at, created_at, updated_at";

export const BLOG_CATEGORY_SELECT =
  "id, slug, name, description, display_order, is_visible, created_at, updated_at";

export function parseStoredBlocks(raw: Json): BlogContentBlock[] {
  const parsed = blogContentBlocksSchema.safeParse(raw);
  if (parsed.success) {
    return parsed.data;
  }
  return [];
}

export async function assertValidCategory(
  supabase: TypedSupabaseClient,
  categoryId: string,
): Promise<BlogCategoryRow> {
  const { data, error } = await supabase
    .from("blog_categories")
    .select(BLOG_CATEGORY_SELECT)
    .eq("id", categoryId)
    .maybeSingle();

  if (error) {
    throw mapSupabaseError(error, "Failed to validate blog category.");
  }

  if (!data) {
    throw new ApiError({
      status: 400,
      code: "VALIDATION_ERROR",
      message: "Selected blog category does not exist.",
      fieldErrors: {
        category_id: ["Selected blog category does not exist."],
      },
    });
  }

  return data;
}

export async function assertUniqueBlogSlug(
  supabase: TypedSupabaseClient,
  slug: string,
  excludeBlogId?: string,
): Promise<void> {
  let query = supabase.from("blogs").select("id").eq("slug", slug);
  if (excludeBlogId) {
    query = query.neq("id", excludeBlogId);
  }
  const { data, error } = await query.maybeSingle();
  if (error) {
    throw mapSupabaseError(error, "Failed to verify slug uniqueness.");
  }
  if (data) {
    throw new ApiError({
      status: 409,
      code: "CONFLICT",
      message: `An article with slug "${slug}" already exists.`,
      fieldErrors: {
        slug: [`Slug "${slug}" is already in use by another article.`],
      },
    });
  }
}

export async function assertUniqueCategoryFields(
  supabase: TypedSupabaseClient,
  fields: { name?: string; slug?: string },
  excludeCategoryId?: string,
): Promise<void> {
  if (fields.slug) {
    let query = supabase
      .from("blog_categories")
      .select("id")
      .eq("slug", fields.slug);
    if (excludeCategoryId) {
      query = query.neq("id", excludeCategoryId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw mapSupabaseError(error, "Failed to verify category slug.");
    }
    if (data) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message: `A category with slug "${fields.slug}" already exists.`,
        fieldErrors: {
          slug: [`Slug "${fields.slug}" is already in use.`],
        },
      });
    }
  }

  if (fields.name) {
    let query = supabase
      .from("blog_categories")
      .select("id")
      .ilike("name", fields.name);
    if (excludeCategoryId) {
      query = query.neq("id", excludeCategoryId);
    }
    const { data, error } = await query.maybeSingle();
    if (error) {
      throw mapSupabaseError(error, "Failed to verify category name.");
    }
    if (data) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message: `A category named "${fields.name}" already exists.`,
        fieldErrors: {
          name: [`Category name "${fields.name}" is already in use.`],
        },
      });
    }
  }
}
