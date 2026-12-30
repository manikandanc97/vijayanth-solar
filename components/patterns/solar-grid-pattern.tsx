import { cn } from "@/lib/utils/cn";

export interface SolarGridPatternProps {
  variant?: "dark" | "light";
  className?: string;
}

/**
 * Lightweight CSS-based photovoltaic grid overlay for dark footer or subtle light accents.
 */
export function SolarGridPattern({
  variant = "dark",
  className,
}: SolarGridPatternProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-0",
        variant === "dark" ? "pattern-solar-grid" : "pattern-solar-subtle",
        className,
      )}
    />
  );
}
