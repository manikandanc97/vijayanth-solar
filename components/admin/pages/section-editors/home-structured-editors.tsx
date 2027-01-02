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
    <div className="space-y-5">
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
                  <Select
                    value={asString(feat.icon, "solar")}
                    onValueChange={(value) => {
                      const next = features.map((item, i) =>
                        i === idx ? { ...item, icon: value } : item,
                      );
                      onUpdate({ content: { ...content, features: next } });
                    }}
                  >
                    <SelectTrigger
                      id={`why-feat-icon-${idx}`}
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
    </div>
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
