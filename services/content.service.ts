import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import {
  DEMO_CAPACITY_DISCLAIMER,
  getDemoCapacityTotals,
  getDemoFeaturedProjects,
  getDemoProjectsByCategory,
  isDemoPreviewEnabled,
} from "@/lib/demo/sample-projects";
import {
  fetchGooglePlaceDetails,
  isGooglePlacesConfigured,
} from "@/lib/integrations/google-places";
import { createPublicClient } from "@/lib/supabase/public";
import { formatReadingTime } from "@/lib/utils/reading-time";
import type {
  AboutApproachIconName,
  AboutApproachStage,
  AboutContent,
  AboutCoreValueItem,
  AboutCoreValuesContent,
  AboutFeature,
  AboutImageAsset,
  AboutPageContent,
  AboutPortfolioItem,
  AboutStoryContent,
  AboutSustainabilityContent,
  AboutValueIconName,
  AboutVisionMissionContent,
  BlogArticle,
  BlogCategory,
  BlogContentBlock,
  BlogsInsightsContent,
  BlogsPageContent,
  BreadcrumbItem,
  BusinessBenefitItem,
  BusinessCategory,
  BusinessesContent,
  BusinessProcessStep,
  BusinessShowcaseIconName,
  BusinessShowcaseItem,
  BusinessSlug,
  CapacityUnit,
  CompanyInfo,
  ContactInfo,
  ContactPageContent,
  ContactPageEnquiryFocusItem,
  ContactSectionContent,
  EnergyCapacityContent,
  FaqItem,
  FaqSectionContent,
  FeaturedProjectsContent,
  GoogleReviewItem,
  GoogleReviewsContent,
  HeaderCtaConfig,
  HeroContent,
  HeroCta,
  InnerPageHeroContent,
  NavigationIconName,
  NavigationItem,
  PowerFlowNode,
  PowerSalesPageContent,
  PowerSectorItem,
  ProjectCapacityType,
  ProjectRecord,
  SocialLink,
  SolarPlantPageContent,
  SolarSolutionItem,
  WhyChooseUsContent,
  WhyChooseUsFeature,
  WhyChooseUsIconName,
  WindDiagramStage,
  WindInfrastructureItem,
  WindMillPageContent,
} from "@/types/content";
import type { Database, Json } from "@/types/database";

type MediaJoin = {
  id: string;
  public_url: string;
  alt_text: string;
  caption: string | null;
  is_illustrative: boolean;
  is_public: boolean;
} | null;

type PageRow = Database["public"]["Tables"]["pages"]["Row"];
type PageSectionRow = Database["public"]["Tables"]["page_sections"]["Row"];
type BusinessRow = Database["public"]["Tables"]["businesses"]["Row"];
type BusinessFeatureRow =
  Database["public"]["Tables"]["business_features"]["Row"];
type ProjectRow = Database["public"]["Tables"]["projects"]["Row"];
type BlogRow = Database["public"]["Tables"]["blogs"]["Row"];
type BlogCategoryRow = Database["public"]["Tables"]["blog_categories"]["Row"];
type FaqRow = Database["public"]["Tables"]["faqs"]["Row"];
type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
type NavigationRow = Database["public"]["Tables"]["navigation_items"]["Row"];
type SocialLinkRow = Database["public"]["Tables"]["social_links"]["Row"];
type SiteSettingsRow = Database["public"]["Tables"]["site_settings"]["Row"];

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

/* -------------------------------------------------------------------------- */
/* Internal Helpers                                                            */
/* -------------------------------------------------------------------------- */

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> =>
    isRecord(item),
  );
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

