"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Check, Copy, Save, Trash2, X } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { FormField } from "@/components/admin/form-field";
import { LoadingSkeleton } from "@/components/admin/loading-skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";
import { formatBytes } from "@/lib/utils/format";
import type { MediaAssetWithUsage } from "@/services/admin-media/usage";

const MediaUploadDropzone = dynamic(
  () =>
    import("./media-upload-dropzone").then((mod) => mod.MediaUploadDropzone),
  {
    loading: () => <LoadingSkeleton className="h-44 w-full rounded-card" />,
  },
);

function formatMimeLabel(mime: string): string {
  return mime.replace("image/", "").toUpperCase();
}

export function MediaAssetDetailDialog({
  selectedAsset,
  onClose,
  editFileName,
  setEditFileName,
  editAltText,
  setEditAltText,
  editCaption,
  setEditCaption,
  editIllustrative,
  setEditIllustrative,
  isSaving,
  copiedId,
  onCopyUrl,
  onSaveMetadata,
  onRequestDelete,
  onReplaced,
  onDuplicate,
}: {
  selectedAsset: MediaAssetWithUsage | null;
  onClose: () => void;
  editFileName: string;
  setEditFileName: (value: string) => void;
  editAltText: string;
  setEditAltText: (value: string) => void;
  editCaption: string;
  setEditCaption: (value: string) => void;
  editIllustrative: boolean;
  setEditIllustrative: (value: boolean) => void;
  isSaving: boolean;
  copiedId: string | null;
  onCopyUrl: (asset: MediaAssetWithUsage) => void;
  onSaveMetadata: () => void;
  onRequestDelete: (asset: MediaAssetWithUsage) => void;
  onReplaced: (updated: MediaAssetWithUsage) => void;
  onDuplicate: (dupId: string | null, message: string) => void;
}) {
  return (
    <DialogPrimitive.Root
      open={Boolean(selectedAsset)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-mobile-menu w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
          {selectedAsset ? (
            <>
              <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4 sm:px-6">
                <div className="min-w-0 space-y-1">
                  <DialogPrimitive.Title className="truncate text-feature-title font-display text-forest">
                    {selectedAsset.file_name}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-xs text-text-secondary">
                    {formatMimeLabel(selectedAsset.mime_type)} ·{" "}
                    {formatBytes(selectedAsset.byte_size)}
                    {selectedAsset.width && selectedAsset.height
                      ? ` · ${selectedAsset.width} × ${selectedAsset.height}px`
                      : ""}
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close asset details"
                  className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary transition-colors duration-150 hover:bg-cream hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <div className="flex flex-col gap-4 lg:col-span-5">
                    <div className="relative aspect-video w-full overflow-hidden rounded-card border border-subtle bg-cream">
                      {selectedAsset.public_url ? (
                        <Image
                          src={selectedAsset.public_url}
                          alt={
                            selectedAsset.alt_text || selectedAsset.file_name
                          }
                          fill
                          sizes="(max-width: 1024px) 100vw, 380px"
                          className={cn(
                            selectedAsset.storage_path.startsWith("logos/")
                              ? "object-contain p-4"
                              : "object-cover",
                          )}
                        />
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leadingIcon={
                          copiedId === selectedAsset.id ? (
                            <Check className="h-4 w-4 text-success" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )
                        }
                        onClick={() => onCopyUrl(selectedAsset)}
                      >
                        {copiedId === selectedAsset.id
                          ? "Copied URL"
                          : "Copy Public URL"}
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={selectedAsset.usageCount > 0}
                        leadingIcon={<Trash2 className="h-4 w-4" />}
                        onClick={() => onRequestDelete(selectedAsset)}
                        className={cn(
                          selectedAsset.usageCount === 0 &&
                            "border-error/40 text-error hover:bg-error-surface hover:text-error",
                        )}
                      >
                        Delete
                      </Button>
                    </div>

                    <div className="space-y-2 rounded-card border border-subtle bg-cream/40 p-3">
                      <p className="text-xs font-semibold text-forest">
                        Replace Image File
                      </p>
                      <p className="text-xs text-text-secondary">
                        Replaces the underlying file at a new unique path while
                        preserving all {selectedAsset.usageCount} content
                        reference(s).
                      </p>
                      <MediaUploadDropzone
                        compact
                        multiple={false}
                        endpoint={`/api/admin/media/${selectedAsset.id}/replace`}
                        onUploaded={onReplaced}
                        onDuplicate={onDuplicate}
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-5 lg:col-span-7">
                    <div className="flex flex-col gap-4 rounded-card border border-subtle bg-cream/30 p-4">
                      <h3 className="text-supporting font-semibold text-forest">
                        Image Metadata
                      </h3>

                      <FormField id="media-edit-filename" label="File Name">
                        <Input
                          id="media-edit-filename"
                          value={editFileName}
                          onChange={(e) => setEditFileName(e.target.value)}
                          className="bg-surface-white"
                        />
                      </FormField>

                      <FormField
                        id="media-edit-alt"
                        label="Alt Text"
                        hint="Describe the image clearly for accessibility and SEO."
                      >
                        <Textarea
                          id="media-edit-alt"
                          rows={2}
                          value={editAltText}
                          onChange={(e) => setEditAltText(e.target.value)}
                          className="bg-surface-white"
                        />
                      </FormField>

                      <FormField id="media-edit-caption" label="Caption">
                        <Input
                          id="media-edit-caption"
                          value={editCaption}
                          onChange={(e) => setEditCaption(e.target.value)}
                          placeholder="Optional caption"
                          className="bg-surface-white"
                        />
                      </FormField>

                      <label className="inline-flex cursor-pointer items-center gap-2 text-supporting text-forest">
                        <input
                          type="checkbox"
                          checked={editIllustrative}
                          onChange={(e) =>
                            setEditIllustrative(e.target.checked)
                          }
                          className="h-4 w-4 rounded border-subtle accent-forest"
                        />
                        <span>Mark as illustrative / stock photography</span>
                      </label>

                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="coral"
                          size="sm"
                          loading={isSaving}
                          leadingIcon={<Save className="h-4 w-4" />}
                          onClick={onSaveMetadata}
                        >
                          {isSaving ? "Saving..." : "Save Metadata"}
                        </Button>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 rounded-card border border-subtle bg-surface-white p-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-supporting font-semibold text-forest">
                          Usage References ({selectedAsset.usageCount})
                        </h3>
                        {selectedAsset.usageCount > 0 ? (
                          <span className="rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                            Delete Protected
                          </span>
                        ) : (
                          <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                            Unused
                          </span>
                        )}
                      </div>

                      {selectedAsset.usages.length === 0 ? (
                        <p className="text-xs text-text-secondary">
                          This image is not currently referenced by any page,
                          section, business, project, blog, or site setting.
                        </p>
                      ) : (
                        <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto">
                          {selectedAsset.usages.map((ref) => (
                            <li
                              key={`${ref.entity}-${ref.recordId}-${ref.field}`}
                              className="flex items-center justify-between gap-2 rounded-input border border-subtle bg-cream/40 px-3 py-2 text-xs"
                            >
                              <span className="min-w-0 truncate font-medium text-forest">
                                {ref.label}
                              </span>
                              <span className="shrink-0 rounded-full bg-surface-white px-2 py-0.5 text-xs text-text-secondary">
                                {ref.source === "jsonb" ? "JSONB" : "Field"}
                              </span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : null}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
