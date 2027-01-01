"use client";

import { ExternalLink, MapPin, Plus, Settings, Trash2 } from "lucide-react";
import Link from "next/link";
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
import { Button } from "@/components/ui/button";
import {
  getCategoryOptionPreview,
  isCategoryOptionEmpty,
} from "@/lib/utils/cms-content-check";
import type { SiteSettingsReference } from "@/services/admin-pages.service";

function asRecordArray(value: unknown): Record<string, unknown>[] {
  return Array.isArray(value) ? value.map((item) => asRecord(item)) : [];
}

/**
 * Read-only reference to centralized Site Settings so Contact Page never
 * duplicates ownership of phone, email, WhatsApp, address, hours, or map URL.
 */
export function SiteSettingsContactReferenceCard({
  settings,
}: {
  settings: SiteSettingsReference | null;
}) {
  return (
    <FormSection
      title="Global Contact & Map Settings (Read-Only)"
      description="Phone, email, WhatsApp, office address, working hours, and map configuration are owned centrally by Site Settings."
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-card border border-subtle bg-cream/40 p-3">
          <p className="text-xs font-medium text-text-secondary">Phone</p>
          <p className="mt-0.5 text-supporting font-medium text-forest">
            {settings?.phone || "Not configured"}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-cream/40 p-3">
          <p className="text-xs font-medium text-text-secondary">Email</p>
          <p className="mt-0.5 truncate text-supporting font-medium text-forest">
            {settings?.email || "Not configured"}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-cream/40 p-3">
          <p className="text-xs font-medium text-text-secondary">WhatsApp</p>
          <p className="mt-0.5 text-supporting font-medium text-forest">
            {settings?.whatsapp_number || "Not configured"}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-cream/40 p-3 md:col-span-2">
          <p className="text-xs font-medium text-text-secondary">Address</p>
          <p className="mt-0.5 text-supporting font-medium text-forest">
            {settings?.address || "Pending verified street address"}
          </p>
        </div>
        <div className="rounded-card border border-subtle bg-cream/40 p-3">
          <p className="text-xs font-medium text-text-secondary">
            Working Hours
          </p>
          <p className="mt-0.5 text-supporting font-medium text-forest">
            {settings?.working_hours || "To be updated"}
          </p>
        </div>
      </div>

      {settings?.map_directions_url ? (
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-text-secondary">
          <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span className="truncate">
            Map: {settings.map_title ?? "Office Location"} (
            {settings.map_status_label ?? "Configured"})
          </span>
        </div>
      ) : null}

      <div className="mt-4">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/settings">
            <Settings className="h-4 w-4" aria-hidden="true" />
            Manage in Site Settings
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </FormSection>
  );
}

