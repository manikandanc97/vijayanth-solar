"use client";

import { AlertTriangle, ArrowLeft, CheckCircle2, Sparkles } from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  EditModeActions,
  EditModeFieldset,
} from "@/components/admin/edit-mode-controls";
import { FormField } from "@/components/admin/form-field";
import { FormSection } from "@/components/admin/form-section";
import { LoadingSkeleton } from "@/components/admin/loading-skeleton";
import { StatusBadge } from "@/components/admin/status-badge";
import { useAdminToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  calculateReadingTimeMinutes,
  countArticleWords,
  formatReadingTime,
} from "@/lib/utils/reading-time";
import type {
  BlogCategoryWithCount,
  BlogRow,
} from "@/services/admin-blogs/shared";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { BlogContentBlock } from "@/types/content";
import { BlogFormSidebar } from "./blog-form-sidebar";
import {
  BLOG_INPUT_BASE,
  buildInitialBlogState,
  slugifyTitle,
  toDatetimeLocalValue,
  type BlogContentStatus,
  type BlogFormState,
} from "./blog-form-utils";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

const BlogContentBlockEditor = dynamic(
  () =>
    import("./blog-content-block-editor").then(
      (mod) => mod.BlogContentBlockEditor,
    ),
  {
    loading: () => <LoadingSkeleton className="h-64 w-full rounded-card" />,
  },
);

export interface AdminBlogFormProps {
  mode: "create" | "edit";
  initialBlog?: BlogRow;
  initialBlocks?: BlogContentBlock[];
  categories: readonly BlogCategoryWithCount[];
  mediaAssets: readonly MediaAssetOption[];
}

