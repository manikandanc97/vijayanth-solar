import { revalidatePath, revalidateTag } from "next/cache";

/**
 * Canonical cache tags for future Phase 2/3 public Supabase-backed reads.
 * Admin mutation handlers should invalidate only the affected tags/paths.
 */
export const PUBLIC_CACHE_TAGS = {
  settings: "cms:settings",
  navigation: "cms:navigation",
  socialLinks: "cms:social-links",
  pages: "cms:pages",
  businesses: "cms:businesses",
  projects: "cms:projects",
  blogs: "cms:blogs",
  blogCategories: "cms:blog-categories",
  reviews: "cms:reviews",
  faqs: "cms:faqs",
  media: "cms:media",
} as const;

export type PublicCacheTag =
  (typeof PUBLIC_CACHE_TAGS)[keyof typeof PUBLIC_CACHE_TAGS];

export const PUBLIC_ROUTE_PATHS = {
  home: "/",
  about: "/about",
  contact: "/contact",
  blogs: "/blogs",
  solarPlant: "/businesses/solar-plant",
  windMill: "/businesses/wind-mill",
  powerSales: "/businesses/power-sales",
} as const;

/**
 * Invalidates public Next.js cache entries after an approved admin mutation.
 * Uses `{ expire: 0 }` so the next request synchronously fetches fresh data
 * and unpublished, archived, hidden, or deleted content is never served stale.
 */
export function invalidatePublicContent(options: {
  tags?: readonly PublicCacheTag[];
  paths?: readonly string[];
}): void {
  const { tags = [], paths = [] } = options;

  for (const tag of tags) {
    revalidateTag(tag, { expire: 0 });
  }

  for (const path of paths) {
    revalidatePath(path);
  }
}