function toMediaAsset(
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

function toPublicMediaAsset(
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

function toImageAssetFromUnknown(
  value: unknown,
  mediaMap: Map<string, PublicMediaAsset>,
): AboutImageAsset | null {
  if (!isRecord(value)) return null;
  const mediaId = asNullableString(value.mediaId ?? value.media_id);
  if (mediaId) {
    const found = mediaMap.get(mediaId);
    if (found) {
      return {
        src: found.url,
        alt: asString(value.alt, found.alt),
        isIllustrative:
          typeof value.isIllustrative === "boolean"
            ? value.isIllustrative
            : found.isIllustrative,
      };
    }
  }
  const src = asNullableString(value.src);
  if (!src) return null;
  return {
    src,
    alt: asString(value.alt, ""),
    isIllustrative:
      typeof value.isIllustrative === "boolean" ? value.isIllustrative : true,
  };
}

function emptyImageAsset(alt = ""): AboutImageAsset {
  return {
    src: "",
    alt,
    isIllustrative: true,
  };
}

function formatNumber(index: number): string {
  return String(index + 1).padStart(2, "0");
}

function formatDateLabel(isoDate: string | null): string {
  if (!isoDate) return "";
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function mapDbBusinessSlugToCategory(slug: string): BusinessSlug {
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

function mapCategoryToDbBusinessSlugs(category: BusinessSlug): string[] {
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

function mapBusinessIcon(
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

function mapShowcaseIcon(iconName: string | null): BusinessShowcaseIconName {
  switch (iconName) {
    case "solar":
    case "wind":
    case "power":
      return iconName;
    default:
      return "solar";
  }
}

function mapNavIcon(iconName: string | null): NavigationIconName | undefined {
  switch (iconName) {
    case "solar":
    case "wind":
    case "power":
      return iconName;
    default:
      return undefined;
  }
}

function mapProcessIcon(iconName: string | null): BusinessProcessStep["icon"] {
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

function mapValueIcon(iconName: string | null): AboutValueIconName {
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

function mapApproachIcon(iconName: string | null): AboutApproachIconName {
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

function mapWhyIcon(iconName: string | null): WhyChooseUsIconName {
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

function formatCapacityValue(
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

function parseBreadcrumbs(raw: Json): BreadcrumbItem[] {
  if (!Array.isArray(raw)) return [];
  const items: BreadcrumbItem[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const label = asString(entry.label).trim();
    if (!label) continue;
    const href = asNullableString(entry.href);
    items.push(href ? { label, href } : { label });
  }
  return items;
}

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

function buildNavTree(rows: NavigationRow[]): NavigationItem[] {
  const byParent = new Map<string | null, NavigationRow[]>();
  for (const row of rows) {
    const key = row.parent_id ?? null;
    const list = byParent.get(key) ?? [];
    list.push(row);
    byParent.set(key, list);
  }

  for (const list of byParent.values()) {
    list.sort((a, b) => a.display_order - b.display_order);
  }

  const mapRow = (row: NavigationRow): NavigationItem => {
    const children = (byParent.get(row.id) ?? []).map(mapRow);
    const icon = mapNavIcon(row.icon_name);
    return {
      id: row.id,
      label: row.label,
      href: row.href,
      ...(row.description ? { description: row.description } : {}),
      ...(icon ? { icon } : {}),
      ...(row.is_pending_route ? { isPendingRoute: true } : {}),
      ...(children.length > 0 ? { children } : {}),
    };
  };

  return (byParent.get(null) ?? []).map(mapRow);
}

function buildInnerHero(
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

function mapFaqs(rows: FaqRow[]): FaqItem[] {
  return rows.map((row, idx) => ({
    id: row.id,
    number: formatNumber(idx),
    question: row.question,
    answer: row.answer,
  }));
}

async function fetchMediaMap(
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

async function fetchPublishedPageWithSections(slug: string): Promise<{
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

async function fetchPublishedFaqsByScope(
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

/* -------------------------------------------------------------------------- */
/* Global Settings, Navigation, Social Links & SEO                             */
/* -------------------------------------------------------------------------- */

export async function getPublicSiteSettings(): Promise<PublicSiteSettings | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.settings, PUBLIC_CACHE_TAGS.media);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("site_settings")
    .select(
      `
      *,
      logo_light:media_assets!site_settings_logo_media_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public),
      logo_dark:media_assets!site_settings_logo_dark_media_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public),
      default_og:media_assets!site_settings_default_og_media_id_fkey(id, public_url, alt_text, caption, is_illustrative, is_public)
    `,
    )
    .eq("id", 1)
    .maybeSingle();

  if (error) {
    console.error(
      "[public-content] Failed to load site_settings:",
      error.message,
    );
    return null;
  }

  if (!data) return null;

  const row = data as SiteSettingsRow & {
    logo_light: MediaJoin;
    logo_dark: MediaJoin;
    default_og: MediaJoin;
  };

  return {
    company: {
      id: "site-settings",
      name: row.company_name,
      brandSubtitle: row.brand_subtitle ?? "",
      tagline: row.tagline ?? "",
      description: row.description ?? "",
      verified: row.is_verified,
    },
    contact: {
      phone: row.phone,
      email: row.email,
      whatsappNumber: row.whatsapp_number,
      address: row.address,
      verified: row.is_verified,
    },
    workingHours: row.working_hours,
    logoLight: toPublicMediaAsset(row.logo_light),
    logoDark: toPublicMediaAsset(row.logo_dark),
    defaultOgImage: toPublicMediaAsset(row.default_og),
    map: {
      title: row.map_title,
      description: row.map_description,
      statusLabel: row.map_status_label,
      directionsUrl: row.map_directions_url,
      latitude: row.map_latitude,
      longitude: row.map_longitude,
    },
    seo: {
      defaultTitle: row.default_seo_title,
      defaultDescription: row.default_seo_description,
    },
    isVerified: row.is_verified,
  };
}

export async function getPublicNavigation(): Promise<PublicNavigation> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.navigation);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("navigation_items")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      "[public-content] Failed to load navigation_items:",
      error.message,
    );
    return { header: [], footer: [] };
  }

  const rows = data ?? [];
  const headerRows = rows.filter((r) => r.location === "header");
  const footerRows = rows.filter((r) => r.location === "footer");

  return {
    header: buildNavTree(headerRows),
    footer:
      footerRows.length > 0
        ? buildNavTree(footerRows)
        : buildNavTree(headerRows),
  };
}

export async function getCompanyInfo(): Promise<CompanyInfo | null> {
  const settings = await getPublicSiteSettings();
  return settings?.company ?? null;
}

export async function getContactInfo(): Promise<ContactInfo | null> {
  const settings = await getPublicSiteSettings();
  return settings?.contact ?? null;
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.socialLinks);

  const supabase = createPublicClient();
  const { data, error } = await supabase
    .from("social_links")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) {
    console.error(
      "[public-content] Failed to load social_links:",
      error.message,
    );
    return [];
  }

  return (data ?? []).map((row: SocialLinkRow) => ({
    id: row.platform as SocialLink["id"],
    label: row.label,
    href: row.href,
    verified: row.is_verified,
  }));
}

export async function getPublicPageSeo(
  slug: string,
): Promise<PublicPageSeo | null> {
  const { page } = await fetchPublishedPageWithSections(slug);
  if (!page) return null;

  return {
    slug: page.slug,
    title: page.title,
    seoTitle: page.seo_title,
    seoDescription: page.seo_description,
    canonicalPath: page.canonical_path ?? page.route_path,
    noIndex: page.no_index,
    ogImage: toPublicMediaAsset(page.og_image),
  };
}

/* -------------------------------------------------------------------------- */
/* Businesses & Features                                                       */
/* -------------------------------------------------------------------------- */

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

async function fetchPublishedBusinessesWithImages(): Promise<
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

async function fetchPublishedBusinessFeatures(businessSlug: string): Promise<{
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

/* -------------------------------------------------------------------------- */
/* Projects & Capacity Summary                                                 */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* Homepage Sections                                                           */
/* -------------------------------------------------------------------------- */

export async function getHeroContent(): Promise<HeroContent | null> {
  const { sections } = await fetchPublishedPageWithSections("home");
  const sec = sections.get("hero");
  if (!sec || !sec.is_visible) return null;

  const image = toMediaAsset(sec.image, sec.heading ?? "Vidhyan Cosmic Powers");

  return {
    id: sec.section_key,
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    description: sec.description ?? "",
    primaryCta: {
      label: sec.cta_label ?? "Explore Businesses",
      href: sec.cta_href ?? "/businesses/solar-plant",
    },
    secondaryCta: {
      label: sec.secondary_cta_label ?? "Contact Us",
      href: sec.secondary_cta_href ?? "/contact",
    },
    image: image ?? emptyImageAsset(sec.heading ?? ""),
  };
}

export async function getAboutContent(): Promise<AboutContent | null> {
  const { sections } = await fetchPublishedPageWithSections("home");
  const sec = sections.get("about_preview");
  if (!sec || !sec.is_visible) return null;

  const content = isRecord(sec.content) ? sec.content : {};
  const badgeRaw = isRecord(content.circularBadge) ? content.circularBadge : {};
  const highlightRaw = isRecord(content.highlight) ? content.highlight : {};
  const imagesRaw = isRecord(content.images) ? content.images : {};

  const mediaIds: string[] = [];
  for (const key of ["primary", "secondary", "supporting"] as const) {
    const item = imagesRaw[key];
    if (isRecord(item)) {
      const id = asNullableString(item.mediaId ?? item.media_id);
      if (id) mediaIds.push(id);
    }
  }
  const mediaMap = await fetchMediaMap(mediaIds);

  const primaryImg =
    toImageAssetFromUnknown(imagesRaw.primary, mediaMap) ??
    toMediaAsset(sec.image, sec.heading ?? "About") ??
    emptyImageAsset();
  const secondarySrc = asNullableString(content.secondaryImageSrc);
  const supportingSrc = asNullableString(content.supportingImageSrc);
  const secondaryImg =
    toImageAssetFromUnknown(imagesRaw.secondary, mediaMap) ??
    (secondarySrc
      ? {
          src: secondarySrc,
          alt: "Engineers inspecting utility-scale photovoltaic solar panels",
          isIllustrative: true,
        }
      : emptyImageAsset());
  const supportingImg =
    toImageAssetFromUnknown(imagesRaw.supporting, mediaMap) ??
    (supportingSrc
      ? {
          src: supportingSrc,
          alt: "Utility-scale wind turbines and clean power transmission lines",
          isIllustrative: true,
        }
      : emptyImageAsset());

  const features: AboutFeature[] = asRecordArray(content.features).map(
    (f, idx) => ({
      id: asString(f.id, `about-feature-${idx}`),
      title: asString(f.title),
      description: asString(f.description),
      icon: f.icon === "power" ? "power" : "solar",
    }),
  );

  return {
    id: "about",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    circularBadge: {
      ringText: asString(badgeRaw.ringText, "CLEAN ENERGY • "),
      ariaLabel: asString(badgeRaw.ariaLabel, "Explore our renewable energy"),
      href: asString(badgeRaw.href, "/about"),
    },
    highlight: {
      count: asString(highlightRaw.count, "03"),
      label: asString(highlightRaw.label, "Business Areas"),
      tags: asStringArray(highlightRaw.tags),
    },
    images: {
      primary: primaryImg,
      secondary: secondaryImg,
      supporting: supportingImg,
    },
    features,
    primaryCta: {
      label: sec.cta_label ?? "Learn About Us",
      href: sec.cta_href ?? "/about",
    },
    secondaryCta: {
      label: sec.secondary_cta_label ?? "Contact Us",
      href: sec.secondary_cta_href ?? "/contact",
    },
  };
}

export async function getBusinessesContent(): Promise<BusinessesContent | null> {
  const [{ sections }, businesses] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    fetchPublishedBusinessesWithImages(),
  ]);
  const sec = sections.get("businesses_intro");
  if (!sec || !sec.is_visible) return null;

  const items: BusinessShowcaseItem[] = businesses.map((biz, idx) => ({
    id: biz.id,
    slug: biz.slug,
    order: biz.display_order,
    number: formatNumber(idx),
    categoryLabel: biz.category_label,
    title: biz.title,
    description: biz.description || biz.summary,
    ctaLabel: biz.cta_label || "Explore Business",
    ctaHref: biz.cta_href || `/businesses/${biz.slug}`,
    icon: mapShowcaseIcon(biz.icon_name),
    image: toMediaAsset(biz.image, biz.title) ?? emptyImageAsset(biz.title),
  }));

  if (items.length === 0) return null;

  return {
    id: "businesses",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    items,
  };
}

export async function getFeaturedProjectsContent(): Promise<FeaturedProjectsContent | null> {
  const [{ sections }, projects] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    getFeaturedProjects(),
  ]);
  const sec = sections.get("featured_projects");
  if (!sec || !sec.is_visible) return null;

  const bgImage = toMediaAsset(sec.image, sec.heading ?? "Featured Projects");

  return {
    id: "projects",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    cta: {
      label: sec.cta_label ?? "Explore Businesses",
      href: sec.cta_href ?? "/businesses/solar-plant",
    },
    backgroundImage: bgImage
      ? { src: bgImage.src, alt: bgImage.alt }
      : { src: "", alt: "" },
    projects,
  };
}

async function fetchEnergyCapacityFromDb(): Promise<EnergyCapacityContent | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.pages, PUBLIC_CACHE_TAGS.projects);

  const [{ sections }, capacityResult] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    createPublicClient().from("project_capacity_summary").select("*"),
  ]);

  const sec = sections.get("energy_footprint");
  if (!sec || !sec.is_visible) return null;

  if (capacityResult.error) {
    console.error(
      "[public-content] Failed to load project_capacity_summary:",
      capacityResult.error.message,
    );
  }

  const rows = capacityResult.data ?? [];
  const content = isRecord(sec.content) ? sec.content : {};
  const totalMeta = isRecord(content.totalMeta) ? content.totalMeta : {};
  const metricMeta = isRecord(content.metricMeta) ? content.metricMeta : {};
  const solarMeta = isRecord(metricMeta.solar) ? metricMeta.solar : {};
  const windMeta = isRecord(metricMeta.wind) ? metricMeta.wind : {};
  const ongoingMeta = isRecord(metricMeta.ongoing) ? metricMeta.ongoing : {};

  let publishedCount = 0;
  let solarInstalledKwSum = 0;
  let windInstalledKwSum = 0;
  let totalInstalledKwSum = 0;
  let plannedTotalKwSum = 0;

  for (const r of rows) {
    publishedCount += Number(r.project_count ?? 0);
    const kw = Number(r.total_kw ?? 0);
    if (r.capacity_type === "installed") {
      totalInstalledKwSum += kw;
      if (r.business_slug === "solar-plant") solarInstalledKwSum += kw;
      if (r.business_slug === "wind-mill") windInstalledKwSum += kw;
    } else if (r.capacity_type === "planned") {
      plannedTotalKwSum += kw;
    }
  }

  const totalInstalledKw = publishedCount > 0 ? totalInstalledKwSum : null;
  const solarInstalledKw = publishedCount > 0 ? solarInstalledKwSum : null;
  const windInstalledKw = publishedCount > 0 ? windInstalledKwSum : null;
  const ongoingPlannedKw = publishedCount > 0 ? plannedTotalKwSum : null;

  const totalFmt = formatCapacityValue(totalInstalledKw, "MW");
  const solarFmt = formatCapacityValue(solarInstalledKw, "MW");
  const windFmt = formatCapacityValue(windInstalledKw, "MW");
  const ongoingFmt = formatCapacityValue(ongoingPlannedKw, "MW");

  return {
    id: "energy-footprint",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    totalInstalled: {
      id: asString(totalMeta.id, "total-installed-capacity"),
      label: asString(totalMeta.label, "Total Installed Capacity"),
      unit: totalFmt.unit,
      normalizedKw: totalInstalledKw,
      formattedValue: totalFmt.formatted,
      hasVerifiedData: publishedCount > 0 && totalInstalledKw !== null,
      description: asString(
        totalMeta.description,
        "Combined installed solar and wind generation capacity.",
      ),
    },
    metrics: [
      {
        id: asString(solarMeta.id, "solar-capacity"),
        label: asString(solarMeta.label, "Solar Capacity"),
        scope: "installed",
        unit: solarFmt.unit,
        normalizedKw: solarInstalledKw,
        formattedValue: solarFmt.formatted,
        hasVerifiedData: publishedCount > 0 && solarInstalledKw !== null,
        description: asString(
          solarMeta.description,
          "Installed solar power plant capacity.",
        ),
        icon: "solar",
      },
      {
        id: asString(windMeta.id, "wind-capacity"),
        label: asString(windMeta.label, "Wind Capacity"),
        scope: "installed",
        unit: windFmt.unit,
        normalizedKw: windInstalledKw,
        formattedValue: windFmt.formatted,
        hasVerifiedData: publishedCount > 0 && windInstalledKw !== null,
        description: asString(
          windMeta.description,
          "Installed wind energy capacity.",
        ),
        icon: "wind",
      },
      {
        id: asString(ongoingMeta.id, "ongoing-project-capacity"),
        label: asString(ongoingMeta.label, "Ongoing Project Capacity"),
        scope: "planned",
        unit: ongoingFmt.unit,
        normalizedKw: ongoingPlannedKw,
        formattedValue: ongoingFmt.formatted,
        hasVerifiedData: publishedCount > 0 && ongoingPlannedKw !== null,
        description: asString(
          ongoingMeta.description,
          "Planned capacity of ongoing renewable energy projects.",
        ),
        icon: "power",
      },
    ],
    disclaimer: asString(content.disclaimer, ""),
    cta: {
      label: sec.cta_label ?? "Contact Us",
      href: sec.cta_href ?? "/contact",
    },
  };
}

