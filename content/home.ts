import type {
  AboutContent,
  BlogsInsightsContent,
  BusinessesContent,
  ContactSectionContent,
  EnergyCapacityContent,
  FaqSectionContent,
  FeaturedProjectsContent,
  GoogleReviewsContent,
  HeroContent,
  WhyChooseUsContent,
} from "@/types/content";

/**
 * PHASE 1 STATIC HOMEPAGE CONTENT
 * Copy and illustrative image assets sourced from approved Google Stitch project
 * `13321528990238563396` (Home — Desktop `node_3455428337903841302`, Home — Mobile `node_11470006088512614007`).
 *
 * Image note: Photography is illustrative renewable energy imagery from the approved
 * Stitch design and must not be presented as verified company-owned project photos.
 */
export const heroContent: HeroContent = {
  id: "home-hero",
  eyebrow: "Powering a Sustainable Future",
  heading: "Powering Progress. Naturally.",
  description:
    "Advancing a cleaner energy future through solar power plants, wind energy, and reliable renewable power solutions for businesses and institutions.",
  primaryCta: {
    label: "Explore Our Businesses",
    href: "#businesses",
    isPendingDestination: true,
  },
  secondaryCta: {
    label: "View Projects",
    href: "#projects",
    isPendingDestination: true,
  },
  image: {
    src: "/images/hero-solar-wind-plant.jpg",
    alt: "Utility-scale solar photovoltaic plant and wind turbines across a sunlit landscape",
    isIllustrative: true,
  },
};

export const aboutContent: AboutContent = {
  id: "home-about",
  eyebrow: "About Our Company",
  heading: "Building a cleaner tomorrow",
  headingAccent: "through renewable energy.",
  description:
    "Vidhyan Cosmic Powers brings together solar power plants, wind energy, and renewable power supply to support the growing energy needs of businesses and institutions. Our focus is on contributing to a cleaner and more sustainable energy future.",
  circularBadge: {
    ringText: "EXPLORE OUR ENERGY • EXPLORE OUR ENERGY •",
    ariaLabel: "Explore our renewable energy business areas",
    href: "#businesses",
  },
  highlight: {
    count: "03",
    label: "Renewable Energy Business Areas",
    tags: ["Solar", "Wind", "Power"],
  },
  images: {
    primary: {
      src: "/images/about-engineers-planning.jpg",
      alt: "Renewable energy engineers reviewing solar plant plans on site",
      isIllustrative: true,
    },
    secondary: {
      src: "/images/about-engineers-inspecting.jpg",
      alt: "Engineers inspecting utility-scale photovoltaic solar panels",
      isIllustrative: true,
    },
    supporting: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Utility-scale wind turbines and clean power transmission lines",
      isIllustrative: true,
    },
  },
  features: [
    {
      id: "about-feature-infrastructure",
      title: "Renewable Energy Infrastructure",
      description:
        "Focused on solar power plant development and wind energy infrastructure.",
      icon: "solar",
    },
    {
      id: "about-feature-solutions",
      title: "Business-Focused Power Solutions",
      description:
        "Renewable power solutions for commercial businesses and institutions.",
      icon: "power",
    },
  ],
  primaryCta: {
    label: "More About Us",
    href: "/about",
    isPendingDestination: true,
  },
  secondaryCta: {
    label: "Explore Our Businesses",
    href: "#businesses",
    isPendingDestination: true,
  },
};

