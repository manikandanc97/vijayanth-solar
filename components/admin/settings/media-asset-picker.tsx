"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Check,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";
import { MediaUploadDropzone } from "@/components/admin/media/media-upload-dropzone";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { MediaAssetOption } from "@/services/admin-settings.service";

export interface MediaAssetPickerProps {
  id: string;
  label: string;
  description?: string;
  value: string | null;
  assets: readonly MediaAssetOption[];
  previewSurface?: "light" | "dark";
  previewAspect?: "logo" | "og";
  error?: string;
  onChange: (mediaId: string | null) => void;
}

export function MediaAssetPicker({
  id,
  label,
  description,
  value,
  assets,
  previewSurface = "light",
  previewAspect = "logo",
  error,
  onChange,
}: MediaAssetPickerProps) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<"library" | "upload">("library");
  const [uploadedAssets, setUploadedAssets] = useState<MediaAssetOption[]>([]);

  const localAssets = useMemo(() => {
    const merged = new Map<string, MediaAssetOption>();
    for (const item of uploadedAssets) merged.set(item.id, item);
    for (const item of assets) {
      if (!merged.has(item.id)) merged.set(item.id, item);
    }
    return Array.from(merged.values());
  }, [assets, uploadedAssets]);

  const selected = localAssets.find((asset) => asset.id === value) ?? null;

  return (
    <div className="flex flex-col gap-3 rounded-card border border-subtle bg-cream/40 p-4">
      <div className="space-y-1">
        <p
          id={`${id}-label`}
          className="text-supporting font-semibold text-forest"
        >
          {label}
        </p>
        {description ? (
          <p className="text-xs text-text-secondary">{description}</p>
        ) : null}
      </div>

      {/* Preview box */}
      <div
        className={cn(
          "relative flex items-center justify-center overflow-hidden rounded-input border border-subtle p-4",
          previewSurface === "dark" ? "bg-forest" : "bg-surface-white",
          previewAspect === "og" ? "aspect-video w-full" : "h-36 w-full",
        )}
      >
        {selected?.public_url ? (
          <div className="relative h-full w-full">
            <Image
              src={selected.public_url}
              alt={selected.alt_text || selected.file_name}
              fill
              sizes="(max-width: 768px) 100vw, 420px"
              className={cn(
                previewAspect === "og" ? "object-cover" : "object-contain",
              )}
            />
          </div>
        ) : (
          <div
            className={cn(
              "flex flex-col items-center gap-2 text-center",
              previewSurface === "dark"
                ? "text-text-inverse-muted"
                : "text-text-secondary",
            )}
          >
            <ImageIcon className="h-6 w-6" aria-hidden="true" />
            <span className="text-xs">No asset selected</span>
          </div>
        )}
      </div>

      {/* Selected metadata */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
        <span className="min-w-0 truncate font-medium text-forest">
          {selected ? selected.file_name : "Unassigned"}
        </span>
        {selected?.is_illustrative ? (
          <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
            Illustrative
          </span>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-2">
        <DialogPrimitive.Root
          open={open}
          onOpenChange={(nextOpen) => {
            setOpen(nextOpen);
            if (!nextOpen) setTab("library");
          }}
        >
          <DialogPrimitive.Trigger asChild>
            <Button
              id={id}
              type="button"
              variant="outline"
              size="sm"
              aria-labelledby={`${id}-label ${id}`}
              leadingIcon={<ImageIcon className="h-4 w-4" />}
            >
              {selected ? "Change Image" : "Select Image"}
            </Button>
          </DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
            <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-mobile-menu w-full max-w-3xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
              <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4 sm:px-6">
                <div className="space-y-1">
                  <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                    Choose Media Asset
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-supporting text-text-secondary">
                    Select from existing approved public images or upload a new
                    image directly.
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close media picker"
                  className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary transition-colors duration-150 hover:bg-cream hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              {/* Tabs */}
              <div className="flex items-center gap-2 border-b border-subtle bg-cream/40 px-5 py-2.5 sm:px-6">
                <Button
                  type="button"
                  variant={tab === "library" ? "forest" : "outline"}
                  size="sm"
                  leadingIcon={<ImageIcon className="h-4 w-4" />}
                  onClick={() => setTab("library")}
                >
                  Library ({localAssets.length})
                </Button>
                <Button
                  type="button"
                  variant={tab === "upload" ? "coral" : "outline"}
                  size="sm"
                  leadingIcon={<UploadCloud className="h-4 w-4" />}
                  onClick={() => setTab("upload")}
                >
                  Upload New
                </Button>
              </div>

              <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                {tab === "upload" ? (
                  <MediaUploadDropzone
                    multiple={false}
                    onUploaded={(uploaded) => {
                      const option: MediaAssetOption = {
                        id: uploaded.id,
                        bucket_id: uploaded.bucket_id,
                        storage_path: uploaded.storage_path,
                        public_url: uploaded.public_url,
                        file_name: uploaded.file_name,
                        alt_text: uploaded.alt_text,
                        mime_type: uploaded.mime_type,
                        width: uploaded.width,
                        height: uploaded.height,
                        is_illustrative: uploaded.is_illustrative,
                        is_public: uploaded.is_public,
                      };
                      setUploadedAssets((prev) => [
                        option,
                        ...prev.filter((item) => item.id !== option.id),
                      ]);
                      onChange(uploaded.id);
                      setOpen(false);
                      setTab("library");
                    }}
                    onDuplicate={(duplicateAssetId) => {
                      if (duplicateAssetId) {
                        onChange(duplicateAssetId);
                        setOpen(false);
                        setTab("library");
                      }
                    }}
                  />
                ) : localAssets.length === 0 ? (
                  <p className="py-8 text-center text-supporting text-text-secondary">
                    No approved public image assets found in the media library.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {localAssets.map((asset) => {
                      const isSelected = asset.id === value;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => {
                            onChange(asset.id);
                            setOpen(false);
                          }}
                          className={cn(
                            "group flex flex-col overflow-hidden rounded-card border text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring",
                            isSelected
                              ? "border-forest bg-cream"
                              : "border-subtle bg-surface-white hover:border-forest/50 hover:bg-cream/40",
                          )}
                        >
                          <div
                            className={cn(
                              "relative aspect-video w-full overflow-hidden border-b border-subtle",
                              previewSurface === "dark" &&
                                asset.storage_path.startsWith("logos/")
                                ? "bg-forest"
                                : "bg-cream",
                            )}
                          >
                            {asset.public_url ? (
                              <Image
                                src={asset.public_url}
                                alt={asset.alt_text || asset.file_name}
                                fill
                                sizes="(max-width: 640px) 100vw, 240px"
                                className={cn(
                                  asset.storage_path.startsWith("logos/")
                                    ? "object-contain p-3"
                                    : "object-cover",
                                )}
                              />
                            ) : null}
                            {isSelected ? (
                              <span
                                aria-hidden="true"
                                className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-forest text-cream"
                              >
                                <Check className="h-3.5 w-3.5" />
                              </span>
                            ) : null}
                          </div>
                          <div className="flex flex-col gap-1 p-3">
                            <p className="truncate text-supporting font-medium text-forest">
                              {asset.file_name}
                            </p>
                            <div className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
                              {asset.width && asset.height ? (
                                <span>
                                  {asset.width}x{asset.height}
                                </span>
                              ) : null}
                              {asset.is_illustrative ? (
                                <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                                  Illustrative
                                </span>
                              ) : (
                                <span className="rounded-full bg-success-surface px-2 py-0.5 text-xs font-medium text-success">
                                  Brand Asset
                                </span>
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>

        {selected ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            leadingIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => onChange(null)}
            className="text-error hover:text-error"
          >
            Clear
          </Button>
        ) : null}
      </div>
    </div>
  );
}
