"use client";

import { CheckCircle2, Info } from "lucide-react";
import type { ChangeEvent } from "react";
import { FormField as BaseFormField, FormSection } from "@/components/admin";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";
import { asRecord, asString } from "@/lib/utils/cms-parsers";
import type { PageRow, PageSectionRow } from "@/services/admin-pages.service";

export { asRecord, asString };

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
      description="Choose whether this section is visible and set its publication status."
    >
      {showVisibility && onChangeVisibility ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <ToggleRow
            id={`${idPrefix}-visible`}
            label={isVisible ? "Visible on page" : "Hidden on page"}
            description="Controls whether this section renders when the page is live."
            checked={Boolean(isVisible)}
            onChange={onChangeVisibility}
          />
        </div>
      ) : null}

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`${idPrefix}-status`}
            className="text-supporting font-medium text-forest"
          >
            Publication Status
          </label>
          <Select
            value={status}
            onValueChange={(value) => {
              onChangeStatus(value as PageSectionRow["status"]);
              if (value === "published" && isPlaceholder) {
                onChangePlaceholder(false);
              }
            }}
          >
            <SelectTrigger
              id={`${idPrefix}-status`}
              className="h-11 text-supporting"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
          {statusError ? (
            <p role="alert" className="text-xs font-medium text-error">
              {statusError}
            </p>
          ) : null}
        </div>

        <div className="flex items-end">
          <div className="flex w-full items-center gap-2.5 rounded-input border border-subtle bg-cream/50 px-3.5 py-2.5 text-xs text-text-secondary">
            {status === "published" ? (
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
        <EditorFormField
          id={`${idPrefix}-eyebrow`}
          label="Eyebrow Label"
          value={draft.eyebrow}
          maxLength={120}
          placeholder="e.g. Our Core Businesses"
          error={getFirstError(errors, "eyebrow")}
          onChange={(e) => onUpdate({ eyebrow: e.target.value })}
        />
        <EditorFormField
          id={`${idPrefix}-heading`}
          label="Main Heading"
          value={draft.heading}
          maxLength={200}
          error={getFirstError(errors, "heading")}
          onChange={(e) => onUpdate({ heading: e.target.value })}
        />
        {showAccent ? (
          <div className="md:col-span-2">
            <EditorFormField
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
          <EditorFormField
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
        <EditorFormField
          id={`${idPrefix}-cta-label`}
          label="Primary CTA Label"
          value={draft.cta_label}
          maxLength={100}
          error={getFirstError(errors, "cta_label")}
          onChange={(e) => onUpdate({ cta_label: e.target.value })}
        />
        <EditorFormField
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
            <EditorFormField
              id={`${idPrefix}-secondary-cta-label`}
              label="Secondary CTA Label"
              value={draft.secondary_cta_label}
              maxLength={100}
              error={getFirstError(errors, "secondary_cta_label")}
              onChange={(e) =>
                onUpdate({ secondary_cta_label: e.target.value })
              }
            />
            <EditorFormField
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

export function sectionNavDotClass(isDirty: boolean, isVisible: boolean) {
  if (isDirty) return "bg-coral";
  if (!isVisible) return "bg-border-dark/40";
  return cn("bg-success");
}
