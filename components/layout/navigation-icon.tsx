import { PowerEnergyIcon } from "@/components/icons/power-energy-icon";
import { SolarPanelIcon } from "@/components/icons/solar-panel-icon";
import { WindTurbineIcon } from "@/components/icons/wind-turbine-icon";
import { cn } from "@/lib/utils/cn";
import type { NavigationIconName } from "@/types/content";

interface NavigationIconProps {
  name: NavigationIconName;
  className?: string;
}

export function NavigationIcon({ name, className }: NavigationIconProps) {
  const iconClassName = cn("h-5 w-5 shrink-0", className);

  switch (name) {
    case "solar":
      return <SolarPanelIcon className={iconClassName} />;
    case "wind":
      return <WindTurbineIcon className={iconClassName} />;
    case "power":
      return <PowerEnergyIcon className={iconClassName} />;
  }
}
