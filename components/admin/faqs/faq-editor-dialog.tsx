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
import { FAQ_SCOPES, type FaqScope } from "@/lib/validations/faqs";
import type { FaqListItem, FaqListResult } from "@/services/admin-faqs/queries";

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

export const SCOPE_LABELS: Record<FaqScope, string> = {
  global: "Global",
  home: "Home Page",
  "solar-plant": "Solar Plant",
  "wind-mill": "Wind Mill",
  "power-sales": "Power Sales",
  contact: "Contact Page",
};

export const BUSINESS_SCOPES: readonly FaqScope[] = [
  "solar-plant",
  "wind-mill",
  "power-sales",
];

export function isBusinessScope(scope: FaqScope): boolean {
  return BUSINESS_SCOPES.includes(scope);
}

export interface FaqFormState {
  scope: FaqScope;
  page_id: string;
  business_id: string;
  question: string;
  answer: string;
  display_order: string;
  is_visible: boolean;
  status: "draft" | "published" | "archived";
  is_placeholder: boolean;
}

export const EMPTY_FAQ_FORM: FaqFormState = {
  scope: "home",
  page_id: "",
  business_id: "",
  question: "",
  answer: "",
  display_order: "0",
  is_visible: true,
  status: "draft",
  is_placeholder: false,
};

export function FaqEditorDialog({
  open,
  onOpenChange,
  editingFaq,
  form,
  setForm,
  options,
  formError,
  isSaving,
  onScopeChange,
  onSubmit,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingFaq: FaqListItem | null;
  form: FaqFormState;
  setForm: Dispatch<SetStateAction<FaqFormState>>;
  options: FaqListResult["options"];
  formError: string | null;
  isSaving: boolean;
  onScopeChange: (nextScope: FaqScope) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) {
  const scopedPages = options.pages.filter((p) => p.slug === form.scope);
  const scopedBusinesses = options.businesses.filter(
    (b) => b.slug === form.scope,
  );

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="z-modal fixed inset-0 bg-dark/55 backdrop-blur-xs" />
        <DialogPrimitive.Content className="z-modal fixed top-1/2 left-1/2 max-h-screen w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-card border border-subtle bg-surface-white p-6 shadow-floating focus:outline-none">
          <div className="flex items-start justify-between gap-4 border-b border-subtle pb-4">
            <div>
              <DialogPrimitive.Title className="text-heading-3 font-display text-forest">
                {editingFaq ? "Edit FAQ" : "Add FAQ"}
              </DialogPrimitive.Title>
              <DialogPrimitive.Description className="mt-1 text-supporting text-text-secondary">
                Assign this FAQ to the page or business where it should appear.
              </DialogPrimitive.Description>
            </div>
            <DialogPrimitive.Close
              aria-label="Close FAQ editor"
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
              <FormField id="faq-scope" label="Scope" required>
                <Select
                  value={form.scope}
                  onValueChange={(value) => onScopeChange(value as FaqScope)}
                >
                  <SelectTrigger
                    id="faq-scope"
                    className="h-11 text-supporting"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      {FAQ_SCOPES.map((scope) => (
                        <SelectItem key={scope} value={scope}>
                          {SCOPE_LABELS[scope]}
                        </SelectItem>
                      ))}
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormField>

              <FormField
                id="faq-order"
                label="Display order"
                hint="Lower numbers appear first."
              >
                <input
                  id="faq-order"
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

            {form.scope !== "global" && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  id="faq-page"
                  label="Linked page"
                  hint="Optional — must match the selected scope."
                >
                  <Select
                    value={form.page_id || "none"}
                    onValueChange={(value) =>
                      setForm((prev) => ({
                        ...prev,
                        page_id: value === "none" ? "" : value,
                      }))
                    }
                  >
                    <SelectTrigger
                      id="faq-page"
                      className="h-11 text-supporting"
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        <SelectItem value="none">
                          No direct page link
                        </SelectItem>
                        {scopedPages.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.title} ({p.slug})
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormField>

                {isBusinessScope(form.scope) && (
                  <FormField
                    id="faq-business"
                    label="Linked business"
                    hint="Optional — must match the selected business scope."
                  >
                    <Select
                      value={form.business_id || "none"}
                      onValueChange={(value) =>
                        setForm((prev) => ({
                          ...prev,
                          business_id: value === "none" ? "" : value,
                        }))
                      }
                    >
                      <SelectTrigger
                        id="faq-business"
                        className="h-11 text-supporting"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectGroup>
                          <SelectItem value="none">
                            No direct business link
                          </SelectItem>
                          {scopedBusinesses.map((b) => (
                            <SelectItem key={b.id} value={b.id}>
                              {b.name} ({b.slug})
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      </SelectContent>
                    </Select>
                  </FormField>
                )}
              </div>
            )}

            <FormField id="faq-question" label="Question" required>
              <input
                id="faq-question"
                type="text"
                required
                value={form.question}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    question: event.target.value,
                  }))
                }
                placeholder="Enter a clear, customer-facing question"
                className={INPUT_BASE}
              />
            </FormField>

            <FormField id="faq-answer" label="Answer" required>
              <textarea
                id="faq-answer"
                required
                rows={5}
                value={form.answer}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    answer: event.target.value,
                  }))
                }
                placeholder="Write an accurate, verified answer"
                className={INPUT_BASE}
              />
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField id="faq-status" label="Publication status" required>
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
                    id="faq-status"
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

              <div className="flex flex-col justify-end gap-2.5 pb-1">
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
                {editingFaq ? "Save Changes" : "Create FAQ"}
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