export async function getEnergyCapacityContent(): Promise<EnergyCapacityContent | null> {
  const base = await fetchEnergyCapacityFromDb();
  if (!base) return null;

  if (!base.totalInstalled.hasVerifiedData && isDemoPreviewEnabled()) {
    const demo = getDemoCapacityTotals();
    const totalFmt = formatCapacityValue(demo.totalInstalledKw, "MW");
    const solarFmt = formatCapacityValue(demo.solarInstalledKw, "MW");
    const windFmt = formatCapacityValue(demo.windInstalledKw, "MW");
    const ongoingFmt = formatCapacityValue(demo.ongoingPlannedKw, "MW");

    return {
      ...base,
      totalInstalled: {
        ...base.totalInstalled,
        unit: totalFmt.unit,
        normalizedKw: demo.totalInstalledKw,
        formattedValue: totalFmt.formatted,
        hasVerifiedData: false,
      },
      metrics: base.metrics.map((metric) => {
        if (metric.id === "solar-capacity") {
          return {
            ...metric,
            unit: solarFmt.unit,
            normalizedKw: demo.solarInstalledKw,
            formattedValue: solarFmt.formatted,
            hasVerifiedData: false,
          };
        }
        if (metric.id === "wind-capacity") {
          return {
            ...metric,
            unit: windFmt.unit,
            normalizedKw: demo.windInstalledKw,
            formattedValue: windFmt.formatted,
            hasVerifiedData: false,
          };
        }
        if (metric.id === "ongoing-project-capacity") {
          return {
            ...metric,
            unit: ongoingFmt.unit,
            normalizedKw: demo.ongoingPlannedKw,
            formattedValue: ongoingFmt.formatted,
            hasVerifiedData: false,
          };
        }
        return metric;
      }),
      disclaimer: DEMO_CAPACITY_DISCLAIMER,
    };
  }

  return base;
}

