import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { parseBreadcrumbs } from "@/lib/utils/cms-parsers";
import type {
  AboutApproachIconName,
  AboutImageAsset,
  AboutValueIconName,
  BusinessProcessStep,
  BusinessShowcaseIconName,
  BusinessSlug,
  CapacityUnit,
  CompanyInfo,
  ContactInfo,
  FaqItem,
  HeaderCtaConfig,
  InnerPageHeroContent,
  NavigationIconName,
  NavigationItem,
  WhyChooseUsIconName,
} from "@/types/content";
import type { Database } from "@/types/database";

export type MediaJoin = {
  id: string;
  public_url: string;
  alt_text: string;
  caption: string | null;
  is_illustrative: boolean;
  is_public: boolean;
} | null;

export type PageRow = Database["public"]["Tables"]["pages"]["Row"];
export type PageSectionRow =
  Database["public"]["Tables"]["page_sections"]["Row"];
export type BusinessRow = Database["public"]["Tables"]["businesses"]["Row"];
export type BusinessFeatureRow =
  Database["public"]["Tables"]["business_features"]["Row"];
export type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
export type BlogRow = Database["public"]["Tables"]["blogs"]["Row"];
export type BlogCategoryRow =
  Database["public"]["Tables"]["blog_categories"]["Row"];
export type FaqRow = Database["public"]["Tables"]["faqs"]["Row"];
export type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
export type NavigationRow =
  Database["public"]["Tables"]["navigation_items"]["Row"];
export type SocialLinkRow = Database["public"]["Tables"]["social_links"]["Row"];
export type SiteSettingsRow =
  Database["public"]["Tables"]["site_settings"]["Row"];

export interface PublicMediaAsset {
  id: string;
  url: string;
  alt: string;
  isIllustrative: boolean;
}

export interface PublicSiteSettings {
  company: CompanyInfo;
  contact: ContactInfo;
  workingHours: string | null;
  logoLight: PublicMediaAsset | null;
  logoDark: PublicMediaAsset | null;
  defaultOgImage: PublicMediaAsset | null;
  map: {
    title: string | null;
    description: string | null;
    statusLabel: string | null;
    directionsUrl: string | null;
    latitude: number | null;
    longitude: number | null;
  };
  seo: {
    defaultTitle: string | null;
    defaultDescription: string | null;
  };
  isVerified: boolean;
}

export interface PublicNavigation {
  header: NavigationItem[];
  footer: NavigationItem[];
}

export interface PublicPageSeo {
  slug: string;
  title: string;
  seoTitle: string | null;
  seoDescription: string | null;
  canonicalPath: string | null;
  noIndex: boolean;
  ogImage: PublicMediaAsset | null;
}

export const DEFAULT_HEADER_CTA: HeaderCtaConfig = {
  label: "Get in Touch",
  href: "/contact",
  isPendingRoute: false,
};

export function toMediaAsset(
  media: MediaJoin | undefined,
  fallbackAlt = "",
): AboutImageAsset | null {
  if (!media || !media.is_public || !media.public_url) {
    return null;
  }
  return {
    src: media.public_url,
    alt: media.alt_text || fallbackAlt,
    isIllustrative: media.is_illustrative,
  };
}

