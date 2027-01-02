import { cacheLife, cacheTag } from "next/cache";
import { PUBLIC_CACHE_TAGS } from "@/lib/api/cache";
import {
  DEMO_CAPACITY_DISCLAIMER,
  getDemoCapacityTotals,
  isDemoPreviewEnabled,
} from "@/lib/demo/sample-projects";
import {
  fetchGooglePlaceDetails,
  isGooglePlacesConfigured,
} from "@/lib/integrations/google-places";
import { createPublicClient } from "@/lib/supabase/public";
import {
  asNullableString,
  asRecordArray,
  asString,
  asStringArray,
  isRecord,
} from "@/lib/utils/cms-parsers";
import type {
  AboutContent,
  AboutFeature,
  BusinessesContent,
  BusinessShowcaseItem,
  ContactSectionContent,
  EnergyCapacityContent,
  FaqSectionContent,
  FeaturedProjectsContent,
  GoogleReviewItem,
  GoogleReviewsContent,
  HeroContent,
  WhyChooseUsContent,
  WhyChooseUsFeature,
} from "@/types/content";
import {
  fetchPublishedBusinessesWithImages,
  getFeaturedProjects,
} from "./businesses-projects";
import {
  emptyImageAsset,
  fetchMediaMap,
  fetchPublishedFaqsByScope,
  fetchPublishedPageWithSections,
  formatCapacityValue,
  formatNumber,
  mapFaqs,
  mapShowcaseIcon,
  mapWhyIcon,
  toImageAssetFromUnknown,
  toMediaAsset,
  type ReviewRow,
} from "./shared";
import { getContactInfo } from "./site";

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
