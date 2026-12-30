import { cn } from "@/lib/utils/cn";

export interface EnergyOrbitGraphicProps {
  className?: string;
}

/**
 * Lightweight decorative radial solar & wind energy orbit visualization.
 * Reproduces the approved Google Stitch geometric graphic using semantic brand tokens
 * (currentColor + Tailwind utilities) with zero hardcoded hex colors or chart libraries.
 */
export function EnergyOrbitGraphic({ className }: EnergyOrbitGraphicProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative mx-auto flex aspect-square w-full max-w-60 items-center justify-center lg:max-w-96",
        className,
      )}
    >
      <svg
        viewBox="0 0 360 360"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full"
      >
        {/* Outer & Inner Orbital Rings */}
        <circle
          cx="180"
          cy="180"
          r="168"
          stroke="currentColor"
          strokeWidth={1}
          className="text-subtle"
        />
        <g className="animate-orbit-slow">
          <circle
            cx="180"
            cy="180"
            r="132"
            stroke="currentColor"
            strokeWidth={1}
            strokeDasharray="6 6"
            className="text-forest opacity-35"
          />
          <circle
            cx="180"
            cy="48"
            r="5"
            fill="currentColor"
            className="text-coral"
          />
        </g>
        <circle
          cx="180"
          cy="180"
          r="96"
          stroke="currentColor"
          strokeWidth={1.25}
          className="text-forest opacity-50"
        />

        {/* Geometric Solar Grid Crosshairs */}
        <line
          x1="180"
          y1="12"
          x2="180"
          y2="348"
          stroke="currentColor"
          strokeWidth={1}
          className="text-subtle"
        />
        <line
          x1="12"
          y1="180"
          x2="348"
          y2="180"
          stroke="currentColor"
          strokeWidth={1}
          className="text-subtle"
        />
        <line
          x1="61"
          y1="61"
          x2="299"
          y2="299"
          stroke="currentColor"
          strokeWidth={1}
          className="hidden text-subtle sm:block"
        />
        <line
          x1="299"
          y1="61"
          x2="61"
          y2="299"
          stroke="currentColor"
          strokeWidth={1}
          className="hidden text-subtle sm:block"
        />

        {/* Subtle Wind Energy Arcs */}
        <path
          d="M52 140C90 96 146 72 208 78"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          className="text-coral"
        />
        <path
          d="M308 220C270 264 214 288 152 282"
          stroke="currentColor"
          strokeWidth={1.5}
          strokeLinecap="round"
          className="text-forest opacity-45"
        />

        {/* Central Solar Core */}
        <circle
          cx="180"
          cy="180"
          r="44"
          fill="currentColor"
          className="text-forest"
        />
        <circle
          cx="180"
          cy="180"
          r="18"
          fill="currentColor"
          className="text-coral"
        />

        {/* Static Orbital Node Markers */}
        <circle
          cx="276"
          cy="180"
          r="5"
          fill="currentColor"
          className="text-forest"
        />
        <circle
          cx="112"
          cy="248"
          r="4"
          fill="currentColor"
          className="hidden text-coral sm:block"
        />
      </svg>
    </div>
  );
}
