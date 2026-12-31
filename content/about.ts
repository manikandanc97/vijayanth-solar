import type { AboutPageContent } from "@/types/content";

/**
 * PHASE 1 PROVISIONAL CORPORATE CONTENT — ABOUT US PAGE (/about)
 *
 * All copy is professionally written provisional corporate messaging prepared
 * for future Supabase / CMS integration. Do NOT treat unverified statements as
 * confirmed company history, founding dates, certifications, capacities,
 * management identities, or client references.
 */
export const aboutPageContent: AboutPageContent = {
  hero: {
    eyebrow: "ABOUT VIDHYAN COSMIC POWERS",
    heading: "About Our",
    headingAccent: "Company.",
    description:
      "Advancing dependable clean electricity through focused renewable energy infrastructure across solar plants, wind power, and responsible power sales.",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "About Us" }],
    image: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Wind turbines and electrical transmission infrastructure representing renewable energy generation",
      isIllustrative: true,
    },
  },

  story: {
    id: "company-story",
    eyebrow: "OUR COMPANY STORY",
    heading: "Building a Future Powered by",
    headingAccent: "Purpose.",
    paragraphs: [
      "Vidhyan Cosmic Powers is built around a straightforward conviction: reliable energy and environmental stewardship belong together. We focus our efforts on practical renewable energy infrastructure that helps communities, businesses, and energy partners transition toward cleaner electricity.",
      "Our work spans three interconnected business areas—Solar Plant development, Wind Mill generation, and Power Sales. By bringing generation and energy supply together under one roof, we aim to create coherent solutions that balance long-term dependability with measurable resource responsibility.",
    ],
    highlight: {
      count: "03",
      label: "Renewable Energy Business Areas",
      areas: ["Solar Plant", "Wind Mill", "Power Sales"],
    },
    primaryImage: {
      src: "/images/about-engineers-planning.jpg",
      alt: "Renewable energy engineers reviewing project blueprints beside photovoltaic panels",
      isIllustrative: true,
    },
    secondaryImage: {
      src: "/images/about-engineers-inspecting.jpg",
      alt: "Engineers inspecting commercial solar energy arrays during site evaluation",
      isIllustrative: true,
    },
  },

  visionMission: {
    id: "vision-mission",
    eyebrow: "DIRECTION & PURPOSE",
    heading: "Guided by Vision.",
    headingAccent: "Driven by Mission.",
    vision: {
      id: "vision",
      label: "OUR VISION",
      title: "A resilient clean-energy landscape for tomorrow.",
      description:
        "To contribute meaningfully to a future where dependable electricity is increasingly generated from natural, renewable sources—supporting sustainable growth without compromising environmental balance.",
      pillars: [
        "Clean generation at scale",
        "Responsible land & grid stewardship",
        "Enduring community value",
      ],
    },
    mission: {
      id: "mission",
      label: "OUR MISSION",
      title: "Practical renewable energy built with care.",
      description:
        "To thoughtfully plan, develop, and support solar, wind, and power sales solutions that prioritize engineering clarity, transparent collaboration, and consistent long-term performance.",
      pillars: [
        "Solar & wind synergy",
        "Transparent partner dialogue",
        "Long-term operational focus",
      ],
    },
  },

  portfolio: {
    id: "energy-portfolio",
    eyebrow: "OUR ENERGY PORTFOLIO",
    heading: "Three Energies.",
    headingAccent: "One Purpose.",
    description:
      "Each pillar of our portfolio plays a distinct role in delivering clean, balanced, and dependable renewable power.",
    items: [
      {
        id: "portfolio-solar-plant",
        slug: "solar-plant",
        number: "01",
        label: "Solar Generation",
        title: "Solar Plant",
        description:
          "Photovoltaic solar installations thoughtfully designed to harness abundant daylight for commercial, industrial, and utility-scale energy needs.",
        ctaLabel: "Explore Business",
        ctaHref: "/businesses/solar-plant",
        icon: "solar",
        image: {
          src: "/images/business-solar-plant.jpg",
          alt: "Utility-scale solar photovoltaic panel rows under clear daylight",
          isIllustrative: true,
        },
      },
      {
        id: "portfolio-wind-mill",
        slug: "wind-mill",
        number: "02",
        label: "Wind Generation",
        title: "Wind Mill",
        description:
          "Wind power assets positioned to complement solar output, contributing steady renewable generation across changing seasonal and diurnal cycles.",
        ctaLabel: "Explore Business",
        ctaHref: "/businesses/wind-mill",
        icon: "wind",
        image: {
          src: "/images/business-wind-mill.jpg",
          alt: "Wind turbine rising across a sunlit natural landscape",
          isIllustrative: true,
        },
      },
      {
        id: "portfolio-power-sales",
        slug: "power-sales",
        number: "03",
        label: "Clean Supply",
        title: "Power Sales",
        description:
          "Structured renewable power supply and grid-connected coordination focused on dependable delivery for long-term energy consumers.",
        ctaLabel: "Explore Business",
        ctaHref: "/businesses/power-sales",
        icon: "power",
        image: {
          src: "/images/business-power-sales.jpg",
          alt: "High-voltage electrical transmission infrastructure delivering clean power",
          isIllustrative: true,
        },
      },
    ],
  },

  coreValues: {
    id: "core-values",
    eyebrow: "OUR CORE VALUES",
    heading: "Principles That Power Our",
    headingAccent: "Progress.",
    description:
      "Every decision across our renewable energy activities is anchored in four enduring principles.",
    items: [
      {
        id: "value-responsibility",
        number: "01",
        title: "Responsibility",
        description:
          "We approach every site, system, and energy commitment with careful accountability toward safety, local environments, and future generations.",
        icon: "responsibility",
      },
      {
        id: "value-integrity",
        number: "02",
        title: "Integrity",
        description:
          "We believe lasting energy partnerships are built on clear communication, honest assessments, and straightforward commitments.",
        icon: "integrity",
      },
      {
        id: "value-sustainability",
        number: "03",
        title: "Sustainability",
        description:
          "Clean energy guides our direction—choosing renewable pathways that reduce reliance on finite resources while supporting steady progress.",
        icon: "sustainability",
      },
      {
        id: "value-collaboration",
        number: "04",
        title: "Collaboration",
        description:
          "Strong renewable infrastructure requires aligned effort across engineers, landowners, energy buyers, and grid stakeholders.",
        icon: "collaboration",
      },
    ],
  },

  approach: {
    id: "our-approach",
    eyebrow: "OUR APPROACH",
    heading: "From Vision to",
    headingAccent: "Renewable Energy.",
    description:
      "A clear, methodical framework guiding how we shape renewable energy initiatives from initial dialogue through ongoing value.",
    stages: [
      {
        id: "stage-understand",
        number: "01",
        title: "Understand Requirements",
        description:
          "We listen closely to energy goals, site characteristics, and practical operational expectations before proposing a direction.",
        icon: "understand",
      },
      {
        id: "stage-plan",
        number: "02",
        title: "Plan Energy Solutions",
        description:
          "We evaluate suitable solar, wind, and power supply options to structure balanced, technically sound pathways.",
        icon: "plan",
      },
      {
        id: "stage-develop",
        number: "03",
        title: "Develop Infrastructure",
        description:
          "We coordinate carefully across engineering, site preparation, and grid alignment to bring renewable assets into service.",
        icon: "develop",
      },
      {
        id: "stage-support",
        number: "04",
        title: "Support Long-Term Value",
        description:
          "We remain attentive to reliability, asset care, and responsive communication so energy investments continue serving well over time.",
        icon: "support",
      },
    ],
  },

  sustainability: {
    id: "sustainability",
    eyebrow: "COMMITMENT TO SUSTAINABILITY",
    heading: "Committed to a Cleaner",
    headingAccent: "Tomorrow.",
    description:
      "Sustainability is not a separate initiative—it shapes how we select energy sources, respect natural surroundings, and plan infrastructure intended to endure. By pairing solar generation, wind power, and clean electricity supply, we aim to support meaningful progress toward lower-carbon energy systems.",
    commitments: [
      "Prioritizing renewable generation across solar and wind pathways",
      "Planning infrastructure with attention to land, grid, and community respect",
      "Supporting dependable clean power supply for long-term energy resilience",
    ],
    cta: {
      label: "Contact Our Team",
      href: "/contact",
      isPendingDestination: true,
    },
    image: {
      src: "/images/hero-solar-wind-plant.jpg",
      alt: "Panoramic renewable energy landscape combining solar photovoltaic panels and wind turbines",
      isIllustrative: true,
    },
  },
};
