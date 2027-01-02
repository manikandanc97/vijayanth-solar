import type {
  BlogCategoryWithCount,
  BlogRow,
} from "@/services/admin-blogs/shared";
import type { BlogContentBlock } from "@/types/content";
import type { Database } from "@/types/database";

export type BlogContentStatus = Database["public"]["Enums"]["content_status"];

export const BLOG_INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

export function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

export interface BlogFormState {
  title: string;
  slug: string;
  category_id: string;
  excerpt: string;
  cover_image_id: string | null;
  hero_image_id: string | null;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_placeholder: boolean;
  status: BlogContentStatus;
  published_at: string;
  content_blocks: BlogContentBlock[];
}

export function buildInitialBlogState(
  initialBlog: BlogRow | undefined,
  initialBlocks: BlogContentBlock[] | undefined,
  categories: readonly BlogCategoryWithCount[],
): BlogFormState {
  return {
    title: initialBlog?.title ?? "",
    slug: initialBlog?.slug ?? "",
    category_id: initialBlog?.category_id ?? categories[0]?.id ?? "",
    excerpt: initialBlog?.excerpt ?? "",
    cover_image_id: initialBlog?.cover_image_id ?? null,
    hero_image_id: initialBlog?.hero_image_id ?? null,
    seo_title: initialBlog?.seo_title ?? "",
    seo_description: initialBlog?.seo_description ?? "",
    is_featured: initialBlog?.is_featured ?? false,
    is_placeholder: initialBlog?.is_placeholder ?? true,
    status: initialBlog?.status ?? "draft",
    published_at: toDatetimeLocalValue(initialBlog?.published_at ?? null),
    content_blocks: initialBlocks ?? [],
  };
}
