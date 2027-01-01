"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog, FormSection } from "@/components/admin";
import {
  asRecord,
  asString,
  EditorFormField,
  getFirstError,
  type FieldErrors,
  type SectionDraft,
} from "@/components/admin/pages/section-editors";
import { MediaAssetPicker } from "@/components/admin/settings/media-asset-picker";
import { Button } from "@/components/ui/button";
import {
  isStringItemEmpty,
  truncatePreview,
} from "@/lib/utils/cms-content-check";
import type { MediaAssetOption } from "@/services/admin-settings.service";

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function asRecordArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.map((item) => asRecord(item)) : [];
}

export function StringListEditor({
  idPrefix,
  label,
  addLabel,
  items,
  maxItems = 6,
  rows = 3,
  error,
  onChange,
}: {
  idPrefix: string;
  label: string;
  addLabel: string;
  items: string[];
  maxItems?: number;
  rows?: number;
  error?: string;
  onChange: (next: string[]) => void;
}) {
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null,
  );

  function requestRemove(idx: number) {
    const value = items[idx];
    if (value === undefined) return;
    if (isStringItemEmpty(value)) {
      onChange(items.filter((_, i) => i !== idx));
      return;
    }
    setPendingDeleteIndex(idx);
  }

  function handleConfirmRemove() {
    if (pendingDeleteIndex === null) return;
    if (pendingDeleteIndex >= 0 && pendingDeleteIndex < items.length) {
      onChange(items.filter((_, i) => i !== pendingDeleteIndex));
    }
    setPendingDeleteIndex(null);
  }

  const pendingValue =
    pendingDeleteIndex !== null ? (items[pendingDeleteIndex] ?? "") : "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-supporting font-medium text-forest">{label}</p>
        {items.length < maxItems ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Plus className="h-4 w-4" />}
            onClick={() => onChange([...items, ""])}
          >
            {addLabel}
          </Button>
        ) : null}
      </div>
      {items.map((item, idx) => (
        <div
          key={`${idPrefix}-${idx}`}
          className="flex flex-col gap-2 rounded-card border border-subtle bg-cream/40 p-3 sm:flex-row sm:items-start"
        >
          <div className="min-w-0 flex-1">
            <EditorFormField
              as={rows > 1 ? "textarea" : "input"}
              id={`${idPrefix}-${idx}`}
              label={`Item ${idx + 1}`}
              rows={rows}
              value={item}
              maxLength={1200}
              onChange={(e) => {
                const next = items.map((v, i) =>
                  i === idx ? e.target.value : v,
                );
                onChange(next);
              }}
            />
          </div>
          {items.length > 1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Remove item ${idx + 1}`}
              leadingIcon={<Trash2 className="h-4 w-4 text-error" />}
              onClick={() => requestRemove(idx)}
              className="mt-0 shrink-0 sm:mt-6"
            >
              Remove
            </Button>
          ) : null}
        </div>
      ))}
      {error ? (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}
      <ConfirmDialog
        open={pendingDeleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteIndex(null);
        }}
        title="Delete item?"
        description={`Item ${(pendingDeleteIndex ?? 0) + 1} contains "${truncatePreview(pendingValue)}". Remove it from ${label.toLowerCase()}?`}
        confirmLabel="Delete Item"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}

export function AboutStoryStructuredEditor({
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
  const paragraphs = asStringArray(content.paragraphs);
  const highlight = asRecord(content.highlight);
  const areas = asStringArray(highlight.areas);

  const updateContent = (next: Record<string, unknown>) =>
    onUpdate({ content: { ...content, ...next } });

  const resolvedSecondaryId =
    typeof content.secondaryImageId === "string"
      ? content.secondaryImageId
      : (mediaAssets.find(
          (a) =>
            a.public_url === content.secondaryImageSrc ||
            (typeof content.secondaryImageSrc === "string" &&
              a.storage_path.endsWith(
                content.secondaryImageSrc.replace(/^\/images\//, ""),
              )),
        )?.id ?? null);

  return (
    <div className="space-y-5">
      <FormSection
        title="Company Story Narrative"
        description="Structured introduction paragraphs and renewable business area highlight."
      >
        <div className="space-y-5">
          <StringListEditor
            idPrefix="about-story-para"
            label="Story Paragraphs"
            addLabel="Add Paragraph"
            items={paragraphs.length > 0 ? paragraphs : [""]}
            maxItems={6}
            rows={3}
            error={getFirstError(errors, "content.paragraphs")}
            onChange={(next) => updateContent({ paragraphs: next })}
          />
          <div className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2">
            <EditorFormField
              id="about-story-highlight-count"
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
            <EditorFormField
              id="about-story-highlight-label"
              label="Highlight Label"
              value={asString(highlight.label)}
              maxLength={100}
              error={getFirstError(errors, "content.highlight.label")}
              onChange={(e) =>
                updateContent({
                  highlight: { ...highlight, label: e.target.value },
                })
              }
            />
            <div className="md:col-span-2">
              <EditorFormField
                id="about-story-highlight-areas"
                label="Business Areas (comma-separated)"
                value={areas.join(", ")}
                placeholder="Solar Plant, Wind Mill, Power Sales"
                error={getFirstError(errors, "content.highlight.areas")}
                onChange={(e) =>
                  updateContent({
                    highlight: {
                      ...highlight,
                      areas: e.target.value
                        .split(",")
                        .map((a) => a.trim())
                        .filter(Boolean),
                    },
                  })
                }
              />
            </div>
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Company Story Images & Alt Text"
        description="Choose approved public raster assets from Supabase Storage."
      >
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <MediaAssetPicker
              id="about-story-primary-image"
              label="Primary Image"
              previewAspect="og"
              value={draft.image_id}
              assets={mediaAssets}
              error={getFirstError(errors, "image_id")}
              onChange={(id) => onUpdate({ image_id: id })}
            />
            <EditorFormField
              id="about-story-primary-alt"
              label="Primary Image Alt Text"
              value={asString(content.imageAlt)}
              maxLength={300}
              onChange={(e) => updateContent({ imageAlt: e.target.value })}
            />
          </div>
          <div className="space-y-3">
            <MediaAssetPicker
              id="about-story-secondary-image"
              label="Secondary Image"
              previewAspect="og"
              value={resolvedSecondaryId}
              assets={mediaAssets}
              onChange={(id) => updateContent({ secondaryImageId: id })}
            />
            <EditorFormField
              id="about-story-secondary-alt"
              label="Secondary Image Alt Text"
              value={asString(content.secondaryImageAlt)}
              maxLength={300}
              onChange={(e) =>
                updateContent({ secondaryImageAlt: e.target.value })
              }
            />
          </div>
        </div>
      </FormSection>
    </div>
  );
}

export function AboutVisionMissionStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const vision = asRecord(content.vision);
  const mission = asRecord(content.mission);

  const renderCard = (
    key: "vision" | "mission",
    heading: string,
    card: Record<string, unknown>,
  ) => (
    <FormSection title={heading}>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EditorFormField
          id={`about-${key}-label`}
          label="Card Label"
          value={asString(card.label)}
          maxLength={60}
          error={getFirstError(errors, `content.${key}.label`)}
          onChange={(e) =>
            onUpdate({
              content: {
                ...content,
                [key]: { ...card, label: e.target.value },
              },
            })
          }
        />
        <EditorFormField
          id={`about-${key}-title`}
          label="Card Title"
          value={asString(card.title)}
          maxLength={160}
          error={getFirstError(errors, `content.${key}.title`)}
          onChange={(e) =>
            onUpdate({
              content: {
                ...content,
                [key]: { ...card, title: e.target.value },
              },
            })
          }
        />
        <div className="md:col-span-2">
          <EditorFormField
            as="textarea"
            id={`about-${key}-description`}
            label="Description"
            rows={3}
            value={asString(card.description)}
            maxLength={600}
            error={getFirstError(errors, `content.${key}.description`)}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  [key]: { ...card, description: e.target.value },
                },
              })
            }
          />
        </div>
        <div className="md:col-span-2">
          <EditorFormField
            id={`about-${key}-pillars`}
            label="Pillars (comma-separated)"
            value={asStringArray(card.pillars).join(", ")}
            error={getFirstError(errors, `content.${key}.pillars`)}
            onChange={(e) =>
              onUpdate({
                content: {
                  ...content,
                  [key]: {
                    ...card,
                    pillars: e.target.value
                      .split(",")
                      .map((p) => p.trim())
                      .filter(Boolean),
                  },
                },
              })
            }
          />
        </div>
      </div>
    </FormSection>
  );

  return (
    <div className="space-y-5">
      {renderCard("vision", "Vision Card", vision)}
      {renderCard("mission", "Mission Card", mission)}
    </div>
  );
}

export function AboutPortfolioStructuredEditor({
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
  const items = asRecordArray(content.items);

  const updateItem = (idx: number, patch: Record<string, unknown>) => {
    const next = items.map((item, i) =>
      i === idx ? { ...item, ...patch } : item,
    );
    onUpdate({ content: { ...content, items: next } });
  };

  return (
    <FormSection
      title="Energy Portfolio Cards"
      description="Fixed three-pillar overview linking to Solar Plant, Wind Mill, and Power Sales."
    >
      <div className="space-y-5">
        {items.map((item, idx) => {
          const imageObj = asRecord(item.image);
          const imageSrc = asString(imageObj.src);
          const resolvedImageId =
            typeof item.imageId === "string"
              ? item.imageId
              : (mediaAssets.find(
                  (a) =>
                    a.public_url === imageSrc ||
                    (imageSrc &&
                      a.storage_path.endsWith(
                        imageSrc.replace(/^\/images\//, ""),
                      )),
                )?.id ?? null);

          return (
            <div
              key={asString(item.id, `portfolio-${idx}`)}
              className="space-y-4 rounded-card border border-subtle bg-cream/40 p-4"
            >
              <p className="text-supporting font-semibold text-forest">
                {asString(item.number, `0${idx + 1}`)} — {asString(item.title)}
              </p>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <EditorFormField
                  id={`about-portfolio-label-${idx}`}
                  label="Category Label"
                  value={asString(item.label)}
                  maxLength={80}
                  error={getFirstError(errors, `content.items.${idx}.label`)}
                  onChange={(e) => updateItem(idx, { label: e.target.value })}
                />
                <EditorFormField
                  id={`about-portfolio-title-${idx}`}
                  label="Title"
                  value={asString(item.title)}
                  maxLength={120}
                  error={getFirstError(errors, `content.items.${idx}.title`)}
                  onChange={(e) => updateItem(idx, { title: e.target.value })}
                />
                <div className="md:col-span-2">
                  <EditorFormField
                    as="textarea"
                    id={`about-portfolio-desc-${idx}`}
                    label="Description"
                    rows={2}
                    value={asString(item.description)}
                    maxLength={500}
                    error={getFirstError(
                      errors,
                      `content.items.${idx}.description`,
                    )}
                    onChange={(e) =>
                      updateItem(idx, { description: e.target.value })
                    }
                  />
                </div>
                <EditorFormField
                  id={`about-portfolio-cta-label-${idx}`}
                  label="CTA Label"
                  value={asString(item.ctaLabel)}
                  maxLength={80}
                  onChange={(e) =>
                    updateItem(idx, { ctaLabel: e.target.value })
                  }
                />
                <EditorFormField
                  id={`about-portfolio-cta-href-${idx}`}
                  label="CTA Link"
                  value={asString(item.ctaHref)}
                  maxLength={400}
                  onChange={(e) => updateItem(idx, { ctaHref: e.target.value })}
                />
                <MediaAssetPicker
                  id={`about-portfolio-image-${idx}`}
                  label="Card Image"
                  previewAspect="og"
                  value={resolvedImageId}
                  assets={mediaAssets}
                  onChange={(id) => updateItem(idx, { imageId: id })}
                />
                <EditorFormField
                  as="textarea"
                  id={`about-portfolio-alt-${idx}`}
                  label="Image Alt Text"
                  rows={3}
                  value={asString(imageObj.alt)}
                  maxLength={300}
                  onChange={(e) =>
                    updateItem(idx, {
                      image: { ...imageObj, alt: e.target.value },
                    })
                  }
                />
              </div>
            </div>
          );
        })}
      </div>
    </FormSection>
  );
}

export function AboutCoreValuesStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const items = asRecordArray(content.items);

  return (
    <FormSection
      title="Core Values"
      description="Fixed principles displayed in the About Us values grid."
    >
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={asString(item.id, `value-${idx}`)}
            className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2"
          >
            <EditorFormField
              id={`about-value-title-${idx}`}
              label={`Value ${asString(item.number, `0${idx + 1}`)} Title`}
              value={asString(item.title)}
              maxLength={100}
              error={getFirstError(errors, `content.items.${idx}.title`)}
              onChange={(e) => {
                const next = items.map((v, i) =>
                  i === idx ? { ...v, title: e.target.value } : v,
                );
                onUpdate({ content: { ...content, items: next } });
              }}
            />
            <div className="md:col-span-2">
              <EditorFormField
                as="textarea"
                id={`about-value-desc-${idx}`}
                label="Description"
                rows={2}
                value={asString(item.description)}
                maxLength={400}
                error={getFirstError(
                  errors,
                  `content.items.${idx}.description`,
                )}
                onChange={(e) => {
                  const next = items.map((v, i) =>
                    i === idx ? { ...v, description: e.target.value } : v,
                  );
                  onUpdate({ content: { ...content, items: next } });
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function AboutApproachStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const stages = asRecordArray(content.stages);

  return (
    <FormSection
      title="Company Approach Stages"
      description="Sequential framework from initial requirement discovery through long-term support."
    >
      <div className="space-y-4">
        {stages.map((stage, idx) => (
          <div
            key={asString(stage.id, `stage-${idx}`)}
            className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2"
          >
            <EditorFormField
              id={`about-stage-title-${idx}`}
              label={`Stage ${asString(stage.number, `0${idx + 1}`)} Title`}
              value={asString(stage.title)}
              maxLength={120}
              error={getFirstError(errors, `content.stages.${idx}.title`)}
              onChange={(e) => {
                const next = stages.map((s, i) =>
                  i === idx ? { ...s, title: e.target.value } : s,
                );
                onUpdate({ content: { ...content, stages: next } });
              }}
            />
            <div className="md:col-span-2">
              <EditorFormField
                as="textarea"
                id={`about-stage-desc-${idx}`}
                label="Description"
                rows={2}
                value={asString(stage.description)}
                maxLength={400}
                error={getFirstError(
                  errors,
                  `content.stages.${idx}.description`,
                )}
                onChange={(e) => {
                  const next = stages.map((s, i) =>
                    i === idx ? { ...s, description: e.target.value } : s,
                  );
                  onUpdate({ content: { ...content, stages: next } });
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </FormSection>
  );
}

export function AboutSustainabilityStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const commitments = asStringArray(content.commitments);

  return (
    <FormSection
      title="Sustainability Commitments"
      description="Key renewable energy commitments presented in the sustainability banner."
    >
      <StringListEditor
        idPrefix="about-sustainability"
        label="Commitment Statements"
        addLabel="Add Commitment"
        items={commitments.length > 0 ? commitments : [""]}
        maxItems={8}
        rows={1}
        error={getFirstError(errors, "content.commitments")}
        onChange={(next) =>
          onUpdate({ content: { ...content, commitments: next } })
        }
      />
    </FormSection>
  );
}
