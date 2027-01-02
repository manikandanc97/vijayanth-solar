"use client";

import dynamic from "next/dynamic";
import { FormSection, LoadingSkeleton } from "@/components/admin";
import {
  asRecord,
  asString,
  EditorFormField,
  getFirstError,
  type FieldErrors,
  type SectionDraft,
} from "@/components/admin/pages/section-editors/shared-fields";
import { asRecordArray, asStringArray } from "@/lib/utils/cms-parsers";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import { StringListEditor } from "./string-list-editor";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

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
