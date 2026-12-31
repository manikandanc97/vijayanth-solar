"use client";

import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  FolderKanban,
  HelpCircle,
  Info,
  Layers,
  Star,
} from "lucide-react";
import {
  FormField as BaseFormField,
  FormSection,
  StatusBadge,
} from "@/components/admin";
import { MediaAssetPicker } from "@/components/admin/settings/media-asset-picker";
import { cn } from "@/lib/utils/cn";
import type {
  CapacitySummaryTotals,
  PageRow,
  PageSectionRow,
  RelatedBlogSummary,
  RelatedBusinessSummary,
  RelatedFaqSummary,
  RelatedProjectSummary,
  RelatedReviewSummary,
} from "@/services/admin-pages.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";

import type { ChangeEvent } from "react";

export const controlClassName =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-forest placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring";

export function EditorFormField({
  id,
  label,
  value,
  placeholder,
  maxLength,
  rows,
  as = "input",
  error,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  placeholder?: string;
  maxLength?: number;
  rows?: number;
  as?: "input" | "textarea";
  error?: string;
  onChange: (
    event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
}) {
  return (
    <BaseFormField id={id} label={label} error={error}>
      {as === "textarea" ? (
        <textarea
          id={id}
          rows={rows ?? 3}
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
          className={cn(controlClassName, "min-h-20 resize-y")}
        />
      ) : (
        <input
          id={id}
          type="text"
          value={value}
          placeholder={placeholder}
          maxLength={maxLength}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          onChange={onChange}
          className={cn(controlClassName, "min-h-11")}
        />
      )}
    </BaseFormField>
  );
}

const FormField = EditorFormField;

export const ICON_OPTIONS = [
  { value: "solar", label: "Solar Panel" },
  { value: "wind", label: "Wind Turbine" },
  { value: "power", label: "Power & Energy" },
  { value: "transmission", label: "Transmission" },
  { value: "portfolio", label: "Portfolio" },
] as const;

export interface SectionDraft {
  eyebrow: string;
  heading: string;
  heading_accent: string;
  description: string;
  cta_label: string;
  cta_href: string;
  secondary_cta_label: string;
  secondary_cta_href: string;
  image_id: string | null;
  is_visible: boolean;
  status: PageSectionRow["status"];
  is_placeholder: boolean;
  content: Record<string, unknown>;
}

export interface PageHeroBreadcrumb {
  label: string;
  href?: string;
}

export interface PageHeroDraft {
  hero_eyebrow: string;
  hero_heading: string;
  hero_heading_accent: string;
  hero_description: string;
  hero_image_id: string | null;
  breadcrumbs: PageHeroBreadcrumb[];
}

export interface PageSeoDraft {
  title: string;
  seo_title: string;
  seo_description: string;
  canonical_path: string;
  og_image_id: string | null;
  no_index: boolean;
  status: PageRow["status"];
  is_placeholder: boolean;
}

export type FieldErrors = Record<string, string[]>;

export function getFirstError(
  errors: FieldErrors,
  key: string,
): string | undefined {
  return errors[key]?.[0];
}

export function asRecord(value: unknown): Record<string, unknown> {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

export function ToggleRow({
  id,
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-card border border-subtle bg-cream/40 px-4 py-3">
      <div className="space-y-0.5">
        <label
          htmlFor={id}
          className="block cursor-pointer text-supporting font-medium text-forest"
        >
          {label}
        </label>
        <p className="text-xs text-text-secondary">{description}</p>
      </div>
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded-input border-subtle accent-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-60"
      />
    </div>
  );
}

export function StatusAndVisibilityControls({
  idPrefix,
  isVisible,
  status,
  isPlaceholder,
  errors,
  showVisibility = true,
  onChangeVisibility,
  onChangeStatus,
  onChangePlaceholder,
}: {
  idPrefix: string;
  isVisible?: boolean;
  status: PageSectionRow["status"];
  isPlaceholder: boolean;
  errors: FieldErrors;
  showVisibility?: boolean;
  onChangeVisibility?: (value: boolean) => void;
  onChangeStatus: (value: PageSectionRow["status"]) => void;
  onChangePlaceholder: (value: boolean) => void;
}) {
  const statusError = getFirstError(errors, "status");

  return (
    <FormSection
      title="Visibility & Publication Status"
      description="Provisional or placeholder content remains restricted to Draft until verified by the client."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {showVisibility && onChangeVisibility ? (
          <ToggleRow
            id={`${idPrefix}-visible`}
            label={isVisible ? "Visible on page" : "Hidden on page"}
            description="Controls whether this section renders when the page is live."
            checked={Boolean(isVisible)}
            onChange={onChangeVisibility}
          />
        ) : null}

        <ToggleRow
          id={`${idPrefix}-placeholder`}
          label="Provisional / Placeholder content"
          description="Keep enabled while copy, imagery, or figures await verification."
          checked={isPlaceholder}
          onChange={(checked) => {
            onChangePlaceholder(checked);
            if (checked && status === "published") {
              onChangeStatus("draft");
            }
          }}
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${idPrefix}-status`}
            className="text-supporting font-medium text-forest"
          >
            Publication Status
          </label>
          <select
            id={`${idPrefix}-status`}
            value={status}
            onChange={(e) =>
              onChangeStatus(e.target.value as PageSectionRow["status"])
            }
            className="min-h-11 w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-forest transition-colors duration-150 focus:border-forest focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <option value="draft">Draft</option>
            <option value="published" disabled={isPlaceholder}>
              Published{isPlaceholder ? " (Verify placeholder first)" : ""}
            </option>
            <option value="archived">Archived</option>
          </select>
          {statusError ? (
            <p role="alert" className="text-xs font-medium text-error">
              {statusError}
            </p>
          ) : null}
        </div>

        <div className="flex items-end">
          <div className="flex w-full items-center gap-2.5 rounded-input border border-subtle bg-cream/50 px-3.5 py-2.5 text-xs text-text-secondary">
            {isPlaceholder ? (
              <>
                <AlertCircle
                  className="h-4 w-4 shrink-0 text-warning"
                  aria-hidden="true"
                />
                <span>
                  Marked as provisional — cannot be published until verified.
                </span>
              </>
            ) : status === "published" ? (
              <>
                <CheckCircle2
                  className="h-4 w-4 shrink-0 text-success"
                  aria-hidden="true"
                />
                <span>
                  Public website remains static until final cutover step.
                </span>
              </>
            ) : (
              <>
                <Info
                  className="h-4 w-4 shrink-0 text-info"
                  aria-hidden="true"
                />
                <span>Saved safely as {status}. Not publicly live.</span>
              </>
            )}
          </div>
        </div>
      </div>
    </FormSection>
  );
}

export function CommonHeadingFields({
  idPrefix,
  draft,
  errors,
  showAccent = true,
  onUpdate,
}: {
  idPrefix: string;
  draft: SectionDraft;
  errors: FieldErrors;
  showAccent?: boolean;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  return (
    <FormSection
      title="Section Heading & Copy"
      description="Preserves the approved two-tone editorial typography and animation presets."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id={`${idPrefix}-eyebrow`}
          label="Eyebrow Label"
          value={draft.eyebrow}
          maxLength={120}
          placeholder="e.g. Our Core Businesses"
          error={getFirstError(errors, "eyebrow")}
          onChange={(e) => onUpdate({ eyebrow: e.target.value })}
        />
        <FormField
          id={`${idPrefix}-heading`}
          label="Main Heading"
          value={draft.heading}
          maxLength={200}
          error={getFirstError(errors, "heading")}
          onChange={(e) => onUpdate({ heading: e.target.value })}
        />
        {showAccent ? (
          <div className="md:col-span-2">
            <FormField
              id={`${idPrefix}-heading-accent`}
              label="Accent Heading (Coral Highlight)"
              value={draft.heading_accent}
              maxLength={200}
              placeholder="Second line displayed in brand accent color"
              error={getFirstError(errors, "heading_accent")}
              onChange={(e) => onUpdate({ heading_accent: e.target.value })}
            />
          </div>
        ) : null}
        <div className="md:col-span-2">
          <FormField
            as="textarea"
            id={`${idPrefix}-description`}
            label="Section Description"
            rows={3}
            value={draft.description}
            maxLength={1500}
            error={getFirstError(errors, "description")}
            onChange={(e) => onUpdate({ description: e.target.value })}
          />
        </div>
      </div>
    </FormSection>
  );
}

export function CtaFieldsSection({
  idPrefix,
  draft,
  errors,
  showSecondary = false,
  onUpdate,
}: {
  idPrefix: string;
  draft: SectionDraft;
  errors: FieldErrors;
  showSecondary?: boolean;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  return (
    <FormSection
      title="Call-to-Action Links"
      description="Use approved internal routes (e.g. /about), anchors (e.g. #projects), or safe https:// URLs."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id={`${idPrefix}-cta-label`}
          label="Primary CTA Label"
          value={draft.cta_label}
          maxLength={100}
          error={getFirstError(errors, "cta_label")}
          onChange={(e) => onUpdate({ cta_label: e.target.value })}
        />
        <FormField
          id={`${idPrefix}-cta-href`}
          label="Primary CTA Link"
          value={draft.cta_href}
          maxLength={400}
          placeholder="/about or #projects"
          error={getFirstError(errors, "cta_href")}
          onChange={(e) => onUpdate({ cta_href: e.target.value })}
        />
        {showSecondary ? (
          <>
            <FormField
              id={`${idPrefix}-secondary-cta-label`}
              label="Secondary CTA Label"
              value={draft.secondary_cta_label}
              maxLength={100}
              error={getFirstError(errors, "secondary_cta_label")}
              onChange={(e) =>
                onUpdate({ secondary_cta_label: e.target.value })
              }
            />
            <FormField
              id={`${idPrefix}-secondary-cta-href`}
              label="Secondary CTA Link"
              value={draft.secondary_cta_href}
              maxLength={400}
              placeholder="#businesses"
              error={getFirstError(errors, "secondary_cta_href")}
              onChange={(e) => onUpdate({ secondary_cta_href: e.target.value })}
            />
          </>
        ) : null}
      </div>
    </FormSection>
  );
}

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
              {project.is_placeholder ? (
                <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                  Placeholder
                </span>
              ) : null}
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
              {faq.is_placeholder ? (
                <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                  Placeholder
                </span>
              ) : null}
              <StatusBadge status={faq.status} />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function AboutPreviewStructuredEditor({
  draft,
  mediaAssets,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  mediaAssets: readonly MediaAssetOption[];
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const circularBadge = asRecord(content.circularBadge);
  const highlight = asRecord(content.highlight);
  const tags = Array.isArray(highlight.tags)
    ? highlight.tags.filter((t): t is string => typeof t === "string")
    : [];
  const features = Array.isArray(content.features)
    ? content.features.map((f) => asRecord(f))
    : [];

  const updateContent = (next: Record<string, unknown>) => {
    onUpdate({ content: { ...content, ...next } });
  };

  return (
    <>
      <FormSection
        title="Circular Badge & Highlight Stat"
        description="Structured copy for the rotating scroll badge and business-area highlight."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            id="about-badge-ring"
            label="Circular Badge Ring Text"
            value={asString(circularBadge.ringText)}
            maxLength={80}
            error={getFirstError(errors, "content.circularBadge.ringText")}
            onChange={(e) =>
              updateContent({
                circularBadge: { ...circularBadge, ringText: e.target.value },
              })
            }
          />
          <FormField
            id="about-badge-href"
            label="Circular Badge Link"
            value={asString(circularBadge.href)}
            maxLength={400}
            error={getFirstError(errors, "content.circularBadge.href")}
            onChange={(e) =>
              updateContent({
                circularBadge: { ...circularBadge, href: e.target.value },
              })
            }
          />
          <div className="md:col-span-2">
            <FormField
              id="about-badge-aria"
              label="Circular Badge ARIA Label"
              value={asString(circularBadge.ariaLabel)}
              maxLength={160}
              error={getFirstError(errors, "content.circularBadge.ariaLabel")}
              onChange={(e) =>
                updateContent({
                  circularBadge: {
                    ...circularBadge,
                    ariaLabel: e.target.value,
                  },
                })
              }
            />
          </div>
          <FormField
            id="about-highlight-count"
            label="Highlight Count"
            value={asString(highlight.count)}
            maxLength={12}
            error={getFirstError(errors, "content.highlight.count")}
            onChange={(e) =>
              updateContent({
                highlight: { ...highlight, count: e.target.value },
              })
            }
          />
          <FormField
            id="about-highlight-label"
            label="Highlight Label"
            value={asString(highlight.label)}
            maxLength={80}
            error={getFirstError(errors, "content.highlight.label")}
            onChange={(e) =>
              updateContent({
                highlight: { ...highlight, label: e.target.value },
              })
            }
          />
          <div className="md:col-span-2">
            <FormField
              id="about-highlight-tags"
              label="Highlight Tags (comma-separated)"
              value={tags.join(", ")}
              placeholder="Solar, Wind, Power"
              error={getFirstError(errors, "content.highlight.tags")}
              onChange={(e) =>
                updateContent({
                  highlight: {
                    ...highlight,
                    tags: e.target.value
                      .split(",")
                      .map((t) => t.trim())
                      .filter(Boolean),
                  },
                })
              }
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Editorial Images & Alt Text"
        description="Select existing approved public raster assets from Supabase Storage."
      >
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="space-y-3">
            <MediaAssetPicker
              id="about-primary-image"
              label="Primary Image"
              previewAspect="og"
              value={draft.image_id}
              assets={mediaAssets}
              error={getFirstError(errors, "image_id")}
              onChange={(id) => onUpdate({ image_id: id })}
            />
            <FormField
              id="about-primary-alt"
              label="Primary Image Alt Text"
              value={asString(content.imageAlt)}
              maxLength={300}
              placeholder="Describe the primary image"
              onChange={(e) => updateContent({ imageAlt: e.target.value })}
            />
          </div>

          <div className="space-y-3">
            <MediaAssetPicker
              id="about-secondary-image"
              label="Secondary Image"
              previewAspect="og"
              value={
                typeof content.secondaryImageId === "string"
                  ? content.secondaryImageId
                  : (mediaAssets.find(
                      (a) =>
                        a.public_url === content.secondaryImageSrc ||
                        (typeof content.secondaryImageSrc === "string" &&
                          a.storage_path.endsWith(
                            content.secondaryImageSrc.replace(
                              /^\/images\//,
                              "",
                            ),
                          )),
                    )?.id ?? null)
              }
              assets={mediaAssets}
              onChange={(id) => updateContent({ secondaryImageId: id })}
            />
            <FormField
              id="about-secondary-alt"
              label="Secondary Image Alt Text"
              value={asString(content.secondaryImageAlt)}
              maxLength={300}
              placeholder="Describe the secondary image"
              onChange={(e) =>
                updateContent({ secondaryImageAlt: e.target.value })
              }
            />
          </div>

          <div className="space-y-3">
            <MediaAssetPicker
              id="about-supporting-image"
              label="Supporting Image"
              previewAspect="og"
              value={
                typeof content.supportingImageId === "string"
                  ? content.supportingImageId
                  : (mediaAssets.find(
                      (a) =>
                        a.public_url === content.supportingImageSrc ||
                        (typeof content.supportingImageSrc === "string" &&
                          a.storage_path.endsWith(
                            content.supportingImageSrc.replace(
                              /^\/images\//,
                              "",
                            ),
                          )),
                    )?.id ?? null)
              }
              assets={mediaAssets}
              onChange={(id) => updateContent({ supportingImageId: id })}
            />
            <FormField
              id="about-supporting-alt"
              label="Supporting Image Alt Text"
              value={asString(content.supportingImageAlt)}
              maxLength={300}
              placeholder="Describe the supporting image"
              onChange={(e) =>
                updateContent({ supportingImageAlt: e.target.value })
              }
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Key Feature Items"
        description="Fixed structured feature highlights displayed beside the editorial copy."
      >
        <div className="space-y-4">
          {features.map((feat, idx) => (
            <div
              key={asString(feat.id, `about-feat-${idx}`)}
              className="rounded-card border border-subtle bg-cream/40 p-4"
            >
              <div className="mb-3 flex items-center justify-between">
                <p className="text-supporting font-semibold text-forest">
                  Feature 0{idx + 1}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  id={`about-feat-title-${idx}`}
                  label="Title"
                  value={asString(feat.title)}
                  maxLength={120}
                  error={getFirstError(errors, `content.features.${idx}.title`)}
                  onChange={(e) => {
                    const next = features.map((item, i) =>
                      i === idx ? { ...item, title: e.target.value } : item,
                    );
                    updateContent({ features: next });
                  }}
                />
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={`about-feat-icon-${idx}`}
                    className="text-supporting font-medium text-forest"
                  >
                    Icon
                  </label>
                  <select
                    id={`about-feat-icon-${idx}`}
                    value={asString(feat.icon, "solar")}
                    onChange={(e) => {
                      const next = features.map((item, i) =>
                        i === idx ? { ...item, icon: e.target.value } : item,
                      );
                      updateContent({ features: next });
                    }}
                    className="min-h-11 rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-forest focus:border-forest focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <FormField
                    as="textarea"
                    id={`about-feat-desc-${idx}`}
                    label="Description"
                    rows={2}
                    value={asString(feat.description)}
                    maxLength={400}
                    error={getFirstError(
                      errors,
                      `content.features.${idx}.description`,
                    )}
                    onChange={(e) => {
                      const next = features.map((item, i) =>
                        i === idx
                          ? { ...item, description: e.target.value }
                          : item,
                      );
                      updateContent({ features: next });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </FormSection>
    </>
  );
}

export function EnergyFootprintStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const totalMeta = asRecord(content.totalMeta);
  const metricMeta = asRecord(content.metricMeta);
  const solar = asRecord(metricMeta.solar);
  const wind = asRecord(metricMeta.wind);
  const ongoing = asRecord(metricMeta.ongoing);

  const updateMeta = (
    key: "solar" | "wind" | "ongoing",
    patch: Record<string, string>,
  ) => {
    const current = asRecord(metricMeta[key]);
    onUpdate({
      content: {
        ...content,
        metricMeta: {
          ...metricMeta,
          [key]: { ...current, ...patch },
        },
      },
    });
  };

  return (
    <FormSection
      title="Capacity Labels & Disclaimer"
      description="Only labels and explanatory notes are editable here. Numeric MW/kW figures are always derived from project records."
    >
      <div className="space-y-4">
        <div className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2">
          <FormField
            id="cap-total-label"
            label="Total Installed Label"
            value={asString(totalMeta.label)}
            maxLength={120}
            error={getFirstError(errors, "content.totalMeta.label")}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  totalMeta: { ...totalMeta, label: e.target.value },
                },
              })
            }
          />
          <FormField
            id="cap-total-desc"
            label="Total Installed Description"
            value={asString(totalMeta.description)}
            maxLength={300}
            error={getFirstError(errors, "content.totalMeta.description")}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  totalMeta: { ...totalMeta, description: e.target.value },
                },
              })
            }
          />
        </div>

        {(
          [
            { key: "solar", title: "Solar Capacity", data: solar },
            { key: "wind", title: "Wind Capacity", data: wind },
            {
              key: "ongoing",
              title: "Ongoing Project Capacity",
              data: ongoing,
            },
          ] as const
        ).map(({ key, title, data }) => (
          <div
            key={key}
            className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2"
          >
            <FormField
              id={`cap-${key}-label`}
              label={`${title} Label`}
              value={asString(data.label)}
              maxLength={120}
              error={getFirstError(errors, `content.metricMeta.${key}.label`)}
              onChange={(e) => updateMeta(key, { label: e.target.value })}
            />
            <FormField
              id={`cap-${key}-desc`}
              label={`${title} Description`}
              value={asString(data.description)}
              maxLength={300}
              error={getFirstError(
                errors,
                `content.metricMeta.${key}.description`,
              )}
              onChange={(e) => updateMeta(key, { description: e.target.value })}
            />
          </div>
        ))}

        <FormField
          as="textarea"
          id="cap-disclaimer"
          label="Verification Disclaimer Note"
          rows={2}
          value={asString(content.disclaimer)}
          maxLength={400}
          error={getFirstError(errors, "content.disclaimer")}
          onChange={(e) =>
            onUpdate({ content: { ...content, disclaimer: e.target.value } })
          }
        />
      </div>
    </FormSection>
  );
}

export function WhyChooseUsStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const statementPanel = asRecord(content.statementPanel);
  const features = Array.isArray(content.features)
    ? content.features.map((f) => asRecord(f))
    : [];

  return (
    <>
      <FormSection
        title="Statement Overlay Panel"
        description="Compact purpose badge displayed on the editorial photograph."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            id="why-panel-label"
            label="Panel Label"
            value={asString(statementPanel.label)}
            maxLength={80}
            error={getFirstError(errors, "content.statementPanel.label")}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  statementPanel: { ...statementPanel, label: e.target.value },
                },
              })
            }
          />
          <FormField
            id="why-panel-title"
            label="Panel Statement Title"
            value={asString(statementPanel.title)}
            maxLength={160}
            error={getFirstError(errors, "content.statementPanel.title")}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  statementPanel: { ...statementPanel, title: e.target.value },
                },
              })
            }
          />
        </div>
      </FormSection>

      <FormSection
        title="Bento Advantage Cards"
        description="Fixed structured list of value proposition cards."
      >
        <div className="space-y-4">
          {features.map((feat, idx) => (
            <div
              key={asString(feat.id, `why-feat-${idx}`)}
              className="rounded-card border border-subtle bg-cream/40 p-4"
            >
              <p className="mb-3 text-supporting font-semibold text-forest">
                Card {asString(feat.number, `0${idx + 1}`)}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  id={`why-feat-title-${idx}`}
                  label="Title"
                  value={asString(feat.title)}
                  maxLength={120}
                  error={getFirstError(errors, `content.features.${idx}.title`)}
                  onChange={(e) => {
                    const next = features.map((item, i) =>
                      i === idx ? { ...item, title: e.target.value } : item,
                    );
                    onUpdate({ content: { ...content, features: next } });
                  }}
                />
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor={`why-feat-icon-${idx}`}
                    className="text-supporting font-medium text-forest"
                  >
                    Icon
                  </label>
                  <select
                    id={`why-feat-icon-${idx}`}
                    value={asString(feat.icon, "solar")}
                    onChange={(e) => {
                      const next = features.map((item, i) =>
                        i === idx ? { ...item, icon: e.target.value } : item,
                      );
                      onUpdate({ content: { ...content, features: next } });
                    }}
                    className="min-h-11 rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-forest focus:border-forest focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    {ICON_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="md:col-span-2">
                  <FormField
                    as="textarea"
                    id={`why-feat-desc-${idx}`}
                    label="Description"
                    rows={2}
                    value={asString(feat.description)}
                    maxLength={400}
                    error={getFirstError(
                      errors,
                      `content.features.${idx}.description`,
                    )}
                    onChange={(e) => {
                      const next = features.map((item, i) =>
                        i === idx
                          ? { ...item, description: e.target.value }
                          : item,
                      );
                      onUpdate({ content: { ...content, features: next } });
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </FormSection>
    </>
  );
}

export function SingleImageSection({
  idPrefix,
  label,
  draft,
  mediaAssets,
  errors,
  onUpdate,
}: {
  idPrefix: string;
  label: string;
  draft: SectionDraft;
  mediaAssets: readonly MediaAssetOption[];
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  return (
    <FormSection
      title="Section Image & Alt Text"
      description="Choose from approved public raster images in Supabase Storage."
    >
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <MediaAssetPicker
          id={`${idPrefix}-image`}
          label={label}
          previewAspect="og"
          value={draft.image_id}
          assets={mediaAssets}
          error={getFirstError(errors, "image_id")}
          onChange={(id) => onUpdate({ image_id: id })}
        />
        <div className="flex flex-col justify-start gap-3">
          <FormField
            as="textarea"
            id={`${idPrefix}-image-alt`}
            label="Image Alt Text"
            rows={4}
            value={asString(content.imageAlt)}
            maxLength={300}
            placeholder="Describe the image for accessibility and SEO"
            error={getFirstError(errors, "content.imageAlt")}
            onChange={(e) =>
              onUpdate({ content: { ...content, imageAlt: e.target.value } })
            }
          />
          <p className="text-xs text-text-secondary">
            Leave blank only for purely decorative background imagery.
          </p>
        </div>
      </div>
    </FormSection>
  );
}

export function ContactStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  return (
    <FormSection
      title="Enquiry Form & WhatsApp Copy"
      description="Controls labels and fallback messages for the homepage enquiry section."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="contact-wa-label"
          label="Direct WhatsApp Button Label"
          value={asString(content.directWhatsappLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.directWhatsappLabel")}
          onChange={(e) =>
            onUpdate({
              content: { ...content, directWhatsappLabel: e.target.value },
            })
          }
        />
        <FormField
          id="contact-submit-label"
          label="Submit Button Label"
          value={asString(content.submitLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.submitLabel")}
          onChange={(e) =>
            onUpdate({ content: { ...content, submitLabel: e.target.value } })
          }
        />
        <FormField
          id="contact-form-title"
          label="Form Title"
          value={asString(content.formTitle)}
          maxLength={120}
          error={getFirstError(errors, "content.formTitle")}
          onChange={(e) =>
            onUpdate({ content: { ...content, formTitle: e.target.value } })
          }
        />
        <FormField
          id="contact-form-subtitle"
          label="Form Subtitle"
          value={asString(content.formSubtitle)}
          maxLength={200}
          error={getFirstError(errors, "content.formSubtitle")}
          onChange={(e) =>
            onUpdate({ content: { ...content, formSubtitle: e.target.value } })
          }
        />
        <FormField
          as="textarea"
          id="contact-wa-note"
          label="WhatsApp Unavailable Note"
          rows={2}
          value={asString(content.whatsappUnavailableNote)}
          maxLength={300}
          onChange={(e) =>
            onUpdate({
              content: { ...content, whatsappUnavailableNote: e.target.value },
            })
          }
        />
        <FormField
          as="textarea"
          id="contact-manual-note"
          label="Manual Send Note"
          rows={2}
          value={asString(content.manualSendNote)}
          maxLength={300}
          onChange={(e) =>
            onUpdate({
              content: { ...content, manualSendNote: e.target.value },
            })
          }
        />
      </div>
    </FormSection>
  );
}

export function GoogleReviewsStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  return (
    <FormSection
      title="Reviews Summary Copy"
      description="Only summary metadata is editable here. Individual reviews are linked from the reviews table."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="reviews-summary-title"
          label="Summary Card Title"
          value={asString(content.summaryTitle)}
          maxLength={120}
          error={getFirstError(errors, "content.summaryTitle")}
          onChange={(e) =>
            onUpdate({ content: { ...content, summaryTitle: e.target.value } })
          }
        />
        <FormField
          id="reviews-rating-placeholder"
          label="Rating Placeholder Label"
          value={asString(content.ratingPlaceholderLabel)}
          maxLength={120}
          onChange={(e) =>
            onUpdate({
              content: { ...content, ratingPlaceholderLabel: e.target.value },
            })
          }
        />
        <div className="md:col-span-2">
          <FormField
            id="reviews-summary-status"
            label="Verification Status Text"
            value={asString(content.summaryStatus)}
            maxLength={200}
            onChange={(e) =>
              onUpdate({
                content: { ...content, summaryStatus: e.target.value },
              })
            }
          />
        </div>
      </div>
    </FormSection>
  );
}

export function BlogsInsightsStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  return (
    <FormSection
      title="Blog Card Labels"
      description="Labels applied to featured and standard article cards on the homepage."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <FormField
          id="blogs-featured-badge"
          label="Featured Badge Label"
          value={asString(content.featuredBadgeLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.featuredBadgeLabel")}
          onChange={(e) =>
            onUpdate({
              content: { ...content, featuredBadgeLabel: e.target.value },
            })
          }
        />
        <FormField
          id="blogs-read-more"
          label="Read More Link Label"
          value={asString(content.readMoreLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.readMoreLabel")}
          onChange={(e) =>
            onUpdate({
              content: { ...content, readMoreLabel: e.target.value },
            })
          }
        />
      </div>
    </FormSection>
  );
}

export function PageHeroEditor({
  idPrefix,
  draft,
  mediaAssets,
  errors,
  onUpdate,
}: {
  idPrefix: string;
  draft: PageHeroDraft;
  mediaAssets: readonly MediaAssetOption[];
  errors: FieldErrors;
  onUpdate: (patch: Partial<PageHeroDraft>) => void;
}) {
  return (
    <div className="space-y-5">
      <FormSection
        title="Page Hero & Introduction"
        description="Controls the inner-page banner heading, accent word, description, and background image."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            id={`${idPrefix}-hero-eyebrow`}
            label="Hero Eyebrow"
            value={draft.hero_eyebrow}
            maxLength={120}
            error={getFirstError(errors, "hero_eyebrow")}
            onChange={(e) => onUpdate({ hero_eyebrow: e.target.value })}
          />
          <FormField
            id={`${idPrefix}-hero-heading`}
            label="Hero Heading"
            value={draft.hero_heading}
            maxLength={200}
            error={getFirstError(errors, "hero_heading")}
            onChange={(e) => onUpdate({ hero_heading: e.target.value })}
          />
          <div className="md:col-span-2">
            <FormField
              id={`${idPrefix}-hero-accent`}
              label="Hero Heading Accent"
              value={draft.hero_heading_accent}
              maxLength={200}
              error={getFirstError(errors, "hero_heading_accent")}
              onChange={(e) =>
                onUpdate({ hero_heading_accent: e.target.value })
              }
            />
          </div>
          <div className="md:col-span-2">
            <FormField
              as="textarea"
              id={`${idPrefix}-hero-description`}
              label="Hero Description"
              rows={3}
              value={draft.hero_description}
              maxLength={1200}
              error={getFirstError(errors, "hero_description")}
              onChange={(e) => onUpdate({ hero_description: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-5">
          <MediaAssetPicker
            id={`${idPrefix}-hero-image`}
            label="Hero Background Image"
            previewAspect="og"
            value={draft.hero_image_id}
            assets={mediaAssets}
            error={getFirstError(errors, "hero_image_id")}
            onChange={(id) => onUpdate({ hero_image_id: id })}
          />
        </div>
      </FormSection>

      <FormSection
        title="Breadcrumbs"
        description="Structured navigation trail displayed inside the hero header. Leave link empty for the current page."
      >
        <div className="space-y-3">
          {draft.breadcrumbs.map((crumb, idx) => (
            <div
              key={`${idPrefix}-crumb-${idx}`}
              className="grid grid-cols-1 gap-3 rounded-card border border-subtle bg-cream/40 p-3.5 md:grid-cols-2"
            >
              <FormField
                id={`${idPrefix}-crumb-label-${idx}`}
                label={`Breadcrumb ${idx + 1} Label`}
                value={crumb.label}
                maxLength={80}
                error={getFirstError(errors, `breadcrumbs.${idx}.label`)}
                onChange={(e) => {
                  const next = draft.breadcrumbs.map((item, i) =>
                    i === idx ? { ...item, label: e.target.value } : item,
                  );
                  onUpdate({ breadcrumbs: next });
                }}
              />
              <FormField
                id={`${idPrefix}-crumb-href-${idx}`}
                label={`Breadcrumb ${idx + 1} Link (Optional)`}
                value={crumb.href ?? ""}
                maxLength={400}
                placeholder={
                  idx === draft.breadcrumbs.length - 1
                    ? "Current page (leave empty)"
                    : "/"
                }
                error={getFirstError(errors, `breadcrumbs.${idx}.href`)}
                onChange={(e) => {
                  const value = e.target.value;
                  const next = draft.breadcrumbs.map((item, i) => {
                    if (i !== idx) return item;
                    return value.trim() === ""
                      ? { label: item.label }
                      : { label: item.label, href: value };
                  });
                  onUpdate({ breadcrumbs: next });
                }}
              />
            </div>
          ))}
        </div>
      </FormSection>
    </div>
  );
}

export function PageSeoEditor({
  draft,
  mediaAssets,
  errors,
  pageLabel = "Homepage",
  onUpdate,
}: {
  draft: PageSeoDraft;
  mediaAssets: readonly MediaAssetOption[];
  errors: FieldErrors;
  pageLabel?: string;
  onUpdate: (patch: Partial<PageSeoDraft>) => void;
}) {
  return (
    <>
      <FormSection
        title={`${pageLabel} Metadata & SEO`}
        description="Controls HTML title, meta description, canonical path, and social sharing image for this page."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <FormField
            id="page-title"
            label="Internal Page Title"
            value={draft.title}
            maxLength={160}
            error={getFirstError(errors, "title")}
            onChange={(e) => onUpdate({ title: e.target.value })}
          />
          <FormField
            id="page-canonical"
            label="Canonical Path"
            value={draft.canonical_path}
            maxLength={240}
            placeholder="/"
            error={getFirstError(errors, "canonical_path")}
            onChange={(e) => onUpdate({ canonical_path: e.target.value })}
          />
          <div className="md:col-span-2">
            <FormField
              id="page-seo-title"
              label="SEO Title"
              value={draft.seo_title}
              maxLength={160}
              error={getFirstError(errors, "seo_title")}
              onChange={(e) => onUpdate({ seo_title: e.target.value })}
            />
          </div>
          <div className="md:col-span-2">
            <FormField
              as="textarea"
              id="page-seo-description"
              label="SEO Meta Description"
              rows={3}
              value={draft.seo_description}
              maxLength={320}
              error={getFirstError(errors, "seo_description")}
              onChange={(e) => onUpdate({ seo_description: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
          <MediaAssetPicker
            id="page-og-image"
            label="Open Graph (Social Share) Image"
            description="Recommended 1200x630 landscape raster image."
            previewAspect="og"
            value={draft.og_image_id}
            assets={mediaAssets}
            error={getFirstError(errors, "og_image_id")}
            onChange={(id) => onUpdate({ og_image_id: id })}
          />
          <div className="flex flex-col justify-start gap-3">
            <ToggleRow
              id="page-noindex"
              label="Prevent Search Engine Indexing (noindex)"
              description="Recommended while staging or awaiting client sign-off."
              checked={draft.no_index}
              onChange={(checked) => onUpdate({ no_index: checked })}
            />
          </div>
        </div>
      </FormSection>

      <StatusAndVisibilityControls
        idPrefix="page-seo"
        showVisibility={false}
        status={draft.status}
        isPlaceholder={draft.is_placeholder}
        errors={errors}
        onChangeStatus={(status) => onUpdate({ status })}
        onChangePlaceholder={(is_placeholder) => onUpdate({ is_placeholder })}
      />
    </>
  );
}

export function sectionNavDotClass(isDirty: boolean, isVisible: boolean) {
  if (isDirty) return "bg-coral";
  if (!isVisible) return "bg-border-dark/40";
  return cn("bg-success");
}