export function AdminBlogForm({
  mode,
  initialBlog,
  initialBlocks,
  categories,
  mediaAssets,
}: AdminBlogFormProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  const [savedSnapshot, setSavedSnapshot] = useState<string>(() =>
    JSON.stringify(
      buildInitialBlogState(initialBlog, initialBlocks, categories),
    ),
  );
  const [form, setForm] = useState<BlogFormState>(() =>
    buildInitialBlogState(initialBlog, initialBlocks, categories),
  );
  const [slugTouched, setSlugTouched] = useState(mode === "edit");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(mode === "create");
  const [isSaving, setIsSaving] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [confirmPublishOpen, setConfirmPublishOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const isDirty = useMemo(
    () => JSON.stringify(form) !== savedSnapshot,
    [form, savedSnapshot],
  );

  const wordCount = useMemo(
    () => countArticleWords(form.content_blocks),
    [form.content_blocks],
  );
  const readingTimeMinutes = useMemo(
    () => calculateReadingTimeMinutes(form.content_blocks),
    [form.content_blocks],
  );

  const coverAsset = useMemo(
    () => mediaAssets.find((a) => a.id === form.cover_image_id) ?? null,
    [mediaAssets, form.cover_image_id],
  );
  const heroAsset = useMemo(
    () => mediaAssets.find((a) => a.id === form.hero_image_id) ?? null,
    [mediaAssets, form.hero_image_id],
  );

  const publishedSlugChanged =
    mode === "edit" &&
    initialBlog?.status === "published" &&
    form.slug.trim() !== initialBlog.slug;

  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  function updateField<K extends keyof BlogFormState>(
    key: K,
    value: BlogFormState[K],
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setFieldErrors((prev) => {
      if (!(key in prev)) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  }

  function handleTitleChange(title: string) {
    setForm((prev) => ({
      ...prev,
      title,
      slug: slugTouched ? prev.slug : slugifyTitle(title),
    }));
    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next.title;
      if (!slugTouched) delete next.slug;
      return next;
    });
  }

  async function submitArticle(overrideStatus?: BlogContentStatus) {
    setFormError(null);
    setFieldErrors({});
    const targetStatus = overrideStatus ?? form.status;

    if (targetStatus === "published" && form.content_blocks.length === 0) {
      setFormError("Add at least one content block before publishing.");
      setFieldErrors({
        content_blocks: "Add at least one content block before publishing.",
      });
      return;
    }

    setIsSaving(true);

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      category_id: form.category_id,
      excerpt: form.excerpt.trim(),
      cover_image_id: form.cover_image_id,
      hero_image_id: form.hero_image_id,
      seo_title: form.seo_title.trim() || null,
      seo_description: form.seo_description.trim() || null,
      is_featured: form.is_featured,
      is_placeholder: false,
      status: targetStatus,
      published_at: form.published_at
        ? new Date(form.published_at).toISOString()
        : null,
      content_blocks: form.content_blocks.map((block) =>
        block.type === "list"
          ? { type: "list" as const, items: block.items.map((i) => i.trim()) }
          : { type: block.type, text: block.text.trim() },
      ),
    };

    try {
      const url =
        mode === "create"
          ? "/api/admin/blogs"
          : `/api/admin/blogs/${initialBlog?.id ?? ""}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => null)) as
        | { ok: true; data: BlogRow }
        | {
            ok: false;
            error?: {
              message?: string;
              fieldErrors?: Record<string, string[]>;
            };
          }
        | null;

      if (!response.ok || !body || !body.ok) {
        const message =
          (body && !body.ok && body.error?.message) ||
          "Failed to save blog article.";
        setFormError(message);

        if (body && !body.ok && body.error?.fieldErrors) {
          const nextFieldErrors: Record<string, string> = {};
          for (const [key, messages] of Object.entries(
            body.error.fieldErrors,
          )) {
            if (messages[0]) {
              nextFieldErrors[key] = messages[0];
            }
          }
          setFieldErrors(nextFieldErrors);
        }

        toast({
          title: "Save failed",
          description: message,
          variant: "error",
        });
        return;
      }

      const nextState: BlogFormState = {
        ...form,
        status: body.data.status,
        published_at: toDatetimeLocalValue(body.data.published_at),
      };
      setForm(nextState);
      setSavedSnapshot(JSON.stringify(nextState));

      toast({
        title:
          mode === "create"
            ? targetStatus === "published"
              ? "Article published"
              : "Draft created"
            : targetStatus === "published"
              ? "Article published"
              : targetStatus === "archived"
                ? "Article archived"
                : "Changes saved",
        description: `"${body.data.title}" (${formatReadingTime(body.data.reading_time_minutes)}) saved successfully.`,
        variant: "success",
      });

      if (mode === "create") {
        router.replace(`/admin/blogs/${body.data.id}/edit`);
        router.refresh();
      } else {
        setIsEditing(false);
        router.refresh();
      }
    } catch {
      const message =
        "Unable to reach the server. Your unsaved changes are still in the editor.";
      setFormError(message);
      toast({
        title: "Connection error",
        description: message,
        variant: "error",
      });
    } finally {
      setIsSaving(false);
      setConfirmPublishOpen(false);
    }
  }

  async function handleDelete() {
    if (!initialBlog) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/blogs/${initialBlog.id}`, {
        method: "DELETE",
      });
      const body = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !body || !body.ok) {
        throw new Error(
          (body && !body.ok && body.error?.message) ||
            "Failed to delete article.",
        );
      }

      toast({
        title: "Article deleted",
        description: `"${initialBlog.title}" was deleted. Shared media assets were preserved.`,
        variant: "success",
      });
      router.replace("/admin/blogs");
      router.refresh();
    } catch (err) {
      toast({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete article.",
        variant: "error",
      });
    } finally {
      setIsDeleting(false);
      setConfirmDeleteOpen(false);
    }
  }

  const noCategoriesAvailable = categories.length === 0;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submitArticle();
      }}
      className="flex flex-col gap-6 pb-10"
    >
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Blogs & Insights", href: "/admin/blogs" },
          {
            label:
              mode === "create"
                ? "New Article"
                : initialBlog?.title || "Edit Article",
          },
        ]}
        title={mode === "create" ? "Create Blog Article" : "Edit Blog Article"}
        description={
          mode === "create"
            ? "Draft a new renewable energy insight using structured content blocks."
            : "Update article copy, structured content blocks, media, and publication settings."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={form.status} />
            {isDirty ? (
              <span className="inline-flex items-center rounded-full bg-warning-surface px-2.5 py-1 text-xs font-medium text-warning">
                Unsaved changes
              </span>
            ) : mode === "edit" ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-success-surface px-2.5 py-1 text-xs font-medium text-success">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Saved</span>
              </span>
            ) : null}
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/blogs">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Blogs</span>
              </Link>
            </Button>
            {mode === "edit" ? (
              <EditModeActions
                isEditing={isEditing}
                isDirty={isDirty}
                isSaving={isSaving}
                saveLabel="Save Changes"
                saveButtonType="submit"
                onEdit={() => setIsEditing(true)}
                onCancel={() => {
                  setForm(JSON.parse(savedSnapshot) as BlogFormState);
                  setFieldErrors({});
                  setFormError(null);
                  setIsEditing(false);
                }}
              />
            ) : null}
          </div>
        }
      />

      {noCategoriesAvailable ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-card border border-warning bg-warning-surface p-4 text-supporting text-forest sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
            <p>Create at least one blog category before saving an article.</p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/blogs/categories">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Create Category</span>
            </Link>
          </Button>
        </div>
      ) : null}

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-card border border-error bg-error-surface p-4 text-supporting text-error"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <p>{formError}</p>
        </div>
      ) : null}

      <EditModeFieldset isEditing={isEditing}>
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          <div className="flex min-w-0 flex-col gap-6 xl:col-span-2">
            <FormSection
              title="Article Details"
              description="Core editorial identity shown on the Blogs listing page and article hero."
            >
              <FormField
                id="blog-title"
                label="Article Title"
                required
                error={fieldErrors.title}
              >
                <input
                  id="blog-title"
                  type="text"
                  required
                  maxLength={200}
                  value={form.title}
                  placeholder="e.g. The Future of Solar Power in India"
                  onChange={(e) => handleTitleChange(e.target.value)}
                  className={BLOG_INPUT_BASE}
                />
              </FormField>

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <FormField
                  id="blog-slug"
                  label="URL Slug"
                  required
                  hint="Used in /blogs/[slug]. Lowercase letters, numbers, and hyphens only."
                  error={fieldErrors.slug}
                >
                  <input
                    id="blog-slug"
                    type="text"
                    required
                    maxLength={120}
                    value={form.slug}
                    placeholder="future-of-solar-power-in-india"
                    onChange={(e) => {
                      setSlugTouched(true);
                      updateField("slug", e.target.value.toLowerCase());
                    }}
                    className={BLOG_INPUT_BASE}
                  />
                </FormField>

                <FormField
                  id="blog-category"
                  label="Category"
                  required
                  error={fieldErrors.category_id}
                >
                  <Select
                    value={form.category_id || undefined}
                    onValueChange={(value) => updateField("category_id", value)}
                  >
                    <SelectTrigger
                      id="blog-category"
                      className="h-11 text-supporting"
                      aria-invalid={Boolean(fieldErrors.category_id)}
                    >
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectGroup>
                        {categories.map((cat) => (
                          <SelectItem key={cat.id} value={cat.id}>
                            {cat.name}
                            {cat.is_visible ? "" : " (Hidden)"}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    </SelectContent>
                  </Select>
                </FormField>
              </div>

              {publishedSlugChanged ? (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-input border border-warning bg-warning-surface p-3 text-xs text-forest"
                >
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                  <p>
                    You are changing the URL slug of a published article (from{" "}
                    <span className="font-semibold">
                      /blogs/{initialBlog?.slug}
                    </span>{" "}
                    to <span className="font-semibold">/blogs/{form.slug}</span>
                    ). Existing external links to the old URL will need a
                    redirect once public reads switch to Supabase. This slug
                    change will be recorded in the audit log.
                  </p>
                </div>
              ) : null}

              <FormField
                id="blog-excerpt"
                label="Excerpt"
                hint="Concise summary shown on blog cards and used as a fallback meta description."
                error={fieldErrors.excerpt}
              >
                <textarea
                  id="blog-excerpt"
                  rows={3}
                  maxLength={600}
                  value={form.excerpt}
                  placeholder="Write a concise 1–2 sentence overview of this article..."
                  onChange={(e) => updateField("excerpt", e.target.value)}
                  className={BLOG_INPUT_BASE}
                />
                <p className="mt-1 text-right text-xs text-text-secondary tabular-nums">
                  {form.excerpt.length}/600
                </p>
              </FormField>
            </FormSection>

            <FormSection
              title="Article Content"
              description="Compose structured content blocks matching the public article renderer. Reading time and Table of Contents are calculated automatically."
            >
              <BlogContentBlockEditor
                blocks={form.content_blocks}
                onChange={(nextBlocks) =>
                  updateField("content_blocks", nextBlocks)
                }
                error={fieldErrors.content_blocks}
              />
            </FormSection>

            <FormSection
              title="Cover & Hero Imagery"
              description="Select approved public raster assets. Alt text is read from the shared media library record to protect consistency across pages."
            >
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <MediaAssetPicker
                    id="blog-cover-image"
                    label="Cover Image (Card & Article Lead)"
                    description="Displayed on homepage insights, /blogs cards, and article header."
                    value={form.cover_image_id}
                    assets={mediaAssets}
                    previewAspect="og"
                    error={fieldErrors.cover_image_id}
                    onChange={(mediaId) =>
                      updateField("cover_image_id", mediaId)
                    }
                  />
                  {coverAsset ? (
                    <p className="rounded-input border border-subtle bg-cream/40 px-3 py-2 text-xs text-text-secondary">
                      <span className="font-semibold text-forest">
                        Alt text:
                      </span>{" "}
                      {coverAsset.alt_text || (
                        <span className="font-medium text-warning">
                          Missing alt text on this shared media asset.
                        </span>
                      )}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-col gap-2">
                  <MediaAssetPicker
                    id="blog-hero-image"
                    label="Hero Background Image"
                    description="Optional wide image for the article detail hero banner."
                    value={form.hero_image_id}
                    assets={mediaAssets}
                    previewAspect="og"
                    error={fieldErrors.hero_image_id}
                    onChange={(mediaId) =>
                      updateField("hero_image_id", mediaId)
                    }
                  />
                  {heroAsset ? (
                    <p className="rounded-input border border-subtle bg-cream/40 px-3 py-2 text-xs text-text-secondary">
                      <span className="font-semibold text-forest">
                        Alt text:
                      </span>{" "}
                      {heroAsset.alt_text || (
                        <span className="font-medium text-warning">
                          Missing alt text on this shared media asset.
                        </span>
                      )}
                    </p>
                  ) : null}
                </div>
              </div>
            </FormSection>

            <FormSection
              title="SEO Metadata"
              description="Optional search engine metadata overriding defaults for this article."
            >
              <FormField
                id="blog-seo-title"
                label="SEO Title"
                hint="Recommended: 50–60 characters."
                error={fieldErrors.seo_title}
              >
                <input
                  id="blog-seo-title"
                  type="text"
                  maxLength={120}
                  value={form.seo_title}
                  placeholder={form.title || "Article SEO title"}
                  onChange={(e) => updateField("seo_title", e.target.value)}
                  className={BLOG_INPUT_BASE}
                />
                <p className="mt-1 text-right text-xs text-text-secondary tabular-nums">
                  {form.seo_title.length}/120
                </p>
              </FormField>

              <FormField
                id="blog-seo-description"
                label="SEO Description"
                hint="Recommended: 140–160 characters."
                error={fieldErrors.seo_description}
              >
                <textarea
                  id="blog-seo-description"
                  rows={3}
                  maxLength={320}
                  value={form.seo_description}
                  placeholder={
                    form.excerpt || "Brief summary for search results"
                  }
                  onChange={(e) =>
                    updateField("seo_description", e.target.value)
                  }
                  className={BLOG_INPUT_BASE}
                />
                <p className="mt-1 text-right text-xs text-text-secondary tabular-nums">
                  {form.seo_description.length}/320
                </p>
              </FormField>
            </FormSection>
          </div>

          <BlogFormSidebar
            mode={mode}
            initialBlog={initialBlog}
            form={form}
            fieldErrors={fieldErrors}
            wordCount={wordCount}
            readingTimeMinutes={readingTimeMinutes}
            noCategoriesAvailable={noCategoriesAvailable}
            isSaving={isSaving}
            isDeleting={isDeleting}
            updateField={updateField}
            onOpenPublishConfirm={() => setConfirmPublishOpen(true)}
            onOpenDeleteConfirm={() => setConfirmDeleteOpen(true)}
            onSubmitStatus={(status) => void submitArticle(status)}
          />
        </div>
      </EditModeFieldset>

      <ConfirmDialog
        open={confirmPublishOpen}
        onOpenChange={setConfirmPublishOpen}
        title="Publish this article?"
        description="This marks the article as Published. Ensure all claims, headings, alt text, and excerpts have been reviewed."
        confirmLabel="Confirm & Publish"
        loading={isSaving}
        onConfirm={() => {
          void submitArticle("published");
        }}
      />

      <ConfirmDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        title="Delete article permanently?"
        description={`This will permanently remove "${initialBlog?.title ?? ""}". Shared media assets will remain intact. Consider archiving instead.`}
        confirmLabel="Delete Permanently"
        variant="danger"
        loading={isDeleting}
        onConfirm={() => {
          void handleDelete();
        }}
      />
    </form>
  );
}
