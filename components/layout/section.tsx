import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const sectionVariants = cva("relative w-full rounded-none", {
  variants: {
    surface: {
      cream: "bg-cream text-forest",
      muted: "bg-muted text-forest",
      forest: "bg-forest text-cream",
      dark: "bg-dark text-cream",
      white: "bg-surface-white text-forest",
    },
    spacing: {
      none: "py-0",
      compact: "py-section-compact",
      default: "py-section",
      lg: "py-section-lg",
    },
  },
  defaultVariants: {
    surface: "cream",
    spacing: "default",
  },
});

export interface SectionProps
  extends
    ComponentPropsWithoutRef<"section">,
    VariantProps<typeof sectionVariants> {}

export function Section({
  surface,
  spacing,
  className,
  ...props
}: SectionProps) {
  return (
    <section
      className={cn(sectionVariants({ surface, spacing }), className)}
      {...props}
    />
  );
}