export function ContactPageOverviewStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const categories = asRecordArray(content.businessCategoryOptions);
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null,
  );

  const updateContent = (next: Record<string, unknown>) =>
    onUpdate({ content: { ...content, ...next } });

  function requestRemoveCategory(idx: number) {
    const option = categories[idx];
    if (!option) return;
    if (isCategoryOptionEmpty(option)) {
      updateContent({
        businessCategoryOptions: categories.filter((_, i) => i !== idx),
      });
      return;
    }
    setPendingDeleteIndex(idx);
  }

  function handleConfirmRemoveCategory() {
    if (pendingDeleteIndex === null) return;
    if (pendingDeleteIndex >= 0 && pendingDeleteIndex < categories.length) {
      updateContent({
        businessCategoryOptions: categories.filter(
          (_, i) => i !== pendingDeleteIndex,
        ),
      });
    }
    setPendingDeleteIndex(null);
  }

  const pendingOption =
    pendingDeleteIndex !== null ? categories[pendingDeleteIndex] : undefined;
  const pendingPreview = pendingOption
    ? getCategoryOptionPreview(pendingOption)
    : "";

  return (
    <div className="space-y-5">
      <FormSection
        title="Enquiry Form Labels & Helper Text"
        description="Controls visible form copy, submit button text, and helper notes without duplicating global contact details."
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <EditorFormField
            id="contact-overview-form-title"
            label="Form Title"
            value={asString(content.formTitle)}
            maxLength={120}
            error={getFirstError(errors, "content.formTitle")}
            onChange={(e) => updateContent({ formTitle: e.target.value })}
          />
          <EditorFormField
            id="contact-overview-submit-label"
            label="Submit Button Label"
            value={asString(content.submitLabel)}
            maxLength={80}
            error={getFirstError(errors, "content.submitLabel")}
            onChange={(e) => updateContent({ submitLabel: e.target.value })}
          />
          <div className="md:col-span-2">
            <EditorFormField
              id="contact-overview-form-subtitle"
              label="Form Subtitle"
              value={asString(content.formSubtitle)}
              maxLength={240}
              onChange={(e) => updateContent({ formSubtitle: e.target.value })}
            />
          </div>
          <EditorFormField
            id="contact-overview-hours-label"
            label="Working Hours Label"
            value={asString(content.workingHoursLabel)}
            maxLength={80}
            error={getFirstError(errors, "content.workingHoursLabel")}
            onChange={(e) =>
              updateContent({ workingHoursLabel: e.target.value })
            }
          />
          <EditorFormField
            id="contact-overview-hours-fallback"
            label="Working Hours Fallback Copy"
            value={asString(content.workingHoursValue)}
            maxLength={160}
            onChange={(e) =>
              updateContent({ workingHoursValue: e.target.value })
            }
          />
          <EditorFormField
            id="contact-overview-social-label"
            label="Social Heading Label"
            value={asString(content.socialLabel)}
            maxLength={80}
            error={getFirstError(errors, "content.socialLabel")}
            onChange={(e) => updateContent({ socialLabel: e.target.value })}
          />
          <EditorFormField
            as="textarea"
            id="contact-overview-wa-note"
            label="WhatsApp Unavailable Helper Note"
            rows={2}
            value={asString(content.whatsappUnavailableNote)}
            maxLength={300}
            onChange={(e) =>
              updateContent({ whatsappUnavailableNote: e.target.value })
            }
          />
          <div className="md:col-span-2">
            <EditorFormField
              as="textarea"
              id="contact-overview-manual-note"
              label="Enquiry Workflow Note"
              rows={2}
              value={asString(content.manualSendNote)}
              maxLength={400}
              onChange={(e) =>
                updateContent({ manualSendNote: e.target.value })
              }
            />
          </div>
        </div>
      </FormSection>

      <FormSection
        title="Enquiry Form Category Options"
        description="Dropdown options offered in the contact enquiry form."
      >
        <div className="space-y-3">
          {categories.map((opt, idx) => (
            <div
              key={`cat-opt-${idx}`}
              className="grid grid-cols-1 gap-3 rounded-card border border-subtle bg-cream/40 p-3.5 sm:grid-cols-12 sm:items-end"
            >
              <div className="sm:col-span-5">
                <EditorFormField
                  id={`contact-cat-label-${idx}`}
                  label="Display Label"
                  value={asString(opt.label)}
                  maxLength={80}
                  onChange={(e) => {
                    const next = categories.map((item, i) =>
                      i === idx ? { ...item, label: e.target.value } : item,
                    );
                    updateContent({ businessCategoryOptions: next });
                  }}
                />
              </div>
              <div className="sm:col-span-5">
                <EditorFormField
                  id={`contact-cat-value-${idx}`}
                  label="Submitted Value"
                  value={asString(opt.value)}
                  maxLength={80}
                  onChange={(e) => {
                    const next = categories.map((item, i) =>
                      i === idx ? { ...item, value: e.target.value } : item,
                    );
                    updateContent({ businessCategoryOptions: next });
                  }}
                />
              </div>
              <div className="sm:col-span-2">
                {categories.length > 1 ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leadingIcon={<Trash2 className="h-4 w-4 text-error" />}
                    onClick={() => requestRemoveCategory(idx)}
                  >
                    Remove
                  </Button>
                ) : null}
              </div>
            </div>
          ))}

          {categories.length < 10 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              leadingIcon={<Plus className="h-4 w-4" />}
              onClick={() =>
                updateContent({
                  businessCategoryOptions: [
                    ...categories,
                    { value: "New Category", label: "New Category" },
                  ],
                })
              }
            >
              Add Category Option
            </Button>
          ) : null}
        </div>
      </FormSection>
      <ConfirmDialog
        open={pendingDeleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteIndex(null);
        }}
        title="Delete category option?"
        description={`This option contains ${pendingPreview}. Remove it from the enquiry form dropdown?`}
        confirmLabel="Delete Option"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmRemoveCategory}
      />
    </div>
  );
}

