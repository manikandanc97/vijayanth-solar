import type { BlogCategory, BlogContentBlock } from "@/types/content";

export interface TocHeadingItem {
  id: string;
  text: string;
}

export interface KeyInsightCallout {
  label: string;
  text: string;
  insertAfterHeadingIndex: number;
  icon: "solar" | "wind" | "power" | "transmission";
}

export interface BusinessExplorationConfig {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  href: string;
  icon: "solar" | "wind" | "power";
}

export function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export function extractArticleHeadings(
  blocks: BlogContentBlock[],
): TocHeadingItem[] {
  const seen = new Map<string, number>();
  const items: TocHeadingItem[] = [];

  for (const block of blocks) {
    if (block.type !== "heading") continue;
    const base = slugifyHeading(block.text) || "section";
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    const id = count === 0 ? base : `${base}-${count + 1}`;
    items.push({ id, text: block.text });
  }

  return items;
}

const CALLOUT_BY_SLUG: Record<string, KeyInsightCallout> = {
  "future-of-solar-power-in-india": {
    label: "Key Insight",
    text: "Solar photovoltaic systems peak during core business hours, making well-engineered solar plants naturally aligned with commercial and industrial daytime electricity demand.",
    insertAfterHeadingIndex: 1,
    icon: "solar",
  },
  "understanding-wind-energy-infrastructure": {
    label: "Key Insight",
    text: "Reliable wind generation starts before erection: disciplined site assessment, terrain planning, and grid coordination protect both structural integrity and long-term availability.",
    insertAfterHeadingIndex: 1,
    icon: "wind",
  },
  "renewable-power-for-modern-businesses": {
    label: "Key Insight",
    text: "Matching clean energy procurement to a facility's actual load profile—baseline demand, daytime peaks, and seasonal shifts—is the most practical foundation for reliable transition.",
    insertAfterHeadingIndex: 1,
    icon: "power",
  },
  "building-a-sustainable-future-through-clean-energy": {
    label: "Key Insight",
    text: "Long-term energy sustainability is built through diversified clean sources, durable infrastructure choices, and preventive stewardship across the entire operating life of an asset.",
    insertAfterHeadingIndex: 1,
    icon: "transmission",
  },
};

export function getArticleKeyInsight(slug: string): KeyInsightCallout | null {
  return CALLOUT_BY_SLUG[slug] ?? null;
}

const BUSINESS_CARD_BY_CATEGORY: Record<
  BlogCategory,
  BusinessExplorationConfig
> = {
  "Solar Energy": {
    eyebrow: "OUR BUSINESS",
    title: "Solar Plant Solutions",
    description:
      "Explore how Vidhyan Cosmic Powers approaches utility-scale, commercial, and industrial solar plant development.",
    ctaLabel: "Explore Solar Plant",
    href: "/businesses/solar-plant",
    icon: "solar",
  },
  "Wind Energy": {
    eyebrow: "OUR BUSINESS",
    title: "Wind Mill Infrastructure",
    description:
      "Learn about our wind power generation focus and how wind assets complement daytime solar electricity.",
    ctaLabel: "Explore Wind Mill",
    href: "/businesses/wind-mill",
    icon: "wind",
  },
  "Power Supply": {
    eyebrow: "OUR BUSINESS",
    title: "Renewable Power Sales",
    description:
      "See how grid-connected clean power supply supports commercial, industrial, and institutional electricity needs.",
    ctaLabel: "Explore Power Sales",
    href: "/businesses/power-sales",
    icon: "power",
  },
  Sustainability: {
    eyebrow: "OUR BUSINESS",
    title: "Clean Energy Supply",
    description:
      "Discover how solar and wind generation work together to deliver dependable, responsible renewable electricity.",
    ctaLabel: "Explore Power Sales",
    href: "/businesses/power-sales",
    icon: "power",
  },
};

export function getBusinessExplorationForCategory(
  category: BlogCategory,
): BusinessExplorationConfig {
  return BUSINESS_CARD_BY_CATEGORY[category];
}
