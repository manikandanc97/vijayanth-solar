export type BusinessSlug =
  "solar-energy" | "wind-energy" | "power-supply" | "epc-projects";

export type NavigationIconName = "solar" | "wind" | "power";

export interface NavigationItem {
  id: string;
  label: string;
  href: string;
  description?: string;
  icon?: NavigationIconName;
  isPendingRoute?: boolean;
  children?: NavigationItem[];
}

export interface HeaderCtaConfig {
  label: string;
  href: string;
  isPendingRoute?: boolean;
}

export interface SocialLink {
  id: "whatsapp" | "facebook" | "instagram" | "linkedin";
  label: string;
  href: string | null;
  verified: boolean;
}

export interface ContactInfo {
  phone: string | null;
  email: string | null;
  whatsappNumber: string | null;
  address: string | null;
  verified: boolean;
}

export interface CompanyInfo {
  id: string;
  name: string;
  brandSubtitle: string;
  tagline: string;
  description: string;
  verified: boolean;
}

export interface BusinessCategory {
  id: string;
  slug: BusinessSlug;
  title: string;
  shortTitle: string;
  summary: string;
  icon: "solar" | "wind" | "power" | "transmission";
  order: number;
  published: boolean;
  isPlaceholder: boolean;
}

export type ProjectStatus = "completed" | "ongoing";

export type ProjectCapacityType = "installed" | "planned";

export interface ProjectRecord {
  id: string;
  slug: string;
  order: number;
  title: string;
  category: BusinessSlug;
  categoryLabel: string;
  status: ProjectStatus;
  location: string;
  capacityType: ProjectCapacityType;
  capacityValue?: number | null;
  capacityLabel: string;
  capacityUnit: "kW" | "MW";
  summary: string;
  href: string;
  isPendingDestination?: boolean;
  icon: "solar" | "wind";
  featured: boolean;
  published: boolean;
  isPlaceholder: boolean;
  imageSrc: string;
  imageAlt: string;
  isIllustrativeImage: boolean;
}

export interface FeaturedProjectsContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  cta: HeroCta;
  backgroundImage: {
    src: string;
    alt: string;
  };
  projects: ProjectRecord[];
}

export interface HeroCta {
  label: string;
  href: string;
  isPendingDestination?: boolean;
}

export interface HeroContent {
  id: string;
  eyebrow: string;
  heading: string;
  description: string;
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
  image: {
    src: string;
    alt: string;
    isIllustrative: boolean;
  };
}

export type AboutFeatureIconName = "solar" | "power";

export interface AboutFeature {
  id: string;
  title: string;
  description: string;
  icon: AboutFeatureIconName;
}

export interface AboutImageAsset {
  src: string;
  alt: string;
  isIllustrative: boolean;
}

export interface AboutContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  circularBadge: {
    ringText: string;
    ariaLabel: string;
    href: string;
  };
  highlight: {
    count: string;
    label: string;
    tags?: string[];
  };
  images: {
    primary: AboutImageAsset;
    secondary: AboutImageAsset;
    supporting: AboutImageAsset;
  };
  features: AboutFeature[];
  primaryCta: HeroCta;
  secondaryCta: HeroCta;
}

export type BusinessShowcaseIconName = "solar" | "wind" | "power";

export interface BusinessShowcaseItem {
  id: string;
  slug: string;
  order: number;
  number: string;
  categoryLabel: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  isPendingDestination?: boolean;
  icon: BusinessShowcaseIconName;
  image: AboutImageAsset;
}

export interface BusinessesContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  items: BusinessShowcaseItem[];
}

export type CapacityUnit = "kW" | "MW";

export type CapacityMetricIconName = "solar" | "wind" | "power";

export interface CapacityMetricData {
  id: string;
  label: string;
  scope: ProjectCapacityType;
  unit: CapacityUnit;
  normalizedKw: number | null;
  formattedValue: string;
  hasVerifiedData: boolean;
  description: string;
  icon: CapacityMetricIconName;
}