export async function getWhyChooseUsContent(): Promise<WhyChooseUsContent | null> {
  const { sections } = await fetchPublishedPageWithSections("home");
  const sec = sections.get("why_choose_us");
  if (!sec || !sec.is_visible) return null;

  const content = isRecord(sec.content) ? sec.content : {};
  const panelRaw = isRecord(content.statementPanel)
    ? content.statementPanel
    : {};
  const features: WhyChooseUsFeature[] = asRecordArray(content.features).map(
    (f, idx) => ({
      id: asString(f.id, `why-feature-${idx}`),
      order: typeof f.order === "number" ? f.order : idx + 1,
      number: asString(f.number, formatNumber(idx)),
      title: asString(f.title),
      description: asString(f.description),
      icon: mapWhyIcon(asNullableString(f.icon)),
    }),
  );

  return {
    id: "why-choose-us",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    image: toMediaAsset(sec.image, sec.heading ?? "") ?? emptyImageAsset(),
    statementPanel: {
      label: asString(panelRaw.label, "Our Purpose"),
      title: asString(panelRaw.title, "Energy with Responsibility."),
    },
    features: features.sort((a, b) => a.order - b.order),
    cta: {
      label: sec.cta_label ?? "Learn About Us",
      href: sec.cta_href ?? "/about",
    },
  };
}

export async function getContactSectionContent(): Promise<ContactSectionContent | null> {
  const [{ sections }, contact] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    getContactInfo(),
  ]);
  const sec = sections.get("contact_section");
  if (!sec || !sec.is_visible || !contact) return null;

  const content = isRecord(sec.content) ? sec.content : {};
  const categoryOptions = asRecordArray(content.businessCategoryOptions).map(
    (opt) => ({
      value: asString(opt.value),
      label: asString(opt.label),
    }),
  );
  const resolvedCategoryOptions =
    categoryOptions.length > 0
      ? categoryOptions
      : [
          { value: "Solar Plant", label: "Solar Plant" },
          { value: "Wind Mill", label: "Wind Mill" },
          { value: "Power Sales", label: "Power Sales" },
        ];

  return {
    id: "contact",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    directWhatsappLabel: asString(
      content.directWhatsappLabel,
      "Chat on WhatsApp",
    ),
    whatsappUnavailableNote: asString(
      content.whatsappUnavailableNote,
      "WhatsApp enquiry will be enabled once the verified company number is configured.",
    ),
    formTitle: asString(content.formTitle, "Send an Enquiry"),
    formSubtitle: asString(
      content.formSubtitle,
      "Tell us how we can help you.",
    ),
    submitLabel: asString(content.submitLabel, "Send Enquiry"),
    manualSendNote: asString(content.manualSendNote, ""),
    businessCategoryOptions: resolvedCategoryOptions,
    contact,
  };
}

