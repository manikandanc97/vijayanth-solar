"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Archive,
  CheckCircle2,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  Info,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AdminDataTable,
  type AdminDataTableColumn,
} from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { FormField } from "@/components/admin/form-field";
import { Pagination } from "@/components/admin/pagination";
import { SearchInput } from "@/components/admin/search-input";
import { StatusBadge } from "@/components/admin/status-badge";
import { TableToolbar } from "@/components/admin/table-toolbar";
import { useAdminToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import type {
  ReviewListResult,
  ReviewRow,
} from "@/services/admin-reviews.service";

export interface AdminReviewsViewProps {
  initialData: ReviewListResult;
}

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

interface ReviewFormState {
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

const EMPTY_FORM: ReviewFormState = {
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

export function AdminReviewsView({ initialData }: AdminReviewsViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<ReviewListResult>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("");
  const [placeholderFilter, setPlaceholderFilter] = useState<string>("");
  const [page, setPage] = useState(initialData.pagination.page);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewRow | null>(null);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<ReviewRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("pageSize", "15");
      params.set("sortBy", "display_order");
      params.set("sortOrder", "asc");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter) params.set("status", statusFilter);
      if (verifiedFilter) params.set("is_verified", verifiedFilter);
      if (placeholderFilter) params.set("is_placeholder", placeholderFilter);

      const response = await fetch(`/api/admin/reviews?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: ReviewListResult }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        throw new Error(
          (payload && !payload.ok && payload.error?.message) ||
            "Failed to load reviews.",
        );
      }

      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, statusFilter, verifiedFilter, placeholderFilter]);

  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        params.set("page", String(page));
        params.set("pageSize", "15");
        params.set("sortBy", "display_order");
        params.set("sortOrder", "asc");
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (statusFilter) params.set("status", statusFilter);
        if (verifiedFilter) params.set("is_verified", verifiedFilter);
        if (placeholderFilter) params.set("is_placeholder", placeholderFilter);

        const response = await fetch(
          `/api/admin/reviews?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
            signal: controller.signal,
          },
        );
        const payload = (await response.json().catch(() => null)) as
          | { ok: true; data: ReviewListResult }
          | { ok: false; error?: { message?: string } }
          | null;

        if (!response.ok || !payload || !payload.ok) {
          throw new Error(
            (payload && !payload.ok && payload.error?.message) ||
              "Failed to load reviews.",
          );
        }

        setData(payload.data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(
          err instanceof Error ? err.message : "Failed to load reviews.",
        );
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [page, debouncedSearch, statusFilter, verifiedFilter, placeholderFilter]);

  function openCreateDialog() {
    const nextOrder =
      data.items.length > 0
        ? Math.max(...data.items.map((item) => item.display_order)) + 1
        : 0;
    setEditingReview(null);
    setForm({ ...EMPTY_FORM, display_order: String(nextOrder) });
    setFormError(null);
    setEditorOpen(true);
  }

  function openEditDialog(review: ReviewRow) {
    setEditingReview(review);
    setForm({
      reviewer_name: review.reviewer_name,
      quote: review.quote,
      rating: review.rating === null ? "" : String(review.rating),
      source_label: review.source_label,
      source_url: review.source_url ?? "",
      reviewed_at: review.reviewed_at ?? "",
      display_order: String(review.display_order),
      is_verified: review.is_verified,
      is_placeholder: review.is_placeholder,
      is_visible: review.is_visible,
      status: review.status,
    });
    setFormError(null);
    setEditorOpen(true);
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsedOrder = Number.parseInt(form.display_order, 10);
    if (!Number.isFinite(parsedOrder) || parsedOrder < 0) {
      setFormError("Display order must be a non-negative whole number.");
      return;
    }

    const parsedRating =
      form.rating.trim() === "" ? null : Number.parseInt(form.rating, 10);
    if (
      parsedRating !== null &&
      (!Number.isFinite(parsedRating) || parsedRating < 1 || parsedRating > 5)
    ) {
      setFormError("Rating must be a whole number between 1 and 5.");
      return;
    }

    if (form.is_placeholder && form.is_verified) {
      setFormError("Placeholder reviews cannot be marked as verified.");
      return;
    }

    if (form.is_verified && !form.source_url.trim()) {
      setFormError(
        "A valid source URL is required before marking a review as verified.",
      );
      return;
    }

    if (
      form.status === "published" &&
      (form.is_placeholder || !form.is_verified || !form.source_url.trim())
    ) {
      setFormError(
        "Only verified non-placeholder reviews with a valid source URL can be published.",
      );
      return;
    }

    const payload = {
      reviewer_name: form.reviewer_name.trim(),
      quote: form.quote.trim(),
      rating: parsedRating,
      source_label: form.source_label.trim(),
      source_url: form.source_url.trim() || null,
      reviewed_at: form.reviewed_at.trim() || null,
      display_order: parsedOrder,
      is_verified: form.is_verified,
      is_placeholder: form.is_placeholder,
      is_visible: form.is_visible,
      status: form.status,
    };

    setIsSaving(true);
    try {
      const url = editingReview
        ? `/api/admin/reviews/${editingReview.id}`
        : "/api/admin/reviews";
      const method = editingReview ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to save review.",
        );
      }

      setEditorOpen(false);
      toast({
        variant: "success",
        title: editingReview ? "Review updated" : "Review created",
        description: editingReview
          ? "Changes have been saved to the database."
          : "The review record has been added.",
      });
      await fetchReviews();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Unable to save review.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleQuickStatus(
    review: ReviewRow,
    nextStatus: "draft" | "archived",
  ) {
    try {
      const response = await fetch(`/api/admin/reviews/${review.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to update review status.",
        );
      }

      toast({
        variant: "success",
        title:
          nextStatus === "archived" ? "Review archived" : "Review restored",
        description:
          nextStatus === "archived"
            ? "The review has been moved to archived."
            : "The review has been restored to draft.",
      });
      await fetchReviews();
    } catch (err) {
      toast({
        variant: "error",
        title: "Status update failed",
        description:
          err instanceof Error
            ? err.message
            : "Unable to update review status.",
      });
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/reviews/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to delete review.",
        );
      }

      toast({
        variant: "success",
        title: "Review deleted",
        description: "The review record has been permanently removed.",
      });
      setDeleteTarget(null);
      await fetchReviews();
    } catch (err) {
      toast({
        variant: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Unable to delete review.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const columns: AdminDataTableColumn<ReviewRow>[] = [
    {
      id: "reviewer",
      header: "Reviewer & Quote",
      className: "min-w-72",
      cell: (row) => (
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-forest">{row.reviewer_name}</p>
            {row.rating !== null && (
              <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2 py-0.5 text-xs font-medium text-forest tabular-nums">
                <Star
                  className="h-3 w-3 text-coral-accessible"
                  aria-hidden="true"
                />
                {row.rating}/5
              </span>
            )}
          </div>
          <p className="line-clamp-2 text-xs text-text-secondary">
            {row.quote}
          </p>
        </div>
      ),
    },
    {
      id: "source",
      header: "Source & Date",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-xs font-medium text-forest">{row.source_label}</p>
          {row.source_url ? (
            <a
              href={row.source_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs text-coral-accessible underline-offset-2 hover:underline"
            >
              <span>View source</span>
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
            </a>
          ) : (
            <p className="text-xs text-text-secondary">No source URL</p>
          )}
          {row.reviewed_at && (
            <p className="text-xs text-text-secondary tabular-nums">
              {row.reviewed_at}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "verification",
      header: "Status",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
          {row.is_verified ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-success-surface px-2 py-0.5 text-xs font-medium text-success">
              <ShieldCheck className="h-3 w-3" aria-hidden="true" />
              Verified
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-text-secondary">
              Unverified
            </span>
          )}
          {row.is_placeholder && (
            <span className="inline-flex items-center rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
              Placeholder
            </span>
          )}
          <span
            className="inline-flex items-center gap-1 text-xs text-text-secondary"
            title={row.is_visible ? "Visible when published" : "Hidden"}
          >
            {row.is_visible ? (
              <Eye className="h-3.5 w-3.5 text-success" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span className="sr-only">
              {row.is_visible ? "Visible" : "Hidden"}
            </span>
          </span>
        </div>
      ),
    },
    {
      id: "order",
      header: "Order",
      className: "w-16 whitespace-nowrap text-right",
      cell: (row) => (
        <span className="text-xs font-medium text-text-secondary tabular-nums">
          {row.display_order}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      className: "w-44 text-right whitespace-nowrap",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Pencil className="h-4 w-4" aria-hidden="true" />}
            onClick={() => openEditDialog(row)}
          >
            Edit
          </Button>
          {row.status !== "archived" ? (
            <button
              type="button"
              aria-label={`Archive review from ${row.reviewer_name}`}
              onClick={() => void handleQuickStatus(row, "archived")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-surface-white text-text-secondary transition-colors hover:bg-cream hover:text-forest"
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Restore review from ${row.reviewer_name} to draft`}
              onClick={() => void handleQuickStatus(row, "draft")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest transition-colors hover:bg-cream"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            aria-label={`Delete review from ${row.reviewer_name}`}
            onClick={() => setDeleteTarget(row)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-surface-white text-error transition-colors hover:bg-error-surface"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Reviews" },
        ]}
        title="Reviews"
        description="Manage curated customer testimonials. Source evidence and verification are required before publishing."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              leadingIcon={
                <RefreshCw
                  className={loading ? "h-4 w-4 animate-spin" : "h-4 w-4"}
                  aria-hidden="true"
                />
              }
              onClick={() => void fetchReviews()}
              disabled={loading}
            >
              Refresh
            </Button>
            <Button
              type="button"
              size="sm"
              leadingIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={openCreateDialog}
            >
              Add Review
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Managed Reviews"
          value={data.counts.total}
          icon={<Star className="h-5 w-5" aria-hidden="true" />}
          description="CMS records only (not Google aggregate)"
        />
        <AdminStatCard
          label="Verified"
          value={data.counts.verified}
          icon={<ShieldCheck className="h-5 w-5" aria-hidden="true" />}
          description="Backed by source evidence"
        />
        <AdminStatCard
          label="Published"
          value={data.counts.published}
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          description="Eligible for public display"
        />
        <AdminStatCard
          label="Draft"
          value={data.counts.draft}
          icon={<FileEdit className="h-5 w-5" aria-hidden="true" />}
          description={`${data.counts.placeholder} placeholder · ${data.counts.archived} archived`}
        />
      </div>

      <div
        role="note"
        className="flex items-start gap-3 rounded-card border border-subtle bg-cream px-4 py-3 text-supporting text-text-secondary"
      >
        <Info
          className="mt-0.5 h-4 w-4 shrink-0 text-forest"
          aria-hidden="true"
        />
        <div className="space-y-1 text-xs">
          <p className="font-medium text-forest">
            Managed testimonials vs. Google Business Profile rating
          </p>
          <p>
            Counts above reflect only curated records stored in Supabase. Live
            Google Business Profile aggregate ratings are not synced in this
            step. Note: the current <code>reviews</code> table does not include
            a reviewer image/avatar column.
          </p>
        </div>
      </div>

      <TableToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search reviewer, quote, or source..."
            label="Search reviews"
          />
        }
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by publication status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 py-2 text-supporting text-text-primary focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring"
            >
              <option value="">All statuses</option>
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
            <select
              aria-label="Filter by verification status"
              value={verifiedFilter}
              onChange={(event) => {
                setVerifiedFilter(event.target.value);
                setPage(1);
              }}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 py-2 text-supporting text-text-primary focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring"
            >
              <option value="">All verification</option>
              <option value="true">Verified only</option>
              <option value="false">Unverified only</option>
            </select>
            <select
              aria-label="Filter by placeholder status"
              value={placeholderFilter}
              onChange={(event) => {
                setPlaceholderFilter(event.target.value);
                setPage(1);
              }}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 py-2 text-supporting text-text-primary focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring"
            >
              <option value="">All types</option>
              <option value="true">Placeholders only</option>
              <option value="false">Non-placeholder</option>
            </select>
          </div>
        }
        resultCount={`${data.pagination.total} result${data.pagination.total === 1 ? "" : "s"}`}
      />

      <AdminDataTable
        caption="Managed customer reviews"
        columns={columns}
        data={data.items}
        getRowKey={(row) => row.id}
        loading={loading}
        error={error}
        onRetry={() => void fetchReviews()}
        emptyState={
          <EmptyState
            icon={<Star className="h-6 w-6" aria-hidden="true" />}
            title="No reviews match your filters"
            description="Add a verified customer review or clear your filters."
            action={
              <Button
                type="button"
                size="sm"
                leadingIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={openCreateDialog}
              >
                Add Review
              </Button>
            }
          />
        }
      />

      {data.pagination.totalPages > 1 && (
        <Pagination
          page={data.pagination.page}
          pageSize={data.pagination.pageSize}
          total={data.pagination.total}
          totalPages={data.pagination.totalPages}
          onPageChange={setPage}
        />
      )}

      <DialogPrimitive.Root open={editorOpen} onOpenChange={setEditorOpen}>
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

            <form onSubmit={handleSave} className="mt-5 space-y-4">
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
                  <select
                    id="review-rating"
                    value={form.rating}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        rating: event.target.value,
                      }))
                    }
                    className={INPUT_BASE}
                  >
                    <option value="">Not specified</option>
                    <option value="5">5 stars</option>
                    <option value="4">4 stars</option>
                    <option value="3">3 stars</option>
                    <option value="2">2 stars</option>
                    <option value="1">1 star</option>
                  </select>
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
                <FormField
                  id="review-source-label"
                  label="Source label"
                  required
                >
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
                <FormField
                  id="review-status"
                  label="Publication status"
                  required
                >
                  <select
                    id="review-status"
                    value={form.status}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        status: event.target.value as
                          "draft" | "published" | "archived",
                      }))
                    }
                    className={INPUT_BASE}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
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
                <label className="flex cursor-pointer items-center gap-2.5 text-supporting text-forest">
                  <input
                    type="checkbox"
                    checked={form.is_placeholder}
                    onChange={(event) =>
                      setForm((prev) => ({
                        ...prev,
                        is_placeholder: event.target.checked,
                      }))
                    }
                    className="h-4 w-4 rounded border-subtle accent-forest"
                  />
                  <span>
                    Flag as placeholder (blocks verification & publishing)
                  </span>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-subtle pt-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leadingIcon={<X className="h-4 w-4" aria-hidden="true" />}
                  disabled={isSaving}
                  onClick={() => setEditorOpen(false)}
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

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete review?"
        description={
          deleteTarget
            ? `Permanently delete the review from "${deleteTarget.reviewer_name}"? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete Review"
        variant="danger"
        loading={isDeleting}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  );
}
