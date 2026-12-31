"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  FileEdit,
  HelpCircle,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Save,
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
import { FAQ_SCOPES, type FaqScope } from "@/lib/validations/faqs";
import type { FaqListItem, FaqListResult } from "@/services/admin-faqs.service";

export interface AdminFaqsViewProps {
  initialData: FaqListResult;
}

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

const SCOPE_LABELS: Record<FaqScope, string> = {
  global: "Global",
  home: "Home Page",
  "solar-plant": "Solar Plant",
  "wind-mill": "Wind Mill",
  "power-sales": "Power Sales",
  contact: "Contact Page",
};

const BUSINESS_SCOPES: readonly FaqScope[] = [
  "solar-plant",
  "wind-mill",
  "power-sales",
];

interface FaqFormState {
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

const EMPTY_FORM: FaqFormState = {
  scope: "global",
  page_id: "",
  business_id: "",
  question: "",
  answer: "",
  display_order: "0",
  is_visible: true,
  status: "draft",
  is_placeholder: false,
};

function isBusinessScope(scope: FaqScope): boolean {
  return BUSINESS_SCOPES.includes(scope);
}

export function AdminFaqsView({ initialData }: AdminFaqsViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<FaqListResult>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [placeholderFilter, setPlaceholderFilter] = useState<string>("");
  const [page, setPage] = useState(initialData.pagination.page);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqListItem | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<FaqListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reorderingId, setReorderingId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchFaqs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      params.set("page", String(page));
      params.set("pageSize", "15");
      params.set("sortBy", "display_order");
      params.set("sortOrder", "asc");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (scopeFilter) params.set("scope", scopeFilter);
      if (statusFilter) params.set("status", statusFilter);
      if (placeholderFilter) params.set("is_placeholder", placeholderFilter);

      const response = await fetch(`/api/admin/faqs?${params.toString()}`, {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: FaqListResult }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        throw new Error(
          (payload && !payload.ok && payload.error?.message) ||
            "Failed to load FAQs.",
        );
      }

      setData(payload.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load FAQs.");
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, scopeFilter, statusFilter, placeholderFilter]);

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
        if (scopeFilter) params.set("scope", scopeFilter);
        if (statusFilter) params.set("status", statusFilter);
        if (placeholderFilter) params.set("is_placeholder", placeholderFilter);

        const response = await fetch(`/api/admin/faqs?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
          signal: controller.signal,
        });
        const payload = (await response.json().catch(() => null)) as
          | { ok: true; data: FaqListResult }
          | { ok: false; error?: { message?: string } }
          | null;

        if (!response.ok || !payload || !payload.ok) {
          throw new Error(
            (payload && !payload.ok && payload.error?.message) ||
              "Failed to load FAQs.",
          );
        }

        setData(payload.data);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setError(err instanceof Error ? err.message : "Failed to load FAQs.");
      } finally {
        setLoading(false);
      }
    }, 0);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [page, debouncedSearch, scopeFilter, statusFilter, placeholderFilter]);

  function openCreateDialog() {
    const nextOrder =
      data.items.length > 0
        ? Math.max(...data.items.map((item) => item.display_order)) + 1
        : 0;
    setEditingFaq(null);
    setForm({ ...EMPTY_FORM, display_order: String(nextOrder) });
    setFormError(null);
    setEditorOpen(true);
  }

  function openEditDialog(faq: FaqListItem) {
    setEditingFaq(faq);
    setForm({
      scope: faq.scope,
      page_id: faq.page_id ?? "",
      business_id: faq.business_id ?? "",
      question: faq.question,
      answer: faq.answer,
      display_order: String(faq.display_order),
      is_visible: faq.is_visible,
      status: faq.status,
      is_placeholder: faq.is_placeholder,
    });
    setFormError(null);
    setEditorOpen(true);
  }

  function handleScopeChange(nextScope: FaqScope) {
    const matchingPage = data.options.pages.find((p) => p.slug === nextScope);
    const matchingBusiness = data.options.businesses.find(
      (b) => b.slug === nextScope,
    );

    setForm((prev) => ({
      ...prev,
      scope: nextScope,
      page_id: nextScope === "global" ? "" : (matchingPage?.id ?? ""),
      business_id: isBusinessScope(nextScope)
        ? (matchingBusiness?.id ?? "")
        : "",
    }));
  }

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const parsedOrder = Number.parseInt(form.display_order, 10);
    if (!Number.isFinite(parsedOrder) || parsedOrder < 0) {
      setFormError("Display order must be a non-negative whole number.");
      return;
    }

    if (form.status === "published" && form.is_placeholder) {
      setFormError(
        "Placeholder FAQs cannot be published. Uncheck placeholder after verifying the answer.",
      );
      return;
    }

    const payload = {
      scope: form.scope,
      page_id: form.page_id || null,
      business_id: form.business_id || null,
      question: form.question.trim(),
      answer: form.answer.trim(),
      display_order: parsedOrder,
      is_visible: form.is_visible,
      status: form.status,
      is_placeholder: form.is_placeholder,
    };

    setIsSaving(true);
    try {
      const url = editingFaq
        ? `/api/admin/faqs/${editingFaq.id}`
        : "/api/admin/faqs";
      const method = editingFaq ? "PATCH" : "POST";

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
            "Unable to save FAQ.",
        );
      }

      setEditorOpen(false);
      toast({
        variant: "success",
        title: editingFaq ? "FAQ updated" : "FAQ created",
        description: editingFaq
          ? "Changes have been saved to the database."
          : "The new FAQ has been added to the centralized library.",
      });
      await fetchFaqs();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Unable to save FAQ.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleQuickStatus(
    faq: FaqListItem,
    nextStatus: "draft" | "archived",
  ) {
    try {
      const response = await fetch(`/api/admin/faqs/${faq.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to update FAQ status.",
        );
      }

