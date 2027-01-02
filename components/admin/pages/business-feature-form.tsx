"use client";

import { Loader2, Save, X } from "lucide-react";
import dynamic from "next/dynamic";
import { LoadingSkeleton } from "@/components/admin";
import { EditorFormField } from "@/components/admin/pages/section-editors/shared-fields";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BusinessFeatureGroup } from "@/lib/validations/businesses";
import type { BusinessFeatureRow } from "@/services/admin-businesses.service";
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

export interface FeatureFormState {
  title: string;
  item_number: string;
  tag: string;
  label: string;
  subtitle: string;
  description: string;
  highlightsText: string;
  icon_name: string;
  image_id: string | null;
  is_visible: boolean;
  status: BusinessFeatureRow["status"];
}

export function emptyFeatureForm(nextNumber: number): FeatureFormState {
  return {
    title: "",
    item_number: String(nextNumber).padStart(2, "0"),
    tag: "",
    label: "",
    subtitle: "",
    description: "",
    highlightsText: "",
    icon_name: "",
    image_id: null,
    is_visible: true,
    status: "draft",
  };
}

export function rowToFeatureForm(row: BusinessFeatureRow): FeatureFormState {
  const highlights = Array.isArray(row.highlights)
    ? row.highlights.filter((h): h is string => typeof h === "string")
    : [];
  return {
    title: row.title,
    item_number: row.item_number ?? "",
    tag: row.tag ?? "",
    label: row.label ?? "",
    subtitle: row.subtitle ?? "",
    description: row.description,
    highlightsText: highlights.join("\n"),
    icon_name: row.icon_name ?? "",
    image_id: row.image_id,
    is_visible: row.is_visible,
    status: row.status,
  };
}

export function BusinessFeatureFormPanel({
  editingId,
  group,
  form,
  setForm,
  mediaAssets,
  busyId,
  showTag,
  showLabel,
  showSubtitle,
  showHighlights,
  showImage,
  showIcon,
  onClose,
  onSave,
}: {
  editingId: string | "new";
  group: BusinessFeatureGroup;
  form: FeatureFormState;
  setForm: (next: FeatureFormState) => void;
  mediaAssets: readonly MediaAssetOption[];
  busyId: string | null;
  showTag: boolean;
  showLabel: boolean;
  showSubtitle: boolean;
  showHighlights: boolean;
  showImage: boolean;
  showIcon: boolean;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <div className="space-y-4 rounded-card border border-forest/25 bg-surface-white p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="font-display text-base font-semibold text-forest">
          {editingId === "new" ? "Add New Item" : "Edit Item"}
        </h3>
        <Button
          type="button"
          variant="outline"
          size="sm"
          leadingIcon={<X className="h-4 w-4" />}
          onClick={onClose}
        >
          Cancel
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <EditorFormField
          id={`feat-${group}-title`}
          label="Title"
          value={form.title}
          maxLength={160}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
        />
        <EditorFormField
          id={`feat-${group}-num`}
          label="Item Number"
          value={form.item_number}
          maxLength={12}
          placeholder="01"
          onChange={(e) => setForm({ ...form, item_number: e.target.value })}
        />
        {showTag ? (
          <EditorFormField
            id={`feat-${group}-tag`}
            label="Tag"
            value={form.tag}
            maxLength={80}
            onChange={(e) => setForm({ ...form, tag: e.target.value })}
          />
        ) : null}
        {showLabel ? (
          <EditorFormField
            id={`feat-${group}-label`}
            label="Label"
            value={form.label}
            maxLength={80}
            onChange={(e) => setForm({ ...form, label: e.target.value })}
          />
        ) : null}
        {showSubtitle ? (
          <EditorFormField
            id={`feat-${group}-subtitle`}
            label="Subtitle"
            value={form.subtitle}
            maxLength={160}
            onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          />
        ) : null}
        {showIcon ? (
          <EditorFormField
            id={`feat-${group}-icon`}
            label="Icon Key"
            value={form.icon_name}
            maxLength={40}
            placeholder="assess, plan, develop, monitor"
            onChange={(e) => setForm({ ...form, icon_name: e.target.value })}
          />
        ) : null}
        <div className="md:col-span-2">
          <EditorFormField
            as="textarea"
            id={`feat-${group}-desc`}
            label="Description"
            rows={3}
            value={form.description}
            maxLength={800}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
        </div>
        {showHighlights ? (
          <div className="md:col-span-2">
            <EditorFormField
              as="textarea"
              id={`feat-${group}-highlights`}
              label="Highlights (one per line)"
              rows={3}
              value={form.highlightsText}
              onChange={(e) =>
                setForm({ ...form, highlightsText: e.target.value })
              }
            />
          </div>
        ) : null}
        {showImage ? (
          <div className="md:col-span-2">
            <MediaAssetPicker
              id={`feat-${group}-image`}
              label="Image"
              previewAspect="og"
              value={form.image_id}
              assets={mediaAssets}
              onChange={(id) => setForm({ ...form, image_id: id })}
            />
          </div>
        ) : null}
        <div className="flex flex-col gap-2">
          <label
            htmlFor={`feat-${group}-status`}
            className="text-supporting font-medium text-forest"
          >
            Status
          </label>
          <Select
            value={form.status}
            onValueChange={(value) =>
              setForm({
                ...form,
                status: value as BusinessFeatureRow["status"],
              })
            }
          >
            <SelectTrigger
              id={`feat-${group}-status`}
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
        </div>
        <div className="flex items-end">
          <label className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-input border border-subtle bg-cream/40 px-3.5 py-2.5 text-supporting text-forest">
            <input
              type="checkbox"
              checked={form.is_visible}
              onChange={(e) =>
                setForm({ ...form, is_visible: e.target.checked })
              }
              className="h-4.5 w-4.5 accent-forest"
            />
            Visible on public page
          </label>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          leadingIcon={<X className="h-4 w-4" />}
          onClick={onClose}
        >
          Cancel
        </Button>
        <Button
          type="button"
          variant="coral"
          size="sm"
          disabled={busyId !== null}
          leadingIcon={
            busyId !== null ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )
          }
          onClick={onSave}
        >
          {busyId !== null ? "Saving..." : "Save Item"}
        </Button>
      </div>
    </div>
  );
}
