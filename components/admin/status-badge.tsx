import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

const adminStatusBadgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium whitespace-nowrap",
  {
    variants: {
      status: {
        published: "bg-success-surface text-success",
        draft: "bg-warning-surface text-warning",
        archived: "bg-muted text-text-secondary",
        new: "bg-info-surface text-info",
        in_progress: "bg-warning-surface text-warning",
        resolved: "bg-success-surface text-success",
        active: "bg-success-surface text-success",
        inactive: "bg-muted text-text-secondary",
        error: "bg-error-surface text-error",
        info: "bg-info-surface text-info",
      },
    },
    defaultVariants: {
      status: "draft",
    },
  },
);

const adminStatusDotVariants = cva("h-1.5 w-1.5 shrink-0 rounded-full", {
  variants: {
    status: {
      published: "bg-success",
      draft: "bg-warning",
      archived: "bg-text-secondary",
      new: "bg-info",
      in_progress: "bg-warning",
      resolved: "bg-success",
      active: "bg-success",
      inactive: "bg-text-secondary",
      error: "bg-error",
      info: "bg-info",
    },
  },
  defaultVariants: {
    status: "draft",
  },
});

export type AdminStatusValue = NonNullable<
  VariantProps<typeof adminStatusBadgeVariants>["status"]
>;

const STATUS_LABELS: Record<AdminStatusValue, string> = {
  published: "Published",
  draft: "Draft",
  archived: "Archived",
  new: "New",
  in_progress: "In Progress",
  resolved: "Resolved",
  active: "Active",
  inactive: "Inactive",
  error: "Error",
  info: "Info",
};

export interface StatusBadgeProps
  extends
    ComponentPropsWithoutRef<"span">,
    VariantProps<typeof adminStatusBadgeVariants> {
  icon?: ReactNode;
}

export function StatusBadge({
  status = "draft",
  icon,
  className,
  children,
  ...props
}: StatusBadgeProps) {
  const resolvedStatus: AdminStatusValue = status ?? "draft";
  return (
    <span
      className={cn(
        adminStatusBadgeVariants({ status: resolvedStatus }),
        className,
      )}
      {...props}
    >
      {icon ? (
        <span className="inline-flex shrink-0 items-center" aria-hidden="true">
          {icon}
        </span>
      ) : (
        <span
          aria-hidden="true"
          className={adminStatusDotVariants({ status: resolvedStatus })}
        />
      )}
      {children ?? STATUS_LABELS[resolvedStatus]}
    </span>
  );
}