export const businessesContent: BusinessesContent = {
  id: "home-businesses",
  eyebrow: "Our Core Businesses",
  heading: "Three energies.",
  headingAccent: "One sustainable future.",
  description:
    "Developing renewable energy infrastructure and power solutions through solar plants, wind energy, and electricity supply for businesses and institutions.",
  items: [
    {
      id: "business-solar-plant",
      slug: "solar-plant",
      order: 1,
      number: "01",
      categoryLabel: "Solar Energy",
      title: "Solar Plant",
      description:
        "Developing large-scale solar power plants that harness renewable energy for sustainable electricity generation.",
      ctaLabel: "Explore Solar Plants",
      ctaHref: "#solar-plants",
      isPendingDestination: true,
      icon: "solar",
      image: {
        src: "/images/business-solar-plant.jpg",
        alt: "Aerial view of a large-scale utility photovoltaic solar power plant in an Indian landscape",
        isIllustrative: true,
      },
    },
    {
      id: "business-wind-mill",
      slug: "wind-mill",
      order: 2,
      number: "02",
      categoryLabel: "Wind Energy",
      title: "Wind Mill",
      description:
        "Harnessing the natural power of wind to support cleaner and more sustainable electricity generation.",
      ctaLabel: "Explore Wind Energy",
      ctaHref: "#wind-energy",
      isPendingDestination: true,
      icon: "wind",
      image: {
        src: "/images/business-wind-mill.jpg",
        alt: "Wind turbines across open sunlit plains and hills inspired by the Coimbatore region of Tamil Nadu",
        isIllustrative: true,
      },
    },
    {
      id: "business-power-sales",
      slug: "power-sales",
      order: 3,
      number: "03",
      categoryLabel: "Energy Supply",
      title: "Power Sales",
      description:
        "Supplying renewable power to businesses, institutions, and large-scale commercial energy consumers.",
      ctaLabel: "Explore Power Sales",
      ctaHref: "#power-sales",
      isPendingDestination: true,
      icon: "power",
      image: {
        src: "/images/business-power-sales.jpg",
        alt: "High-voltage electrical substation and power transmission infrastructure at golden hour",
        isIllustrative: true,
      },
    },
  ],
};

export const featuredProjectsSectionContent: Omit<
  FeaturedProjectsContent,
  "projects"
> = {
  id: "home-featured-projects",
  eyebrow: "Our Project Portfolio",
  heading: "Turning Clean Energy",
  headingAccent: "Into Reality.",
  description:
    "Explore our renewable energy initiatives, from completed installations to ongoing projects shaping a more sustainable energy future.",
  cta: {
    label: "View All Projects",
    href: "#all-projects",
    isPendingDestination: true,
  },
  backgroundImage: {
    src: "/images/hero-solar-wind-plant.jpg",
    alt: "",
  },
};

export const energyCapacitySectionContent: Omit<
  EnergyCapacityContent,
  "totalInstalled" | "metrics"
> & {
  totalMeta: {
    id: string;
    label: string;
    description: string;
  };
  metricMeta: {
    solar: { id: string; label: string; description: string };
    wind: { id: string; label: string; description: string };
    ongoing: { id: string; label: string; description: string };
  };
} = {
  id: "energy-footprint",
  eyebrow: "Our Energy Footprint",
  heading: "Generating Energy.",
  headingAccent: "Creating Impact.",
  description:
    "Our renewable energy infrastructure brings together solar and wind power to support sustainable electricity generation and the growing energy needs of businesses and institutions.",
  totalMeta: {
    id: "total-installed-capacity",
    label: "Total Installed Capacity",
    description: "Combined installed renewable energy capacity.",
  },
  metricMeta: {
    solar: {
      id: "solar-capacity",
      label: "Solar Capacity",
      description: "Installed solar power plant capacity.",
    },
    wind: {
      id: "wind-capacity",
      label: "Wind Capacity",
      description: "Installed wind energy capacity.",
    },
    ongoing: {
      id: "ongoing-project-capacity",
      label: "Ongoing Project Capacity",
      description: "Planned capacity of ongoing renewable energy projects.",
    },
  },
  disclaimer:
    "Capacity figures shown are placeholders pending verified project capacity data from Vidhyan Cosmic Powers.",
  cta: {
    label: "Explore Our Energy Projects",
    href: "#projects",
    isPendingDestination: true,
  },
};

