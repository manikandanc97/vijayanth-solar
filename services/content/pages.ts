import {
  asNullableString,
  asRecordArray,
  asString,
  asStringArray,
  isRecord,
} from "@/lib/utils/cms-parsers";
import type {
  AboutApproachStage,
  AboutCoreValueItem,
  AboutCoreValuesContent,
  AboutImageAsset,
  AboutPageContent,
  AboutPortfolioItem,
  AboutStoryContent,
  AboutSustainabilityContent,
  AboutVisionMissionContent,
  BusinessBenefitItem,
  BusinessProcessStep,
  ContactPageContent,
  ContactPageEnquiryFocusItem,
  HeroCta,
  PowerFlowNode,
  PowerSalesPageContent,
  PowerSectorItem,
  SolarPlantPageContent,
  SolarSolutionItem,
  WindDiagramStage,
  WindInfrastructureItem,
  WindMillPageContent,
} from "@/types/content";
import { fetchPublishedBusinessFeatures } from "./businesses-projects";
import {
  buildInnerHero,
  emptyImageAsset,
  fetchPublishedFaqsByScope,
  fetchPublishedPageWithSections,
  formatNumber,
  mapApproachIcon,
  mapFaqs,
  mapProcessIcon,
  mapShowcaseIcon,
  mapValueIcon,
  toImageAssetFromUnknown,
  toMediaAsset,
  type BusinessFeatureRow,
  type MediaJoin,
} from "./shared";
import { getPublicSiteSettings, getSocialLinks } from "./site";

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
