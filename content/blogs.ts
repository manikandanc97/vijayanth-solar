import {
  calculateReadingTimeMinutes,
  formatReadingTime,
} from "@/lib/utils/reading-time";
import type {
  BlogArticle,
  BlogCategory,
  BlogContentBlock,
  BlogsPageContent,
} from "@/types/content";

/**
 * PHASE 1 PROVISIONAL BLOG & INSIGHTS CONTENT
 *
 * Notice: All four articles below are provisional editorial samples created for
 * Phase 1 static website demonstration. Publication dates are illustrative, and
 * no company-specific achievements, unverified statistics, or guaranteed
 * financial claims are included. Images are illustrative local renewable energy
 * photographs. Replace or approve copy before public launch or Supabase CMS migration.
 */

export const BLOG_CATEGORIES = [
  "All",
  "Solar Energy",
  "Wind Energy",
  "Power Supply",
  "Sustainability",
] as const;

type RawBlogArticle = Omit<
  BlogArticle,
  "href" | "readingTimeMinutes" | "readingTimeLabel"
>;

function createArticle(raw: RawBlogArticle): BlogArticle {
  const readingTimeMinutes = calculateReadingTimeMinutes(raw.content);
  return {
    ...raw,
    href: `/blogs/${raw.slug}`,
    readingTimeMinutes,
    readingTimeLabel: formatReadingTime(readingTimeMinutes),
  };
}

const solarBlocks: BlogContentBlock[] = [
  {
    type: "paragraph",
    text: "Across India, solar energy has moved from an emerging alternative to a practical foundation for electricity generation. Abundant daytime sunlight, steady improvements in photovoltaic module engineering, and more accessible grid interconnection have made utility-scale and commercial solar plants central to long-term energy planning.",
  },
  {
    type: "heading",
    text: "Why Solar Energy Fits India's Growth Profile",
  },
  {
    type: "paragraph",
    text: "Industrial corridors, manufacturing hubs, educational campuses, and commercial facilities share a common operational need: predictable daytime electricity. Solar photovoltaic systems generate peak output during the hours when business activity is highest, making them naturally aligned with daytime consumption patterns.",
  },
  {
    type: "paragraph",
    text: "Beyond alignment with daily demand, solar infrastructure can be scaled thoughtfully. Projects can be planned on open ground for larger generation capacity or integrated with existing commercial campuses where suitable land or roof space is available. Careful engineering ensures that layout, orientation, and electrical design work together reliably across seasons.",
  },
  {
    type: "heading",
    text: "Key Engineering Priorities for Reliable Solar Plants",
  },
  {
    type: "paragraph",
    text: "Building a dependable solar plant involves far more than placing modules in sunlight. Long-term performance depends on disciplined planning before construction begins and attentive operational practices after commissioning.",
  },
  {
    type: "list",
    items: [
      "Site and irradiance assessment: Understanding local shading, terrain, drainage, and seasonal solar patterns helps inform realistic system design.",
      "Structural and electrical durability: Mounting structures, cabling, inverters, and earthing systems must be selected for ambient heat, wind loads, and continuous operation.",
      "Grid readiness and evacuation: Early coordination on transformer capacity, metering, and substation proximity reduces delays during commissioning.",
      "Routine maintenance and monitoring: Scheduled module cleaning, visual inspections, and performance tracking help preserve steady generation over time.",
    ],
  },
  {
    type: "heading",
    text: "The Role of Solar Alongside Other Clean Sources",
  },
  {
    type: "paragraph",
    text: "While solar energy provides dependable daytime generation, modern power systems benefit from diversity. Pairing solar output with complementary renewable resources such as wind energy allows electricity supply to remain more balanced across evenings, monsoon periods, and changing seasonal demand.",
  },
  {
    type: "paragraph",
    text: "As energy storage technologies and smarter grid controls continue to mature, solar plants will play an even stronger role in supporting flexible, lower-emission power systems for regions across the country.",
  },
  {
    type: "heading",
    text: "Looking Ahead",
  },
  {
    type: "paragraph",
    text: "The future of solar power in India is shaped by sound engineering, responsible land use, and collaboration between developers, utilities, and energy consumers. Organizations that approach solar with clear operational goals and realistic technical expectations are best positioned to benefit from cleaner electricity for decades to come.",
  },
];

