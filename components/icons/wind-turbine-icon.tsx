import type { IconProps } from "@/components/icons/signature-arrow-icon";
import { cn } from "@/lib/utils/cn";

/**
 * Shared geometric primitives for the brand wind turbine mark.
 * Reused by `WindTurbineIcon` and the global `GlobalLoader` so icon geometry
 * is defined once across the design system:
 * - Single continuous tapered central tower (narrow at top, slightly wider at bottom, no base line)
 * - Exactly three identical aerodynamic tapered blades spaced at 120° intervals
 * - Circular central hub anchored at (12, 9.5)
 */
export const WIND_TURBINE_GEOMETRY = {
  hub: { cx: 12, cy: 9.5, r: 1.4 },
  blade:
    "M11.55 8.45C11.1 6.75 11.15 4.2 11.88 1.95C11.94 1.75 12.06 1.75 12.12 1.95C12.75 4.2 12.9 6.6 12.45 8.45Z",
  bladeAngles: [0, 120, 240],
  tower: "M11.45 10.1L10.75 21.6H13.25L12.55 10.1Z",
} as const;

/**
 * Recognizable wind turbine icon with three 120°-spaced aerodynamic tapered blades,
 * circular central hub, and a single continuous tapered central tower.
 */
export function WindTurbineIcon({ className, title, ...props }: IconProps) {
  const { hub, blade, bladeAngles, tower } = WIND_TURBINE_GEOMETRY;

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden={title ? undefined : true}
      role={title ? "img" : undefined}
      className={cn("h-6 w-6 shrink-0", className)}
      {...props}
    >
      {title ? <title>{title}</title> : null}
      <path d={tower} fill="currentColor" stroke="none" />
      <g>
        {bladeAngles.map((angle) => (
          <path
            key={angle}
            d={blade}
            fill="currentColor"
            stroke="none"
            transform={`rotate(${angle} ${hub.cx} ${hub.cy})`}
          />
        ))}
      </g>
      <circle
        cx={hub.cx}
        cy={hub.cy}
        r={hub.r}
        fill="currentColor"
        stroke="none"
      />
    </svg>
  );
}
