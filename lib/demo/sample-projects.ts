import type { BusinessSlug, ProjectRecord } from "@/types/content";

/**
 * Isolated demo-only sample projects and capacity summary for private client previews.
 *
 * SECURITY & PRODUCTION ISOLATION:
 * - Controlled exclusively by the server-only env var `ENABLE_DEMO_PREVIEW=true`.
 * - Never prefixed with `NEXT_PUBLIC_`.
 * - Disabled by default whenever unset or set to any value other than `"true"`.
 * - Never imported into client components or production paths when demo mode is off.
 * - Unverified sample records remain `status = 'draft'` in Supabase.
 * - To disable demo mode before public launch, remove `ENABLE_DEMO_PREVIEW` or set
 *   `ENABLE_DEMO_PREVIEW=false` and restart/redeploy the server.
 */
export function isDemoPreviewEnabled(): boolean {
  return process.env.ENABLE_DEMO_PREVIEW === "true";
}

export const DEMO_PROJECTS_DISCLAIMER =
  "Sample project data displayed for private preview only. Not verified company achievements.";

export const DEMO_CAPACITY_DISCLAIMER =
  "Sample capacity figures displayed for private preview only — pending verified project capacity data from Vidhyan Cosmic Powers.";

export const DEMO_SAMPLE_PROJECTS: readonly ProjectRecord[] = [
  {
    id: "demo-project-solar-power",
    slug: "solar-power-project",
    order: 1,
    title: "Solar Power Project",
    category: "solar-energy",
    categoryLabel: "Solar Plant",
    status: "completed",
    location: "To be updated",
    capacityType: "installed",
    capacityValue: 2500,
    capacityLabel: "2,500 kW",
    capacityUnit: "kW",
    summary:
      "Illustrative large-scale photovoltaic solar power infrastructure for sustainable electricity generation.",
    href: "/businesses/solar-plant",
    isPendingDestination: false,
    icon: "solar",
    featured: true,
    published: false,
    isPlaceholder: true,
    imageSrc: "/images/business-solar-plant.jpg",
    imageAlt:
      "Illustrative large-scale photovoltaic solar power plant installation across open terrain",
    isIllustrativeImage: true,
  },
  {
    id: "demo-project-wind-energy",
    slug: "wind-energy-project",
    order: 2,
    title: "Wind Energy Project",
    category: "wind-energy",
    categoryLabel: "Wind Energy",
    status: "ongoing",
    location: "To be updated",
    capacityType: "planned",
    capacityValue: 2,
    capacityLabel: "2 MW",
    capacityUnit: "MW",
    summary:
      "Illustrative wind energy infrastructure supporting cleaner and more sustainable electricity generation.",
    href: "/businesses/wind-mill",
    isPendingDestination: false,
    icon: "wind",
    featured: true,
    published: false,
    isPlaceholder: true,
    imageSrc: "/images/business-wind-mill.jpg",
    imageAlt: "Illustrative wind turbines in a natural sunlit landscape",
    isIllustrativeImage: true,
  },
  {
    id: "demo-project-commercial-solar",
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
      "Illustrative commercial-scale solar power infrastructure designed to support business energy requirements.",
    href: "/businesses/solar-plant",
    isPendingDestination: false,
    icon: "solar",
    featured: true,
    published: false,
    isPlaceholder: true,
    imageSrc: "/images/about-engineers-inspecting.jpg",
    imageAlt:
      "Illustrative view of engineers inspecting commercial-scale solar panels",
    isIllustrativeImage: true,
  },
  {
    id: "demo-project-wind-energy-installed",
    slug: "wind-energy-installed-project",
    order: 4,
    title: "Installed Wind Farm Project",
    category: "wind-energy",
    categoryLabel: "Wind Energy",
    status: "completed",
    location: "To be updated",
    capacityType: "installed",
    capacityValue: 3.5,
    capacityLabel: "3.5 MW",
    capacityUnit: "MW",
    summary:
      "Illustrative installed wind power generation record used for the demo energy footprint summary.",
    href: "/businesses/wind-mill",
    isPendingDestination: false,
    icon: "wind",
    featured: false,
    published: false,
    isPlaceholder: true,
    imageSrc: "/images/business-wind-mill.jpg",
    imageAlt: "Illustrative wind turbines in a natural sunlit landscape",
    isIllustrativeImage: true,
  },
];

export function getDemoFeaturedProjects(): ProjectRecord[] {
  return DEMO_SAMPLE_PROJECTS.filter((item) => item.featured).sort(
    (a, b) => a.order - b.order,
  );
}

export function getDemoProjectsByCategory(
  category: BusinessSlug,
): ProjectRecord[] {
  return DEMO_SAMPLE_PROJECTS.filter((item) => item.category === category).sort(
    (a, b) => a.order - b.order,
  );
}

export interface DemoCapacityTotals {
  totalInstalledKw: number;
  solarInstalledKw: number;
  windInstalledKw: number;
  ongoingPlannedKw: number;
}

export function getDemoCapacityTotals(): DemoCapacityTotals {
  let solarInstalledKw = 0;
  let windInstalledKw = 0;
  let ongoingPlannedKw = 0;

  for (const project of DEMO_SAMPLE_PROJECTS) {
    const rawValue = project.capacityValue ?? 0;
    const kw = project.capacityUnit === "MW" ? rawValue * 1000 : rawValue;
    if (project.capacityType === "installed") {
      if (project.category === "solar-energy") solarInstalledKw += kw;
      if (project.category === "wind-energy") windInstalledKw += kw;
    } else {
      ongoingPlannedKw += kw;
    }
  }

  return {
    totalInstalledKw: solarInstalledKw + windInstalledKw,
    solarInstalledKw,
    windInstalledKw,
    ongoingPlannedKw,
  };
}