export async function getGoogleReviewsContent(): Promise<GoogleReviewsContent | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(PUBLIC_CACHE_TAGS.pages, PUBLIC_CACHE_TAGS.reviews);

  const [{ sections }, reviewsResult, placeSummary] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    createPublicClient()
      .from("reviews")
      .select("*")
      .eq("status", "published")
      .eq("is_visible", true)
      .eq("is_verified", true)
      .eq("is_placeholder", false)
      .order("display_order", { ascending: true }),
    isGooglePlacesConfigured()
      ? fetchGooglePlaceDetails().catch((error) => {
          console.error(
            "[public-content] Failed to load Google Place summary:",
            error instanceof Error ? error.message : String(error),
          );
          return null;
        })
      : Promise.resolve(null),
  ]);

  const sec = sections.get("google_reviews");
  if (!sec || !sec.is_visible) return null;

  if (reviewsResult.error) {
    console.error(
      "[public-content] Failed to load reviews:",
      reviewsResult.error.message,
    );
    return null;
  }

  const rows: ReviewRow[] = reviewsResult.data ?? [];
  if (rows.length === 0) return null;

  const content = isRecord(sec.content) ? sec.content : {};
  const reviews: GoogleReviewItem[] = rows.map((r, idx) => ({
    id: r.id,
    number: formatNumber(idx),
    quote: r.quote,
    reviewerName: r.reviewer_name,
    sourceLabel: r.source_label,
    rating: r.rating,
    sourceUrl: r.source_url,
    reviewedAt: r.reviewed_at,
    isPlaceholder: r.is_placeholder,
  }));

  const googleRating = placeSummary?.rating ?? null;
  const googleReviewCount = placeSummary?.userRatingCount ?? null;
  const googleMapsUrl = placeSummary?.googleMapsUri ?? null;

  const hasLiveSummary = googleRating !== null && googleReviewCount !== null;

  return {
    id: "home-google-reviews",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    summaryTitle: hasLiveSummary
      ? `${googleRating.toFixed(1)} on Google`
      : asString(content.summaryTitle, "Google Reviews"),
    summaryStatus: hasLiveSummary
      ? `Based on ${googleReviewCount} Google review${googleReviewCount === 1 ? "" : "s"}`
      : asString(content.summaryStatus, "Verified Google Reviews"),
    ratingPlaceholderLabel: asString(content.ratingPlaceholderLabel, ""),
    googleRating,
    googleReviewCount,
    googleMapsUrl,
    cta: {
      label: googleMapsUrl
        ? "View Google Reviews"
        : (sec.cta_label ?? "Contact Us"),
      href: googleMapsUrl ?? sec.cta_href ?? "/contact",
    },
    reviews,
  };
}

/* -------------------------------------------------------------------------- */
/* Blogs & Categories                                                          */
/* -------------------------------------------------------------------------- */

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

/* -------------------------------------------------------------------------- */
/* FAQs                                                                        */
/* -------------------------------------------------------------------------- */

export async function getFaqSectionContent(): Promise<FaqSectionContent | null> {
  const [{ sections }, faqRows] = await Promise.all([
    fetchPublishedPageWithSections("home"),
    fetchPublishedFaqsByScope("home"),
  ]);
  const sec = sections.get("faq_header");
  if (!sec || !sec.is_visible || faqRows.length === 0) return null;

  return {
    id: "faq",
    eyebrow: sec.eyebrow ?? "",
    heading: sec.heading ?? "",
    headingAccent: sec.heading_accent ?? "",
    description: sec.description ?? "",
    cta: {
      label: sec.cta_label ?? "Contact Us",
      href: sec.cta_href ?? "/contact",
    },
    items: mapFaqs(faqRows),
  };
}

/* -------------------------------------------------------------------------- */
/* About Us Page                                                               */
/* -------------------------------------------------------------------------- */

