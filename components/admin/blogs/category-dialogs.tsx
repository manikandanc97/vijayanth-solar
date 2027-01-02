"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { AlertTriangle, Save, Trash2, X } from "lucide-react";
import type { Dispatch, FormEvent, SetStateAction } from "react";
import { FormField } from "@/components/admin/form-field";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BlogCategoryWithCount } from "@/services/admin-blogs/shared";

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

export function slugifyCategoryName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  display_order: string;
  is_visible: boolean;
}

export const EMPTY_CATEGORY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  display_order: "0",
  is_visible: true,
};

export function CategoryEditorDialog({
  open,
  onOpenChange,
  editingCategory,
  form,
  setForm,
  slugTouched,
  setSlugTouched,
  formError,
  isSaving,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingCategory: BlogCategoryWithCount | null;
  form: CategoryFormState;
  setForm: Dispatch<SetStateAction<CategoryFormState>>;
  slugTouched: boolean;
  setSlugTouched: (touched: boolean) => void;
  formError: string | null;
  isSaving: boolean;
  onSubmit: (event: FormEvent) => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
          <form onSubmit={onSubmit}>
            <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
              <div className="space-y-1">
                <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                  {editingCategory ? "Edit Category" : "Create Category"}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-supporting text-text-secondary">
                  Category names and slugs must be unique.
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close
                aria-label="Close dialog"
                className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>

            <div className="flex flex-col gap-4 p-5">
              {formError ? (
                <p
                  role="alert"
                  className="rounded-input border border-error bg-error-surface p-3 text-xs font-medium text-error"
                >
                  {formError}
                </p>
              ) : null}

              <FormField id="cat-name" label="Category Name" required>
                <input
                  id="cat-name"
                  type="text"
                  required
                  maxLength={80}
                  value={form.name}
                  placeholder="e.g. Solar Energy"
                  onChange={(e) => {
                    const name = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      name,
                      slug: slugTouched ? prev.slug : slugifyCategoryName(name),
                    }));
                  }}
                  className={INPUT_BASE}
                />
              </FormField>

              <FormField
                id="cat-slug"
                label="Slug"
                required
                hint="Lowercase letters, numbers, and hyphens only."
              >
                <input
                  id="cat-slug"
                  type="text"
                  required
                  maxLength={80}
                  value={form.slug}
                  placeholder="solar-energy"
                  onChange={(e) => {
                    setSlugTouched(true);
                    setForm((prev) => ({
                      ...prev,
                      slug: e.target.value.toLowerCase(),
                    }));
                  }}
                  className={INPUT_BASE}
                />
              </FormField>

              <FormField id="cat-description" label="Description">
                <textarea
                  id="cat-description"
                  rows={2}
                  maxLength={400}
                  value={form.description}
                  placeholder="Optional short description for this topic..."
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className={INPUT_BASE}
                />
              </FormField>

              <div className="grid grid-cols-2 gap-4">
                <FormField id="cat-order" label="Display Order">
                  <input
                    id="cat-order"
                    type="number"
                    min={0}
                    max={1000}
                    value={form.display_order}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        display_order: e.target.value,
                      }))
                    }
                    className={INPUT_BASE}
                  />
                </FormField>

                <label className="mt-6 flex cursor-pointer items-center gap-2.5 text-supporting text-forest">
                  <input
                    type="checkbox"
                    checked={form.is_visible}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        is_visible: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Visible on site</span>
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-subtle px-5 py-4">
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
                type="submit"
                variant="coral"
                size="sm"
                loading={isSaving}
                leadingIcon={<Save className="h-4 w-4" />}
              >
                {editingCategory ? "Save Changes" : "Create Category"}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

export function CategoryDeleteDialog({
  deleteTarget,
  reassignOptions,
  reassignToId,
  setReassignToId,
  isDeleting,
  onClose,
  onConfirm,
}: {
  deleteTarget: BlogCategoryWithCount | null;
  reassignOptions: readonly BlogCategoryWithCount[];
  reassignToId: string;
  setReassignToId: (id: string) => void;
  isDeleting: boolean;
  onClose: () => void;
  onConfirm: () => void;
}) {
  return (
    <DialogPrimitive.Root
      open={Boolean(deleteTarget)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
        <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
            <div className="space-y-1">
              <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                Delete category?
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="text-supporting text-text-secondary">
                {deleteTarget
                  ? `Preparing to delete "${deleteTarget.name}".`
                  : ""}
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close dialog"
              className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <div className="flex flex-col gap-4 p-5">
            {deleteTarget && deleteTarget.article_count > 0 ? (
              reassignOptions.length > 0 ? (
                <>
                  <div className="flex items-start gap-2.5 rounded-input border border-warning bg-warning-surface p-3 text-xs text-forest">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                    <p>
                      <strong>{deleteTarget.article_count}</strong> article(s)
                      currently reference this category. Select a destination
                      category to safely reassign them before deletion.
                    </p>
                  </div>
                  <FormField
                    id="reassign-category"
                    label="Reassign Articles To"
                    required
                  >
                    <Select
                      value={reassignToId}
                      onValueChange={setReassignToId}
                    >
                      <SelectTrigger
                        id="reassign-category"
                        className="h-11 text-supporting"
                      >
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          {reassignOptions.map((cat) => (
                            <SelectItem key={cat.id} value={cat.id}>
                              {cat.name}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormField>
                </>
              ) : (
                <p className="rounded-input border border-error bg-error-surface p-3 text-xs text-error">
                  This is the only remaining category and is referenced by{" "}
                  {deleteTarget.article_count} article(s). Create another
                  category before deleting this one.
                </p>
              )
            ) : (
              <p className="text-supporting text-text-secondary">
                No articles reference this category. It can be deleted safely.
              </p>
            )}
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-subtle px-5 py-4">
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
              loading={isDeleting}
              disabled={
                Boolean(deleteTarget && deleteTarget.article_count > 0) &&
                reassignOptions.length === 0
              }
              leadingIcon={<Trash2 className="h-4 w-4" />}
              onClick={onConfirm}
            >
              {deleteTarget && deleteTarget.article_count > 0
                ? "Reassign & Delete"
                : "Delete Category"}
            </Button>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