      toast({
        variant: "success",
        title: nextStatus === "archived" ? "FAQ archived" : "FAQ restored",
        description:
          nextStatus === "archived"
            ? "The FAQ has been moved to archived."
            : "The FAQ has been restored to draft.",
      });
      await fetchFaqs();
    } catch (err) {
      toast({
        variant: "error",
        title: "Status update failed",
        description:
          err instanceof Error ? err.message : "Unable to update FAQ status.",
      });
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/admin/faqs/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to delete FAQ.",
        );
      }

      toast({
        variant: "success",
        title: "FAQ deleted",
        description: "The FAQ record has been permanently removed.",
      });
      setDeleteTarget(null);
      await fetchFaqs();
    } catch (err) {
      toast({
        variant: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Unable to delete FAQ.",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  async function handleMove(index: number, direction: "up" | "down") {
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= data.items.length) return;

    const current = data.items[index];
    const target = data.items[swapIndex];
    if (!current || !target) return;

    const currentOrder = current.display_order;
    const targetOrder =
      target.display_order === currentOrder
        ? direction === "up"
          ? Math.max(0, currentOrder - 1)
          : currentOrder + 1
        : target.display_order;

    setReorderingId(current.id);
    try {
      const response = await fetch("/api/admin/faqs/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: [
            { id: current.id, display_order: targetOrder },
            {
              id: target.id,
              display_order:
                targetOrder === currentOrder ? currentOrder + 1 : currentOrder,
            },
          ],
        }),
      });

      const result = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !result || !result.ok) {
        throw new Error(
          (result && !result.ok && result.error?.message) ||
            "Unable to reorder FAQs.",
        );
      }

      toast({
        variant: "success",
        title: "Order updated",
        description: "FAQ display order has been saved.",
      });
      await fetchFaqs();
    } catch (err) {
      toast({
        variant: "error",
        title: "Reorder failed",
        description:
          err instanceof Error ? err.message : "Unable to reorder FAQs.",
      });
    } finally {
      setReorderingId(null);
    }
  }

  const scopedPages = data.options.pages.filter((p) => p.slug === form.scope);
  const scopedBusinesses = data.options.businesses.filter(
    (b) => b.slug === form.scope,
  );

  const columns: AdminDataTableColumn<FaqListItem>[] = [
    {
      id: "order",
      header: "Order",
      className: "w-28 whitespace-nowrap",
      cell: (row) => {
        const rowIndex = data.items.findIndex((item) => item.id === row.id);
        return (
          <div className="flex items-center gap-1">
            <span className="min-w-6 text-xs font-medium text-text-secondary tabular-nums">
              {row.display_order}
            </span>
            <button
              type="button"
              aria-label={`Move "${row.question}" up`}
              disabled={rowIndex <= 0 || reorderingId !== null}
              onClick={() => void handleMove(rowIndex, "up")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label={`Move "${row.question}" down`}
              disabled={
                rowIndex === -1 ||
                rowIndex === data.items.length - 1 ||
                reorderingId !== null
              }
              onClick={() => void handleMove(rowIndex, "down")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        );
      },
    },
    {
      id: "question",
      header: "Question & Answer",
      className: "min-w-72",
      cell: (row) => (
        <div className="space-y-1">
          <p className="font-medium text-forest">{row.question}</p>
          <p className="line-clamp-2 text-xs text-text-secondary">
            {row.answer}
          </p>
        </div>
      ),
    },
    {
      id: "scope",
      header: "Scope",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="space-y-0.5">
          <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-forest">
            {SCOPE_LABELS[row.scope]}
          </span>
          {(row.business_name || row.page_title) && (
            <p className="text-xs text-text-secondary">
              {row.business_name ?? row.page_title}
            </p>
          )}
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      className: "whitespace-nowrap",
      cell: (row) => (
        <div className="flex flex-wrap items-center gap-1.5">
          <StatusBadge status={row.status} />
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
              aria-label={`Archive "${row.question}"`}
              onClick={() => void handleQuickStatus(row, "archived")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-surface-white text-text-secondary transition-colors hover:bg-cream hover:text-forest"
            >
              <Archive className="h-4 w-4" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              aria-label={`Restore "${row.question}" to draft`}
              onClick={() => void handleQuickStatus(row, "draft")}
              className="inline-flex h-9 w-9 items-center justify-center rounded-button border border-subtle bg-surface-white text-forest transition-colors hover:bg-cream"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            aria-label={`Delete "${row.question}"`}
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
          { label: "FAQs" },
        ]}
        title="FAQs"
        description="Manage centralized frequently asked questions scoped by page, business, or global context."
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
              onClick={() => void fetchFaqs()}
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
              Add FAQ
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total FAQs"
          value={data.counts.total}
          icon={<HelpCircle className="h-5 w-5" aria-hidden="true" />}
          description={`${data.counts.visible} visible`}
        />
        <AdminStatCard
          label="Published"
          value={data.counts.published}
          icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
          description="Live when public reads switch"
        />
        <AdminStatCard
          label="Draft"
          value={data.counts.draft}
          icon={<FileEdit className="h-5 w-5" aria-hidden="true" />}
          description={`${data.counts.placeholder} placeholder`}
        />
        <AdminStatCard
          label="Archived"
          value={data.counts.archived}
          icon={<Archive className="h-5 w-5" aria-hidden="true" />}
          description="Hidden from public pages"
        />
      </div>

      <TableToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search questions or answers..."
            label="Search FAQs"
          />
        }
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter by scope"
              value={scopeFilter}
              onChange={(event) => {
                setScopeFilter(event.target.value);
                setPage(1);
              }}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 py-2 text-supporting text-text-primary focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring"
            >
              <option value="">All scopes</option>
              {FAQ_SCOPES.map((scope) => (
                <option key={scope} value={scope}>
                  {SCOPE_LABELS[scope]}
                </option>
              ))}
            </select>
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
              <option value="false">Verified / non-placeholder</option>
            </select>
          </div>
        }
        resultCount={`${data.pagination.total} result${data.pagination.total === 1 ? "" : "s"}`}
      />

      <AdminDataTable
        caption="Centralized FAQs"
        columns={columns}
        data={data.items}
        getRowKey={(row) => row.id}
        loading={loading}
        error={error}
        onRetry={() => void fetchFaqs()}
        emptyState={
          <EmptyState
            icon={<HelpCircle className="h-6 w-6" aria-hidden="true" />}
            title="No FAQs match your filters"
            description="Create a new FAQ or clear your search and filter selections."
            action={
              <Button
                type="button"
                size="sm"
                leadingIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
                onClick={openCreateDialog}
              >
                Add FAQ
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
                  {editingFaq ? "Edit FAQ" : "Add FAQ"}
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="mt-1 text-supporting text-text-secondary">
                  Assign scope carefully. Global FAQs cannot be linked to a
                  specific page or business.
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close
                aria-label="Close FAQ editor"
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
                <FormField id="faq-scope" label="Scope" required>
                  <select
                    id="faq-scope"
                    value={form.scope}
                    onChange={(event) =>
                      handleScopeChange(event.target.value as FaqScope)
                    }
                    className={INPUT_BASE}
                  >
                    {FAQ_SCOPES.map((scope) => (
                      <option key={scope} value={scope}>
                        {SCOPE_LABELS[scope]}
                      </option>
                    ))}
                  </select>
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
                    <select
                      id="faq-page"
                      value={form.page_id}
                      onChange={(event) =>
                        setForm((prev) => ({
                          ...prev,
                          page_id: event.target.value,
                        }))
                      }
                      className={INPUT_BASE}
                    >
                      <option value="">No direct page link</option>
                      {scopedPages.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.title} ({p.slug})
                        </option>
                      ))}
                    </select>
                  </FormField>

                  {isBusinessScope(form.scope) && (
                    <FormField
                      id="faq-business"
                      label="Linked business"
                      hint="Optional — must match the selected business scope."
                    >
                      <select
                        id="faq-business"
                        value={form.business_id}
                        onChange={(event) =>
                          setForm((prev) => ({
                            ...prev,
                            business_id: event.target.value,
                          }))
                        }
                        className={INPUT_BASE}
                      >
                        <option value="">No direct business link</option>
                        {scopedBusinesses.map((b) => (
                          <option key={b.id} value={b.id}>
                            {b.name} ({b.slug})
                          </option>
                        ))}
                      </select>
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
                  <select
                    id="faq-status"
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
                    <span>Flag as placeholder (blocks publishing)</span>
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
                  {editingFaq ? "Save Changes" : "Create FAQ"}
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
        title="Delete FAQ?"
        description={
          deleteTarget
            ? `Permanently delete "${deleteTarget.question}"? This cannot be undone.`
            : ""
        }
        confirmLabel="Delete FAQ"
        variant="danger"
        loading={isDeleting}
        onConfirm={() => void handleDeleteConfirm()}
      />
    </div>
  );
}
