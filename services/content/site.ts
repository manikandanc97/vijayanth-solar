import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import { createPublicClient } from "@/lib/supabase/public";
import type {
  CompanyInfo,
  ContactInfo,
  NavigationItem,
  SocialLink,
} from "@/types/content";
import {
  fetchPublishedPageWithSections,
  mapNavIcon,
  toPublicMediaAsset,
  type MediaJoin,
  type NavigationRow,
  type PublicNavigation,
  type PublicPageSeo,
  type PublicSiteSettings,
  type SiteSettingsRow,
  type SocialLinkRow,
} from "./shared";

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
