import {
  Activity,
  Archive,
  ArrowLeftRight,
  Globe,
  GlobeLock,
  PencilLine,
  PlusCircle,
  Trash2,
  Upload,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import type { RecentAuditActivity } from "@/services/admin-dashboard.service";
import { EmptyState } from "../empty-state";
import {
  formatActionLabel,
  formatShortDateTime,
  formatTableName,
} from "./dashboard-utils";

export interface RecentActivityTimelineProps {
  items: readonly RecentAuditActivity[];
}

const MAX_ITEMS = 5;

function getActivityMeta(action: string) {
  switch (action.trim().toLowerCase()) {
    case "create":
      return {
        icon: PlusCircle,
        badgeClass: "bg-success-surface text-success",
      };
    case "publish":
      return {
        icon: Globe,
        badgeClass: "bg-success-surface text-success",
      };
    case "unpublish":
      return {
        icon: GlobeLock,
        badgeClass: "bg-warning-surface text-warning",
      };
    case "update":
      return {
        icon: PencilLine,
        badgeClass: "bg-info-surface text-info",
      };
    case "status_change":
      return {
        icon: ArrowLeftRight,
        badgeClass: "bg-info-surface text-info",
      };
    case "upload":
      return {
        icon: Upload,
        badgeClass: "bg-cream text-forest",
      };
    case "archive":
      return {
        icon: Archive,
        badgeClass: "bg-muted text-text-secondary",
      };
    case "delete":
      return {
        icon: Trash2,
        badgeClass: "bg-error-surface text-error",
      };
    default:
      return {
        icon: Activity,
        badgeClass: "bg-cream text-forest",
      };
  }
}

export function RecentActivityTimeline({ items }: RecentActivityTimelineProps) {
  const visibleItems = items.slice(0, MAX_ITEMS);

  return (
    <Card
      variant="flat"
      padding="compact"
      className="flex h-full min-w-0 flex-col sm:p-6"
    >
      <section
        aria-labelledby="recent-activity-heading"
        className="flex h-full min-w-0 flex-col"
      >
        <div className="mb-4">
          <h2
            id="recent-activity-heading"
            className="text-feature-title font-display text-forest"
          >
            Recent Audit Activity
          </h2>
          <p className="text-supporting text-text-secondary">
            Latest five administrative actions recorded in the log.
          </p>
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            compact
            icon={<Activity className="h-5 w-5" />}
            title="No audit activity recorded"
            description="Changes made in the admin panel will appear here for traceability."
            className="flex-1"
          />
        ) : (
          <ol className="relative flex flex-1 flex-col justify-between gap-1">
            {visibleItems.map((row, index) => {
              const { icon: Icon, badgeClass } = getActivityMeta(row.action);
              const isLast = index === visibleItems.length - 1;
              const shortId = row.recordId ? row.recordId.slice(0, 8) : null;

              return (
                <li key={row.id} className="relative flex gap-3 pb-3 last:pb-0">
                  {!isLast ? (
                    <span
                      aria-hidden="true"
                      className="absolute top-9 bottom-0 left-4 w-px bg-subtle"
                    />
                  ) : null}

                  <span
                    aria-hidden="true"
                    className={cn(
                      "relative z-10 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-surface-white",
                      badgeClass,
                    )}
                  >
                    <Icon className="h-4 w-4" />
                  </span>

                  <div className="flex min-w-0 flex-1 flex-col gap-0.5 pt-0.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                      <p className="text-supporting text-forest">
                        <span className="font-semibold">
                          {formatActionLabel(row.action)}
                        </span>{" "}
                        <span className="text-text-secondary">
                          in {formatTableName(row.tableName)}
                        </span>
                      </p>
                      <time
                        dateTime={row.createdAt}
                        className="shrink-0 text-xs text-text-secondary tabular-nums"
                      >
                        {formatShortDateTime(row.createdAt)}
                      </time>
                    </div>
                    {shortId ? (
                      <p className="text-xs text-text-secondary tabular-nums">
                        Record ref: {shortId}
                      </p>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </Card>
  );
}
