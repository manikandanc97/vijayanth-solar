import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils/cn";
import { safePercent } from "./dashboard-utils";

export interface DashboardKpiProgress {
  published: number;
  draft: number;
  total: number;
}

export interface DashboardKpiCardProps {
  label: string;
  value: number;
  icon: ReactNode;
  href: string;
  description?: string;
  progress?: DashboardKpiProgress;
  highlight?: boolean;
  className?: string;
}

export function DashboardKpiCard({
  label,
  value,
  icon,
  href,
  description,
  progress,
  highlight = false,
  className,
}: DashboardKpiCardProps) {
  const total = progress ? Math.max(progress.total, 0) : 0;
  const published = progress ? Math.max(progress.published, 0) : 0;
  const draft = progress ? Math.max(progress.draft, 0) : 0;
  const publishedPct = safePercent(published, total);

  return (
    <Link
      href={href}
      className={cn(
        "group block h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
        className,
      )}
    >
      <Card
        variant="flat"
        padding="compact"
        className={cn(
          "flex h-full flex-col justify-between transition-colors duration-200",
          highlight
            ? "border-info/35 hover:border-info/60 hover:bg-cream/40"
            : "hover:border-forest/40 hover:bg-cream/40",
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-medium tracking-wide text-text-secondary uppercase">
              {label}
            </p>
            <p className="text-heading-2 font-display leading-none font-semibold text-forest tabular-nums">
              {value}
            </p>
          </div>

          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-button transition-colors duration-200",
              highlight
                ? "bg-info-surface text-info group-hover:bg-info group-hover:text-surface-white"
                : "bg-cream text-forest group-hover:bg-forest group-hover:text-cream",
            )}
          >
            {icon}
          </span>
        </div>

        <div className="mt-4 space-y-2 border-t border-subtle/80 pt-3">
          {progress ? (
            <>
              <Progress
                max={total || 1}
                label={`${label}: ${published} published (${publishedPct}%), ${draft} draft out of ${total} total`}
                segments={[
                  { value: published, tone: "forest" },
                  { value: draft, tone: "coral" },
                ]}
              />

              <div className="flex items-center justify-between gap-2 text-xs text-text-secondary tabular-nums">
                <span className="truncate">
                  <span className="font-semibold text-forest">{published}</span>{" "}
                  published ·{" "}
                  <span className="font-semibold text-coral-accessible">
                    {draft}
                  </span>{" "}
                  draft
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 text-text-secondary/70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest"
                />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between gap-2 text-xs text-text-secondary">
              <span
                className={cn("truncate", highlight && "font-medium text-info")}
              >
                {description}
              </span>
              <ArrowUpRight
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-text-secondary/70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-forest"
              />
            </div>
          )}
        </div>
      </Card>
    </Link>
  );
}
