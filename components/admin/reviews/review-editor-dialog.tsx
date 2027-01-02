"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Save, X } from "lucide-react";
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
import type { ReviewRow } from "@/services/admin-reviews.service";

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

export interface ReviewFormState {
  reviewer_name: string;
  quote: string;
  rating: string;
  source_label: string;
  source_url: string;
  reviewed_at: string;
  display_order: string;
  is_verified: boolean;
  is_placeholder: boolean;
  is_visible: boolean;
  status: "draft" | "published" | "archived";
}

export const EMPTY_REVIEW_FORM: ReviewFormState = {
  reviewer_name: "",
  quote: "",
  rating: "",
  source_label: "Google Review",
  source_url: "",
  reviewed_at: "",
  display_order: "0",
  is_verified: false,
  is_placeholder: false,
  is_visible: true,
  status: "draft",
};

export function ReviewEditorDialog({
  open,
  onOpenChange,
  editingReview,
  form,
  setForm,
  formError,
  isSaving,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingReview: ReviewRow | null;
  form: ReviewFormState;
  setForm: Dispatch<SetStateAction<ReviewFormState>>;
  formError: string | null;
  isSaving: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="z-modal fixed inset-0 bg-dark/55 backdrop-blur-xs" />
        <DialogPrimitive.Content className="z-modal fixed top-1/2 left-1/2 max-h-screen w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-subtle bg-surface-white p-6 shadow-floating focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-subtle pb-4">
            <div>
              <DialogPrimitive.Title className="text-heading-3 font-display text-forest">
                {editingReview ? "Edit Review" : "Add Review"}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-supporting text-text-secondary">
                Only genuine, verified customer reviews with a source link may
                be published.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close review editor"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-button border border-subtle text-text-secondary transition-colors hover:bg-cream hover:text-forest"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <form onSubmit={onSubmit} className="mt-5 space-y-4">
            {formError && (
              <div
                role="alert"
                className="rounded-input border border-error/30 bg-error-surface px-4 py-3 text-supporting text-error"
              >
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="review-name" label="Reviewer name" required>
                <input
                  id="review-name"
                  type="text"
                  required
                  value={form.reviewer_name}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      reviewer_name: event.target.value,
                    }))
                  }
                  placeholder="Verified customer name"
                  className={INPUT_BASE}
                />
              </FormField>

              <FormField
                id="review-rating"
                label="Rating (1–5)"
                hint="Leave blank if unrated."
              >
                <Select
                  value={form.rating || "none"}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      rating: value === "none" ? "" : value,
                    }))
                  }
                >
                  <SelectTrigger
                    id="review-rating"
                    className="h-11 text-supporting"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="none">Not specified</SelectItem>
                      <SelectItem value="5">5 stars</SelectItem>
                      <SelectItem value="4">4 stars</SelectItem>
                      <SelectItem value="3">3 stars</SelectItem>
                      <SelectItem value="2">2 stars</SelectItem>
                      <SelectItem value="1">1 star</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <FormField id="review-quote" label="Review text" required>
              <textarea
                id="review-quote"
                required
                rows={4}
                value={form.quote}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    quote: event.target.value,
                  }))
                }
                placeholder="Verbatim customer testimonial"
                className={INPUT_BASE}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="review-source-label" label="Source label" required>
                <input
                  id="review-source-label"
                  type="text"
                  required
                  value={form.source_label}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      source_label: event.target.value,
                    }))
                  }
                  placeholder="Google Review"
                  className={INPUT_BASE}
                />
              </FormField>

              <FormField
                id="review-date"
                label="Review date"
                hint="YYYY-MM-DD (optional)"
              >
                <input
                  id="review-date"
                  type="date"
                  value={form.reviewed_at}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      reviewed_at: event.target.value,
                    }))
                  }
                  className={INPUT_BASE}
                />
              </FormField>
            </div>

            <FormField
              id="review-source-url"
              label="Source URL"
              hint="Required (http:// or https://) before verification or publishing."
            >
              <input
                id="review-source-url"
                type="url"
                value={form.source_url}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    source_url: event.target.value,
                  }))
                }
                placeholder="https://maps.google.com/..."
                className={INPUT_BASE}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="review-status" label="Publication status" required>
                <Select
                  value={form.status}
                  onValueChange={(value) =>
                    setForm((prev) => ({
                      ...prev,
                      status: value as "draft" | "published" | "archived",
                    }))
                  }
                >
                  <SelectTrigger
                    id="review-status"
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
              </FormField>

              <FormField id="review-order" label="Display order">
                <input
                  id="review-order"
                  type="number"
                  min={0}
                  step={1}
                  value={form.display_order}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      display_order: event.target.value,
                    }))
                  }
                  className={INPUT_BASE}
                />
              </FormField>
            </div>

            <div className="flex flex-col gap-2.5 rounded-input border border-subtle bg-cream px-4 py-3">
              <label className="flex cursor-pointer items-center gap-2.5 text-supporting text-forest">
                <input
                  type="checkbox"
                  checked={form.is_verified}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      is_verified: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-subtle accent-forest"
                />
                <span>Verified against source evidence</span>
              </label>
              <label className="flex cursor-pointer items-center gap-2.5 text-supporting text-forest">
                <input
                  type="checkbox"
                  checked={form.is_visible}
                  onChange={(event) =>
                    setForm((prev) => ({
                      ...prev,
                      is_visible: event.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-subtle accent-forest"
                />
                <span>Visible when published</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-subtle pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leadingIcon={<X className="h-4 w-4" aria-hidden="true" />}
                disabled={isSaving}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                leadingIcon={<Save className="h-4 w-4" aria-hidden="true" />}
                loading={isSaving}
              >
                {editingReview ? "Save Changes" : "Create Review"}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
