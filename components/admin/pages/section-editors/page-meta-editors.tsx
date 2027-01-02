"use client";

import dynamic from "next/dynamic";
import { FormSection, LoadingSkeleton } from "@/components/admin";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import {
  EditorFormField as FormField,
  StatusAndVisibilityControls,
  ToggleRow,
  getFirstError,
  type FieldErrors,
  type PageHeroDraft,
  type PageSeoDraft,
} from "./shared-fields";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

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
    <div className="space-y-5">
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
    </div>
  );
}
