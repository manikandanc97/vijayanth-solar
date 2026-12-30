import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const statusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-supporting font-medium whitespace-nowrap",
  {
    variants: {
      status: {
        success: "bg-muted text-success",
        error: "bg-muted text-error",
        neutral: "bg-muted text-forest",
        completed: "bg-forest text-cream",
        ongoing: "bg-coral text-dark",
      },
    },
    defaultVariants: {
      status: "neutral",
    },
  },
);

const dotVariants = cva("h-2 w-2 shrink-0 rounded-full", {
  variants: {
    status: {
      success: "bg-success",
      error: "bg-error",
      neutral: "bg-forest",
      completed: "bg-cream",
      ongoing: "bg-dark",
    },
  },
  defaultVariants: {
    status: "neutral",
  },
});

export interface StatusBadgeProps
  extends
    ComponentPropsWithoutRef<"span">,
    VariantProps<typeof statusBadgeVariants> {
  icon?: ReactNode;
}

export function StatusBadge({
  status,
  icon,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  return (
    <span className={cn(statusBadgeVariants({ status }), className)} {...props}>
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span aria-hidden="true" className={dotVariants({ status })} />
      )}
      {children}
    </span>
  );
}