const windBlocks: BlogContentBlock[] = [
  {
    type: "paragraph",
    text: "Wind energy converts naturally occurring airflow into usable electricity without fuel combustion. Behind every spinning rotor sits a carefully coordinated system of mechanical engineering, civil foundations, electrical equipment, and grid infrastructure designed to operate across changing weather conditions.",
  },
  {
    type: "heading",
    text: "Core Components of a Wind Energy Site",
  },
  {
    type: "paragraph",
    text: "Modern utility-scale wind installations are built around horizontal-axis turbines positioned to capture steadier wind speeds at higher elevations. Each turbine functions as part of a connected network that gathers power and delivers it safely to the grid.",
  },
  {
    type: "list",
    items: [
      "Rotor blades and hub: Aerodynamically shaped blades capture kinetic energy from moving air and transfer rotational force into the nacelle.",
      "Nacelle and generator assembly: Housed atop the tower, the nacelle contains the drivetrain, generator, yaw controls, and braking systems that convert rotation into electricity.",
      "Tower and foundation: Engineered steel towers and reinforced concrete foundations provide structural stability across variable wind loads and soil conditions.",
      "Collection cables and substation: Underground or overhead lines consolidate output from individual turbines, stepping voltage up for grid evacuation.",
    ],
  },
  {
    type: "heading",
    text: "Why Site Assessment Matters",
  },
  {
    type: "paragraph",
    text: "Wind output is sensitive to local geography. Open plains, ridgelines, and coastal corridors can experience noticeably different wind speeds and turbulence profiles even within short distances. Evaluating wind resource patterns, land access, terrain elevation, and surrounding obstructions helps guide turbine spacing and layout decisions.",
  },
  {
    type: "paragraph",
    text: "Equally important is access logistics. Transporting long blades, tower sections, and heavy lifting equipment requires well-planned approach roads and crane pads that minimize unnecessary disturbance to the surrounding landscape.",
  },
  {
    type: "heading",
    text: "Grid Integration and Operational Oversight",
  },
  {
    type: "paragraph",
    text: "Because wind conditions shift throughout the day and across seasons, grid integration plays a central role in maintaining stable power delivery. Protective relays, reactive power management, and accurate metering help wind farms interface smoothly with regional transmission networks.",
  },
  {
    type: "paragraph",
    text: "Once operational, wind infrastructure benefits from structured monitoring. Tracking turbine availability, component temperatures, vibration trends, and scheduled servicing helps teams address wear early and sustain safe, consistent operation.",
  },
  {
    type: "heading",
    text: "Conclusion",
  },
  {
    type: "paragraph",
    text: "Understanding wind energy infrastructure highlights the balance between natural resources and disciplined engineering. When thoughtfully sited, built, and maintained, wind turbines form a durable pillar of a diversified renewable energy mix—especially when complemented by daytime solar generation.",
  },
];

