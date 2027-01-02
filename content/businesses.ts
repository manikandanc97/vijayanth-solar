import type {
  PowerSalesPageContent,
  SolarPlantPageContent,
  WindMillPageContent,
} from "@/types/content";

/**
 * PHASE 1 PROVISIONAL CORPORATE CONTENT — BUSINESS DETAIL PAGES
 * - /businesses/solar-plant
 * - /businesses/wind-mill
 * - /businesses/power-sales
 *
 * All content is structured for future Supabase / CMS integration.
 * General renewable energy concepts are distinguished from company-specific
 * capabilities. Do NOT fabricate installed capacities, locations, tariffs,
 * certifications, client names, or guaranteed financial returns.
 */

export const solarPlantPageContent: SolarPlantPageContent = {
  hero: {
    eyebrow: "SOLAR PLANT SOLUTIONS",
    heading: "Harnessing the Power of the",
    headingAccent: "Sun.",
    description:
      "Structured photovoltaic solar power plant development focused on dependable clean electricity for utility, commercial, and industrial needs.",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Our Businesses", href: "/#businesses" },
      { label: "Solar Plant" },
    ],
    image: {
      src: "/images/business-solar-plant.jpg",
      alt: "Aerial view of a large-scale photovoltaic solar power plant across open terrain",
      isIllustrative: true,
    },
  },

  overview: {
    id: "solar-overview",
    eyebrow: "SOLAR ENERGY OVERVIEW",
    heading: "Purpose-Built Solar Infrastructure for",
    headingAccent: "Modern Demand.",
    paragraphs: [
      "Solar photovoltaic (PV) plants convert abundant daylight directly into clean electrical energy using modular, scalable infrastructure. For commercial and industrial enterprises, thoughtfully planned solar installations offer a practical pathway to diversify electricity sourcing and reduce reliance on conventional generation.",
      "Vidhyan Cosmic Powers approaches solar plant development with attention to site suitability, engineering clarity, and long-term operational reliability—aligning each stage from early evaluation through grid-ready commissioning.",
    ],
    keyPoints: [
      "Modular photovoltaic array design aligned with site conditions",
      "Relevant for commercial, industrial, and utility-scale electricity needs",
      "Planned with long-term durability and monitoring readiness in mind",
    ],
    image: {
      src: "/images/about-engineers-inspecting.jpg",
      alt: "Engineers inspecting commercial solar panels during infrastructure planning",
      isIllustrative: true,
    },
  },

  solutions: {
    id: "solar-solutions",
    eyebrow: "SOLAR INFRASTRUCTURE SOLUTIONS",
    heading: "Scalable Solar Systems for",
    headingAccent: "Every Requirement.",
    description:
      "Our solar focus spans three core infrastructure categories tailored to different land profiles, energy loads, and operational settings.",
    items: [
      {
        id: "utility-scale-solar",
        number: "01",
        tag: "Large-Scale Generation",
        title: "Utility-Scale Solar Plants",
        description:
          "Ground-mounted photovoltaic installations developed across open terrain to contribute substantial volumes of clean electricity into regional transmission and distribution networks.",
        highlights: [
          "Site-responsive layout planning",
          "Grid evacuation coordination",
          "Long-horizon asset stewardship",
        ],
        image: {
          src: "/images/business-solar-plant.jpg",
          alt: "Utility-scale solar photovoltaic arrays stretching across sunlit terrain",
          isIllustrative: true,
        },
      },
      {
        id: "commercial-solar",
        number: "02",
        tag: "Business Facilities",
        title: "Commercial Solar Infrastructure",
        description:
          "Solar power infrastructure structured for offices, commercial campuses, and business complexes seeking dependable daytime clean electricity aligned with regular operating hours.",
        highlights: [
          "Aligned with daytime load profiles",
          "Space-conscious installation planning",
          "Clean power integration support",
        ],
        image: {
          src: "/images/about-engineers-planning.jpg",
          alt: "Engineers reviewing solar installation plans beside photovoltaic modules",
          isIllustrative: true,
        },
      },
      {
        id: "industrial-solar",
        number: "03",
        tag: "High-Demand Operations",
        title: "Industrial Solar Energy Solutions",
        description:
          "Robust solar infrastructure conceived for manufacturing sites and industrial facilities where energy consistency, operational safety, and structured long-term planning matter.",
        highlights: [
          "Engineered for industrial environments",
          "Scalable array configuration",
          "Focus on dependable generation",
        ],
        image: {
          src: "/images/about-engineers-inspecting.jpg",
          alt: "Technical team inspecting an industrial-scale solar power plant",
          isIllustrative: true,
        },
      },
    ],
  },

  process: {
    id: "solar-process",
    eyebrow: "DEVELOPMENT PROCESS",
    heading: "From Site Assessment to",
    headingAccent: "Clean Generation.",
    description:
      "A disciplined four-stage development framework guides solar infrastructure from initial evaluation to active operation.",
    steps: [
      {
        id: "solar-step-assess",
        number: "01",
        title: "Site & Requirement Assessment",
        description:
          "Evaluating land availability, solar exposure, electricity demand patterns, and preliminary grid connectivity factors.",
        icon: "assess",
      },
      {
        id: "solar-step-plan",
        number: "02",
        title: "System Planning & Design",
        description:
          "Structuring photovoltaic array geometry, electrical balance-of-system concepts, and safety considerations for the site.",
        icon: "plan",
      },
      {
        id: "solar-step-develop",
        number: "03",
        title: "Infrastructure Development",
        description:
          "Coordinating civil preparation, mounting structures, module installation, and electrical integration with care.",
        icon: "develop",
      },
      {
        id: "solar-step-monitor",
        number: "04",
        title: "Commissioning & Monitoring",
        description:
          "Completing operational checks, grid synchronization readiness, and structured performance oversight for ongoing reliability.",
        icon: "monitor",
      },
    ],
  },

  benefits: {
    id: "solar-benefits",
    eyebrow: "WHY SOLAR ENERGY",
    heading: "Enduring Benefits of",
    headingAccent: "Solar Power.",
    description:
      "Solar energy offers practical, environmental, and strategic advantages for forward-looking organizations.",
    items: [
      {
        id: "solar-benefit-renewable",
        number: "01",
        title: "Renewable Power Generation",
        description:
          "Harnesses naturally replenished sunlight to generate clean electricity without fuel combustion during operation.",
      },
      {
        id: "solar-benefit-planning",
        number: "02",
        title: "Long-Term Energy Planning",
        description:
          "Supports structured, multi-year electricity planning built around predictable daylight generation cycles.",
      },
      {
        id: "solar-benefit-dependence",
        number: "03",
        title: "Reduced Conventional Dependence",
        description:
          "Helps diversify energy sourcing and moderate reliance on conventional, non-renewable electricity supply.",
      },
      {
        id: "solar-benefit-growth",
        number: "04",
        title: "Sustainable Business Growth",
        description:
          "Aligns infrastructure decisions with corporate environmental responsibility and long-term resilience.",
      },
    ],
  },

  projects: {
    id: "solar-projects",
    eyebrow: "RELATED SOLAR PROJECTS",
    heading: "Solar Initiatives in",
    headingAccent: "Focus.",
    description:
      "Illustrative solar project records pending client verification and detailed case-study publication.",
  },

  faq: {
    id: "solar-faq",
    eyebrow: "SOLAR ENERGY FAQ",
    heading: "Questions About",
    headingAccent: "Solar Plants.",
    description:
      "Helpful context on solar plant development, infrastructure categories, and how to discuss a requirement with our team.",
    cta: {
      label: "Contact Our Team",
      href: "/contact",
      isPendingDestination: true,
    },
    items: [
      {
        id: "solar-faq-01",
        number: "01",
        question:
          "What is the difference between utility-scale and commercial solar plants?",
        answer:
          "Utility-scale solar plants are typically larger ground-mounted installations feeding electricity into the broader grid, while commercial and industrial solar infrastructure is planned specifically around business campus or facility energy requirements.",
      },
      {
        id: "solar-faq-02",
        number: "02",
        question: "What factors are evaluated during a solar site assessment?",
        answer:
          "Assessments generally review available land or mounting area, local irradiance characteristics, shading conditions, access infrastructure, proximity to grid interconnection points, and expected electricity usage patterns.",
      },
      {
        id: "solar-faq-03",
        number: "03",
        question:
          "Can solar energy be paired with wind power for steadier supply?",
        answer:
          "Yes. Solar generation peaks during daylight hours, whereas wind output often varies across evenings and seasons. Combining both renewable sources conceptually supports more balanced availability across changing conditions.",
      },
      {
        id: "solar-faq-04",
        number: "04",
        question:
          "How is ongoing reliability supported after a solar plant is commissioned?",
        answer:
          "Long-term reliability typically relies on periodic visual and electrical inspections, panel cleaning practices suited to local conditions, preventive maintenance planning, and generation monitoring.",
      },
      {
        id: "solar-faq-05",
        number: "05",
        question: "How can our organization initiate a solar plant enquiry?",
        answer:
          "Share your location, general energy requirement, and preferred project type through our Contact page or WhatsApp enquiry flow so our team can follow up with an initial discussion.",
      },
    ],
  },
};

