"use client";

import {
  Archive,
  CheckCircle2,
  ExternalLink,
  FileEdit,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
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
import { Pagination } from "@/components/admin/pagination";
import { SearchInput } from "@/components/admin/search-input";
import { StatusBadge } from "@/components/admin/status-badge";
import { TableToolbar } from "@/components/admin/table-toolbar";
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
import type {
  GoogleReviewsSyncResult,
  ReviewListResult,
  ReviewRow,
} from "@/services/admin-reviews.service";
import {
  GoogleSyncBanner,
  type GooglePlaceSummaryView,
} from "./google-sync-banner";
import {
  EMPTY_REVIEW_FORM,
  ReviewEditorDialog,
  type ReviewFormState,
} from "./review-editor-dialog";

export type { GooglePlaceSummaryView };

export interface AdminReviewsViewProps {
  initialData: ReviewListResult;
  googleSyncConfigured: boolean;
  initialGooglePlaceSummary: GooglePlaceSummaryView | null;
  initialGooglePlaceError: string | null;
}

export function AdminReviewsView({
  initialData,
  googleSyncConfigured,
  initialGooglePlaceSummary,
  initialGooglePlaceError,
}: AdminReviewsViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<ReviewListResult>(initialData);
  const [googleSummary, setGoogleSummary] =
    useState<GooglePlaceSummaryView | null>(initialGooglePlaceSummary);
  const [googleError, setGoogleError] = useState<string | null>(
    initialGooglePlaceError,
  );
  const [isSyncingGoogle, setIsSyncingGoogle] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [verifiedFilter, setVerifiedFilter] = useState<string>("");
  const [page, setPage] = useState(initialData.pagination.page);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingReview, setEditingReview] = useState<ReviewRow | null>(null);
  const [form, setForm] = useState<ReviewFormState>(EMPTY_REVIEW_FORM);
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
      params.set("pageSize", "10");
      params.set("sortBy", "display_order");
      params.set("sortOrder", "asc");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (statusFilter) params.set("status", statusFilter);
      if (verifiedFilter) params.set("is_verified", verifiedFilter);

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
  }, [page, debouncedSearch, statusFilter, verifiedFilter]);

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
        params.set("pageSize", "10");
        params.set("sortBy", "display_order");
        params.set("sortOrder", "asc");
        if (debouncedSearch) params.set("search", debouncedSearch);
        if (statusFilter) params.set("status", statusFilter);
        if (verifiedFilter) params.set("is_verified", verifiedFilter);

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
  }, [page, debouncedSearch, statusFilter, verifiedFilter]);

  function openCreateDialog() {
    const nextOrder =
      data.items.length > 0
        ? Math.max(...data.items.map((item) => item.display_order)) + 1
        : 0;
    setEditingReview(null);
    setForm({ ...EMPTY_REVIEW_FORM, display_order: String(nextOrder) });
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

    if (form.is_verified && !form.source_url.trim()) {
      setFormError(
        "A valid source URL is required before marking a review as verified.",
      );
      return;
    }

    if (
      form.status === "published" &&
      (!form.is_verified || !form.source_url.trim())
    ) {
      setFormError(
        "Only verified reviews with a valid source URL can be published.",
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
      is_placeholder: false,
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

  async function handleSyncGoogle() {
    setIsSyncingGoogle(true);
    setGoogleError(null);
    try {
      const response = await fetch("/api/admin/reviews/sync-google", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const result = (await response.json().catch(() => null)) as
        | { ok: true; data: GoogleReviewsSyncResult }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to sync reviews from Google.",
        );
      }

      const syncData = result.data;
      setGoogleSummary((prev) => ({
        displayName: prev?.displayName ?? null,
        rating: syncData.placeRating,
        userRatingCount: syncData.placeReviewCount,
        googleMapsUri: syncData.googleMapsUrl,
      }));

      toast({
        variant: "success",
        title: "Google reviews synced",
        description: `Fetched ${syncData.fetched}: ${syncData.inserted} added, ${syncData.updated} updated, ${syncData.skipped} unchanged.`,
      });
      await fetchReviews();
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to sync reviews from Google.";
      setGoogleError(message);
      toast({
        variant: "error",
        title: "Google sync failed",
        description: message,
      });
    } finally {
      setIsSyncingGoogle(false);
    }
  }

  async function handleQuickStatus(
    review: ReviewRow,
    nextStatus: "draft" | "published" | "archived",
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
          nextStatus === "published"
            ? "Review published"
            : nextStatus === "archived"
              ? "Review archived"
              : "Review restored",
        description:
          nextStatus === "published"
            ? "This verified review is now live on the website."
            : nextStatus === "archived"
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
      className: "w-56 text-right whitespace-nowrap",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          {row.status === "draft" &&
            row.is_verified &&
            !row.is_placeholder &&
            Boolean(row.source_url) && (
              <button
                type="button"
                aria-label={`Publish review from ${row.reviewer_name}`}
                onClick={() => void handleQuickStatus(row, "published")}
                className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-success-surface text-success transition-colors hover:opacity-90"
                title="Publish verified review"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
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
              loading={isSyncingGoogle}
              disabled={!googleSyncConfigured || isSyncingGoogle}
              leadingIcon={<RefreshCw className="h-4 w-4" aria-hidden="true" />}
              onClick={() => void handleSyncGoogle()}
            >
              Sync from Google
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
          description={`${data.counts.archived} archived`}
        />
      </div>

      <GoogleSyncBanner
        googleSyncConfigured={googleSyncConfigured}
        googleSummary={googleSummary}
        googleError={googleError}
      />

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
            <Select
              value={statusFilter || "all"}
              onValueChange={(value) => {
                setStatusFilter(value === "all" ? "" : value);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter by publication status"
                className="h-11 w-36 text-supporting"
              >
                <SelectValue placeholder="All statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All statuses</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
            <Select
              value={verifiedFilter || "all"}
              onValueChange={(value) => {
                setVerifiedFilter(value === "all" ? "" : value);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter by verification status"
                className="h-11 w-40 text-supporting"
              >
                <SelectValue placeholder="All verification" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All verification</SelectItem>
                  <SelectItem value="true">Verified only</SelectItem>
                  <SelectItem value="false">Unverified only</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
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

      <ReviewEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        editingReview={editingReview}
        form={form}
        setForm={setForm}
        formError={formError}
        isSaving={isSaving}
        onSubmit={(event) => void handleSave(event)}
      />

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