const powerSupplyBlocks: BlogContentBlock[] = [
  {
    type: "paragraph",
    text: "For commercial enterprises, manufacturers, and institutions, electricity is more than an operating utility—it is an essential enabler of productivity, continuity, and long-term planning. As sustainability expectations rise alongside growing energy needs, many organizations are exploring structured ways to incorporate renewable power into their supply mix.",
  },
  {
    type: "heading",
    text: "Starting With Your Load Profile",
  },
  {
    type: "paragraph",
    text: "Every facility uses electricity differently. A daytime warehouse, a multi-shift manufacturing plant, and an educational campus each have distinct consumption peaks, seasonal variations, and reliability priorities. Understanding when and how much power a facility uses is the most practical first step before evaluating renewable supply options.",
  },
  {
    type: "paragraph",
    text: "Reviewing historical electricity bills alongside operational schedules helps decision-makers distinguish between baseline demand, peak daytime loads, and periods of reduced activity such as weekends or holidays.",
  },
  {
    type: "heading",
    text: "Practical Pathways to Cleaner Electricity",
  },
  {
    type: "paragraph",
    text: "Modern businesses do not need to follow a single template to transition toward renewable power. Depending on site availability, regulatory frameworks, and consumption scale, organizations typically evaluate several structured approaches.",
  },
  {
    type: "list",
    items: [
      "Direct renewable power supply agreements: Procuring electricity from dedicated solar or wind generation assets aligned with commercial consumption needs.",
      "Blended solar and wind sourcing: Combining daytime solar output with wind generation, which often peaks during different hours and seasons, to improve supply balance.",
      "Energy efficiency alongside clean supply: Auditing lighting, HVAC, motors, and scheduling controls so renewable electricity serves an optimized operational load.",
      "Phased transition planning: Starting with clear feasibility assessments and expanding renewable procurement as business operations evolve.",
    ],
  },
  {
    type: "heading",
    text: "Questions to Clarify Before Moving Forward",
  },
  {
    type: "paragraph",
    text: "Before committing to a renewable power arrangement, commercial teams should confirm practical operational details. Clear alignment on metering boundaries, grid connectivity requirements, contract duration, and communication channels reduces friction during onboarding.",
  },
  {
    type: "paragraph",
    text: "It is also valuable to verify how generation variability is handled alongside existing grid supply so day-to-day facility operations remain uninterrupted.",
  },
  {
    type: "heading",
    text: "Conclusion",
  },
  {
    type: "paragraph",
    text: "Transitioning to renewable power is a practical, step-by-step decision grounded in operational clarity. When businesses match clean energy supply options with a realistic understanding of their load profile and grid context, they build a more resilient and responsible foundation for future growth.",
  },
];

const sustainabilityBlocks: BlogContentBlock[] = [
  {
    type: "paragraph",
    text: "Sustainability in the energy sector is built through consistent, measurable choices rather than broad slogans. Every shift toward cleaner electricity generation, more efficient infrastructure, and responsible resource management contributes to reducing environmental strain while supporting everyday economic activity.",
  },
  {
    type: "heading",
    text: "Connecting Clean Generation With Responsible Design",
  },
  {
    type: "paragraph",
    text: "Renewable energy sources such as sunlight and wind eliminate fuel combustion during electricity generation. Yet true sustainability also depends on how infrastructure is planned, constructed, and operated over its working life.",
  },
  {
    type: "paragraph",
    text: "Thoughtful site selection respects local terrain, water drainage, and community access. Selecting durable components reduces premature replacement and waste, while orderly maintenance keeps existing assets generating efficiently rather than requiring unnecessary new builds.",
  },
  {
    type: "heading",
    text: "Principles of a Sustainable Clean Energy Strategy",
  },
  {
    type: "list",
    items: [
      "Diversification over single-source reliance: Combining solar and wind generation helps balance seasonal and daily shifts in natural resources.",
      "Long-term asset stewardship: Prioritizing preventive inspection, safe operations, and timely servicing extends equipment life and reliability.",
      "Efficient energy use: Conserving electricity through better operational discipline reduces the overall infrastructure needed to power growth.",
      "Transparent communication: Grounding sustainability progress in clear, verifiable facts builds lasting trust with partners and communities.",
    ],
  },
  {
    type: "heading",
    text: "Shared Responsibility Across the Energy Ecosystem",
  },
  {
    type: "paragraph",
    text: "Building a cleaner energy future is never the work of a single organization. Developers, engineers, grid operators, commercial buyers, and institutions each influence how smoothly renewable power is adopted and sustained.",
  },
  {
    type: "paragraph",
    text: "When electricity providers design dependable systems and commercial consumers integrate clean power thoughtfully into their operations, sustainability becomes a practical operational habit rather than a separate initiative.",
  },
  {
    type: "heading",
    text: "Looking Toward Tomorrow",
  },
  {
    type: "paragraph",
    text: "Clean energy progress is measured in years of steady generation and reliable service. By focusing on sound engineering, balanced renewable portfolios, and honest stewardship, the transition toward a more sustainable energy future becomes achievable for businesses and communities alike.",
  },
];

