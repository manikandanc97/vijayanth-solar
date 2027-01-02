"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  Loader2,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import dynamic from "next/dynamic";
import { useState } from "react";
import {
  ConfirmDialog,
  EmptyState,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
  useAdminToast,
} from "@/components/admin";
import { emptyToNull } from "@/components/admin/pages/page-editor-utils";
import { EditorFormField } from "@/components/admin/pages/section-editors";
import { Button } from "@/components/ui/button";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type {
  BusinessFeatureGroup,
  FixedBusinessSlug,
} from "@/lib/validations/businesses";
import type { BusinessFeatureRow } from "@/services/admin-businesses.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";

interface FeatureFormState {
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

function emptyFeatureForm(nextNumber: number): FeatureFormState {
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

function rowToForm(row: BusinessFeatureRow): FeatureFormState {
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

export interface BusinessFeatureGroupEditorProps {
  businessSlug: FixedBusinessSlug;
  group: BusinessFeatureGroup;
  title: string;
  description: string;
  features: BusinessFeatureRow[];
  mediaAssets: readonly MediaAssetOption[];
  showTag?: boolean;
  showLabel?: boolean;
  showSubtitle?: boolean;
  showHighlights?: boolean;
  showImage?: boolean;
  showIcon?: boolean;
  onChange: (next: BusinessFeatureRow[]) => void;
}

export function BusinessFeatureGroupEditor({
  businessSlug,
  group,
  title,
  description,
  features,
  mediaAssets,
  showTag = false,
  showLabel = false,
  showSubtitle = false,
  showHighlights = false,
  showImage = false,
  showIcon = false,
  onChange,
}: BusinessFeatureGroupEditorProps) {
  const { toast } = useAdminToast();
  const [editingId, setEditingId] = useState<string | "new" | null>(null);
  const [form, setForm] = useState<FeatureFormState>(() =>
    emptyFeatureForm(features.length + 1),
  );
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BusinessFeatureRow | null>(
    null,
  );

  const openNew = () => {
    setForm(emptyFeatureForm(features.length + 1));
    setEditingId("new");
  };

  const openEdit = (row: BusinessFeatureRow) => {
    setForm(rowToForm(row));
    setEditingId(row.id);
  };

  const closeEditor = () => setEditingId(null);

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast({
        variant: "error",
        title: "Title required",
        description: "Enter a title before saving this item.",
      });
      return;
    }

    const highlights = form.highlightsText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean);

    setBusyId(editingId ?? "new");
    try {
      if (editingId === "new") {
        const res = await fetch(
          `/api/admin/businesses/${businessSlug}/features`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({
              feature_group: group,
              title: form.title.trim(),
              item_number: emptyToNull(form.item_number),
              tag: emptyToNull(form.tag),
              label: emptyToNull(form.label),
              subtitle: emptyToNull(form.subtitle),
              description: form.description.trim(),
              highlights,
              icon_name: emptyToNull(form.icon_name),
              image_id: form.image_id,
              is_visible: form.is_visible,
              status: form.status,
            }),
          },
        );
        const payload = (await res.json()) as {
          ok: boolean;
          data?: BusinessFeatureRow;
          error?: { message?: string };
        };
        if (!res.ok || !payload.ok || !payload.data) {
          toast({
            variant: "error",
            title: "Could not add item",
            description: payload.error?.message ?? "Please review the fields.",
          });
          return;
        }
        onChange([...features, payload.data]);
        setEditingId(null);
        toast({
          variant: "success",
          title: "Item added",
          description: `${payload.data.title} saved to ${title}.`,
        });
      } else if (editingId) {
        const res = await fetch(
          `/api/admin/businesses/${businessSlug}/features/${editingId}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            cache: "no-store",
            body: JSON.stringify({
              title: form.title.trim(),
              item_number: emptyToNull(form.item_number),
              tag: emptyToNull(form.tag),
              label: emptyToNull(form.label),
              subtitle: emptyToNull(form.subtitle),
              description: form.description.trim(),
              highlights,
              icon_name: emptyToNull(form.icon_name),
              image_id: form.image_id,
              is_visible: form.is_visible,
              status: form.status,
            }),
          },
        );
        const payload = (await res.json()) as {
          ok: boolean;
          data?: BusinessFeatureRow;
          error?: { message?: string };
        };
        if (!res.ok || !payload.ok || !payload.data) {
          toast({
            variant: "error",
            title: "Could not update item",
            description: payload.error?.message ?? "Please review the fields.",
          });
          return;
        }
        onChange(
          features.map((f) => (f.id === payload.data!.id ? payload.data! : f)),
        );
        setEditingId(null);
        toast({
          variant: "success",
          title: "Item saved",
          description: `${payload.data.title} updated.`,
        });
      }
    } catch {
      toast({
        variant: "error",
        title: "Network error",
        description: "Unable to save item right now.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= features.length) return;
    const next = [...features];
    const [moved] = next.splice(index, 1);
    next.splice(targetIndex, 0, moved!);

    setBusyId("reorder");
    try {
      const res = await fetch(
        `/api/admin/businesses/${businessSlug}/features`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          cache: "no-store",
          body: JSON.stringify({
            feature_group: group,
            ordered_ids: next.map((item) => item.id),
          }),
        },
      );
      const payload = (await res.json()) as {
        ok: boolean;
        data?: BusinessFeatureRow[];
        error?: { message?: string };
      };
      if (!res.ok || !payload.ok || !payload.data) {
        toast({
          variant: "error",
          title: "Could not reorder",
          description: payload.error?.message ?? "Please try again.",
        });
        return;
      }
      onChange(payload.data);
      toast({
        variant: "success",
        title: "Order updated",
        description: `Updated display order for ${title}.`,
      });
    } catch {
      toast({
        variant: "error",
        title: "Network error",
        description: "Unable to reorder items.",
      });
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    try {
      const res = await fetch(
        `/api/admin/businesses/${businessSlug}/features/${deleteTarget.id}`,
        { method: "DELETE", cache: "no-store" },
      );
      const payload = (await res.json()) as {
        ok: boolean;
        error?: { message?: string };
      };
      if (!res.ok || !payload.ok) {
        toast({
          variant: "error",
          title: "Could not delete item",
          description: payload.error?.message ?? "Please try again.",
        });
        return;
      }
      onChange(features.filter((f) => f.id !== deleteTarget.id));
      if (editingId === deleteTarget.id) setEditingId(null);
      toast({
        variant: "success",
        title: "Item removed",
        description: `${deleteTarget.title} deleted.`,
      });
    } catch {
      toast({
        variant: "error",
        title: "Network error",
        description: "Unable to delete item.",
      });
    } finally {
      setBusyId(null);
      setDeleteTarget(null);
    }
  };

  return (
    <FormSection title={title} description={description}>
      <div className="space-y-4">
        <div className="flex justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={editingId === "new" || busyId !== null}
            leadingIcon={<Plus className="h-4 w-4" />}
            onClick={openNew}
          >
            Add Item
          </Button>
        </div>

        {features.length === 0 && editingId !== "new" ? (
          <EmptyState
            icon={<Layers className="h-6 w-6" aria-hidden="true" />}
            title="No items yet"
            description="Add structured records to populate this section."
          />
        ) : (
          <div className="space-y-2.5">
            {features.map((row, idx) => (
              <div
                key={row.id}
                className="flex flex-col gap-3 rounded-card border border-subtle bg-cream/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-coral-accessible tabular-nums">
                      {row.item_number || String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="truncate text-supporting font-semibold text-forest">
                      {row.title}
                    </p>
                    <StatusBadge status={row.status} />
                    {!row.is_visible ? (
                      <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                        <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                        Hidden
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs text-text-secondary">
                        <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                        Visible
                      </span>
                    )}
                  </div>
                  <p className="line-clamp-2 text-xs text-text-secondary">
                    {row.description}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === 0 || busyId !== null}
                    aria-label={`Move ${row.title} up`}
                    leadingIcon={<ArrowUp className="h-4 w-4" />}
                    onClick={() => void handleMove(idx, -1)}
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={idx === features.length - 1 || busyId !== null}
                    aria-label={`Move ${row.title} down`}
                    leadingIcon={<ArrowDown className="h-4 w-4" />}
                    onClick={() => void handleMove(idx, 1)}
                  >
                    Down
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId !== null}
                    leadingIcon={<Save className="h-3.5 w-3.5" />}
                    onClick={() => openEdit(row)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busyId !== null}
                    aria-label={`Delete ${row.title}`}
                    leadingIcon={<Trash2 className="h-4 w-4 text-error" />}
                    onClick={() => setDeleteTarget(row)}
                  >
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {editingId !== null ? (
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
                onClick={closeEditor}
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
                onChange={(e) =>
                  setForm({ ...form, item_number: e.target.value })
                }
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
                  onChange={(e) =>
                    setForm({ ...form, subtitle: e.target.value })
                  }
                />
              ) : null}
              {showIcon ? (
                <EditorFormField
                  id={`feat-${group}-icon`}
                  label="Icon Key"
                  value={form.icon_name}
                  maxLength={40}
                  placeholder="assess, plan, develop, monitor"
                  onChange={(e) =>
                    setForm({ ...form, icon_name: e.target.value })
                  }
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
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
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
                onClick={closeEditor}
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
                onClick={() => void handleSave()}
              >
                {busyId !== null ? "Saving..." : "Save Item"}
              </Button>
            </div>
          </div>
        ) : null}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete item?"
        description={`Remove "${deleteTarget?.title ?? ""}" from ${title}? This action cannot be undone.`}
        confirmLabel="Delete Item"
        cancelLabel="Cancel"
        variant="danger"
        loading={busyId !== null && busyId === deleteTarget?.id}
        onConfirm={() => void handleDelete()}
      />
    </FormSection>
  );
}