export const windMillPageContent: WindMillPageContent = {
  hero: {
    eyebrow: "WIND MILL & WIND ENERGY",
    heading: "Turning Wind into a",
    headingAccent: "Sustainable Future.",
    description:
      "Wind power infrastructure designed to capture natural airflow and strengthen balanced, renewable electricity generation.",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Our Businesses", href: "/#businesses" },
      { label: "Wind Mill" },
    ],
    image: {
      src: "/images/business-wind-mill.jpg",
      alt: "Wind turbines rising across open sunlit plains and rolling terrain",
      isIllustrative: true,
    },
  },

  overview: {
    id: "wind-overview",
    eyebrow: "WIND ENERGY OVERVIEW",
    heading: "Steady Clean Power Drawn from",
    headingAccent: "Open Skies.",
    paragraphs: [
      "Wind energy transforms the kinetic motion of moving air into clean electrical power. Because wind currents continue through evenings and varying seasons, wind generation serves as a natural complement to daytime solar installations.",
      "Vidhyan Cosmic Powers approaches wind mill development with respect for terrain characteristics, careful infrastructure coordination, and a long-term view toward responsible renewable energy generation.",
    ],
    note: "General renewable energy information shown; specific turbine models, site locations, and capacities are provided only upon verified project confirmation.",
    image: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Wind energy turbines paired with clean electrical transmission infrastructure",
      isIllustrative: true,
    },
  },

  howItWorks: {
    id: "understanding-wind-power",
    eyebrow: "UNDERSTANDING WIND POWER",
    heading: "How Moving Air Becomes",
    headingAccent: "Grid-Ready Energy.",
    description:
      "From natural wind capture to reliable grid integration, a wind turbine converts aerodynamic force into clean electricity through four coordinated stages.",
    stages: [
      {
        id: "wind-stage-capture",
        number: "01",
        title: "Wind Capture",
        description:
          "Aerodynamic blades positioned atop a tapered central tower capture kinetic energy from prevailing wind currents.",
      },
      {
        id: "wind-stage-rotor",
        number: "02",
        title: "Rotor Movement",
        description:
          "The three balanced blades turn smoothly around the central hub, converting linear airflow into steady rotational motion.",
      },
      {
        id: "wind-stage-generation",
        number: "03",
        title: "Power Generation",
        description:
          "Inside the nacelle behind the hub, mechanical rotation drives an electrical generator to produce alternating current.",
      },
      {
        id: "wind-stage-grid",
        number: "04",
        title: "Grid Connection",
        description:
          "Power travels down the tower to conditioning equipment and substation lines for safe integration into the electrical grid.",
      },
    ],
  },

  infrastructure: {
    id: "wind-infrastructure",
    eyebrow: "WIND ENERGY INFRASTRUCTURE",
    heading: "Built Around Four Core",
    headingAccent: "Pillars.",
    description:
      "Dependable wind power depends on harmonious planning across resource evaluation, physical infrastructure, transmission, and ongoing care.",
    items: [
      {
        id: "wind-infra-resource",
        number: "01",
        label: "Site Intelligence",
        title: "Wind Resource Assessment",
        description:
          "Evaluating terrain elevation, seasonal wind consistency, and access conditions to determine overall site suitability before committing infrastructure.",
        image: {
          src: "/images/business-wind-mill.jpg",
          alt: "Open sunlit wind landscape suitable for wind resource evaluation",
          isIllustrative: true,
        },
      },
      {
        id: "wind-infra-turbine",
        number: "02",
        label: "Core Assets",
        title: "Turbine Infrastructure",
        description:
          "Coordinating foundations, tower assembly, rotor erection, and electrical safety systems designed for multi-year outdoor operation.",
        image: {
          src: "/images/about-wind-transmission.jpg",
          alt: "Wind turbine infrastructure and surrounding open terrain",
          isIllustrative: true,
        },
      },
      {
        id: "wind-infra-grid",
        number: "03",
        label: "Network Alignment",
        title: "Grid Connectivity",
        description:
          "Planning collection lines, substation interfaces, and protection systems so generated electricity integrates smoothly with regional networks.",
        image: {
          src: "/images/business-power-sales.jpg",
          alt: "Electrical substation and transmission towers supporting grid connectivity",
          isIllustrative: true,
        },
      },
      {
        id: "wind-infra-monitoring",
        number: "04",
        label: "Lifecycle Care",
        title: "Operational Monitoring",
        description:
          "Tracking turbine availability, routine inspection schedules, and site performance to preserve safe, consistent renewable generation over time.",
        image: {
          src: "/images/hero-solar-wind-plant.jpg",
          alt: "Hybrid wind and solar renewable energy site under daylight sky",
          isIllustrative: true,
        },
      },
    ],
  },

  advantages: {
    id: "wind-advantages",
    eyebrow: "ADVANTAGES OF WIND ENERGY",
    heading: "Why Wind Strengthens the",
    headingAccent: "Energy Mix.",
    description:
      "Wind power contributes distinct operational and environmental strengths alongside solar generation.",
    items: [
      {
        id: "wind-adv-renewable",
        number: "01",
        title: "Renewable Electricity Generation",
        description:
          "Converts natural wind currents into clean electricity with zero direct fuel consumption during operation.",
      },
      {
        id: "wind-adv-diversification",
        number: "02",
        title: "Energy Portfolio Diversification",
        description:
          "Complements daytime solar power by contributing generation potential across varying hours and seasonal patterns.",
      },
      {
        id: "wind-adv-value",
        number: "03",
        title: "Long-Term Infrastructure Value",
        description:
          "Represents durable renewable generation infrastructure built to serve energy requirements over extended horizons.",
      },
      {
        id: "wind-adv-responsible",
        number: "04",
        title: "Responsible Energy Development",
        description:
          "Allows surrounding open land to remain largely unobstructed while contributing cleaner electricity to the network.",
      },
    ],
  },

  projects: {
    id: "wind-projects",
    eyebrow: "RELATED WIND PROJECTS",
    heading: "Wind Initiatives in",
    headingAccent: "Focus.",
    description:
      "Placeholder wind project entries pending verified location, status, and capacity confirmation from Vidhyan Cosmic Powers.",
  },

  faq: {
    id: "wind-faq",
    eyebrow: "WIND ENERGY FAQ",
    heading: "Questions About",
    headingAccent: "Wind Power.",
    description:
      "Key answers on wind mill infrastructure, grid connectivity, and how wind complements broader renewable portfolios.",
    cta: {
      label: "Contact Our Team",
      href: "/contact",
      isPendingDestination: true,
    },
    items: [
      {
        id: "wind-faq-01",
        number: "01",
        question: "How does a wind turbine generate electricity?",
        answer:
          "Moving air pushes against the aerodynamic blades, rotating a central hub connected to a generator inside the nacelle. The generator converts that mechanical rotation into electrical power, which is conditioned and routed to the grid.",
      },
      {
        id: "wind-faq-02",
        number: "02",
        question: "Why is wind energy often paired with solar power?",
        answer:
          "Solar generation occurs strictly during daylight, while wind speeds can remain active in the evening, overnight, and across monsoon or cooler seasons—offering complementary renewable availability.",
      },
      {
        id: "wind-faq-03",
        number: "03",
        question:
          "What makes a location suitable for wind mill infrastructure?",
        answer:
          "Suitability depends on multi-season wind speed patterns, surrounding topography, access roads for equipment transport, environmental considerations, and practical proximity to grid interconnection.",
      },
      {
        id: "wind-faq-04",
        number: "04",
        question: "How is wind-generated electricity delivered to consumers?",
        answer:
          "Generated electricity flows through underground or overhead collection lines to a pooling substation, where voltage is stepped up for transmission through the regional electrical grid.",
      },
      {
        id: "wind-faq-05",
        number: "05",
        question: "How do I enquire about wind energy opportunities?",
        answer:
          "Reach out via our Contact page with a brief outline of your organization, region, and energy interest so our team can share relevant next steps.",
      },
    ],
  },
};

