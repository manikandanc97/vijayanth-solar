import { PieChart } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { AdminDashboardCounts } from "@/services/admin-dashboard.service";
import { EmptyState } from "../empty-state";
import { safePercent } from "./dashboard-utils";

export interface ContentPublishingOverviewProps {
  counts: AdminDashboardCounts;
}

const DONUT_RADIUS = 52;
const DONUT_STROKE_WIDTH = 14;
const DONUT_CENTER = 68;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

export function ContentPublishingOverview({
  counts,
}: ContentPublishingOverviewProps) {
  const projectsTotal = counts.projects.total;
  const blogsTotal = counts.blogs.total;
  const pagesTotal = counts.pages.published + counts.pages.draft;

  const publishedTotal =
    counts.projects.published + counts.blogs.published + counts.pages.published;
  const draftTotal =
    counts.projects.draft + counts.blogs.draft + counts.pages.draft;
  const overallTotal = publishedTotal + draftTotal;

  const publishedPct = safePercent(publishedTotal, overallTotal);
  const draftPct = overallTotal > 0 ? Math.max(0, 100 - publishedPct) : 0;

  const publishedArc =
    overallTotal > 0
      ? (publishedTotal / overallTotal) * DONUT_CIRCUMFERENCE
      : 0;
  const draftArc =
    overallTotal > 0 ? (draftTotal / overallTotal) * DONUT_CIRCUMFERENCE : 0;

  const breakdownRows = [
    {
      label: "Projects",
      published: counts.projects.published,
      draft: counts.projects.draft,
      total: projectsTotal,
    },
    {
      label: "Blog Posts",
      published: counts.blogs.published,
      draft: counts.blogs.draft,
      total: blogsTotal,
    },
    {
      label: "Website Pages",
      published: counts.pages.published,
      draft: counts.pages.draft,
      total: pagesTotal,
    },
  ];

  return (
    <Card
      variant="flat"
      padding="compact"
      className="flex h-full flex-col sm:p-6"
    >
      <section
        aria-labelledby="publishing-overview-heading"
        className="flex h-full flex-col"
      >
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2
              id="publishing-overview-heading"
              className="text-feature-title font-display text-forest"
            >
              Content Publishing Overview
            </h2>
            <p className="text-supporting text-text-secondary">
              Publishing status across projects, blog posts, and website pages.
            </p>
          </div>
          <span className="inline-flex items-center rounded-button bg-cream px-2.5 py-1 text-xs font-medium text-forest tabular-nums">
            {overallTotal} {overallTotal === 1 ? "item" : "items"}
          </span>
        </div>

        {overallTotal === 0 ? (
          <EmptyState
            compact
            icon={<PieChart className="h-5 w-5" />}
            title="No publishable content yet"
            description="Add projects, blog posts, or pages to see your publishing breakdown."
            className="mt-6 flex-1 bg-cream/40"
          />
        ) : (
          <div className="mt-6 flex flex-1 flex-col items-center gap-6 sm:flex-row sm:items-center sm:gap-8">
            {/* Lightweight accessible SVG donut chart */}
            <div className="relative flex h-36 w-36 shrink-0 items-center justify-center">
              <svg
                viewBox="0 0 136 136"
                role="img"
                aria-label={`Publishing status donut chart: ${publishedTotal} published (${publishedPct}%), ${draftTotal} draft (${draftPct}%) out of ${overallTotal} items`}
                className="h-full w-full -rotate-90"
              >
                <title>
                  {`${publishedTotal} published, ${draftTotal} draft out of ${overallTotal} total content items`}
                </title>
                <circle
                  cx={DONUT_CENTER}
                  cy={DONUT_CENTER}
                  r={DONUT_RADIUS}
                  fill="none"
                  strokeWidth={DONUT_STROKE_WIDTH}
                  className="stroke-muted"
                />
                {publishedArc > 0 ? (
                  <circle
                    cx={DONUT_CENTER}
                    cy={DONUT_CENTER}
                    r={DONUT_RADIUS}
                    fill="none"
                    strokeWidth={DONUT_STROKE_WIDTH}
                    strokeDasharray={`${publishedArc} ${DONUT_CIRCUMFERENCE}`}
                    strokeDashoffset={0}
                    className="stroke-forest transition-all duration-300"
                  />
                ) : null}
                {draftArc > 0 ? (
                  <circle
                    cx={DONUT_CENTER}
                    cy={DONUT_CENTER}
                    r={DONUT_RADIUS}
                    fill="none"
                    strokeWidth={DONUT_STROKE_WIDTH}
                    strokeDasharray={`${draftArc} ${DONUT_CIRCUMFERENCE}`}
                    strokeDashoffset={-publishedArc}
                    className="stroke-coral transition-all duration-300"
                  />
                ) : null}
              </svg>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-heading-3 font-display leading-none font-semibold text-forest tabular-nums">
                  {publishedPct}%
                </span>
                <span className="mt-1 text-xs font-medium text-text-secondary">
                  Published
                </span>
              </div>
            </div>

            {/* Legend & breakdown table */}
            <div className="flex w-full min-w-0 flex-1 flex-col gap-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-button border border-subtle bg-cream/40 px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full bg-forest"
                    />
                    <span className="text-xs font-medium text-text-secondary">
                      Published
                    </span>
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
                    {publishedTotal}
                    <span className="ml-1.5 font-sans text-xs font-normal text-text-secondary">
                      ({publishedPct}%)
                    </span>
                  </p>
                </div>

                <div className="rounded-button border border-subtle bg-cream/40 px-3 py-2.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full bg-coral"
                    />
                    <span className="text-xs font-medium text-text-secondary">
                      Draft
                    </span>
                  </div>
                  <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
                    {draftTotal}
                    <span className="ml-1.5 font-sans text-xs font-normal text-text-secondary">
                      ({draftPct}%)
                    </span>
                  </p>
                </div>
              </div>

              <div className="divide-y divide-subtle/70 rounded-button border border-subtle">
                {breakdownRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-3 px-3 py-2 text-xs"
                  >
                    <span className="font-medium text-forest">{row.label}</span>
                    <span className="whitespace-nowrap text-text-secondary tabular-nums">
                      <span className="font-semibold text-forest">
                        {row.published}
                      </span>{" "}
                      pub ·{" "}
                      <span className="font-semibold text-coral-accessible">
                        {row.draft}
                      </span>{" "}
                      draft
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </Card>
  );
}