export const blogArticlesContent: BlogArticle[] = [
  createArticle({
    id: "insight-future-of-solar-india",
    slug: "future-of-solar-power-in-india",
    category: "Solar Energy",
    title: "The Future of Solar Power in India",
    excerpt:
      "Exploring how utility-scale solar power plants are accelerating clean electricity generation across commercial and industrial sectors.",
    publishedAt: "2026-03-18",
    dateLabel: "18 Mar 2026",
    image: {
      src: "/images/business-solar-plant.jpg",
      alt: "Utility-scale solar power plant array across a sunlit landscape",
      isIllustrative: true,
    },
    heroImage: {
      src: "/images/hero-solar-wind-plant.jpg",
      alt: "Solar photovoltaic panels and wind turbines operating across an open renewable energy site",
      isIllustrative: true,
    },
    featured: true,
    isPlaceholder: true,
    content: solarBlocks,
  }),
  createArticle({
    id: "insight-wind-energy-infrastructure",
    slug: "understanding-wind-energy-infrastructure",
    category: "Wind Energy",
    title: "Understanding Wind Energy Infrastructure",
    excerpt:
      "How high-capacity turbines, site assessment, and grid integration work together to deliver consistent renewable generation.",
    publishedAt: "2026-02-24",
    dateLabel: "24 Feb 2026",
    image: {
      src: "/images/business-wind-mill.jpg",
      alt: "Wind turbine array generating clean energy across open terrain",
      isIllustrative: true,
    },
    heroImage: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Wind turbines and renewable power transmission infrastructure against a clear sky",
      isIllustrative: true,
    },
    featured: false,
    isPlaceholder: true,
    content: windBlocks,
  }),
  createArticle({
    id: "insight-renewable-power-businesses",
    slug: "renewable-power-for-modern-businesses",
    category: "Power Supply",
    title: "Renewable Power for Modern Businesses",
    excerpt:
      "Practical pathways for commercial and industrial enterprises to transition to reliable clean electricity.",
    publishedAt: "2026-01-30",
    dateLabel: "30 Jan 2026",
    image: {
      src: "/images/business-power-sales.jpg",
      alt: "High-voltage electrical substation supporting commercial renewable power supply",
      isIllustrative: true,
    },
    heroImage: {
      src: "/images/about-engineers-planning.jpg",
      alt: "Energy engineers reviewing renewable power planning documents on site",
      isIllustrative: true,
    },
    featured: false,
    isPlaceholder: true,
    content: powerSupplyBlocks,
  }),
  createArticle({
    id: "insight-sustainable-future-clean-energy",
    slug: "building-a-sustainable-future-through-clean-energy",
    category: "Sustainability",
    title: "Building a Sustainable Future Through Clean Energy",
    excerpt:
      "Why disciplined engineering, diversified renewable sources, and long-term stewardship underpin responsible energy growth.",
    publishedAt: "2026-01-12",
    dateLabel: "12 Jan 2026",
    image: {
      src: "/images/about-engineers-inspecting.jpg",
      alt: "Renewable energy engineers inspecting solar infrastructure in natural morning light",
      isIllustrative: true,
    },
    heroImage: {
      src: "/images/about-engineers-inspecting.jpg",
      alt: "Engineering team inspecting renewable energy infrastructure for long-term reliability",
      isIllustrative: true,
    },
    featured: false,
    isPlaceholder: true,
    content: sustainabilityBlocks,
  }),
];

export const blogsPageContent: BlogsPageContent = {
  hero: {
    heading: "Blogs & Insights.",
    description:
      "Editorial perspectives on solar power plants, wind infrastructure, renewable power supply, and sustainable energy planning.",
    breadcrumbs: [{ label: "Home", href: "/" }, { label: "Blogs & Insights" }],
    image: {
      src: "/images/about-wind-transmission.jpg",
      alt: "Wind turbines and renewable power transmission lines across an open landscape",
      isIllustrative: true,
    },
  },
  eyebrow: "NEWS & INSIGHTS.",
  heading: "Beyond Energy.",
  headingAccent: "Towards Tomorrow.",
  description:
    "Clear, practical reading on clean electricity generation, infrastructure planning, and the transition to reliable renewable power for businesses and institutions.",
  readMoreLabel: "Read Article",
  categories: BLOG_CATEGORIES,
  provisionalNote:
    "Editorial articles shown on this page are provisional sample content prepared for Phase 1 demonstration.",
};

export function isBlogCategory(value: string): value is BlogCategory {
  return (
    value === "Solar Energy" ||
    value === "Wind Energy" ||
    value === "Power Supply" ||
    value === "Sustainability"
  );
}