export const whyChooseUsContent: WhyChooseUsContent = {
  id: "why-choose-us",
  eyebrow: "The Cosmic Advantage",
  heading: "More Than Energy.",
  headingAccent: "A Better Tomorrow.",
  description:
    "With a focus on renewable energy infrastructure and business-oriented power solutions, Vidhyan Cosmic Powers aims to contribute to a more sustainable and responsible energy future.",
  image: {
    src: "/images/why-choose-us-engineers.jpg",
    alt: "Renewable energy engineers inspecting a large-scale photovoltaic solar power plant in natural morning sunlight",
    isIllustrative: true,
  },
  statementPanel: {
    label: "Our Purpose",
    title: "Energy with Responsibility.",
  },
  features: [
    {
      id: "renewable-energy-focus",
      order: 1,
      number: "01",
      title: "Renewable Energy Focus",
      description:
        "Focused on harnessing solar and wind resources through renewable energy infrastructure.",
      icon: "solar",
    },
    {
      id: "diversified-energy-portfolio",
      order: 2,
      number: "02",
      title: "Diversified Energy Portfolio",
      description:
        "Bringing together solar plants, wind energy, and power sales across complementary business areas.",
      icon: "portfolio",
    },
    {
      id: "business-focused-solutions",
      order: 3,
      number: "03",
      title: "Business-Focused Solutions",
      description:
        "Supporting the renewable power requirements of businesses, institutions, and commercial energy consumers.",
      icon: "transmission",
    },
    {
      id: "sustainable-vision",
      order: 4,
      number: "04",
      title: "Sustainable Vision",
      description:
        "Working towards a cleaner energy future through responsible renewable energy development.",
      icon: "wind",
    },
  ],
  cta: {
    label: "Get to Know Us",
    href: "#about",
    isPendingDestination: false,
  },
};

export const contactSectionContent: Omit<ContactSectionContent, "contact"> = {
  id: "contact",
  eyebrow: "Let's Connect",
  heading: "Let's Power a",
  headingAccent: "Better Future Together.",
  description:
    "Interested in solar power plants, wind energy, or renewable power supply? Connect with us to explore energy opportunities for your business or institution.",
  directWhatsappLabel: "Chat on WhatsApp",
  whatsappUnavailableNote:
    "WhatsApp enquiry will be enabled once the verified company number is configured.",
  formTitle: "Send an Enquiry",
  formSubtitle: "Tell us how we can help you.",
  submitLabel: "Send via WhatsApp",
  manualSendNote: "Continue to WhatsApp to send your enquiry manually.",
  businessCategoryOptions: [
    { value: "Solar Plant", label: "Solar Plant" },
    { value: "Wind Mill", label: "Wind Mill" },
    { value: "Power Sales", label: "Power Sales" },
  ],
};

export const googleReviewsContent: GoogleReviewsContent = {
  id: "google-reviews",
  eyebrow: "Google Reviews",
  heading: "Powered by Energy.",
  headingAccent: "Built on Trust.",
  description:
    "See what commercial and institutional partners value about working with Vidhyan Cosmic Powers. Verified Google Reviews will appear here once published.",
  summaryTitle: "Google Reviews",
  summaryStatus: "Rating pending verified Google profile sync",
  ratingPlaceholderLabel: "Rating Placeholder",
  cta: {
    label: "View Google Reviews",
    href: "#google-reviews-profile",
    isPendingDestination: true,
  },
  reviews: [
    {
      id: "review-placeholder-01",
      number: "01",
      quote:
        "Review content placeholder — Verified Google Review feedback on Vidhyan Cosmic Powers’ solar power plant execution, engineering precision, and commissioning will appear here.",
      reviewerName: "Reviewer Name Placeholder",
      sourceLabel: "Verified Google Review • Pending",
      isPlaceholder: true,
    },
    {
      id: "review-placeholder-02",
      number: "02",
      quote:
        "Review content placeholder — Verified Google Review feedback on wind energy infrastructure, grid reliability, and ongoing plant operations will appear here.",
      reviewerName: "Reviewer Name Placeholder",
      sourceLabel: "Verified Google Review • Pending",
      isPlaceholder: true,
    },
    {
      id: "review-placeholder-03",
      number: "03",
      quote:
        "Review content placeholder — Verified Google Review feedback on commercial renewable power supply and institutional energy partnerships will appear here.",
      reviewerName: "Reviewer Name Placeholder",
      sourceLabel: "Verified Google Review • Pending",
      isPlaceholder: true,
    },
  ],
};

