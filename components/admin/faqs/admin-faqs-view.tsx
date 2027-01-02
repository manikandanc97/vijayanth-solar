"use client";

import {
  Archive,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  FileEdit,
  HelpCircle,
  Pencil,
  Plus,
  RotateCcw,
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
import { FAQ_SCOPES, type FaqScope } from "@/lib/validations/faqs";
import type { FaqListItem, FaqListResult } from "@/services/admin-faqs/queries";
import {
  EMPTY_FAQ_FORM,
  FaqEditorDialog,
  isBusinessScope,
  SCOPE_LABELS,
  type FaqFormState,
} from "./faq-editor-dialog";

export interface AdminFaqsViewProps {
  initialData: FaqListResult;
}

const VISIBLE_FAQ_SCOPES: readonly FaqScope[] = FAQ_SCOPES.filter(
  (scope) => scope !== "global",
);

export function AdminFaqsView({ initialData }: AdminFaqsViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<FaqListResult>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [scopeFilter, setScopeFilter] = useState<FaqScope>("home");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [page, setPage] = useState(initialData.pagination.page);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<FaqListItem | null>(null);
  const [form, setForm] = useState<FaqFormState>(EMPTY_FAQ_FORM);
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
      params.set("pageSize", "10");
      params.set("sortBy", "display_order");
      params.set("sortOrder", "asc");
      if (debouncedSearch) params.set("search", debouncedSearch);
      if (scopeFilter) params.set("scope", scopeFilter);
      if (statusFilter) params.set("status", statusFilter);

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
  }, [page, debouncedSearch, scopeFilter, statusFilter]);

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
        if (scopeFilter) params.set("scope", scopeFilter);
        if (statusFilter) params.set("status", statusFilter);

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
  }, [page, debouncedSearch, scopeFilter, statusFilter]);

  function openCreateDialog() {
    const nextOrder =
      data.items.length > 0
        ? Math.max(...data.items.map((item) => item.display_order)) + 1
        : 0;
    const defaultScope = scopeFilter;
    const matchingPage = data.options.pages.find(
      (p) => p.slug === defaultScope,
    );
    const matchingBusiness = data.options.businesses.find(
      (b) => b.slug === defaultScope,
    );
    setEditingFaq(null);
    setForm({
      ...EMPTY_FAQ_FORM,
      scope: defaultScope,
      page_id: matchingPage?.id ?? "",
      business_id: isBusinessScope(defaultScope)
        ? (matchingBusiness?.id ?? "")
        : "",
      display_order: String(nextOrder),
    });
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

    const payload = {
      scope: form.scope,
      page_id: form.page_id || null,
      business_id: form.business_id || null,
      question: form.question.trim(),
      answer: form.answer.trim(),
      display_order: parsedOrder,
      is_visible: form.is_visible,
      status: form.status,
      is_placeholder: false,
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
        <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-forest">
          {SCOPE_LABELS[row.scope]}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      className: "whitespace-nowrap",
      cell: (row) => <StatusBadge status={row.status} />,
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
        description="Manage frequently asked questions scoped by page or business."
        actions={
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
          description="Pending publication"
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
            <Select
              value={scopeFilter}
              onValueChange={(value) => {
                setScopeFilter(value as FaqScope);
                setPage(1);
              }}
            >
              <SelectTrigger
                aria-label="Filter by scope"
                className="h-11 w-40 text-supporting"
              >
                <SelectValue placeholder="Select scope" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  {VISIBLE_FAQ_SCOPES.map((scope) => (
                    <SelectItem key={scope} value={scope}>
                      {SCOPE_LABELS[scope]}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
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

      <FaqEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        editingFaq={editingFaq}
        form={form}
        setForm={setForm}
        options={data.options}
        formError={formError}
        isSaving={isSaving}
        onScopeChange={handleScopeChange}
        onSubmit={(event) => void handleSave(event)}
      />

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
