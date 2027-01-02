import type {
  NavigationItemRow,
  SiteSettingsRow,
  SocialLinkRow,
} from "@/services/admin-settings.service";

export type SettingsTabId =
  "general" | "branding" | "contact" | "social" | "navigation" | "seo";

export interface SettingsFormState {
  company_name: string;
  brand_subtitle: string;
  tagline: string;
  description: string;
  logo_media_id: string | null;
  logo_dark_media_id: string | null;
  default_og_media_id: string | null;
  phone: string;
  email: string;
  whatsapp_number: string;
  address: string;
  working_hours: string;
  map_title: string;
  map_description: string;
  map_status_label: string;
  map_directions_url: string;
  map_latitude: string;
  map_longitude: string;
  default_seo_title: string;
  default_seo_description: string;
  is_verified: boolean;
}

export interface SocialLinkDraft {
  id: string;
  platform: SocialLinkRow["platform"];
  label: string;
  href: string;
  is_verified: boolean;
  is_visible: boolean;
  display_order: number;
}

export interface NavigationItemDraft {
  id: string;
  location: NavigationItemRow["location"];
  parent_id: string | null;
  icon_name: string | null;
  label: string;
  href: string;
  description: string;
  is_external: boolean;
  is_pending_route: boolean;
  is_visible: boolean;
  display_order: number;
}

export function toSettingsForm(row: SiteSettingsRow): SettingsFormState {
  return {
    company_name: row.company_name ?? "",
    brand_subtitle: row.brand_subtitle ?? "",
    tagline: row.tagline ?? "",
    description: row.description ?? "",
    logo_media_id: row.logo_media_id,
    logo_dark_media_id: row.logo_dark_media_id,
    default_og_media_id: row.default_og_media_id,
    phone: row.phone ?? "",
    email: row.email ?? "",
    whatsapp_number: row.whatsapp_number ?? "",
    address: row.address ?? "",
    working_hours: row.working_hours ?? "",
    map_title: row.map_title ?? "",
    map_description: row.map_description ?? "",
    map_status_label: row.map_status_label ?? "",
    map_directions_url: row.map_directions_url ?? "",
    map_latitude:
      row.map_latitude === null || row.map_latitude === undefined
        ? ""
        : String(row.map_latitude),
    map_longitude:
      row.map_longitude === null || row.map_longitude === undefined
        ? ""
        : String(row.map_longitude),
    default_seo_title: row.default_seo_title ?? "",
    default_seo_description: row.default_seo_description ?? "",
    is_verified: Boolean(row.is_verified),
  };
}

export function toSocialDrafts(
  rows: readonly SocialLinkRow[],
): SocialLinkDraft[] {
  return rows.map((row) => ({
    id: row.id,
    platform: row.platform,
    label: row.label,
    href: row.href ?? "",
    is_verified: row.is_verified,
    is_visible: row.is_visible,
    display_order: row.display_order,
  }));
}

export function toNavigationDrafts(
  rows: readonly NavigationItemRow[],
): NavigationItemDraft[] {
  return rows.map((row) => ({
    id: row.id,
    location: row.location,
    parent_id: row.parent_id,
    icon_name: row.icon_name,
    label: row.label,
    href: row.href,
    description: row.description ?? "",
    is_external: row.is_external,
    is_pending_route: row.is_pending_route,
    is_visible: row.is_visible,
    display_order: row.display_order,
  }));
}

export function extractApiError(
  payload: unknown,
  fallback: string,
): {
  message: string;
  fieldErrors: Record<string, string>;
} {
  const result: Record<string, string> = {};
  if (
    payload &&
    typeof payload === "object" &&
    "error" in payload &&
    payload.error &&
    typeof payload.error === "object"
  ) {
    const errObj = payload.error as {
      message?: string;
      fieldErrors?: Record<string, string[]>;
    };
    if (errObj.fieldErrors && typeof errObj.fieldErrors === "object") {
      for (const [key, messages] of Object.entries(errObj.fieldErrors)) {
        if (Array.isArray(messages) && messages[0]) {
          result[key] = messages[0];
        }
      }
    }
    return {
      message: errObj.message || fallback,
      fieldErrors: result,
    };
  }
  return { message: fallback, fieldErrors: result };
}

export function formatPlatformLabel(
  platform: SocialLinkRow["platform"],
): string {
  switch (platform) {
    case "whatsapp":
      return "WhatsApp";
    case "facebook":
      return "Facebook";
    case "instagram":
      return "Instagram";
    case "linkedin":
      return "LinkedIn";
  }
}

export function parseCoordinateForPreview(value: string): number | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) ? parsed : null;
}