export async function getAboutPageContent(): Promise<AboutPageContent | null> {
  const { page, sections } = await fetchPublishedPageWithSections("about");
  if (!page) return null;

  const storySec = sections.get("story");
  const vmSec = sections.get("vision_mission");
  const portSec = sections.get("portfolio");
  const valuesSec = sections.get("core_values");
  const approachSec = sections.get("approach");
  const sustSec = sections.get("sustainability");

  const storyC = isRecord(storySec?.content) ? storySec.content : {};
  const vmC = isRecord(vmSec?.content) ? vmSec.content : {};
  const portC = isRecord(portSec?.content) ? portSec.content : {};
  const valuesC = isRecord(valuesSec?.content) ? valuesSec.content : {};
  const approachC = isRecord(approachSec?.content) ? approachSec.content : {};
  const sustC = isRecord(sustSec?.content) ? sustSec.content : {};

  const visionRaw = isRecord(vmC.vision) ? vmC.vision : {};
  const missionRaw = isRecord(vmC.mission) ? vmC.mission : {};
  const highlightRaw = isRecord(storyC.highlight) ? storyC.highlight : {};

  const storyPrimary =
    toMediaAsset(storySec?.image, storySec?.heading ?? "Company story") ??
    emptyImageAsset();
  const secondarySrc = asNullableString(storyC.secondaryImageSrc);
  const storySecondary: AboutImageAsset = secondarySrc
    ? {
        src: secondarySrc,
        alt: "Renewable energy engineers",
        isIllustrative: true,
      }
    : storyPrimary;

  const story: AboutStoryContent = {
    id: "about-story",
    eyebrow: storySec?.eyebrow ?? "",
    heading: storySec?.heading ?? "",
    headingAccent: storySec?.heading_accent ?? "",
    paragraphs: asStringArray(storyC.paragraphs),
    highlight: {
      count: asString(highlightRaw.count, "03"),
      label: asString(highlightRaw.label, "Business Areas"),
      areas: asStringArray(highlightRaw.areas),
    },
    primaryImage: storyPrimary,
    secondaryImage: storySecondary,
  };

  const visionMission: AboutVisionMissionContent = {
    id: "about-vision-mission",
    eyebrow: vmSec?.eyebrow ?? "",
    heading: vmSec?.heading ?? "",
    headingAccent: vmSec?.heading_accent ?? "",
    vision: {
      id: "vision",
      label: asString(visionRaw.label, "OUR VISION"),
      title: asString(visionRaw.title),
      description: asString(visionRaw.description),
      pillars: asStringArray(visionRaw.pillars),
    },
    mission: {
      id: "mission",
      label: asString(missionRaw.label, "OUR MISSION"),
      title: asString(missionRaw.title),
      description: asString(missionRaw.description),
      pillars: asStringArray(missionRaw.pillars),
    },
  };

  const portfolioItems: AboutPortfolioItem[] = asRecordArray(portC.items).map(
    (item, idx) => ({
      id: asString(item.id, `portfolio-${idx}`),
      slug: asString(item.slug),
      number: asString(item.number, formatNumber(idx)),
      label: asString(item.label),
      title: asString(item.title),
      description: asString(item.description),
      ctaLabel: asString(item.ctaLabel, "Explore Business"),
      ctaHref: asString(item.ctaHref, "/businesses/solar-plant"),
      icon: mapShowcaseIcon(asNullableString(item.icon)),
      image:
        toImageAssetFromUnknown(item.image, new Map()) ??
        emptyImageAsset(asString(item.title)),
    }),
  );

  const coreValuesItems: AboutCoreValueItem[] = asRecordArray(
    valuesC.items,
  ).map((item, idx) => ({
    id: asString(item.id, `value-${idx}`),
    number: asString(item.number, formatNumber(idx)),
    title: asString(item.title),
    description: asString(item.description),
    icon: mapValueIcon(asNullableString(item.icon)),
  }));

  const approachStages: AboutApproachStage[] = asRecordArray(
    approachC.stages,
  ).map((item, idx) => ({
    id: asString(item.id, `stage-${idx}`),
    number: asString(item.number, formatNumber(idx)),
    title: asString(item.title),
    description: asString(item.description),
    icon: mapApproachIcon(asNullableString(item.icon)),
  }));

  const sustainability: AboutSustainabilityContent = {
    id: "about-sustainability",
    eyebrow: sustSec?.eyebrow ?? "",
    heading: sustSec?.heading ?? "",
    headingAccent: sustSec?.heading_accent ?? "",
    description: sustSec?.description ?? "",
    commitments: asStringArray(sustC.commitments),
    cta: {
      label: sustSec?.cta_label ?? "Contact Us",
      href: sustSec?.cta_href ?? "/contact",
    },
    image:
      toMediaAsset(sustSec?.image, sustSec?.heading ?? "Sustainability") ??
      emptyImageAsset(),
  };

  return {
    hero: buildInnerHero(page),
    story,
    visionMission,
    portfolio: {
      id: "about-portfolio",
      eyebrow: portSec?.eyebrow ?? "",
      heading: portSec?.heading ?? "",
      headingAccent: portSec?.heading_accent ?? "",
      description: portSec?.description ?? "",
      items: portfolioItems,
    },
    coreValues: {
      id: "about-core-values",
      eyebrow: valuesSec?.eyebrow ?? "",
      heading: valuesSec?.heading ?? "",
      headingAccent: valuesSec?.heading_accent ?? "",
      description: valuesSec?.description ?? "",
      items: coreValuesItems,
    } as AboutCoreValuesContent,
    approach: {
      id: "about-approach",
      eyebrow: approachSec?.eyebrow ?? "",
      heading: approachSec?.heading ?? "",
      headingAccent: approachSec?.heading_accent ?? "",
      description: approachSec?.description ?? "",
      stages: approachStages,
    },
    sustainability,
  };
}

/* -------------------------------------------------------------------------- */
/* Business Detail Pages                                                       */
/* -------------------------------------------------------------------------- */

function mapProcessSteps(
  features: Array<BusinessFeatureRow & { image: MediaJoin }>,
): BusinessProcessStep[] {
  return features
    .filter((f) => f.feature_group === "process_step")
    .map((f, idx) => ({
      id: f.id,
      number: f.item_number ?? formatNumber(idx),
      title: f.title,
      description: f.description,
      icon: mapProcessIcon(f.icon_name),
    }));
}

function mapBenefits(
  features: Array<BusinessFeatureRow & { image: MediaJoin }>,
): BusinessBenefitItem[] {
  return features
    .filter((f) => f.feature_group === "benefit")
    .map((f, idx) => ({
      id: f.id,
      number: f.item_number ?? formatNumber(idx),
      title: f.title,
      description: f.description,
    }));
}

export async function getSolarPlantPageContent(): Promise<SolarPlantPageContent | null> {
  const [{ page, sections }, { business, features }, faqRows] =
    await Promise.all([
      fetchPublishedPageWithSections("solar-plant"),
      fetchPublishedBusinessFeatures("solar-plant"),
      fetchPublishedFaqsByScope("solar-plant"),
    ]);

  if (!page || !business) return null;

  const overviewSec = sections.get("overview");
  const projectsSec = sections.get("projects_intro");
  const faqSec = sections.get("faq_header");
  const overviewC = isRecord(overviewSec?.content) ? overviewSec.content : {};

  const solutions: SolarSolutionItem[] = features
    .filter((f) => f.feature_group === "solution")
    .map((f, idx) => ({
      id: f.id,
      number: f.item_number ?? formatNumber(idx),
      tag: f.tag ?? "",
      title: f.title,
      description: f.description,
      highlights: asStringArray(f.highlights),
      image:
        toMediaAsset(f.image, f.title) ??
        toMediaAsset(business.image, f.title) ??
        emptyImageAsset(f.title),
    }));

  return {
    hero: buildInnerHero(page),
    overview: {
      id: "solar-overview",
      eyebrow: overviewSec?.eyebrow ?? "",
      heading: overviewSec?.heading ?? "",
      headingAccent: overviewSec?.heading_accent ?? "",
      paragraphs: asStringArray(overviewC.paragraphs),
      keyPoints: asStringArray(overviewC.keyPoints),
      image:
        toMediaAsset(overviewSec?.image, business.title) ??
        toMediaAsset(business.image, business.title) ??
        emptyImageAsset(),
    },
    solutions: {
      id: "solar-solutions",
      eyebrow: "Solutions",
      heading: "Solar Plant",
      headingAccent: "Configurations",
      description:
        "Photovoltaic solutions structured for commercial, industrial, and utility-scale requirements.",
      items: solutions,
    },
    process: {
      id: "solar-process",
      eyebrow: "Development Process",
      heading: "How We Plan &",
      headingAccent: "Deliver",
      description:
        "Clear engineering and coordination milestones from site assessment to commissioning.",
      steps: mapProcessSteps(features),
    },
    benefits: {
      id: "solar-benefits",
      eyebrow: "Key Benefits",
      heading: "Value of Solar",
      headingAccent: "Generation",
      description:
        "Long-term operational and sustainability benefits of well-planned solar infrastructure.",
      items: mapBenefits(features),
    },
    projects: {
      id: "solar-projects",
      eyebrow: projectsSec?.eyebrow ?? "Related Projects",
      heading: projectsSec?.heading ?? "Solar",
      headingAccent: projectsSec?.heading_accent ?? "Projects",
      description: projectsSec?.description ?? "",
    },
    faq: {
      id: "solar-faq",
      eyebrow: faqSec?.eyebrow ?? "Frequently Asked Questions",
      heading: faqSec?.heading ?? "Solar Plant",
      headingAccent: faqSec?.heading_accent ?? "FAQs",
      description: faqSec?.description ?? "",
      cta: {
        label: faqSec?.cta_label ?? "Contact Us",
        href: faqSec?.cta_href ?? "/contact",
      },
      items: mapFaqs(faqRows),
    },
  };
}

