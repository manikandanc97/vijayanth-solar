"use client";

import {
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  HelpCircle,
  Layers,
  Star,
} from "lucide-react";
import { FormSection, StatusBadge } from "@/components/admin";
import type {
  CapacitySummaryTotals,
  RelatedBlogSummary,
  RelatedBusinessSummary,
  RelatedFaqSummary,
  RelatedProjectSummary,
  RelatedReviewSummary,
} from "@/services/admin-pages.service";

export function RelatedBusinessesCard({
  items,
}: {
  items: readonly RelatedBusinessSummary[];
}) {
  return (
    <FormSection
      title="Linked Business Records (Read-Only)"
      description="Business cards are sourced from the businesses table. Edit individual businesses in the upcoming Businesses module."
    >
      <div className="space-y-2.5">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-cream/40 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Layers
                className="h-4 w-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-supporting font-medium text-forest">
                  {item.title}
                </p>
                <p className="text-xs text-text-secondary">
                  {item.category_label} • /businesses/{item.slug}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {item.is_visible ? (
                <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                  <Eye className="h-3.5 w-3.5" aria-hidden="true" /> Visible
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                  <EyeOff className="h-3.5 w-3.5" aria-hidden="true" /> Hidden
                </span>
              )}
              <StatusBadge status={item.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function RelatedProjectsCard({
  items,
}: {
  items: readonly RelatedProjectSummary[];
}) {
  const featured = items.filter((p) => p.is_featured);
  return (
    <FormSection
      title="Linked Featured Projects (Read-Only)"
      description="Featured project cards reference records in the projects table without duplicating data here."
    >
      <div className="space-y-2.5">
        {featured.map((project) => (
          <div
            key={project.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-cream/40 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <FolderKanban
                className="h-4 w-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-supporting font-medium text-forest">
                  {project.title}
                </p>
                <p className="text-xs text-text-secondary">
                  {project.category_label} •{" "}
                  {project.capacity_value !== null
                    ? `${project.capacity_value} ${project.capacity_unit}`
                    : "Capacity pending"}{" "}
                  ({project.capacity_type})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={project.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

function formatKw(kw: number): string {
  if (kw >= 1000) {
    return `${(kw / 1000).toFixed(2).replace(/\.?0+$/, "")} MW`;
  }
  return `${kw.toLocaleString("en-IN")} kW`;
}

export function DerivedCapacitySummaryCard({
  capacity,
}: {
  capacity: CapacitySummaryTotals;
}) {
  return (
    <FormSection
      title="Derived Capacity Totals (Read-Only)"
      description="Totals are calculated directly from project records via project_capacity_summary and cannot be overridden manually."
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-card border border-subtle bg-cream/40 p-3.5">
          <p className="text-xs font-medium text-text-secondary">
            Published Installed
          </p>
          <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
            {formatKw(capacity.publishedInstalledKw)}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-cream/40 p-3.5">
          <p className="text-xs font-medium text-text-secondary">
            Published Planned
          </p>
          <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
            {formatKw(capacity.publishedPlannedKw)}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-warning-surface/50 p-3.5">
          <p className="text-xs font-medium text-warning">
            Draft Installed (Unverified)
          </p>
          <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
            {formatKw(capacity.draftInstalledKw)}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-warning-surface/50 p-3.5">
          <p className="text-xs font-medium text-warning">
            Draft Planned (Unverified)
          </p>
          <p className="mt-1 font-display text-lg font-semibold text-forest tabular-nums">
            {formatKw(capacity.draftPlannedKw)}
          </p>
        </div>
      </div>
      <p className="mt-3 text-xs text-text-secondary">
        {capacity.publishedCount} published project(s) and {capacity.draftCount}{" "}
        draft/provisional project(s) in database.
      </p>
    </FormSection>
  );
}

export function RelatedReviewsCard({
  items,
}: {
  items: readonly RelatedReviewSummary[];
}) {
  return (
    <FormSection
      title="Linked Reviews (Read-Only)"
      description="Reviews are stored in the reviews table. Do not fabricate ratings or customer quotes."
    >
      <div className="space-y-2.5">
        {items.map((review) => (
          <div
            key={review.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-cream/40 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <Star
                className="h-4 w-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-supporting font-medium text-forest">
                  {review.reviewer_name}
                </p>
                <p className="text-xs text-text-secondary">
                  {review.source_label}
                  {review.rating ? ` • ${review.rating}/5` : " • No rating"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {!review.is_verified ? (
                <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                  Unverified
                </span>
              ) : null}
              <StatusBadge status={review.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function RelatedBlogsCard({
  items,
}: {
  items: readonly RelatedBlogSummary[];
}) {
  return (
    <FormSection
      title="Linked Blog Articles (Read-Only)"
      description="Articles are managed in the blogs table. Featured insights appear first on the homepage."
    >
      <div className="space-y-2.5">
        {items.slice(0, 6).map((blog) => (
          <div
            key={blog.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-cream/40 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <FileText
                className="h-4 w-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="truncate text-supporting font-medium text-forest">
                  {blog.title}
                </p>
                <p className="text-xs text-text-secondary">
                  /blogs/{blog.slug}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {blog.is_featured ? (
                <span className="rounded-full bg-info-surface px-2 py-0.5 text-xs font-medium text-info">
                  Featured
                </span>
              ) : null}
              <StatusBadge status={blog.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function RelatedFaqsCard({
  items,
}: {
  items: readonly RelatedFaqSummary[];
}) {
  return (
    <FormSection
      title="Linked Homepage FAQs (Read-Only)"
      description="Questions and answers are stored in the faqs table scoped to the home page."
    >
      <div className="space-y-2.5">
        {items.map((faq) => (
          <div
            key={faq.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-cream/40 px-4 py-3"
          >
            <div className="flex min-w-0 items-center gap-3">
              <HelpCircle
                className="h-4 w-4 shrink-0 text-forest"
                aria-hidden="true"
              />
              <p className="min-w-0 truncate text-supporting font-medium text-forest">
                {faq.question}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={faq.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}
