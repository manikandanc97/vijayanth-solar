"use client";

import {
  ArrowDown,
  ArrowUp,
  Image as ImageIcon,
  Pencil,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import {
  ConfirmDialog,
  EmptyState,
  FormSection,
  useAdminToast,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
import type { ProjectImageWithAsset } from "@/services/admin-projects/shared";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import {
  AddGalleryImageDialog,
  EditGalleryImageDialog,
} from "./project-gallery-dialogs";

export interface ProjectGalleryManagerProps {
  projectId: string;
  initialImages: readonly ProjectImageWithAsset[];
  mediaAssets: readonly MediaAssetOption[];
  onCoverSynced?: (coverImageId: string | null) => void;
}

export function ProjectGalleryManager({
  projectId,
  initialImages,
  mediaAssets,
  onCoverSynced,
}: ProjectGalleryManagerProps) {
  const { toast } = useAdminToast();
  const [images, setImages] = useState<ProjectImageWithAsset[]>([
    ...initialImages,
  ]);
  const [busy, setBusy] = useState(false);

  const [addOpen, setAddOpen] = useState(false);
  const [newMediaId, setNewMediaId] = useState<string | null>(null);
  const [newAlt, setNewAlt] = useState("");
  const [newCaption, setNewCaption] = useState("");
  const [newIsCover, setNewIsCover] = useState(false);

  const [editTarget, setEditTarget] = useState<ProjectImageWithAsset | null>(
    null,
  );
  const [editAlt, setEditAlt] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editIsCover, setEditIsCover] = useState(false);

  const [deleteTarget, setDeleteTarget] =
    useState<ProjectImageWithAsset | null>(null);

  const attachedAssetIds = new Set(images.map((item) => item.media_asset_id));
  const availableAssets = mediaAssets.filter(
    (asset) => !attachedAssetIds.has(asset.id),
  );

  const openEditDialog = (item: ProjectImageWithAsset) => {
    setEditTarget(item);
    setEditAlt(item.alt_text_override ?? "");
    setEditCaption(item.caption ?? "");
    setEditIsCover(item.is_cover);
  };

  const handleAddImage = async () => {
    if (!newMediaId) {
      toast({
        variant: "error",
        title: "Select an image",
        description: "Choose an approved media asset before adding.",
      });
      return;
    }

    setBusy(true);
    try {
      const res = await fetch(`/api/admin/projects/${projectId}/images`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          media_asset_id: newMediaId,
          alt_text_override: newAlt.trim() || null,
          caption: newCaption.trim() || null,
          is_cover: newIsCover,
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to add gallery image.",
        );
      }

      const created = payload.data as ProjectImageWithAsset;
      setImages((prev) => {
        const mapped = created.is_cover
          ? prev.map((img) => ({ ...img, is_cover: false }))
          : prev;
        return [...mapped, created];
      });
      if (created.is_cover) {
        onCoverSynced?.(created.media_asset_id);
      }

      setAddOpen(false);
      setNewMediaId(null);
      setNewAlt("");
      setNewCaption("");
      setNewIsCover(false);
      toast({
        variant: "success",
        title: "Gallery image added",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Add failed",
        description:
          err instanceof Error ? err.message : "Could not add gallery image.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editTarget) return;
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${projectId}/images/${editTarget.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            alt_text_override: editAlt.trim() || null,
            caption: editCaption.trim() || null,
            is_cover: editIsCover,
          }),
        },
      );
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to update gallery image.",
        );
      }

      const updated = payload.data as ProjectImageWithAsset;
      setImages((prev) =>
        prev.map((img) => {
          if (img.id === updated.id) return updated;
          if (updated.is_cover) return { ...img, is_cover: false };
          return img;
        }),
      );
      if (updated.is_cover) {
        onCoverSynced?.(updated.media_asset_id);
      } else if (editTarget.is_cover && !updated.is_cover) {
        onCoverSynced?.(null);
      }

      setEditTarget(null);
      toast({
        variant: "success",
        title: "Gallery image updated",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Could not update image.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleSetCover = async (item: ProjectImageWithAsset) => {
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${projectId}/images/${item.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_cover: true }),
        },
      );
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to set cover image.",
        );
      }
      setImages((prev) =>
        prev.map((img) => ({ ...img, is_cover: img.id === item.id })),
      );
      onCoverSynced?.(item.media_asset_id);
      toast({
        variant: "success",
        title: "Cover image updated",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Could not update cover image.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= images.length) return;

    const reordered = [...images];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const previous = images;
    setImages(reordered.map((img, i) => ({ ...img, display_order: i })));
    setBusy(true);

    try {
      const res = await fetch(`/api/admin/projects/${projectId}/images`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ordered_ids: reordered.map((img) => img.id),
        }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to reorder gallery images.",
        );
      }
      setImages(payload.data as ProjectImageWithAsset[]);
      toast({
        variant: "success",
        title: "Gallery order saved",
      });
    } catch (err) {
      setImages(previous);
      toast({
        variant: "error",
        title: "Reorder failed",
        description:
          err instanceof Error ? err.message : "Could not save gallery order.",
      });
    } finally {
      setBusy(false);
    }
  };

  const handleRemove = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      const res = await fetch(
        `/api/admin/projects/${projectId}/images/${deleteTarget.id}`,
        { method: "DELETE" },
      );
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to remove gallery image.",
        );
      }
      setImages((prev) => prev.filter((img) => img.id !== deleteTarget.id));
      if (deleteTarget.is_cover) {
        onCoverSynced?.(null);
      }
      setDeleteTarget(null);
      toast({
        variant: "success",
        title: "Image removed from gallery",
        description: "The underlying media asset in Storage was preserved.",
      });
    } catch (err) {
      toast({
        variant: "error",
        title: "Remove failed",
        description:
          err instanceof Error ? err.message : "Could not remove image.",
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <FormSection
      title="Project Gallery"
      description="Manage ordered gallery images, alt text overrides, and captions. Removing an image here never deletes shared files from Storage."
      actions={
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={busy || availableAssets.length === 0}
          leadingIcon={<Plus className="h-4 w-4" />}
          onClick={() => setAddOpen(true)}
        >
          Add Gallery Image
        </Button>
      }
    >
      <div className="sm:col-span-2">
        {images.length === 0 ? (
          <EmptyState
            icon={<ImageIcon className="h-6 w-6" aria-hidden="true" />}
            title="No gallery images attached"
            description="Attach approved public images to build this project's ordered gallery."
          />
        ) : (
          <ul className="flex flex-col gap-3">
            {images.map((item, index) => (
              <li
                key={item.id}
                className="flex flex-col gap-4 rounded-card border border-subtle bg-cream/40 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-input border border-subtle bg-surface-white">
                    {item.media_asset?.public_url ? (
                      <Image
                        src={item.media_asset.public_url}
                        alt={
                          item.alt_text_override ||
                          item.media_asset.alt_text ||
                          item.media_asset.file_name
                        }
                        fill
                        sizes="112px"
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-text-secondary">
                        <ImageIcon className="h-5 w-5" aria-hidden="true" />
                      </div>
                    )}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-button bg-surface-white px-2 py-0.5 text-xs font-medium text-text-secondary tabular-nums">
                        #{index + 1}
                      </span>
                      <p className="truncate text-supporting font-medium text-forest">
                        {item.media_asset?.file_name ?? "Media asset"}
                      </p>
                      {item.is_cover ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-success-surface px-2 py-0.5 text-xs font-medium text-success">
                          <Star className="h-3 w-3" aria-hidden="true" />
                          Cover
                        </span>
                      ) : null}
                    </div>
                    <p className="text-xs text-text-secondary">
                      Alt text:{" "}
                      {item.alt_text_override ||
                        item.media_asset?.alt_text ||
                        "Not set"}
                    </p>
                    {item.caption ? (
                      <p className="text-xs text-text-secondary">
                        Caption: {item.caption}
                      </p>
                    ) : null}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5 sm:justify-end">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || index === 0}
                    aria-label="Move image up"
                    leadingIcon={<ArrowUp className="h-4 w-4" />}
                    onClick={() => void handleMove(index, -1)}
                  >
                    Up
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy || index === images.length - 1}
                    aria-label="Move image down"
                    leadingIcon={<ArrowDown className="h-4 w-4" />}
                    onClick={() => void handleMove(index, 1)}
                  >
                    Down
                  </Button>
                  {!item.is_cover ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={busy}
                      leadingIcon={<Star className="h-4 w-4" />}
                      onClick={() => void handleSetCover(item)}
                    >
                      Set Cover
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    leadingIcon={<Pencil className="h-4 w-4" />}
                    onClick={() => openEditDialog(item)}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={busy}
                    className="text-error hover:bg-error-surface hover:text-error"
                    leadingIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => setDeleteTarget(item)}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <AddGalleryImageDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        availableAssets={availableAssets}
        mediaId={newMediaId}
        setMediaId={setNewMediaId}
        alt={newAlt}
        setAlt={setNewAlt}
        caption={newCaption}
        setCaption={setNewCaption}
        isCover={newIsCover}
        setIsCover={setNewIsCover}
        busy={busy}
        onAdd={() => void handleAddImage()}
      />

      <EditGalleryImageDialog
        target={editTarget}
        onClose={() => setEditTarget(null)}
        alt={editAlt}
        setAlt={setEditAlt}
        caption={editCaption}
        setCaption={setEditCaption}
        isCover={editIsCover}
        setIsCover={setEditIsCover}
        busy={busy}
        onSave={() => void handleSaveEdit()}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Remove image from gallery?"
        description="This only unlinks the image from this project gallery. The shared media asset remains safely in Supabase Storage."
        confirmLabel="Remove"
        variant="danger"
        loading={busy}
        onConfirm={() => void handleRemove()}
      />
    </FormSection>
  );
}