export async function getWindMillPageContent(): Promise<WindMillPageContent | null> {
  const [{ page, sections }, { business, features }, faqRows] =
    await Promise.all([
      fetchPublishedPageWithSections("wind-mill"),
      fetchPublishedBusinessFeatures("wind-mill"),
      fetchPublishedFaqsByScope("wind-mill"),
    ]);

  if (!page || !business) return null;

  const overviewSec = sections.get("overview");
  const projectsSec = sections.get("projects_intro");
  const faqSec = sections.get("faq_header");
  const overviewC = isRecord(overviewSec?.content) ? overviewSec.content : {};

  const stages: WindDiagramStage[] = features
    .filter((f) => f.feature_group === "diagram_stage")
    .map((f, idx) => ({
      id: f.id,
      number: f.item_number ?? formatNumber(idx),
      title: f.title,
      description: f.description,
    }));

  const infrastructure: WindInfrastructureItem[] = features
    .filter((f) => f.feature_group === "infrastructure")
    .map((f, idx) => ({
      id: f.id,
      number: f.item_number ?? formatNumber(idx),
      label: f.label ?? "",
      title: f.title,
      description: f.description,
      image:
        toMediaAsset(f.image, f.title) ??
        toMediaAsset(business.image, f.title) ??
        emptyImageAsset(f.title),
    }));

  return {
    hero: buildInnerHero(page),
    overview: {
      id: "wind-overview",
      eyebrow: overviewSec?.eyebrow ?? "",
      heading: overviewSec?.heading ?? "",
      headingAccent: overviewSec?.heading_accent ?? "",
      paragraphs: asStringArray(overviewC.paragraphs),
      note: asString(overviewC.note, ""),
      image:
        toMediaAsset(overviewSec?.image, business.title) ??
        toMediaAsset(business.image, business.title) ??
        emptyImageAsset(),
    },
    howItWorks: {
      id: "wind-how-it-works",
      eyebrow: "How Wind Energy Works",
      heading: "From Wind to",
      headingAccent: "Clean Power",
      description:
        "How wind turbine infrastructure converts natural airflow into grid-ready electricity.",
      stages,
    },
    infrastructure: {
      id: "wind-infrastructure",
      eyebrow: "Infrastructure",
      heading: "Core Wind",
      headingAccent: "Systems",
      description:
        "Key engineering pillars supporting dependable wind energy generation.",
      items: infrastructure,
    },
    advantages: {
      id: "wind-advantages",
      eyebrow: "Advantages",
      heading: "Why Wind",
      headingAccent: "Energy",
      description:
        "Complementary generation characteristics that strengthen renewable portfolios.",
      items: mapBenefits(features),
    },
    projects: {
      id: "wind-projects",
      eyebrow: projectsSec?.eyebrow ?? "Related Projects",
      heading: projectsSec?.heading ?? "Wind",
      headingAccent: projectsSec?.heading_accent ?? "Projects",
      description: projectsSec?.description ?? "",
    },
    faq: {
      id: "wind-faq",
      eyebrow: faqSec?.eyebrow ?? "Frequently Asked Questions",
      heading: faqSec?.heading ?? "Wind Mill",
      headingAccent: faqSec?.heading_accent ?? "FAQs",
      description: faqSec?.description ?? "",
      cta: {
        label: faqSec?.cta_label ?? "Contact Us",
        href: faqSec?.cta_href ?? "/contact",
      },
      items: mapFaqs(faqRows),
    },
  };
}

export async function getPowerSalesPageContent(): Promise<PowerSalesPageContent | null> {
  const [{ page, sections }, { business, features }, faqRows] =
    await Promise.all([
      fetchPublishedPageWithSections("power-sales"),
      fetchPublishedBusinessFeatures("power-sales"),
      fetchPublishedFaqsByScope("power-sales"),
    ]);

  if (!page || !business) return null;

  const overviewSec = sections.get("overview");
  const flowSec = sections.get("energy_flow_intro");
  const faqSec = sections.get("faq_header");
  const overviewC = isRecord(overviewSec?.content) ? overviewSec.content : {};
  const flowC = isRecord(flowSec?.content) ? flowSec.content : {};

  const nodeIds: PowerFlowNode["id"][] = ["generation", "grid", "consumers"];
  const nodes: PowerFlowNode[] = features
    .filter((f) => f.feature_group === "flow_node")
    .map((f, idx) => ({
      id: nodeIds[idx] ?? "generation",
      number: f.item_number ?? formatNumber(idx),
      title: f.title,
      subtitle: f.subtitle ?? "",
      description: f.description,
    }));

  const sectors: PowerSectorItem[] = features
    .filter((f) => f.feature_group === "sector")
    .map((f) => ({
      id: f.id,
      label: f.label ?? "",
      title: f.title,
      description: f.description,
      image:
        toMediaAsset(f.image, f.title) ??
        toMediaAsset(business.image, f.title) ??
        emptyImageAsset(f.title),
    }));

  return {
    hero: buildInnerHero(page),
    overview: {
      id: "power-overview",
      eyebrow: overviewSec?.eyebrow ?? "",
      heading: overviewSec?.heading ?? "",
      headingAccent: overviewSec?.heading_accent ?? "",
      paragraphs: asStringArray(overviewC.paragraphs),
      summaryLabel: asString(overviewC.summaryLabel, "B2B Energy Focus"),
      summaryText: asString(overviewC.summaryText, ""),
      image:
        toMediaAsset(overviewSec?.image, business.title) ??
        toMediaAsset(business.image, business.title) ??
        emptyImageAsset(),
    },
    energyFlow: {
      id: "power-energy-flow",
      eyebrow: flowSec?.eyebrow ?? "Energy Flow",
      heading: flowSec?.heading ?? "From Generation to",
      headingAccent: flowSec?.heading_accent ?? "Consumption",
      description: flowSec?.description ?? "",
      disclaimer: asString(flowC.disclaimer, ""),
      nodes,
    },
    whoWeServe: {
      id: "power-who-we-serve",
      eyebrow: "Who We Serve",
      heading: "Sectors &",
      headingAccent: "Consumers",
      description:
        "Commercial, industrial, and institutional consumers exploring renewable power.",
      items: sectors,
    },
    benefits: {
      id: "power-benefits",
      eyebrow: "Key Benefits",
      heading: "Benefits of Clean",
      headingAccent: "Power Supply",
      description:
        "Long-term sustainability and operational clarity through renewable energy supply.",
      items: mapBenefits(features),
    },
    enquiryProcess: {
      id: "power-enquiry-process",
      eyebrow: "Enquiry Process",
      heading: "How to Start a",
      headingAccent: "Discussion",
      description:
        "Structured steps to explore renewable power supply options with our team.",
      steps: mapProcessSteps(features),
      cta: {
        label: "Start a Discussion",
        href: "/contact",
      } satisfies HeroCta,
    },
    faq: {
      id: "power-faq",
      eyebrow: faqSec?.eyebrow ?? "Frequently Asked Questions",
      heading: faqSec?.heading ?? "Power Sales",
      headingAccent: faqSec?.heading_accent ?? "FAQs",
      description: faqSec?.description ?? "",
      cta: {
        label: faqSec?.cta_label ?? "Contact Us",
        href: faqSec?.cta_href ?? "/contact",
      },
      items: mapFaqs(faqRows),
    },
  };
}

