import { CountUp } from "@/components/animations/count-up";
import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { cn } from "@/lib/utils/cn";
import type {
  CapacityMetricIconName,
  CapacityUnit,
  ProjectCapacityType,
} from "@/types/content";

export interface CapacityMetricProps {
  id: string;
  label: string;
  value: string;
  unit: CapacityUnit;
  description: string;
  scope: ProjectCapacityType;
  icon?: CapacityMetricIconName;
  variant?: "primary" | "supporting";
  className?: string;
}

function MetricIcon({ icon }: { icon: CapacityMetricIconName }) {
  switch (icon) {
    case "solar":
      return (
        <SolarPanelIcon
          className="h-4 w-4 shrink-0 text-coral lg:h-5 lg:w-5"
          aria-hidden="true"
        />
      );
    case "wind":
      return (
        <WindTurbineIcon
          className="h-4 w-4 shrink-0 text-coral lg:h-5 lg:w-5"
          aria-hidden="true"
        />
      );
    case "power":
      return (
        <PowerEnergyIcon
          className="h-4 w-4 shrink-0 text-coral lg:h-5 lg:w-5"
          aria-hidden="true"
        />
      );
  }
}

/**
 * Reusable typographic capacity statistic for Renewable Energy Capacity metrics.
 * Supports primary editorial highlight and supporting column variants.
 */
export function CapacityMetric({
  id,
  label,
  value,
  unit,
  description,
  scope,
  icon,
  variant = "supporting",
  className,
}: CapacityMetricProps) {
  if (variant === "primary") {
    return (
      <div
        data-metric-id={id}
        data-capacity-scope={scope}
        data-capacity-unit={unit}
        className={cn(
          "flex flex-col gap-2 border-t border-subtle pt-6",
          className,
        )}
      >
        <p className="text-eyebrow text-forest">{label}</p>
        <div className="flex items-baseline gap-2.5 lg:gap-3">
          <CountUp
            value={value}
            className="text-hero-h1 font-display leading-none font-bold tracking-tight text-forest"
          />
          <span className="text-heading-3 font-display leading-none text-dark">
            {unit}
          </span>
        </div>
        <p className="text-body text-text-secondary">{description}</p>
      </div>
    );
  }

  return (
    <div
      data-metric-id={id}
      data-capacity-scope={scope}
      data-capacity-unit={unit}
      className={cn("flex flex-col gap-2 lg:gap-3", className)}
    >
      <div className="flex items-center justify-between gap-2 lg:gap-3">
        <p className="text-eyebrow text-forest">{label}</p>
        {icon ? <MetricIcon icon={icon} /> : null}
      </div>
      <div className="flex items-baseline gap-2">
        <CountUp
          value={value}
          className="text-heading-2 font-display leading-none text-forest"
        />
        <span className="text-card-title font-display leading-none text-dark">
          {unit}
        </span>
      </div>
      <p className="text-body text-pretty text-text-secondary">{description}</p>
    </div>
  );
}