export const powerSalesPageContent: PowerSalesPageContent = {
  hero: {
    eyebrow: "RENEWABLE POWER SALES",
    heading: "Clean Power for a",
    headingAccent: "Growing World.",
    description:
      "Connecting renewable generation with the electricity needs of commercial businesses, industrial enterprises, and institutions.",
    breadcrumbs: [
      { label: "Home", href: "/" },
      { label: "Our Businesses", href: "/#businesses" },
      { label: "Power Sales" },
    ],
    image: {
      src: "/images/business-power-sales.jpg",
      alt: "High-voltage electrical substation and power transmission infrastructure at golden hour",
      isIllustrative: true,
    },
  },

  overview: {
    id: "power-overview",
    eyebrow: "RENEWABLE POWER SUPPLY OVERVIEW",
    heading: "Practical Clean Electricity for",
    headingAccent: "Modern Organizations.",
    paragraphs: [
      "Access to clean electricity is an increasingly important consideration for businesses, institutions, and industrial consumers planning for the long term. Power sales bridge the gap between dedicated renewable generation assets and real-world operational demand.",
      "Vidhyan Cosmic Powers focuses on exploring straightforward renewable power supply opportunities—bringing clarity to the dialogue between generation capability, grid connectivity, and commercial energy goals.",
    ],
    summaryLabel: "B2B Energy Focus",
    summaryText:
      "Structured around commercial clarity, responsible sourcing, and long-term energy dialogue—without unsupported tariff or savings promises.",
    image: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Transmission infrastructure connecting renewable generation to the electrical grid",
      isIllustrative: true,
    },
  },

  energyFlow: {
    id: "how-power-reaches-businesses",
    eyebrow: "CONCEPTUAL ENERGY FLOW",
    heading: "How Renewable Power Reaches",
    headingAccent: "Businesses.",
    description:
      "A simplified overview of how electricity generated from solar and wind assets flows through established grid infrastructure to reach energy consumers.",
    disclaimer:
      "Conceptual illustration only. Specific supply arrangements, metering, and regulatory terms depend on applicable frameworks and verified commercial agreements.",
    nodes: [
      {
        id: "generation",
        number: "01",
        title: "Renewable Generation",
        subtitle: "Solar & Wind Assets",
        description:
          "Electricity is generated cleanly by photovoltaic solar plants and wind turbines harnessing natural resources.",
      },
      {
        id: "grid",
        number: "02",
        title: "Grid Infrastructure",
        subtitle: "Substations & Transmission",
        description:
          "Step-up substations, transmission corridors, and distribution networks safely transport power across regions.",
      },
      {
        id: "consumers",
        number: "03",
        title: "Commercial & Industrial Consumers",
        subtitle: "Businesses & Institutions",
        description:
          "Enterprises, campuses, and facilities draw reliable electricity to power daily operations and long-term growth.",
      },
    ],
  },

  whoWeServe: {
    id: "who-we-serve",
    eyebrow: "WHO WE SERVE",
    heading: "Supporting Diverse",
    headingAccent: "Energy Consumers.",
    description:
      "Renewable power supply discussions are tailored to organizations across commercial, industrial, and institutional sectors.",
    items: [
      {
        id: "sector-commercial",
        label: "Sector 01",
        title: "Commercial Businesses",
        description:
          "Offices, retail environments, and commercial hubs exploring cleaner electricity aligned with daytime operations.",
        image: {
          src: "/images/about-engineers-planning.jpg",
          alt: "Commercial renewable energy planning session",
          isIllustrative: true,
        },
      },
      {
        id: "sector-industrial",
        label: "Sector 02",
        title: "Industrial Enterprises",
        description:
          "Manufacturing facilities and production plants seeking diversified renewable sourcing alongside operational dependability.",
        image: {
          src: "/images/about-engineers-inspecting.jpg",
          alt: "Industrial energy engineers reviewing solar generation arrays",
          isIllustrative: true,
        },
      },
      {
        id: "sector-institutions",
        label: "Sector 03",
        title: "Institutions",
        description:
          "Educational campuses, healthcare centers, and civic institutions pursuing responsible long-term electricity choices.",
        image: {
          src: "/images/about-engineers-inspecting.jpg",
          alt: "Technical team inspecting clean energy panels for institutional use",
          isIllustrative: true,
        },
      },
      {
        id: "sector-large-consumers",
        label: "Sector 04",
        title: "Large Energy Consumers",
        description:
          "Multi-site or high-load organizations evaluating structured clean-energy procurement pathways over multi-year horizons.",
        image: {
          src: "/images/business-power-sales.jpg",
          alt: "High-voltage electrical substation serving large energy consumers",
          isIllustrative: true,
        },
      },
    ],
  },

  benefits: {
    id: "power-benefits",
    eyebrow: "BENEFITS OF RENEWABLE POWER",
    heading: "Strategic Value Beyond",
    headingAccent: "Electricity.",
    description:
      "Incorporating renewable power into an organization’s energy strategy supports both operational resilience and environmental accountability.",
    items: [
      {
        id: "power-benefit-diversified",
        number: "01",
        title: "Diversified Energy Sourcing",
        description:
          "Broadens an organization’s electricity mix by introducing solar and wind generation alongside conventional supply.",
      },
      {
        id: "power-benefit-sustainability",
        number: "02",
        title: "Sustainable Business Objectives",
        description:
          "Supports internal environmental stewardship goals and responsible operational reporting practices.",
      },
      {
        id: "power-benefit-planning",
        number: "03",
        title: "Long-Term Energy Planning",
        description:
          "Encourages proactive evaluation of future load patterns and energy procurement pathways.",
      },
      {
        id: "power-benefit-growth",
        number: "04",
        title: "Responsible Commercial Growth",
        description:
          "Helps align facility expansion and industrial progress with cleaner, renewable electricity choices.",
      },
    ],
  },

  enquiryProcess: {
    id: "business-enquiry-process",
    eyebrow: "BUSINESS ENQUIRY PROCESS",
    heading: "A Clear Path to",
    headingAccent: "Start the Conversation.",
    description:
      "Four straightforward steps to explore renewable power opportunities with Vidhyan Cosmic Powers.",
    steps: [
      {
        id: "power-step-understand",
        number: "01",
        title: "Understand Energy Requirements",
        description:
          "Review your organization’s operating profile, approximate demand, and location context.",
        icon: "assess",
      },
      {
        id: "power-step-explore",
        number: "02",
        title: "Explore Suitable Power Opportunities",
        description:
          "Discuss potential solar, wind, or blended renewable supply options aligned with general feasibility.",
        icon: "plan",
      },
      {
        id: "power-step-discuss",
        number: "03",
        title: "Discuss Commercial Arrangements",
        description:
          "Walk through practical considerations, timelines, and applicable regulatory requirements transparently.",
        icon: "discuss",
      },
      {
        id: "power-step-connect",
        number: "04",
        title: "Connect with the Company",
        description:
          "Coordinate directly with our team to determine next steps tailored to your organization.",
        icon: "connect",
      },
    ],
    cta: {
      label: "Contact Our Team",
      href: "/contact",
      isPendingDestination: true,
    },
  },

  faq: {
    id: "power-faq",
    eyebrow: "POWER SALES FAQ",
    heading: "Questions About",
    headingAccent: "Power Sales.",
    description:
      "Clear, general guidance on renewable power supply discussions without unsupported tariff or regulatory guarantees.",
    cta: {
      label: "Contact Our Team",
      href: "/contact",
      isPendingDestination: true,
    },
    items: [
      {
        id: "power-faq-01",
        number: "01",
        question:
          "What kinds of organizations can explore renewable power sales?",
        answer:
          "Commercial businesses, industrial enterprises, institutions, and other large electricity consumers commonly explore renewable power supply as part of a diversified energy strategy.",
      },
      {
        id: "power-faq-02",
        number: "02",
        question:
          "Are specific tariffs, savings, or contract terms standardized?",
        answer:
          "No. Commercial terms, applicability, charges, and feasibility depend on location, load profile, grid regulations, and individual agreement discussions. No guaranteed savings are stated upfront.",
      },
      {
        id: "power-faq-03",
        number: "03",
        question:
          "Does renewable power supply require dedicated private wires?",
        answer:
          "In many cases, renewable electricity is transported conceptually via existing grid transmission and distribution infrastructure, subject to applicable open-access and utility frameworks.",
      },
      {
        id: "power-faq-04",
        number: "04",
        question:
          "What information helps start a productive Power Sales discussion?",
        answer:
          "Sharing your facility location, industry sector, rough electricity usage pattern, and general sustainability goals helps our team frame an initial conversation.",
      },
      {
        id: "power-faq-05",
        number: "05",
        question: "How can our team connect with Vidhyan Cosmic Powers?",
        answer:
          "Use our Contact page or WhatsApp enquiry link to share your details and request a follow-up from our team.",
      },
    ],
  },
};