export interface EnergyCapacityContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  totalInstalled: {
    id: string;
    label: string;
    unit: CapacityUnit;
    normalizedKw: number | null;
    formattedValue: string;
    hasVerifiedData: boolean;
    description: string;
  };
  metrics: CapacityMetricData[];
  disclaimer: string;
  cta: HeroCta;
}

export type WhyChooseUsIconName =
  "solar" | "portfolio" | "transmission" | "wind";

export interface WhyChooseUsFeature {
  id: string;
  order: number;
  number: string;
  title: string;
  description: string;
  icon: WhyChooseUsIconName;
}

export interface WhyChooseUsContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  image: AboutImageAsset;
  statementPanel: {
    label: string;
    title: string;
  };
  features: WhyChooseUsFeature[];
  cta: HeroCta;
}

export interface ContactSectionContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  directWhatsappLabel: string;
  whatsappUnavailableNote: string;
  formTitle: string;
  formSubtitle: string;
  submitLabel: string;
  manualSendNote: string;
  businessCategoryOptions: { value: string; label: string }[];
  contact: ContactInfo;
}

export interface GoogleReviewItem {
  id: string;
  number: string;
  quote: string;
  reviewerName: string;
  sourceLabel: string;
  rating?: number | null;
  sourceUrl?: string | null;
  reviewedAt?: string | null;
  isPlaceholder: boolean;
}

export interface GoogleReviewsContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  summaryTitle: string;
  summaryStatus: string;
  ratingPlaceholderLabel: string;
  googleRating?: number | null;
  googleReviewCount?: number | null;
  googleMapsUrl?: string | null;
  cta: HeroCta;
  reviews: GoogleReviewItem[];
}

export type BlogCategory =
  "Solar Energy" | "Wind Energy" | "Power Supply" | "Sustainability";

export type BlogContentBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

export interface BlogArticle {
  id: string;
  slug: string;
  category: BlogCategory;
  title: string;
  excerpt: string;
  href: string;
  publishedAt: string;
  dateLabel: string;
  readingTimeMinutes: number;
  readingTimeLabel: string;
  image: AboutImageAsset;
  heroImage?: AboutImageAsset;
  featured: boolean;
  isPlaceholder: boolean;
  content: BlogContentBlock[];
}

export interface BlogsPageContent {
  hero: InnerPageHeroContent;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  readMoreLabel: string;
  categories: readonly ("All" | BlogCategory)[];
  provisionalNote: string;
}

export interface BlogsInsightsContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  featuredBadgeLabel: string;
  readMoreLabel: string;
  cta: HeroCta;
  articles: BlogArticle[];
}

export interface FaqItem {
  id: string;
  number: string;
  question: string;
  answer: string;
}

export interface FaqSectionContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  cta: HeroCta;
  items: FaqItem[];
}

export interface SeoMetadataConfig {
  title: string;
  description: string;
  canonicalPath: string;
}

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

export interface InnerPageHeroContent {
  eyebrow?: string;
  heading: string;
  headingAccent?: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  image: AboutImageAsset;
}

export interface AboutStoryContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  paragraphs: string[];
  highlight: {
    count: string;
    label: string;
    areas: string[];
  };
  primaryImage: AboutImageAsset;
  secondaryImage: AboutImageAsset;
}

export interface VisionMissionItem {
  id: "vision" | "mission";
  label: string;
  title: string;
  description: string;
  pillars: string[];
}

export interface AboutVisionMissionContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  vision: VisionMissionItem;
  mission: VisionMissionItem;
}

export interface AboutPortfolioItem {
  id: string;
  slug: string;
  number: string;
  label: string;
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  icon: BusinessShowcaseIconName;
  image: AboutImageAsset;
}

export interface AboutPortfolioContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  items: AboutPortfolioItem[];
}

export type AboutValueIconName =
  "responsibility" | "integrity" | "sustainability" | "collaboration";

export interface AboutCoreValueItem {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: AboutValueIconName;
}

export interface AboutCoreValuesContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  items: AboutCoreValueItem[];
}

export type AboutApproachIconName =
  "understand" | "plan" | "develop" | "support";

export interface AboutApproachStage {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: AboutApproachIconName;
}

