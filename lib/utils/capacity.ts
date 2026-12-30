import type { CapacityUnit, ProjectRecord } from "@/types/content";

export interface CapacityBucketSummary {
  normalizedKw: number | null;
  formattedValue: string;
  unit: CapacityUnit;
  hasVerifiedData: boolean;
}

export interface ComputedCapacitySummary {
  totalInstalled: CapacityBucketSummary;
  solarInstalled: CapacityBucketSummary;
  windInstalled: CapacityBucketSummary;
  ongoingPlanned: CapacityBucketSummary;
}

/**
 * Normalizes a numeric capacity value to kilowatts (kW).
 * - kW -> value
 * - MW -> value * 1000
 */
export function normalizeCapacityToKw(
  value: number,
  unit: CapacityUnit,
): number {
  return unit === "MW" ? value * 1000 : value;
}

const capacityFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

function summarizeBucket(
  projects: ProjectRecord[],
  displayUnit: CapacityUnit,
): CapacityBucketSummary {
  const verifiedValues = projects.filter(
    (project): project is ProjectRecord & { capacityValue: number } =>
      typeof project.capacityValue === "number" &&
      Number.isFinite(project.capacityValue) &&
      project.capacityValue >= 0,
  );

  if (verifiedValues.length === 0) {
    return {
      normalizedKw: null,
      formattedValue: "—",
      unit: displayUnit,
      hasVerifiedData: false,
    };
  }

  const totalKw = verifiedValues.reduce(
    (sum, project) =>
      sum + normalizeCapacityToKw(project.capacityValue, project.capacityUnit),
    0,
  );

  const displayValue = displayUnit === "MW" ? totalKw / 1000 : totalKw;

  return {
    normalizedKw: totalKw,
    formattedValue: capacityFormatter.format(displayValue),
    unit: displayUnit,
    hasVerifiedData: true,
  };
}

/**
 * Derives Renewable Energy Capacity totals from centralized typed project records.
 * Keeps completed installed capacity strictly separate from ongoing planned capacity
 * and never invents figures when numeric capacity values are absent.
 */
export function computeCapacitySummary(
  projects: ProjectRecord[],
): ComputedCapacitySummary {
  const publishedProjects = projects.filter((project) => project.published);
  const installedProjects = publishedProjects.filter(
    (project) => project.capacityType === "installed",
  );
  const plannedProjects = publishedProjects.filter(
    (project) => project.capacityType === "planned",
  );

  const solarInstalledProjects = installedProjects.filter(
    (project) => project.category === "solar-energy",
  );
  const windInstalledProjects = installedProjects.filter(
    (project) => project.category === "wind-energy",
  );

  return {
    totalInstalled: summarizeBucket(installedProjects, "kW"),
    solarInstalled: summarizeBucket(solarInstalledProjects, "kW"),
    windInstalled: summarizeBucket(windInstalledProjects, "MW"),
    ongoingPlanned: summarizeBucket(plannedProjects, "kW"),
  };
}
