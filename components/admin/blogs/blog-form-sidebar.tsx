"use client";

import {
  Archive,
  ArchiveRestore,
  CalendarClock,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Save,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { FormField } from "@/components/admin/form-field";
import { FormSection } from "@/components/admin/form-section";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";
import { formatReadingTime } from "@/lib/utils/reading-time";
import type { BlogRow } from "@/services/admin-blogs/shared";
import {
  BLOG_INPUT_BASE,
  type BlogContentStatus,
  type BlogFormState,
} from "./blog-form-utils";

export function BlogFormSidebar({
  mode,
  initialBlog,
  form,
  fieldErrors,
  wordCount,
  readingTimeMinutes,
  noCategoriesAvailable,
  isSaving,
  isDeleting,
  updateField,
  onOpenPublishConfirm,
  onOpenDeleteConfirm,
  onSubmitStatus,
}: {
  mode: "create" | "edit";
  initialBlog?: BlogRow;
  form: BlogFormState;
  fieldErrors: Record<string, string>;
  wordCount: number;
  readingTimeMinutes: number;
  noCategoriesAvailable: boolean;
  isSaving: boolean;
  isDeleting: boolean;
  updateField: <K extends keyof BlogFormState>(
    key: K,
    value: BlogFormState[K],
  ) => void;
  onOpenPublishConfirm: () => void;
  onOpenDeleteConfirm: () => void;
  onSubmitStatus: (status: BlogContentStatus) => void;
}) {
  return (
    <aside className="flex flex-col gap-6 xl:sticky xl:top-20 xl:self-start">
      <FormSection
        columns={1}
        title="Publication Controls"
        description="Review content carefully before switching status to Published."
        actions={<StatusBadge status={form.status} />}
        className="shadow-card"
      >
        <div className="flex flex-col gap-4">
          <FormField
            id="blog-status"
            label="Publication Status"
            error={fieldErrors.status}
          >
            <Select
              value={form.status}
              onValueChange={(value) =>
                updateField("status", value as BlogContentStatus)
              }
            >
              <SelectTrigger
                id="blog-status"
                className="h-11 w-full bg-surface-white text-supporting"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="draft">Draft (Internal Only)</SelectItem>
                  <SelectItem value="published">Published (Live)</SelectItem>
                  <SelectItem value="archived">Archived (Hidden)</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </FormField>

          <FormField
            id="blog-published-at"
            label="Publication Date"
            hint="Leave blank to auto-set when first published."
            error={fieldErrors.published_at}
          >
            <div className="relative">
              <input
                id="blog-published-at"
                type="datetime-local"
                value={form.published_at}
                onChange={(e) => updateField("published_at", e.target.value)}
                className={cn(BLOG_INPUT_BASE, "h-11 tabular-nums")}
              />
            </div>
          </FormField>
        </div>

        <div className="flex flex-col gap-2.5">
          <label
            className={cn(
              "flex cursor-pointer items-start gap-3 rounded-card border p-3.5 transition-colors duration-150",
              form.is_featured
                ? "border-forest/40 bg-success-surface/40"
                : "border-subtle bg-cream/40 hover:border-forest/30 hover:bg-cream/70",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-button transition-colors duration-150",
                form.is_featured
                  ? "bg-forest text-cream"
                  : "bg-muted text-forest",
              )}
            >
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="min-w-0 flex-1 space-y-0.5">
              <span className="block text-supporting font-semibold text-forest">
                Featured article
              </span>
              <span className="block text-xs leading-relaxed text-text-secondary">
                Highlights this article in the homepage Blogs &amp; Insights
                feature slot.
              </span>
            </span>
            <input
              type="checkbox"
              checked={form.is_featured}
              onChange={(e) => updateField("is_featured", e.target.checked)}
              className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-forest"
            />
          </label>
        </div>

        <div className="space-y-2.5">
          <div className="grid grid-cols-2 divide-x divide-subtle rounded-input border border-subtle bg-cream/50">
            <div className="flex items-center gap-2.5 px-3.5 py-3">
              <FileText
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-text-secondary"
              />
              <div className="min-w-0">
                <p className="text-xs text-text-secondary">Words</p>
                <p className="text-supporting font-semibold text-forest tabular-nums">
                  {wordCount}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5 px-3.5 py-3">
              <Clock
                aria-hidden="true"
                className="h-4 w-4 shrink-0 text-text-secondary"
              />
              <div className="min-w-0">
                <p className="text-xs text-text-secondary">Read time</p>
                <p className="text-supporting font-semibold text-forest tabular-nums">
                  {formatReadingTime(readingTimeMinutes)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-start gap-2 px-1 text-xs leading-relaxed text-text-secondary">
            <Info
              aria-hidden="true"
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-forest/70"
            />
            <p>
              Listings sort automatically by publication/update date and
              featured state (no{" "}
              <span className="font-medium text-forest">display_order</span>{" "}
              column on <span className="font-medium text-forest">blogs</span>).
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-2.5 border-t border-subtle pt-4">
          <Button
            type="submit"
            variant="outline"
            size="default"
            loading={isSaving}
            disabled={noCategoriesAvailable}
            leadingIcon={<Save className="h-4 w-4" />}
            className="w-full"
          >
            {mode === "create" ? "Save as Draft" : "Save Changes"}
          </Button>

          {form.status !== "published" ? (
            <div className="flex flex-col gap-1.5">
              <Button
                type="button"
                variant="coral"
                size="default"
                disabled={
                  isSaving ||
                  noCategoriesAvailable ||
                  form.content_blocks.length === 0
                }
                leadingIcon={<Send className="h-4 w-4" />}
                onClick={onOpenPublishConfirm}
                className="w-full"
              >
                Publish Article
              </Button>
              {!isSaving && form.content_blocks.length === 0 ? (
                <p className="flex items-center justify-center gap-1.5 text-center text-xs text-text-secondary">
                  <CalendarClock
                    aria-hidden="true"
                    className="h-3.5 w-3.5 shrink-0"
                  />
                  <span>Add at least one content block to publish</span>
                </p>
              ) : null}
            </div>
          ) : null}

          {mode === "edit" && initialBlog ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isSaving}
              leadingIcon={
                form.status === "archived" ? (
                  <ArchiveRestore className="h-4 w-4" />
                ) : (
                  <Archive className="h-4 w-4" />
                )
              }
              onClick={() =>
                onSubmitStatus(
                  form.status === "archived" ? "draft" : "archived",
                )
              }
              className="w-full"
            >
              {form.status === "archived"
                ? "Restore to Draft"
                : "Archive Article"}
            </Button>
          ) : null}

          {mode === "edit" && initialBlog?.slug ? (
            <Button asChild variant="link" size="sm" className="w-full">
              <Link href={`/blogs/${initialBlog.slug}`} target="_blank">
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
                <span>View Public Route</span>
              </Link>
            </Button>
          ) : null}
        </div>
      </FormSection>

      {mode === "edit" && initialBlog ? (
        <FormSection
          columns={1}
          title="Danger Zone"
          description="Prefer archiving over permanent deletion to preserve editorial history."
          className="border-error/25"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isDeleting || isSaving}
            leadingIcon={<Trash2 className="h-4 w-4" />}
            onClick={onOpenDeleteConfirm}
            className="w-full border-error text-error hover:bg-error-surface"
          >
            Delete Article Permanently
          </Button>
        </FormSection>
      ) : null}
    </aside>
  );
}
