import { FileText, Pencil } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { RecentContentUpdate } from "@/services/admin-dashboard.service";
import { EmptyState } from "../empty-state";
import { StatusBadge } from "../status-badge";
import {
  ENTITY_LABELS,
  formatShortDateTime,
  getContentEditHref,
} from "./dashboard-utils";

export interface RecentContentCardProps {
  items: readonly RecentContentUpdate[];
}

const MAX_ITEMS = 5;

export function RecentContentCard({ items }: RecentContentCardProps) {
  const visibleItems = items.slice(0, MAX_ITEMS);

  return (
    <Card
      variant="flat"
      padding="compact"
      className="flex h-full min-w-0 flex-col sm:p-6"
    >
      <section
        aria-labelledby="recent-content-heading"
        className="flex h-full min-w-0 flex-col"
      >
        <div className="mb-4">
          <h2
            id="recent-content-heading"
            className="text-feature-title font-display text-forest"
          >
            Recently Updated Content
          </h2>
          <p className="text-supporting text-text-secondary">
            Latest five changes across projects, blog posts, and website pages.
          </p>
        </div>

        {visibleItems.length === 0 ? (
          <EmptyState
            compact
            icon={<FileText className="h-5 w-5" />}
            title="No content updates yet"
            description="Projects, blog posts, and website pages will appear here as they are created or updated."
            className="flex-1"
          />
        ) : (
          <>
            {/* Mobile stacked rows */}
            <ul className="divide-y divide-subtle/70 rounded-button border border-subtle sm:hidden">
              {visibleItems.map((row) => {
                const editHref = getContentEditHref(row);
                return (
                  <li key={`${row.entity}-${row.id}`} className="p-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <p className="truncate text-supporting font-semibold text-forest">
                          {row.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex rounded-button bg-cream px-2 py-0.5 text-xs font-medium text-forest">
                            {ENTITY_LABELS[row.entity]}
                          </span>
                          <StatusBadge status={row.status} />
                        </div>
                        <p className="text-xs text-text-secondary tabular-nums">
                          {formatShortDateTime(row.updatedAt)}
                        </p>
                      </div>
                      {editHref ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Link
                              href={editHref}
                              aria-label={`Edit ${row.title}`}
                              className="btn-sunex btn-sunex-outline inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest hover:border-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </Link>
                          </TooltipTrigger>
                          <TooltipContent>Edit {row.title}</TooltipContent>
                        </Tooltip>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Tablet & desktop compact table */}
            <div className="hidden overflow-x-auto rounded-button border border-subtle sm:block">
              <table className="w-full border-collapse text-left text-supporting">
                <caption className="sr-only">
                  Five most recently updated content records across projects,
                  blog posts, and website pages
                </caption>
                <thead className="border-b border-subtle bg-cream/70">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-2.5 text-xs font-semibold tracking-wider text-text-secondary uppercase"
                    >
                      Title
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2.5 text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase"
                    >
                      Type
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2.5 text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase"
                    >
                      Status
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2.5 text-right text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase"
                    >
                      Updated
                    </th>
                    <th
                      scope="col"
                      className="px-3 py-2.5 text-right text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase"
                    >
                      <span className="sr-only">Action</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-subtle/70">
                  {visibleItems.map((row) => {
                    const editHref = getContentEditHref(row);
                    return (
                      <tr
                        key={`${row.entity}-${row.id}`}
                        className="transition-colors duration-150 hover:bg-cream/40"
                      >
                        <td className="max-w-56 px-4 py-3 align-middle">
                          {editHref ? (
                            <Link
                              href={editHref}
                              className="block truncate font-medium text-forest transition-colors duration-150 hover:text-heading-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                              title={row.title}
                            >
                              {row.title}
                            </Link>
                          ) : (
                            <span
                              className="block truncate font-medium text-forest"
                              title={row.title}
                            >
                              {row.title}
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-3 align-middle whitespace-nowrap">
                          <span className="inline-flex rounded-button bg-cream px-2 py-0.5 text-xs font-medium text-forest">
                            {ENTITY_LABELS[row.entity]}
                          </span>
                        </td>
                        <td className="px-3 py-3 align-middle whitespace-nowrap">
                          <StatusBadge status={row.status} />
                        </td>
                        <td className="px-3 py-3 text-right align-middle text-xs whitespace-nowrap text-text-secondary tabular-nums">
                          {formatShortDateTime(row.updatedAt)}
                        </td>
                        <td className="px-3 py-3 text-right align-middle whitespace-nowrap">
                          {editHref ? (
                            <Link
                              href={editHref}
                              aria-label={`Edit ${row.title}`}
                              className="btn-sunex btn-sunex-outline inline-flex items-center gap-1 rounded-button border border-subtle bg-surface-white px-2.5 py-1.5 text-xs font-medium text-forest hover:border-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                            >
                              <Pencil
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                              <span>Edit</span>
                            </Link>
                          ) : (
                            <span className="text-xs text-text-secondary">
                              —
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </Card>
  );
}
