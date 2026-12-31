import { FadeIn } from "@/components/animations/fade-in";
import { MOTION_PRESETS } from "@/lib/animations/presets";

/**
 * Animated radial renewable energy orbit artwork shared across all FAQ sections
 * (Home, Business detail pages, and Contact).
 */
export function FaqOrbitArtwork() {
  return (
    <FadeIn
      direction="none"
      scale={MOTION_PRESETS.scale.radialFrom}
      delay={0.18}
      className="hidden pt-2 lg:block"
    >
      <svg
        viewBox="0 0 220 220"
        fill="none"
        aria-hidden="true"
        className="h-48 w-48 text-forest select-none"
      >
        {/* Outer dashed ring + coral planet node (clockwise) */}
        <g className="animate-orbit-outer">
          <circle
            cx="110"
            cy="110"
            r="96"
            stroke="currentColor"
            strokeOpacity={0.42}
            strokeWidth={1.3}
            strokeDasharray="4 6"
          />
          <circle
            cx="110"
            cy="14"
            r="4.5"
            fill="currentColor"
            className="text-coral"
          />
        </g>

        {/* Middle solid ring + forest & coral nodes (counter-clockwise) */}
        <g className="animate-orbit-mid">
          <circle
            cx="110"
            cy="110"
            r="70"
            stroke="currentColor"
            strokeOpacity={0.5}
            strokeWidth={1.35}
          />
          <circle
            cx="171"
            cy="75"
            r="4"
            fill="currentColor"
            fillOpacity={0.85}
          />
          <circle
            cx="110"
            cy="180"
            r="4"
            fill="currentColor"
            className="text-coral"
          />
          <circle
            cx="40"
            cy="110"
            r="3.5"
            fill="currentColor"
            fillOpacity={0.75}
          />
        </g>

        {/* Inner dashed ring (clockwise) */}
        <g className="animate-orbit-inner">
          <circle
            cx="110"
            cy="110"
            r="44"
            stroke="currentColor"
            strokeOpacity={0.45}
            strokeWidth={1.3}
            strokeDasharray="3 5"
          />
        </g>

        {/* Central pulsing energy core */}
        <g className="animate-core-pulse">
          <circle
            cx="110"
            cy="110"
            r="18"
            fill="currentColor"
            fillOpacity={0.18}
            stroke="currentColor"
            strokeOpacity={0.65}
            strokeWidth={1.6}
          />
          <path
            d="M112.5 101L105.5 111.2H110.5L109.2 119L116.5 108.5H111.5L112.5 101Z"
            fill="currentColor"
            className="text-coral"
          />
        </g>
      </svg>
    </FadeIn>
  );
}
