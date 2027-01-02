"use client";

import {
  AlertTriangle,
  Archive,
  ArchiveRestore,
  ArrowLeft,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Info,
  Save,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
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
import { cn } from "@/lib/utils/cn";
import {
  calculateReadingTimeMinutes,
  countArticleWords,
  formatReadingTime,
} from "@/lib/utils/reading-time";
import type {
  BlogCategoryWithCount,
  BlogRow,
} from "@/services/admin-blogs.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";
import type { BlogContentBlock } from "@/types/content";
import type { Database } from "@/types/database";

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

type ContentStatus = Database["public"]["Enums"]["content_status"];

export interface AdminBlogFormProps {
  mode: "create" | "edit";
  initialBlog?: BlogRow;
  initialBlocks?: BlogContentBlock[];
  categories: readonly BlogCategoryWithCount[];
  mediaAssets: readonly MediaAssetOption[];
}

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

function slugifyTitle(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

function toDatetimeLocalValue(iso: string | null): string {
  if (!iso) return "";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${parsed.getFullYear()}-${pad(parsed.getMonth() + 1)}-${pad(parsed.getDate())}T${pad(parsed.getHours())}:${pad(parsed.getMinutes())}`;
}

interface BlogFormState {
  title: string;
  slug: string;
  category_id: string;
  excerpt: string;
  cover_image_id: string | null;
  hero_image_id: string | null;
  seo_title: string;
  seo_description: string;
  is_featured: boolean;
  is_placeholder: boolean;
  status: ContentStatus;
  published_at: string;
  content_blocks: BlogContentBlock[];
}

function buildInitialState(
  initialBlog: BlogRow | undefined,
  initialBlocks: BlogContentBlock[] | undefined,
  categories: readonly BlogCategoryWithCount[],
): BlogFormState {
  return {
    title: initialBlog?.title ?? "",
    slug: initialBlog?.slug ?? "",
    category_id: initialBlog?.category_id ?? categories[0]?.id ?? "",
    excerpt: initialBlog?.excerpt ?? "",
    cover_image_id: initialBlog?.cover_image_id ?? null,
    hero_image_id: initialBlog?.hero_image_id ?? null,
    seo_title: initialBlog?.seo_title ?? "",
    seo_description: initialBlog?.seo_description ?? "",
    is_featured: initialBlog?.is_featured ?? false,
    is_placeholder: initialBlog?.is_placeholder ?? true,
    status: initialBlog?.status ?? "draft",
    published_at: toDatetimeLocalValue(initialBlog?.published_at ?? null),
    content_blocks: initialBlocks ?? [],
  };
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
    JSON.stringify(buildInitialState(initialBlog, initialBlocks, categories)),
  );
  const [form, setForm] = useState<BlogFormState>(() =>
    buildInitialState(initialBlog, initialBlocks, categories),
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

  async function submitArticle(overrideStatus?: ContentStatus) {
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
          {/* Main editor column */}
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
                  className={INPUT_BASE}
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
                    className={INPUT_BASE}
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
                  className={INPUT_BASE}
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
                  className={INPUT_BASE}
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
                  className={INPUT_BASE}
                />
                <p className="mt-1 text-right text-xs text-text-secondary tabular-nums">
                  {form.seo_description.length}/320
                </p>
              </FormField>
            </FormSection>
          </div>

          {/* Sticky sidebar controls */}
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
                      updateField("status", value as ContentStatus)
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
                        <SelectItem value="draft">
                          Draft (Internal Only)
                        </SelectItem>
                        <SelectItem value="published">
                          Published (Live)
                        </SelectItem>
                        <SelectItem value="archived">
                          Archived (Hidden)
                        </SelectItem>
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
                      onChange={(e) =>
                        updateField("published_at", e.target.value)
                      }
                      className={cn(INPUT_BASE, "h-11 tabular-nums")}
                    />
                  </div>
                </FormField>
              </div>

              {/* Editorial toggles */}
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
                      Highlights this article in the homepage Blogs &amp;
                      Insights feature slot.
                    </span>
                  </span>
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      updateField("is_featured", e.target.checked)
                    }
                    className="mt-1 h-4 w-4 shrink-0 cursor-pointer accent-forest"
                  />
                </label>
              </div>

              {/* Auto-calculated reading metrics */}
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
                    <span className="font-medium text-forest">
                      display_order
                    </span>{" "}
                    column on{" "}
                    <span className="font-medium text-forest">blogs</span>
                    ).
                  </p>
                </div>
              </div>

              {/* Action buttons */}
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
                      onClick={() => setConfirmPublishOpen(true)}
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
                    onClick={() => {
                      void submitArticle(
                        form.status === "archived" ? "draft" : "archived",
                      );
                    }}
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
                  onClick={() => setConfirmDeleteOpen(true)}
                  className="w-full border-error text-error hover:bg-error-surface"
                >
                  Delete Article Permanently
                </Button>
              </FormSection>
            ) : null}
          </aside>
        </div>
      </EditModeFieldset>

      {/* Confirm Publish */}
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

      {/* Confirm Delete */}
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