export function ContactEnquiryFocusStructuredEditor({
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
      title="Enquiry Focus Cards"
      description="Guides visitors toward Solar Plant, Wind Mill, and Power Sales enquiries."
    >
      <div className="space-y-4">
        {items.map((item, idx) => (
          <div
            key={asString(item.id, `focus-${idx}`)}
            className="grid grid-cols-1 gap-4 rounded-card border border-subtle bg-cream/40 p-4 md:grid-cols-2"
          >
            <EditorFormField
              id={`contact-focus-title-${idx}`}
              label={`Card ${idx + 1} Title`}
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
            <EditorFormField
              id={`contact-focus-href-${idx}`}
              label="Target Link"
              value={asString(item.href)}
              maxLength={400}
              error={getFirstError(errors, `content.items.${idx}.href`)}
              onChange={(e) => {
                const next = items.map((v, i) =>
                  i === idx ? { ...v, href: e.target.value } : v,
                );
                onUpdate({ content: { ...content, items: next } });
              }}
            />
            <div className="md:col-span-2">
              <EditorFormField
                as="textarea"
                id={`contact-focus-desc-${idx}`}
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

export function ContactLocationStructuredEditor({
  draft,
  errors,
  onUpdate,
}: {
  draft: SectionDraft;
  errors: FieldErrors;
  onUpdate: (patch: Partial<SectionDraft>) => void;
}) {
  const content = asRecord(draft.content);
  const updateContent = (next: Record<string, unknown>) =>
    onUpdate({ content: { ...content, ...next } });

  return (
    <FormSection
      title="Location Section Labels & Fallback Text"
      description="Live address, hours, coordinates, and map link are loaded from Site Settings."
    >
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EditorFormField
          id="contact-loc-address-label"
          label="Address Card Label"
          value={asString(content.addressLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.addressLabel")}
          onChange={(e) => updateContent({ addressLabel: e.target.value })}
        />
        <EditorFormField
          id="contact-loc-hours-label"
          label="Hours Card Label"
          value={asString(content.hoursLabel)}
          maxLength={80}
          error={getFirstError(errors, "content.hoursLabel")}
          onChange={(e) => updateContent({ hoursLabel: e.target.value })}
        />
        <EditorFormField
          as="textarea"
          id="contact-loc-address-placeholder"
          label="Address Placeholder Copy"
          rows={2}
          value={asString(content.addressPlaceholder)}
          maxLength={300}
          onChange={(e) =>
            updateContent({ addressPlaceholder: e.target.value })
          }
        />
        <EditorFormField
          as="textarea"
          id="contact-loc-hours-placeholder"
          label="Hours Placeholder Copy"
          rows={2}
          value={asString(content.hoursPlaceholder)}
          maxLength={300}
          onChange={(e) => updateContent({ hoursPlaceholder: e.target.value })}
        />
        <EditorFormField
          id="contact-loc-map-title"
          label="Map Display Title"
          value={asString(content.mapTitle)}
          maxLength={160}
          error={getFirstError(errors, "content.mapTitle")}
          onChange={(e) => updateContent({ mapTitle: e.target.value })}
        />
        <EditorFormField
          id="contact-loc-map-status"
          label="Map Status Badge Label"
          value={asString(content.mapStatusLabel)}
          maxLength={120}
          onChange={(e) => updateContent({ mapStatusLabel: e.target.value })}
        />
        <div className="md:col-span-2">
          <EditorFormField
            id="contact-loc-map-desc"
            label="Map Helper Description"
            value={asString(content.mapDescription)}
            maxLength={300}
            onChange={(e) => updateContent({ mapDescription: e.target.value })}
          />
        </div>
      </div>
    </FormSection>
  );
}
