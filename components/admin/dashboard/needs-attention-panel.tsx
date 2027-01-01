import {
  CheckCircle2,
  ChevronRight,
  FileText,
  FolderKanban,
} from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/utils/cn";
import type { AdminDashboardCounts } from "@/services/admin-dashboard.service";
import { EmptyState } from "../empty-state";

export interface NeedsAttentionPanelProps {
  counts: AdminDashboardCounts;
}

export function NeedsAttentionPanel({ counts }: NeedsAttentionPanelProps) {
  const items = [
    {
      id: "draft-projects",
      label: "Draft Projects",
      description: "Unpublished project case studies",
      count: counts.projects.draft,
      href: "/admin/projects",
      icon: FolderKanban,
      emptyText: "All projects published",
    },
    {
      id: "draft-blogs",
      label: "Draft Blog Posts",
      description: "Articles saved as drafts",
      count: counts.blogs.draft,
      href: "/admin/blogs",
      icon: FileText,
      emptyText: "All blog posts published",
    },
  ];

  const totalPending = items.reduce((sum, item) => sum + item.count, 0);

  return (
    <Card
      variant="flat"
      padding="compact"
      className="flex h-full flex-col sm:p-6"
    >
      <section
        aria-labelledby="needs-attention-heading"
        className="flex h-full flex-col"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="needs-attention-heading"
              className="text-feature-title font-display text-forest"
            >
              Needs Attention
            </h2>
            <p className="text-supporting text-text-secondary">
              Items waiting for review or publishing.
            </p>
          </div>

          <span
            className={cn(
              "inline-flex items-center rounded-button px-2.5 py-1 text-xs font-medium tabular-nums",
              totalPending > 0
                ? "bg-warning-surface text-warning"
                : "bg-success-surface text-success",
            )}
          >
            {totalPending > 0 ? `${totalPending} open` : "All clear"}
          </span>
        </div>

        {totalPending === 0 ? (
          <EmptyState
            compact
            icon={<CheckCircle2 className="h-5 w-5 text-success" />}
            title="All caught up"
            description="No unpublished drafts require your attention."
            className="mt-5 flex-1 bg-cream/40"
          />
        ) : (
          <ul className="mt-5 flex flex-1 flex-col divide-y divide-subtle/70 rounded-button border border-subtle">
            {items.map((item) => {
              const Icon = item.icon;
              const hasPending = item.count > 0;
              return (
                <li key={item.id} className="flex-1">
                  <Link
                    href={item.href}
                    className="group flex h-full items-center justify-between gap-3 px-4 py-3.5 transition-colors duration-150 hover:bg-cream/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button",
                          hasPending
                            ? "bg-warning-surface text-warning"
                            : "bg-cream text-text-secondary",
                        )}
                      >
                        <Icon className="h-4.5 w-4.5" />
                      </span>

                      <div className="min-w-0">
                        <p className="truncate text-supporting font-semibold text-forest">
                          {item.label}
                        </p>
                        <p className="truncate text-xs text-text-secondary">
                          {hasPending ? item.description : item.emptyText}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex min-w-7 items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums",
                          hasPending
                            ? "bg-warning-surface text-warning"
                            : "bg-muted text-text-secondary",
                        )}
                      >
                        {item.count}
                      </span>
                      <ChevronRight
                        aria-hidden="true"
                        className="h-4 w-4 text-text-secondary/70 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-forest"
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </Card>
  );
}
