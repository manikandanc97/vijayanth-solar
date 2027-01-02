"use client";

import dynamic from "next/dynamic";
import { FormSection, LoadingSkeleton } from "@/components/admin";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import {
  EditorFormField as FormField,
  ICON_OPTIONS,
  asRecord,
  asString,
  getFirstError,
  type FieldErrors,
  type SectionDraft,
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
    <div className="space-y-5">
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
                  <Select
                    value={asString(feat.icon, "solar")}
                    onValueChange={(value) => {
                      const next = features.map((item, i) =>
                        i === idx ? { ...item, icon: value } : item,
                      );
                      updateContent({ features: next });
                    }}
                  >
                    <SelectTrigger
                      id={`about-feat-icon-${idx}`}
                      className="h-11 text-supporting"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {ICON_OPTIONS.map((opt) => (
                          <SelectItem key={opt.value} value={opt.value}>
                            {opt.label}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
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
    </div>
  );
}
