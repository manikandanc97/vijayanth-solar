import type {
  BusinessCategory,
  CompanyInfo,
  ContactInfo,
  ProjectRecord,
  SocialLink,
} from "@/types/content";

/**
 * PHASE 1 STATIC CONTENT PLACEHOLDERS
 * Do NOT treat unverified fields as confirmed client data.
 * Client verification required for exact spelling, capacities, contact details, and URLs.
 */

export const companyContent: CompanyInfo = {
  id: "company-vidhyan-cosmic-powers",
  name: "Vidhyan Cosmic Powers",
  brandSubtitle: "Renewable Energy Solutions",
  tagline: "Powering sustainable progress with reliable clean energy.",
  description:
    "Placeholder description pending verified corporate profile from Vidhyan Cosmic Powers.",
  verified: false,
};

export const contactContent: ContactInfo = {
  phone: "9876543210",
  email: "info@vidhyancosmicpowers.com",
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || null,
  address: null,
  verified: false,
};

export const socialLinksContent: SocialLink[] = [
  { id: "whatsapp", label: "WhatsApp", href: null, verified: false },
  { id: "facebook", label: "Facebook", href: null, verified: false },
  { id: "instagram", label: "Instagram", href: null, verified: false },
];

export const businessCategoriesContent: BusinessCategory[] = [
  {
    id: "biz-solar-energy",
    slug: "solar-energy",
    title: "Solar Energy",
    shortTitle: "Solar",
    summary:
      "Placeholder summary for utility-scale, commercial, and industrial solar energy solutions.",
    icon: "solar",
    order: 1,
    published: true,
    isPlaceholder: true,
  },
  {
    id: "biz-wind-energy",
    slug: "wind-energy",
    title: "Wind Energy",
    shortTitle: "Wind",
    summary:
      "Placeholder summary for wind power development and renewable generation partnerships.",
    icon: "wind",
    order: 2,
    published: true,
    isPlaceholder: true,
  },
  {
    id: "biz-power-supply",
    slug: "power-supply",
    title: "Power Supply",
    shortTitle: "Power",
    summary:
      "Placeholder summary for reliable green power supply and transmission coordination.",
    icon: "power",
    order: 3,
    published: true,
    isPlaceholder: true,
  },
];

export const projectsContent: ProjectRecord[] = [
  {
    id: "project-solar-power",
    slug: "solar-power-project",
    order: 1,
    title: "Solar Power Project",
    category: "solar-energy",
    categoryLabel: "Solar Plant",
    status: "completed",
    location: "Tamil Nadu",
    capacityType: "installed",
    capacityValue: 2500,
    capacityLabel: "2,500 kW",
    capacityUnit: "kW",
    summary:
      "Large-scale photovoltaic solar power infrastructure for sustainable electricity generation.",
    href: "#project-solar-power",
    isPendingDestination: true,
    icon: "solar",
    featured: true,
    published: true,
    isPlaceholder: true,
    imageSrc: "/images/business-solar-plant.jpg",
    imageAlt:
      "Large-scale photovoltaic solar power plant installation across open terrain",
    isIllustrativeImage: true,
  },
  {
    id: "project-wind-energy",
    slug: "wind-energy-project",
    order: 2,
    title: "Wind Energy Project",
    category: "wind-energy",
    categoryLabel: "Wind Energy",
    status: "ongoing",
    location: "Tamil Nadu",
    capacityType: "planned",
    capacityValue: 2,
    capacityLabel: "2 MW",
    capacityUnit: "MW",
    summary:
      "Wind energy infrastructure supporting cleaner and more sustainable electricity generation.",
    href: "#project-wind-energy",
    isPendingDestination: true,
    icon: "wind",
    featured: true,
    published: true,
    isPlaceholder: true,
    imageSrc: "/images/business-wind-mill.jpg",
    imageAlt: "Wind turbines in a natural sunlit landscape",
    isIllustrativeImage: true,
  },
  {
    id: "project-commercial-solar",
    slug: "commercial-solar-project",
    order: 3,
    title: "Commercial Solar Project",
    category: "solar-energy",
    categoryLabel: "Solar Plant",
    status: "ongoing",
    location: "To be updated",
    capacityType: "planned",
    capacityValue: 1500,
    capacityLabel: "1,500 kW",
    capacityUnit: "kW",
    summary:
      "Commercial-scale solar power infrastructure designed to support business energy requirements.",
    href: "#project-commercial-solar",
    isPendingDestination: true,
    icon: "solar",
    featured: true,
    published: true,
    isPlaceholder: true,
    imageSrc: "/images/about-engineers-inspecting.jpg",
    imageAlt:
      "Engineers inspecting commercial-scale solar energy panels for business power generation",
    isIllustrativeImage: true,
  },
  {
    id: "project-wind-energy-installed",
    slug: "wind-energy-installed-project",
    order: 4,
    title: "Installed Wind Farm Project",
    category: "wind-energy",
    categoryLabel: "Wind Energy",
    status: "completed",
    location: "Tamil Nadu",
    capacityType: "installed",
    capacityValue: 3.5,
    capacityLabel: "3.5 MW",
    capacityUnit: "MW",
    summary:
      "Placeholder record for installed wind power generation capacity used in the energy footprint summary.",
    href: "#project-wind-energy-installed",
    isPendingDestination: true,
    icon: "wind",
    featured: false,
    published: true,
    isPlaceholder: true,
    imageSrc: "/images/business-wind-mill.jpg",
    imageAlt: "Wind turbines in a natural sunlit landscape",
    isIllustrativeImage: true,
  },
];
