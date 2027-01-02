"use client";

import {
  ArrowDown,
  ArrowUp,
  Eye,
  EyeOff,
  Layers,
  Plus,
  Save,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import {
  ConfirmDialog,
  EmptyState,
  FormSection,
  StatusBadge,
  useAdminToast,
} from "@/components/admin";
import { emptyToNull } from "@/components/admin/pages/page-editor-utils";
import { Button } from "@/components/ui/button";
import type {
  BusinessFeatureGroup,
  FixedBusinessSlug,
} from "@/lib/validations/businesses";
import type { BusinessFeatureRow } from "@/services/admin-businesses.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import {
  BusinessFeatureFormPanel,
  emptyFeatureForm,
  rowToFeatureForm,
  type FeatureFormState,
} from "./business-feature-form";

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
    setForm(rowToFeatureForm(row));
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
          <BusinessFeatureFormPanel
            editingId={editingId}
            group={group}
            form={form}
            setForm={setForm}
            mediaAssets={mediaAssets}
            busyId={busyId}
            showTag={showTag}
            showLabel={showLabel}
            showSubtitle={showSubtitle}
            showHighlights={showHighlights}
            showImage={showImage}
            showIcon={showIcon}
            onClose={closeEditor}
            onSave={() => void handleSave()}
          />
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
