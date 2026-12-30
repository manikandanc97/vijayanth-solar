import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const cardVariants = cva(
  "rounded-card border p-6 transition-shadow duration-200",
  {
    variants: {
      variant: {
        default: "border-subtle bg-surface-white text-forest shadow-card",
        muted: "border-subtle bg-muted text-forest",
        cream: "border-subtle bg-cream text-forest",
        dark: "border-border-dark bg-dark text-cream",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface CardProps
  extends ComponentPropsWithoutRef<"div">, VariantProps<typeof cardVariants> {}

export function Card({ variant, className, ...props }: CardProps) {
  return (
    <div className={cn(cardVariants({ variant }), className)} {...props} />
  );
}