/* -------------------------------------------------------------------------- */
/* Contact Page                                                                */
/* -------------------------------------------------------------------------- */

export async function getContactPageContent(): Promise<ContactPageContent | null> {
  const [{ page, sections }, settings, socialLinks, faqRows] =
    await Promise.all([
      fetchPublishedPageWithSections("contact"),
      getPublicSiteSettings(),
      getSocialLinks(),
      fetchPublishedFaqsByScope("contact"),
    ]);

  if (!page || !settings) return null;

  const overviewSec = sections.get("overview");
  const focusSec = sections.get("enquiry_focus");
  const locSec = sections.get("location");
  const faqSec = sections.get("faq_header");

  const overviewC = isRecord(overviewSec?.content) ? overviewSec.content : {};
  const focusC = isRecord(focusSec?.content) ? focusSec.content : {};
  const locC = isRecord(locSec?.content) ? locSec.content : {};

  const rawCategoryOptions = asRecordArray(
    overviewC.businessCategoryOptions,
  ).map((opt) => ({
    value: asString(opt.value),
    label: asString(opt.label),
  }));
  const categoryOptions =
    rawCategoryOptions.length > 0
      ? rawCategoryOptions
      : [
          { value: "Solar Plant", label: "Solar Plant" },
          { value: "Wind Mill", label: "Wind Mill" },
          { value: "Power Sales", label: "Power Sales" },
        ];

  const focusItems: ContactPageEnquiryFocusItem[] = asRecordArray(
    focusC.items,
  ).map((item, idx) => ({
    id: asString(item.id, `focus-${idx}`),
    title: asString(item.title),
    description: asString(item.description),
    href: asString(item.href, "/contact"),
    icon: mapShowcaseIcon(asNullableString(item.icon)),
  }));

  return {
    hero: buildInnerHero(page),
    overview: {
      id: "contact-overview",
      eyebrow: overviewSec?.eyebrow ?? "",
      heading: overviewSec?.heading ?? "",
      headingAccent: overviewSec?.heading_accent ?? "",
      description: overviewSec?.description ?? "",
      workingHoursLabel: asString(overviewC.workingHoursLabel, "Working Hours"),
      workingHoursValue:
        settings.workingHours ??
        asString(overviewC.workingHoursValue, "To be updated"),
      socialLabel: asString(overviewC.socialLabel, "Connect With Us"),
      formTitle: asString(overviewC.formTitle, "Send an Enquiry"),
      formSubtitle: asString(
        overviewC.formSubtitle,
        "Tell us how we can help you.",
      ),
      submitLabel: asString(overviewC.submitLabel, "Send Enquiry"),
      manualSendNote: asString(overviewC.manualSendNote, ""),
      whatsappUnavailableNote: asString(
        overviewC.whatsappUnavailableNote,
        "WhatsApp enquiry will be enabled once the verified company number is configured.",
      ),
      businessCategoryOptions: categoryOptions,
      contact: settings.contact,
      socialLinks,
    },
    enquiryFocus: {
      id: "contact-enquiry-focus",
      eyebrow: focusSec?.eyebrow ?? "",
      heading: focusSec?.heading ?? "",
      headingAccent: focusSec?.heading_accent ?? "",
      description: focusSec?.description ?? "",
      items: focusItems,
    },
    location: {
      id: "contact-location",
      eyebrow: locSec?.eyebrow ?? "",
      heading: locSec?.heading ?? "",
      headingAccent: locSec?.heading_accent ?? "",
      description: locSec?.description ?? "",
      addressLabel: asString(locC.addressLabel, "Office Address"),
      addressPlaceholder: asString(
        locC.addressPlaceholder,
        "Office address to be updated",
      ),
      hoursLabel: asString(locC.hoursLabel, "Working Hours"),
      hoursPlaceholder: asString(
        locC.hoursPlaceholder,
        "Working hours to be updated",
      ),
      mapTitle: settings.map.title ?? asString(locC.mapTitle, "Location"),
      mapDescription:
        settings.map.description ?? asString(locC.mapDescription, ""),
      mapStatusLabel:
        settings.map.statusLabel ?? asString(locC.mapStatusLabel, ""),
      directionsLabel: asString(locC.directionsLabel, "Open in Google Maps"),
      directionsHref:
        settings.map.directionsUrl ?? asNullableString(locC.directionsHref),
    },
    faq: {
      id: "contact-faq",
      eyebrow: faqSec?.eyebrow ?? "",
      heading: faqSec?.heading ?? "",
      headingAccent: faqSec?.heading_accent ?? "",
      description: faqSec?.description ?? "",
      items: mapFaqs(faqRows),
    },
  };
}
