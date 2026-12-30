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
  cta: HeroCta;
  reviews: GoogleReviewItem[];
}

export interface BlogArticle {
  id: string;
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  href: string;
  image: AboutImageAsset;
  featured: boolean;
  isPlaceholder: boolean;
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
