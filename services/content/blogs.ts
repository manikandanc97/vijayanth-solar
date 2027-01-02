import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { asString, isRecord } from "@/lib/utils/cms-parsers";
import { formatReadingTime } from "@/lib/utils/reading-time";
import type {
  BlogArticle,
  BlogCategory,
  BlogContentBlock,
  BlogsInsightsContent,
  BlogsPageContent,
} from "@/types/content";
import type { Json } from "@/types/database";
import {
  buildInnerHero,
  emptyImageAsset,
  fetchPublishedPageWithSections,
  formatDateLabel,
  toMediaAsset,
  type BlogCategoryRow,
  type BlogRow,
  type MediaJoin,
} from "./shared";

function parseBlogBlocks(raw: Json): BlogContentBlock[] {
  if (!Array.isArray(raw)) return [];
  const blocks: BlogContentBlock[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    if (entry.type === "heading" && typeof entry.text === "string") {
      blocks.push({ type: "heading", text: entry.text });
    } else if (entry.type === "paragraph" && typeof entry.text === "string") {
      blocks.push({ type: "paragraph", text: entry.text });
    } else if (entry.type === "list" && Array.isArray(entry.items)) {
      const items = entry.items.filter(
        (item): item is string => typeof item === "string",
      );
      if (items.length > 0) {
        blocks.push({ type: "list", items });
      }
    }
  }
  return blocks;
}

function mapBlogRow(
  row: BlogRow & {
    category: BlogCategoryRow | null;
    cover_image: MediaJoin;
    hero_image: MediaJoin;
  },
): BlogArticle {
  const coverImage =
    toMediaAsset(row.cover_image, row.title) ?? emptyImageAsset(row.title);
  const heroImage = toMediaAsset(row.hero_image, row.title) ?? undefined;
  const readingMinutes = Math.max(1, row.reading_time_minutes || 4);

  return {
    id: row.id,
    slug: row.slug,
    category: (row.category?.name ?? "Solar Energy") as BlogCategory,
    title: row.title,
    excerpt: row.excerpt,
    href: `/blogs/${row.slug}`,
    publishedAt: row.published_at ?? row.created_at,
    dateLabel: formatDateLabel(row.published_at ?? row.created_at),
    readingTimeMinutes: readingMinutes,
    readingTimeLabel: formatReadingTime(readingMinutes),
    image: coverImage,
    ...(heroImage ? { heroImage } : {}),
    featured: row.is_featured,
    isPlaceholder: row.is_placeholder,
    content: parseBlogBlocks(row.content_blocks),
  };
}

export async function getPublicBlogCategories(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.blogCategories);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("blog_categories")
    .select("name, display_order")
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      "[public-content] Failed to load blog_categories:",
      error.message,
    );
    return [];
  }

  return (data ?? []).map((row) => row.name);
}

export async function getBlogArticles(): Promise<BlogArticle[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.blogs,
    PUBLIC_CACHE_TAGS.blogCategories,
    PUBLIC_CACHE_TAGS.media,
  );

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("blogs")
    .select(
      `
      *,
      category:blog_categories!blogs_category_id_fkey(*),
      cover_image:media_assets!blogs_cover_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public),
      hero_image:media_assets!blogs_hero_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .order("is_featured", { ascending: false })
    .order("published_at", { ascending: false, nullsFirst: false })
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("[public-content] Failed to load blogs:", error.message);
    return [];
  }

  return (data ?? []).map((row) =>
    mapBlogRow(
      row as BlogRow & {
        category: BlogCategoryRow | null;
        cover_image: MediaJoin;
        hero_image: MediaJoin;
      },
    ),
  );
}

export async function getBlogArticleBySlug(
  slug: string,
): Promise<BlogArticle | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(
    PUBLIC_CACHE_TAGS.blogs,
    PUBLIC_CACHE_TAGS.blogCategories,
    PUBLIC_CACHE_TAGS.media,
  );

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("blogs")
    .select(
      `
      *,
      category:blog_categories!blogs_category_id_fkey(*),
      cover_image:media_assets!blogs_cover_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public),
      hero_image:media_assets!blogs_hero_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (error) {
    console.error(
      `[public-content] Failed to load blog "${slug}":`,
      error.message,
    );
    return null;
  }

  if (!data) return null;

  return mapBlogRow(
    data as BlogRow & {
      category: BlogCategoryRow | null;
      cover_image: MediaJoin;
      hero_image: MediaJoin;
    },
  );
}

export async function getRelatedBlogArticles(
  currentSlug: string,
  limit = 3,
): Promise<BlogArticle[]> {
  const articles = await getBlogArticles();
  return articles.filter((a) => a.slug !== currentSlug).slice(0, limit);
}

export async function getBlogsPageContent(): Promise<BlogsPageContent | null> {
  const [{ page, sections }, categories] = await Promise.all([
    fetchPublishedPageWithSections("blogs"),
    getPublicBlogCategories(),
  ]);
  if (!page) return null;

  const sec = sections.get("listing_header");
  const content = isRecord(sec?.content) ? sec.content : {};

  return {
    hero: buildInnerHero(page),
    eyebrow: sec?.eyebrow ?? "Editorial Insights",
    heading: sec?.heading ?? page.title,
    headingAccent: sec?.heading_accent ?? "",
    description: sec?.description ?? page.hero_description ?? "",
    readMoreLabel: asString(content.readMoreLabel, "Read Article"),
    categories: ["All", ...categories] as readonly ("All" | BlogCategory)[],
    provisionalNote: asString(content.provisionalNote, ""),
  };
}

export async function getBlogsInsightsContent(): Promise<BlogsInsightsContent | null> {
  const [{ sections }, articles] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    getBlogArticles(),
  ]);
  const sec = sections.get("blogs_insights");
  if (!sec || !sec.is_visible || articles.length === 0) return null;

  const content = isRecord(sec.content) ? sec.content : {};

  return {
    id: "blogs-insights",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    featuredBadgeLabel: asString(
      content.featuredBadgeLabel,
      "Featured Insight",
    ),
    readMoreLabel: asString(content.readMoreLabel, "Read Article"),
    cta: {
      label: sec.cta_label ?? "View All Insights",
      href: sec.cta_href ?? "/blogs",
    },
    articles: articles.slice(0, 3),
  };
}
