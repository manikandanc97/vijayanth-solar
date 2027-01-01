import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

const alertVariants = cva(
  "relative flex w-full items-start gap-3 rounded-card border p-4 text-supporting text-forest",
  {
    variants: {
      variant: {
        default: "border-subtle bg-surface-white text-forest",
        info: "border-info/25 bg-info-surface/60 text-forest",
        success: "border-success/25 bg-success-surface/60 text-forest",
        warning: "border-warning/25 bg-warning-surface/70 text-forest",
        destructive: "border-error/30 bg-error-surface/60 text-forest",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface AlertProps
  extends ComponentPropsWithoutRef<"div">, VariantProps<typeof alertVariants> {}

export function Alert({ variant, className, ...props }: AlertProps) {
  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={cn(alertVariants({ variant }), className)}
      {...props}
    />
  );
}

export function AlertTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<"h5">) {
  return (
    <h5
      className={cn(
        "text-supporting font-display font-semibold text-forest",
        className,
      )}
      {...props}
    />
  );
}

export function AlertDescription({
  className,
  ...props
}: ComponentPropsWithoutRef<"p">) {
  return (
    <p
      className={cn("mt-0.5 text-supporting text-text-secondary", className)}
      {...props}
    />
  );
}
