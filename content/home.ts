import type {
  AboutContent,
  BusinessesContent,
  ContactSectionContent,
  EnergyCapacityContent,
  FeaturedProjectsContent,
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
