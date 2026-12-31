import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface AdminStatBreakdownItem {
  label: string;
  value: number | string;
  tone?: "default" | "success" | "warning" | "muted";
}

export interface AdminStatCardProps {
  label: string;
  value: number | string;
  icon: ReactNode;
  description?: string;
  breakdown?: readonly AdminStatBreakdownItem[];
  footer?: ReactNode;
  className?: string;
}

const breakdownToneClasses: Record<
  NonNullable<AdminStatBreakdownItem["tone"]>,
  string
> = {
  default: "bg-muted text-forest",
  success: "bg-success-surface text-success",
  warning: "bg-warning-surface text-warning",
  muted: "bg-cream text-text-secondary",
};

export function AdminStatCard({
  label,
  value,
  icon,
  description,
  breakdown,
  footer,
  className,
}: AdminStatCardProps) {
  return (
    <article
      className={cn(
        "flex h-full flex-col justify-between rounded-card border border-subtle bg-surface-white p-5 transition-colors duration-200 hover:border-forest/30",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-supporting font-medium text-text-secondary">
            {label}
          </p>
          <p className="text-heading-2 font-display text-forest tabular-nums">
            {value}
          </p>
        </div>
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-button bg-cream text-forest"
        >
          {icon}
        </span>
      </div>

      {description ? (
        <p className="mt-2 text-supporting text-text-secondary">
          {description}
        </p>
      ) : null}

      {breakdown && breakdown.length > 0 ? (
        <dl className="mt-4 flex flex-wrap items-center gap-2 border-t border-subtle/80 pt-3">
          {breakdown.map((item) => (
            <div
              key={item.label}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-button px-2.5 py-1 text-supporting font-medium",
                breakdownToneClasses[item.tone ?? "default"],
              )}
            >
              <dt className="sr-only">{item.label}</dt>
              <dd className="tabular-nums">
                {item.value} {item.label}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}

      {footer ? <div className="mt-3 pt-1">{footer}</div> : null}
    </article>
  );
}
