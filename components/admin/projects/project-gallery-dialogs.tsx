"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Pencil, Plus, X } from "lucide-react";
import { FormField } from "@/components/admin";
import { MediaAssetPicker } from "@/components/admin/settings/media-asset-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { ProjectImageWithAsset } from "@/services/admin-projects/shared";
import type { MediaAssetOption } from "@/services/admin-settings.service";

export function AddGalleryImageDialog({
  open,
  onOpenChange,
  availableAssets,
  mediaId,
  setMediaId,
  alt,
  setAlt,
  caption,
  setCaption,
  isCover,
  setIsCover,
  busy,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  availableAssets: readonly MediaAssetOption[];
  mediaId: string | null;
  setMediaId: (id: string | null) => void;
  alt: string;
  setAlt: (value: string) => void;
  caption: string;
  setCaption: (value: string) => void;
  isCover: boolean;
  setIsCover: (value: boolean) => void;
  busy: boolean;
  onAdd: () => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-mobile-menu w-full max-w-xl -translate-x-1/2 -translate-y-1/2 flex-col overflow-y-auto rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
            <div className="space-y-1">
              <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                Add Gallery Image
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-supporting text-text-secondary">
                Select an approved public image to attach to this project.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="flex flex-col gap-4 p-5">
            <MediaAssetPicker
              id="gallery-new-media"
              label="Gallery Image"
              value={mediaId}
              assets={availableAssets}
              previewAspect="og"
              onChange={setMediaId}
            />

            <FormField
              id="gallery-new-alt"
              label="Alt Text Override"
              hint="Optional. Overrides the media asset default alt text for this project."
            >
              <Input
                id="gallery-new-alt"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                maxLength={300}
                placeholder="Describe the project image for accessibility"
              />
            </FormField>

            <FormField id="gallery-new-caption" label="Caption">
              <Textarea
                id="gallery-new-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={400}
                rows={2}
                placeholder="Optional caption"
              />
            </FormField>

            <label className="flex items-center gap-2.5 text-supporting text-forest">
              <input
                type="checkbox"
                checked={isCover}
                onChange={(e) => setIsCover(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              Use as project cover image
            </label>

            <div className="flex justify-end gap-2 border-t border-subtle pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leadingIcon={<X className="h-4 w-4" />}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="coral"
                size="sm"
                loading={busy}
                leadingIcon={<Plus className="h-4 w-4" />}
                onClick={onAdd}
              >
                Add to Gallery
              </Button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function EditGalleryImageDialog({
  target,
  onClose,
  alt,
  setAlt,
  caption,
  setCaption,
  isCover,
  setIsCover,
  busy,
  onSave,
}: {
  target: ProjectImageWithAsset | null;
  onClose: () => void;
  alt: string;
  setAlt: (value: string) => void;
  caption: string;
  setCaption: (value: string) => void;
  isCover: boolean;
  setIsCover: (value: boolean) => void;
  busy: boolean;
  onSave: () => void;
}) {
  return (
    <DialogPrimitive.Root
      open={Boolean(target)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex w-full max-w-lg -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
            <div className="space-y-1">
              <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                Edit Gallery Image
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-supporting text-text-secondary">
                Update accessibility alt text, caption, or cover status.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="inline-flex min-h-touch min-w-touch items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="flex flex-col gap-4 p-5">
            <FormField id="gallery-edit-alt" label="Alt Text Override">
              <Input
                id="gallery-edit-alt"
                value={alt}
                onChange={(e) => setAlt(e.target.value)}
                maxLength={300}
              />
            </FormField>

            <FormField id="gallery-edit-caption" label="Caption">
              <Textarea
                id="gallery-edit-caption"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={400}
                rows={2}
              />
            </FormField>

            <label className="flex items-center gap-2.5 text-supporting text-forest">
              <input
                type="checkbox"
                checked={isCover}
                onChange={(e) => setIsCover(e.target.checked)}
                className="h-4 w-4 accent-forest"
              />
              Use as project cover image
            </label>

            <div className="flex justify-end gap-2 border-t border-subtle pt-4">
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
                loading={busy}
                leadingIcon={<Pencil className="h-4 w-4" />}
                onClick={onSave}
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
