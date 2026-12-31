import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-dashed border-subtle bg-surface-white text-center",
        compact ? "px-5 py-8" : "px-6 py-12",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-cream text-forest"
      >
        {icon}
      </span>
      <h3 className="font-display text-base font-semibold text-forest">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-supporting text-text-secondary">
        {description}
      </p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
