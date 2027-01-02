"use client";

import dynamic from "next/dynamic";
import { FormField, FormSection, LoadingSkeleton } from "@/components/admin";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { MediaAssetOption } from "@/services/admin-settings.service";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 3,
});

export function ProjectCapacitySection({
  capacityType,
  setCapacityType,
  capacityValue,
  setCapacityValue,
  capacityUnit,
  setCapacityUnit,
  normalizedKwPreview,
  fieldErrors,
}: {
  capacityType: "installed" | "planned";
  setCapacityType: (value: "installed" | "planned") => void;
  capacityValue: string;
  setCapacityValue: (value: string) => void;
  capacityUnit: "kW" | "MW";
  setCapacityUnit: (value: "kW" | "MW") => void;
  normalizedKwPreview: number | null;
  fieldErrors: Record<string, string[]>;
}) {
  return (
    <FormSection
      title="Capacity"
      description="Installed and planned capacities are stored separately and automatically normalized to kW in PostgreSQL."
    >
      <FormField
        id="project-capacity-type"
        label="Capacity Classification"
        required
        error={fieldErrors.capacity_type?.[0]}
      >
        <Select
          value={capacityType}
          onValueChange={(value) =>
            setCapacityType(value as "installed" | "planned")
          }
        >
          <SelectTrigger
            id="project-capacity-type"
            className="h-11 text-supporting"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectItem value="installed">Installed</SelectItem>
              <SelectItem value="planned">Planned / Ongoing</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </FormField>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField
          id="project-capacity-value"
          label="Capacity Value"
          error={fieldErrors.capacity_value?.[0]}
          hint="Leave blank if unverified."
        >
          <Input
            id="project-capacity-value"
            type="number"
            step="0.001"
            min={0}
            value={capacityValue}
            onChange={(e) => setCapacityValue(e.target.value)}
            placeholder="e.g. 500"
          />
        </FormField>

        <FormField
          id="project-capacity-unit"
          label="Unit"
          required
          error={fieldErrors.capacity_unit?.[0]}
        >
          <Select
            value={capacityUnit}
            onValueChange={(value) => setCapacityUnit(value as "kW" | "MW")}
          >
            <SelectTrigger
              id="project-capacity-unit"
              className="h-11 text-supporting"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup>
                <SelectItem value="kW">kW</SelectItem>
                <SelectItem value="MW">MW</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </FormField>
      </div>

      <div className="rounded-input border border-subtle bg-cream/40 px-4 py-3 text-supporting text-text-secondary sm:col-span-2">
        Normalized capacity (database{" "}
        <code className="font-mono text-xs text-forest">capacity_kw</code>):{" "}
        <span className="font-semibold text-forest tabular-nums">
          {normalizedKwPreview !== null
            ? `${numberFormatter.format(normalizedKwPreview)} kW`
            : "Not set (excluded from numeric totals)"}
        </span>
      </div>
    </FormSection>
  );
}

export function ProjectCoverSection({
  coverImageId,
  setCoverImageId,
  mediaAssets,
  fieldErrors,
}: {
  coverImageId: string | null;
  setCoverImageId: (value: string | null) => void;
  mediaAssets: readonly MediaAssetOption[];
  fieldErrors: Record<string, string[]>;
}) {
  return (
    <FormSection
      title="Cover Image"
      description="Select an approved public image for project cards and previews."
    >
      <div className="sm:col-span-2">
        <MediaAssetPicker
          id="project-cover-image"
          label="Project Cover Image"
          value={coverImageId}
          assets={mediaAssets}
          previewAspect="og"
          error={fieldErrors.cover_image_id?.[0]}
          onChange={setCoverImageId}
        />
      </div>
    </FormSection>
  );
}