export const blogsInsightsContent: BlogsInsightsContent = {
  id: "blogs-insights",
  eyebrow: "NEWS & INSIGHTS.",
  heading: "Beyond Energy.",
  headingAccent: "Towards Tomorrow.",
  description:
    "Perspectives on utility-scale solar, wind infrastructure, and clean power transitions shaping India’s commercial energy landscape.",
  featuredBadgeLabel: "Featured Insight",
  readMoreLabel: "Read Article",
  cta: {
    label: "View All Insights",
    href: "#insights-archive",
    isPendingDestination: true,
  },
  articles: [
    {
      id: "insight-future-of-solar-india",
      slug: "future-of-solar-power-in-india",
      category: "Solar Energy",
      title: "The Future of Solar Power in India",
      excerpt:
        "Exploring how utility-scale solar power plants are accelerating clean electricity generation across commercial and industrial sectors.",
      href: "#insight-future-of-solar-india",
      image: {
        src: "/images/business-solar-plant.jpg",
        alt: "Utility-scale solar power plant array across a sunlit landscape",
        isIllustrative: true,
      },
      featured: true,
      isPlaceholder: true,
    },
    {
      id: "insight-wind-energy-infrastructure",
      slug: "understanding-wind-energy-infrastructure",
      category: "Wind Power",
      title: "Understanding Wind Energy Infrastructure",
      excerpt:
        "How high-capacity turbines, grid integration, and site engineering deliver consistent renewable generation.",
      href: "#insight-wind-energy-infrastructure",
      image: {
        src: "/images/business-wind-mill.jpg",
        alt: "Wind turbine array generating clean energy across open terrain",
        isIllustrative: true,
      },
      featured: false,
      isPlaceholder: true,
    },
    {
      id: "insight-renewable-power-businesses",
      slug: "renewable-power-for-modern-businesses",
      category: "Power Supply",
      title: "Renewable Power for Modern Businesses",
      excerpt:
        "Practical pathways for commercial and industrial enterprises to transition to reliable clean electricity.",
      href: "#insight-renewable-power-businesses",
      image: {
        src: "/images/business-power-sales.jpg",
        alt: "High-voltage electrical substation supporting commercial renewable power supply",
        isIllustrative: true,
      },
      featured: false,
      isPlaceholder: true,
    },
  ],
};

export const faqSectionContent: FaqSectionContent = {
  id: "faq",
  eyebrow: "FREQUENTLY ASKED QUESTIONS.",
  heading: "Your Questions.",
  headingAccent: "Our Answers.",
  description:
    "Clear answers on our solar plants, wind energy infrastructure, commercial power sales, and how to start an enquiry with our team.",
  cta: {
    label: "Contact Our Team",
    href: "#contact-page",
    isPendingDestination: true,
  },
  items: [
    {
      id: "faq-solar-solutions",
      number: "01",
      question:
        "What types of solar power plant solutions does Vidhyan Cosmic Powers provide?",
      answer:
        "We develop, engineer, and commission utility-scale and commercial solar power plants tailored to site conditions, grid requirements, and long-term generation goals.",
    },
    {
      id: "faq-wind-infrastructure",
      number: "02",
      question:
        "How do your wind mill and wind energy infrastructure projects work?",
      answer:
        "Our wind energy team handles site assessment, turbine infrastructure planning, grid integration, and ongoing operational oversight to deliver dependable clean generation.",
    },
    {
      id: "faq-power-sales",
      number: "03",
      question:
        "Who can procure renewable power through your Power Sales business?",
      answer:
        "We work with commercial, industrial, and institutional energy buyers seeking reliable solar and wind power supply agreements aligned with their operational load profiles.",
    },
    {
      id: "faq-solar-wind-hybrid",
      number: "04",
      question:
        "Can businesses combine solar and wind supply for more consistent power?",
      answer:
        "Yes. Blending daytime solar generation with wind output helps commercial and industrial customers balance seasonal and hourly renewable power availability.",
    },
    {
      id: "faq-start-enquiry",
      number: "05",
      question:
        "How do I start a project or power supply enquiry with your team?",
      answer:
        "Reach out through our Contact page or WhatsApp with your location, estimated power requirement, and timeline so our engineering and commercial team can respond.",
    },
  ],
};
