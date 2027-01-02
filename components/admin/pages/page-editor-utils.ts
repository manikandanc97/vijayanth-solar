import {
  asRecord,
  type PageHeroBreadcrumb,
  type PageHeroDraft,
  type PageSeoDraft,
  type SectionDraft,
} from "@/components/admin/pages/section-editors/shared-fields";
import type { Database } from "@/types/database";

type PageRow = Database["public"]["Tables"]["pages"]["Row"];
type PageSectionRow = Database["public"]["Tables"]["page_sections"]["Row"];

/**
 * Parses a raw JSON breadcrumb array for editing without dropping empty labels.
 */
export function parseBreadcrumbs(value: unknown): PageHeroBreadcrumb[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object" && !Array.isArray(item)),
    )
    .map((item) => {
      const label = typeof item.label === "string" ? item.label : "";
      const href = typeof item.href === "string" ? item.href : undefined;
      return href ? { label, href } : { label };
    });
}

/**
 * Builds an editable section draft cloned from a persisted page_sections row.
 */
export function buildSectionDraft(section: PageSectionRow): SectionDraft {
  return {
    eyebrow: section.eyebrow ?? "",
    heading: section.heading ?? "",
    heading_accent: section.heading_accent ?? "",
    description: section.description ?? "",
    cta_label: section.cta_label ?? "",
    cta_href: section.cta_href ?? "",
    secondary_cta_label: section.secondary_cta_label ?? "",
    secondary_cta_href: section.secondary_cta_href ?? "",
    image_id: section.image_id,
    is_visible: section.is_visible,
    status: section.status,
    is_placeholder: section.is_placeholder,
    content: structuredClone(asRecord(section.content)),
  };
}

/**
 * Builds an editable page hero draft cloned from a persisted pages row.
 */
export function buildHeroDraft(page: PageRow): PageHeroDraft {
  return {
    hero_eyebrow: page.hero_eyebrow ?? "",
    hero_heading: page.hero_heading ?? "",
    hero_heading_accent: page.hero_heading_accent ?? "",
    hero_description: page.hero_description ?? "",
    hero_image_id: page.hero_image_id,
    breadcrumbs: structuredClone(parseBreadcrumbs(page.breadcrumbs)),
  };
}

/**
 * Builds an editable page SEO draft cloned from a persisted pages row.
 */
export function buildSeoDraft(page: PageRow): PageSeoDraft {
  return {
    title: page.title,
    seo_title: page.seo_title ?? "",
    seo_description: page.seo_description ?? "",
    canonical_path: page.canonical_path ?? "",
    og_image_id: page.og_image_id,
    no_index: page.no_index,
    status: page.status,
    is_placeholder: page.is_placeholder,
  };
}

/**
 * Trims a string and converts blank values to null for database updates.
 */
export function emptyToNull(value: string): string | null {
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}