export function toPublicMediaAsset(
  media: MediaJoin | undefined,
): PublicMediaAsset | null {
  if (!media || !media.is_public || !media.public_url) {
    return null;
  }
  return {
    id: media.id,
    url: media.public_url,
    alt: media.alt_text,
    isIllustrative: media.is_illustrative,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function toImageAssetFromUnknown(
  value: unknown,
  mediaMap: Map<string, PublicMediaAsset>,
): AboutImageAsset | null {
  if (!isRecord(value)) return null;
  const mediaId =
    typeof value.mediaId === "string" && value.mediaId.trim()
      ? value.mediaId
      : typeof value.media_id === "string" && value.media_id.trim()
        ? value.media_id
        : null;
  if (mediaId) {
    const found = mediaMap.get(mediaId);
    if (found) {
      return {
        src: found.url,
        alt: typeof value.alt === "string" ? value.alt : found.alt,
        isIllustrative:
          typeof value.isIllustrative === "boolean"
            ? value.isIllustrative
            : found.isIllustrative,
      };
    }
  }
  const src =
    typeof value.src === "string" && value.src.trim() ? value.src : null;
  if (!src) return null;
  return {
    src,
    alt: typeof value.alt === "string" ? value.alt : "",
    isIllustrative:
      typeof value.isIllustrative === "boolean" ? value.isIllustrative : true,
  };
}

export function emptyImageAsset(alt = ""): AboutImageAsset {
  return {
    src: "",
    alt,
    isIllustrative: true,
  };
}

export function formatNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

export function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function mapDbBusinessSlugToCategory(slug: string): BusinessSlug {
  switch (slug) {
    case "solar-plant":
    case "solar-energy":
      return "solar-energy";
    case "wind-mill":
    case "wind-energy":
      return "wind-energy";
    case "power-sales":
    case "power-supply":
      return "power-supply";
    default:
      return "epc-projects";
  }
}

export function mapCategoryToDbBusinessSlugs(category: BusinessSlug): string[] {
  switch (category) {
    case "solar-energy":
      return ["solar-plant"];
    case "wind-energy":
      return ["wind-mill"];
    case "power-supply":
      return ["power-sales"];
    default:
      return [];
  }
}

export function mapBusinessIcon(
  iconName: string | null,
): "solar" | "wind" | "power" | "transmission" {
  switch (iconName) {
    case "solar":
    case "wind":
    case "power":
    case "transmission":
      return iconName;
    default:
      return "solar";
  }
}

export function mapShowcaseIcon(
  iconName: string | null,
): BusinessShowcaseIconName {
  switch (iconName) {
    case "solar":
    case "wind":
    case "power":
      return iconName;
    default:
      return "solar";
  }
}

export function mapNavIcon(
  iconName: string | null,
): NavigationIconName | undefined {
  switch (iconName) {
    case "solar":
    case "wind":
    case "power":
      return iconName;
    default:
      return undefined;
  }
}

export function mapProcessIcon(
  iconName: string | null,
): BusinessProcessStep["icon"] {
  switch (iconName) {
    case "assess":
    case "plan":
    case "develop":
    case "monitor":
    case "connect":
    case "discuss":
      return iconName;
    default:
      return "assess";
  }
}

export function mapValueIcon(iconName: string | null): AboutValueIconName {
  switch (iconName) {
    case "responsibility":
    case "integrity":
    case "sustainability":
    case "collaboration":
      return iconName;
    default:
      return "responsibility";
  }
}

export function mapApproachIcon(
  iconName: string | null,
): AboutApproachIconName {
  switch (iconName) {
    case "understand":
    case "plan":
    case "develop":
    case "support":
      return iconName;
    default:
      return "understand";
  }
}

export function mapWhyIcon(iconName: string | null): WhyChooseUsIconName {
  switch (iconName) {
    case "solar":
    case "portfolio":
    case "transmission":
    case "wind":
      return iconName;
    default:
      return "solar";
  }
}

export function formatCapacityValue(
  valueKw: number | null | undefined,
  preferredUnit: CapacityUnit = "MW",
): { value: number | null; formatted: string; unit: CapacityUnit } {
  if (typeof valueKw !== "number" || !Number.isFinite(valueKw) || valueKw < 0) {
    return { value: null, formatted: "TBD", unit: preferredUnit };
  }
  if (preferredUnit === "MW" || valueKw >= 1000) {
    const mw = valueKw / 1000;
    const formatted = Number.isInteger(mw)
      ? `${mw} MW`
      : `${mw.toFixed(mw >= 10 ? 1 : 2).replace(/\.?0+$/, "")} MW`;
    return { value: mw, formatted, unit: "MW" };
  }
  const formatted = `${Math.round(valueKw).toLocaleString("en-IN")} kW`;
  return { value: valueKw, formatted, unit: "kW" };
}

export function buildInnerHero(
  page: PageRow & { hero_image: MediaJoin },
): InnerPageHeroContent {
  const image =
    toMediaAsset(page.hero_image, page.hero_heading ?? page.title) ??
    emptyImageAsset(page.title);

  return {
    ...(page.hero_eyebrow ? { eyebrow: page.hero_eyebrow } : {}),
    heading: page.hero_heading ?? page.title,
    ...(page.hero_heading_accent
      ? { headingAccent: page.hero_heading_accent }
      : {}),
    description: page.hero_description ?? "",
    breadcrumbs: parseBreadcrumbs(page.breadcrumbs),
    image,
  };
}

export function mapFaqs(rows: FaqRow[]): FaqItem[] {
  return rows.map((row, idx) => ({
    id: row.id,
    number: formatNumber(idx),
    question: row.question,
    answer: row.answer,
  }));
}

export async function fetchMediaMap(
  ids: string[],
): Promise<Map<string, PublicMediaAsset>> {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  const map = new Map<string, PublicMediaAsset>();
  if (uniqueIds.length === 0) return map;

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("media_assets")
    .select("id, public_url, alt_text, caption, is_illustrative, is_public")
    .in("id", uniqueIds);

  if (error || !data) {
    if (error) {
      console.error(
        "[public-content] Failed to load media_assets:",
        error.message,
      );
    }
    return map;
  }

  for (const row of data) {
    if (row.is_public && row.public_url) {
      map.set(row.id, {
        id: row.id,
        url: row.public_url,
        alt: row.alt_text,
        isIllustrative: row.is_illustrative,
      });
    }
  }

  return map;
}

export async function fetchPublishedPageWithSections(slug: string): Promise<{
  page: (PageRow & { hero_image: MediaJoin; og_image: MediaJoin }) | null;
  sections: Map<string, PageSectionRow & { image: MediaJoin }>;
}> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.pages, PUBLIC_CACHE_TAGS.media);

  const supabase = createPublicClient();
  const { data: page, error: pageError } = await supabase
    .from("pages")
    .select(
      `
      *,
      hero_image:media_assets!pages_hero_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public),
      og_image:media_assets!pages_og_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("slug", slug)
    .maybeSingle();

  if (pageError) {
    console.error(
      `[public-content] Failed to load page "${slug}":`,
      pageError.message,
    );
    return { page: null, sections: new Map() };
  }

  if (!page) {
    return { page: null, sections: new Map() };
  }

  const { data: sectionRows, error: sectionError } = await supabase
    .from("page_sections")
    .select(
      `
      *,
      image:media_assets!page_sections_image_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("page_id", page.id)
    .order("display_order", { ascending: true });

  if (sectionError) {
    console.error(
      `[public-content] Failed to load sections for page "${slug}":`,
      sectionError.message,
    );
    return {
      page: page as PageRow & { hero_image: MediaJoin; og_image: MediaJoin },
      sections: new Map(),
    };
  }

  const sections = new Map<string, PageSectionRow & { image: MediaJoin }>();
  for (const row of sectionRows ?? []) {
    sections.set(row.section_key, row as PageSectionRow & { image: MediaJoin });
  }

  return {
    page: page as PageRow & { hero_image: MediaJoin; og_image: MediaJoin },
    sections,
  };
}

export async function fetchPublishedFaqsByScope(
  scope: Database["public"]["Enums"]["faq_scope"],
): Promise<FaqRow[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.faqs);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("scope", scope)
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      `[public-content] Failed to load FAQs for "${scope}":`,
      error.message,
    );
    return [];
  }

  return data ?? [];
}
