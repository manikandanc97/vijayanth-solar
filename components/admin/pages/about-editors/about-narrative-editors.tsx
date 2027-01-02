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
import { asStringArray } from "@/lib/utils/cms-parsers";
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
