"use client";

import { CheckCircle2 } from "lucide-react";
import dynamic from "next/dynamic";
import { FormField, FormSection, LoadingSkeleton } from "@/components/admin";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { SettingsFormState } from "../settings-utils";

const MediaAssetPicker = dynamic(
  () => import("../media-asset-picker").then((mod) => mod.MediaAssetPicker),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

export type UpdateSettingsField = <K extends keyof SettingsFormState>(
  key: K,
  value: SettingsFormState[K],
) => void;

export function GeneralSettingsTab({
  settingsDraft,
  fieldErrors,
  updateSettingsField,
}: {
  settingsDraft: SettingsFormState;
  fieldErrors: Record<string, string>;
  updateSettingsField: UpdateSettingsField;
}) {
  return (
    <FormSection
      title="General Information"
      description="Core company identity stored in site_settings. Fields such as legal name and website URL are not present in the current database schema and remain configured in code."
    >
      <FormField
        id="company_name"
        label="Company Name"
        required
        error={fieldErrors.company_name}
      >
        <Input
          id="company_name"
          value={settingsDraft.company_name}
          onChange={(e) => updateSettingsField("company_name", e.target.value)}
          aria-invalid={Boolean(fieldErrors.company_name)}
          aria-describedby={
            fieldErrors.company_name ? "company_name-error" : undefined
          }
        />
      </FormField>

      <FormField
        id="brand_subtitle"
        label="Brand Subtitle"
        hint="Short descriptor displayed alongside the brand name."
        error={fieldErrors.brand_subtitle}
      >
        <Input
          id="brand_subtitle"
          value={settingsDraft.brand_subtitle}
          onChange={(e) =>
            updateSettingsField("brand_subtitle", e.target.value)
          }
          aria-invalid={Boolean(fieldErrors.brand_subtitle)}
        />
      </FormField>

      <FormField
        id="tagline"
        label="Tagline"
        error={fieldErrors.tagline}
        className="md:col-span-2"
      >
        <Input
          id="tagline"
          value={settingsDraft.tagline}
          onChange={(e) => updateSettingsField("tagline", e.target.value)}
          aria-invalid={Boolean(fieldErrors.tagline)}
        />
      </FormField>

      <FormField
        id="description"
        label="Company Description"
        error={fieldErrors.description}
        className="md:col-span-2"
      >
        <Textarea
          id="description"
          rows={4}
          value={settingsDraft.description}
          onChange={(e) => updateSettingsField("description", e.target.value)}
          aria-invalid={Boolean(fieldErrors.description)}
        />
      </FormField>

      <div className="flex items-start gap-3 rounded-card border border-subtle bg-cream/40 p-4 md:col-span-2">
        <input
          id="is_verified"
          type="checkbox"
          checked={settingsDraft.is_verified}
          onChange={(e) => updateSettingsField("is_verified", e.target.checked)}
          className="mt-1 h-4 w-4 rounded accent-forest"
        />
        <div className="space-y-1">
          <label
            htmlFor="is_verified"
            className="flex items-center gap-2 text-supporting font-semibold text-forest"
          >
            <span>Mark site settings as verified</span>
            {settingsDraft.is_verified ? (
              <CheckCircle2
                className="h-4 w-4 text-success"
                aria-hidden="true"
              />
            ) : null}
          </label>
          <p className="text-xs text-text-secondary">
            Enable only after company name, contact info, and legal copy have
            been confirmed by Vidhyan Cosmic Powers.
          </p>
        </div>
      </div>
    </FormSection>
  );
}

export function BrandingSettingsTab({
  settingsDraft,
  mediaAssets,
  fieldErrors,
  updateSettingsField,
}: {
  settingsDraft: SettingsFormState;
  mediaAssets: readonly MediaAssetOption[];
  fieldErrors: Record<string, string>;
  updateSettingsField: UpdateSettingsField;
}) {
  return (
    <FormSection
      title="Brand Logos"
      description="Select approved public raster logos from the existing media library. SVG uploads and media file management will be added in a later step."
    >
      <MediaAssetPicker
        id="logo_media_id"
        label="Primary Logo (Light Backgrounds)"
        description="Used on Cream or white headers and surfaces."
        value={settingsDraft.logo_media_id}
        assets={mediaAssets}
        previewSurface="light"
        previewAspect="logo"
        error={fieldErrors.logo_media_id}
        onChange={(nextId) => updateSettingsField("logo_media_id", nextId)}
      />

      <MediaAssetPicker
        id="logo_dark_media_id"
        label="Dark-Background Logo"
        description="Used on Forest Green footers, sidebars, and dark hero headers."
        value={settingsDraft.logo_dark_media_id}
        assets={mediaAssets}
        previewSurface="dark"
        previewAspect="logo"
        error={fieldErrors.logo_dark_media_id}
        onChange={(nextId) => updateSettingsField("logo_dark_media_id", nextId)}
      />
    </FormSection>
  );
}

export function SeoSettingsTab({
  settingsDraft,
  mediaAssets,
  fieldErrors,
  updateSettingsField,
}: {
  settingsDraft: SettingsFormState;
  mediaAssets: readonly MediaAssetOption[];
  fieldErrors: Record<string, string>;
  updateSettingsField: UpdateSettingsField;
}) {
  return (
    <FormSection
      title="Default SEO & Social Sharing"
      description="Fallback metadata used when individual pages do not define custom SEO titles, descriptions, or Open Graph images."
    >
      <FormField
        id="default_seo_title"
        label="Default Page Title"
        hint={`${settingsDraft.default_seo_title.length}/160 characters`}
        error={fieldErrors.default_seo_title}
        className="md:col-span-2"
      >
        <Input
          id="default_seo_title"
          value={settingsDraft.default_seo_title}
          onChange={(e) =>
            updateSettingsField("default_seo_title", e.target.value)
          }
          aria-invalid={Boolean(fieldErrors.default_seo_title)}
        />
      </FormField>

      <FormField
        id="default_seo_description"
        label="Default Meta Description"
        hint={`${settingsDraft.default_seo_description.length}/320 characters`}
        error={fieldErrors.default_seo_description}
        className="md:col-span-2"
      >
        <Textarea
          id="default_seo_description"
          rows={3}
          value={settingsDraft.default_seo_description}
          onChange={(e) =>
            updateSettingsField("default_seo_description", e.target.value)
          }
          aria-invalid={Boolean(fieldErrors.default_seo_description)}
        />
      </FormField>

      <div className="md:col-span-2">
        <MediaAssetPicker
          id="default_og_media_id"
          label="Default Social Sharing Image (Open Graph)"
          description="Recommended landscape image (e.g. 1200x630 or 16:10) selected from existing media assets."
          value={settingsDraft.default_og_media_id}
          assets={mediaAssets}
          previewSurface="light"
          previewAspect="og"
          error={fieldErrors.default_og_media_id}
          onChange={(nextId) =>
            updateSettingsField("default_og_media_id", nextId)
          }
        />
      </div>
    </FormSection>
  );
}
