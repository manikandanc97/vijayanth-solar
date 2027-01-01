import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const cardVariants = cva("rounded-card border transition-colors duration-200", {
  variants: {
    variant: {
      default: "border-subtle bg-surface-white text-forest shadow-card",
      flat: "border-subtle bg-surface-white text-forest",
      muted: "border-subtle bg-muted text-forest",
      cream: "border-subtle bg-cream text-forest",
      dark: "border-border-dark bg-dark text-cream",
    },
    padding: {
      default: "p-6",
      compact: "p-4 sm:p-5",
      none: "p-0",
    },
  },
  defaultVariants: {
    variant: "default",
    padding: "default",
  },
});

export interface CardProps
  extends ComponentPropsWithoutRef<"div">, VariantProps<typeof cardVariants> {}

export function Card({ variant, padding, className, ...props }: CardProps) {
  return (
    <div
      className={cn(cardVariants({ variant, padding }), className)}
      {...props}
    />
  );
}

export function CardHeader({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "flex flex-col gap-1.5 border-b border-subtle/80 pb-4",
        className,
      )}
      {...props}
    />
  );
}

export function CardTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h3">) {
  return (
    <h3
      className={cn("text-feature-title font-display text-forest", className)}
      {...props}
    />
  );
}

export function CardDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return (
    <p
      className={cn("text-supporting text-text-secondary", className)}
      {...props}
    />
  );
}

export function CardContent({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return <div className={cn("flex flex-col gap-4", className)} {...props} />;
}

export function CardFooter({
  className,
  ...props
}: ComponentPropsWithoutRef<"div">) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 border-t border-subtle/80 pt-3",
        className,
      )}
      {...props}
    />
  );
}