export interface AboutApproachContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  stages: AboutApproachStage[];
}

export interface AboutSustainabilityContent {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  commitments: string[];
  cta: HeroCta;
  image: AboutImageAsset;
}

export interface AboutPageContent {
  hero: InnerPageHeroContent;
  story: AboutStoryContent;
  visionMission: AboutVisionMissionContent;
  portfolio: AboutPortfolioContent;
  coreValues: AboutCoreValuesContent;
  approach: AboutApproachContent;
  sustainability: AboutSustainabilityContent;
}

export interface BusinessBenefitItem {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface BusinessProcessStep {
  id: string;
  number: string;
  title: string;
  description: string;
  icon: "assess" | "plan" | "develop" | "monitor" | "connect" | "discuss";
}

export interface BusinessFaqBlock {
  id: string;
  eyebrow: string;
  heading: string;
  headingAccent: string;
  description: string;
  cta: HeroCta;
  items: FaqItem[];
}

export interface SolarSolutionItem {
  id: string;
  number: string;
  tag: string;
  title: string;
  description: string;
  highlights: string[];
  image: AboutImageAsset;
}

export interface SolarPlantPageContent {
  hero: InnerPageHeroContent;
  overview: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    paragraphs: string[];
    keyPoints: string[];
    image: AboutImageAsset;
  };
  solutions: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: SolarSolutionItem[];
  };
  process: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    steps: BusinessProcessStep[];
  };
  benefits: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: BusinessBenefitItem[];
  };
  projects: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
  };
  faq: BusinessFaqBlock;
}

export interface WindDiagramStage {
  id: string;
  number: string;
  title: string;
  description: string;
}

export interface WindInfrastructureItem {
  id: string;
  number: string;
  label: string;
  title: string;
  description: string;
  image: AboutImageAsset;
}

export interface WindMillPageContent {
  hero: InnerPageHeroContent;
  overview: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    paragraphs: string[];
    note: string;
    image: AboutImageAsset;
  };
  howItWorks: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    stages: WindDiagramStage[];
  };
  infrastructure: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: WindInfrastructureItem[];
  };
  advantages: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: BusinessBenefitItem[];
  };
  projects: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
  };
  faq: BusinessFaqBlock;
}

export interface PowerFlowNode {
  id: "generation" | "grid" | "consumers";
  number: string;
  title: string;
  subtitle: string;
  description: string;
}

export interface PowerSectorItem {
  id: string;
  label: string;
  title: string;
  description: string;
  image: AboutImageAsset;
}

export interface PowerSalesPageContent {
  hero: InnerPageHeroContent;
  overview: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    paragraphs: string[];
    summaryLabel: string;
    summaryText: string;
    image: AboutImageAsset;
  };
  energyFlow: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    disclaimer: string;
    nodes: PowerFlowNode[];
  };
  whoWeServe: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: PowerSectorItem[];
  };
  benefits: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: BusinessBenefitItem[];
  };
  enquiryProcess: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    steps: BusinessProcessStep[];
    cta: HeroCta;
  };
  faq: BusinessFaqBlock;
}

export interface ContactPageEnquiryFocusItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: BusinessShowcaseIconName;
}

export interface ContactPageContent {
  hero: InnerPageHeroContent;
  overview: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    workingHoursLabel: string;
    workingHoursValue: string;
    socialLabel: string;
    formTitle: string;
    formSubtitle: string;
    submitLabel: string;
    manualSendNote: string;
    whatsappUnavailableNote: string;
    businessCategoryOptions: { value: string; label: string }[];
    contact: ContactInfo;
    socialLinks: SocialLink[];
  };
  enquiryFocus: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: ContactPageEnquiryFocusItem[];
  };
  location: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    addressLabel: string;
    addressPlaceholder: string;
    hoursLabel: string;
    hoursPlaceholder: string;
    mapTitle: string;
    mapDescription: string;
    mapStatusLabel: string;
    directionsLabel: string;
    directionsHref: string | null;
  };
  faq: {
    id: string;
    eyebrow: string;
    heading: string;
    headingAccent: string;
    description: string;
    items: FaqItem[];
  };
}
