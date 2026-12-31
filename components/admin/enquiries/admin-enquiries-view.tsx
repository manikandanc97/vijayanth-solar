"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  CheckCircle2,
  Eye,
  Inbox,
  Mail,
  MessageSquare,
  Phone,
  PhoneCall,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useState } from "react";
import {
  AdminDataTable,
  type AdminDataTableColumn,
} from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ErrorState } from "@/components/admin/error-state";
import { FormField } from "@/components/admin/form-field";
import { Pagination } from "@/components/admin/pagination";
import { SearchInput } from "@/components/admin/search-input";
import { StatusBadge } from "@/components/admin/status-badge";
import { TableToolbar } from "@/components/admin/table-toolbar";
import { useAdminToast } from "@/components/admin/toast";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { EnquiryStatusValue } from "@/lib/validations/enquiry";
import type {
  AdminEnquiryListResult,
  EnquiryRow,
} from "@/services/admin-enquiries.service";

export interface AdminEnquiriesViewProps {
  initialData: AdminEnquiryListResult;
}

const STATUS_META: Record<
  EnquiryStatusValue,
  {
    label: string;
    badgeStatus: "new" | "in_progress" | "info" | "resolved" | "error";
  }
> = {
  new: { label: "New", badgeStatus: "new" },
  in_review: { label: "In Review", badgeStatus: "in_progress" },
  contacted: { label: "Contacted", badgeStatus: "info" },
  closed: { label: "Resolved", badgeStatus: "resolved" },
  spam: { label: "Spam", badgeStatus: "error" },
};

function formatDateTime(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "Unknown";
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function buildCustomerWhatsAppHref(row: EnquiryRow): string | null {
  const digits = row.phone.replace(/\D/g, "");
  if (digits.length < 10) return null;
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  const text = `Hello ${row.full_name}, thank you for contacting Vidhyan Cosmic Powers regarding ${row.business_category || "our renewable energy solutions"}.`;
  return `https://wa.me/${normalized}?${new URLSearchParams({ text }).toString()}`;
}

function buildCustomerTelHref(phone: string): string | null {
  const cleaned = phone.replace(/[^\d+]/g, "");
  return cleaned.length >= 10 ? `tel:${cleaned}` : null;
}

export function AdminEnquiriesView({ initialData }: AdminEnquiriesViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<AdminEnquiryListResult>(initialData);

  // Filters
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Detail modal
  const [selected, setSelected] = useState<EnquiryRow | null>(null);
  const [editStatus, setEditStatus] = useState<EnquiryStatusValue>("new");
  const [editNotes, setEditNotes] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Delete dialog
  const [deleteTarget, setDeleteTarget] = useState<EnquiryRow | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const openEnquiry = useCallback((row: EnquiryRow) => {
    setSelected(row);
    setEditStatus(row.enquiry_status);
    setEditNotes(row.admin_notes ?? "");
  }, []);

  const fetchEnquiries = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      status?: string;
      category?: string;
    }) => {
      const nextPage = overrides?.page ?? page;
      const nextSearch = overrides?.search ?? search;
      const nextStatus = overrides?.status ?? statusFilter;
      const nextCategory = overrides?.category ?? categoryFilter;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "20",
          status: nextStatus,
          category: nextCategory,
        });
        if (nextSearch.trim()) {
          params.set("search", nextSearch.trim());
        }

        const res = await fetch(`/api/admin/enquiries?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        const payload = (await res.json().catch(() => null)) as
          | { ok: true; data: AdminEnquiryListResult }
          | { ok: false; error?: { message?: string } }
          | null;

        if (!res.ok || !payload || !payload.ok) {
          throw new Error(
            payload && !payload.ok
              ? payload.error?.message || "Failed to load enquiries."
              : "Failed to load enquiries.",
          );
        }

        setData(payload.data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load enquiries.",
        );
      } finally {
        setIsLoading(false);
      }
    },
    [categoryFilter, page, search, statusFilter],
  );

  const handleSaveEnquiry = async () => {
    if (!selected) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          enquiry_status: editStatus,
          admin_notes: editNotes.trim() || null,
        }),
      });

      const payload = (await res.json().catch(() => null)) as
        | { ok: true; data: EnquiryRow }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!res.ok || !payload || !payload.ok) {
        throw new Error(
          payload && !payload.ok
            ? payload.error?.message || "Failed to update enquiry."
            : "Failed to update enquiry.",
        );
      }

      setSelected(payload.data);
      toast({
        title: "Enquiry updated",
        description: `Status set to ${STATUS_META[payload.data.enquiry_status].label}.`,
        variant: "success",
      });
      void fetchEnquiries();
    } catch (err) {
      toast({
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Failed to update enquiry.",
        variant: "error",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/enquiries/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload = (await res.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!res.ok || !payload || !payload.ok) {
        throw new Error(
          payload && !payload.ok
            ? payload.error?.message || "Failed to delete enquiry."
            : "Failed to delete enquiry.",
        );
      }

      toast({
        title: "Enquiry deleted",
        description: `Removed enquiry from ${deleteTarget.full_name}.`,
        variant: "success",
      });
      setDeleteTarget(null);
      if (selected?.id === deleteTarget.id) {
        setSelected(null);
      }
      void fetchEnquiries();
    } catch (err) {
      toast({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Failed to delete enquiry.",
        variant: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const columns: readonly AdminDataTableColumn<EnquiryRow>[] = [
    {
      id: "customer",
      header: "Customer",
      cell: (row) => (
        <div className="min-w-0">
          <p className="max-w-xs truncate font-medium text-forest">
            {row.full_name}
          </p>
          <p className="max-w-xs truncate text-xs text-text-secondary">
            {row.email}
          </p>
        </div>
      ),
    },
    {
      id: "phone",
      header: "Phone",
      className: "whitespace-nowrap text-xs text-text-secondary tabular-nums",
      cell: (row) => row.phone,
    },
    {
      id: "category",
      header: "Category",
      cell: (row) => (
        <span className="inline-flex rounded-button bg-cream px-2 py-0.5 text-xs font-medium text-forest">
          {row.business_category || "General"}
        </span>
      ),
    },
    {
      id: "message",
      header: "Message",
      cell: (row) => (
        <p className="max-w-xs truncate text-xs text-text-secondary">
          {row.message || "—"}
        </p>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => {
        const meta = STATUS_META[row.enquiry_status];
        return (
          <StatusBadge status={meta.badgeStatus}>{meta.label}</StatusBadge>
        );
      },
    },
    {
      id: "received",
      header: "Received",
      align: "right",
      className: "whitespace-nowrap text-xs text-text-secondary tabular-nums",
      cell: (row) => formatDateTime(row.created_at),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Eye className="h-3.5 w-3.5" />}
            onClick={() => openEnquiry(row)}
          >
            View
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Delete enquiry from ${row.full_name}`}
            leadingIcon={<Trash2 className="h-3.5 w-3.5 text-error" />}
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const selectedTelHref = selected
    ? buildCustomerTelHref(selected.phone)
    : null;
  const selectedWhatsAppHref = selected
    ? buildCustomerWhatsAppHref(selected)
    : null;

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Enquiries" },
        ]}
        title="Enquiries Management"
        description="Review customer submissions from the website contact form, track follow-up status, and record internal notes."
        actions={
          <Button
            type="button"
            variant="coral"
            size="sm"
            loading={isLoading}
            leadingIcon={<RefreshCw className="h-4 w-4" />}
            onClick={() => {
              void fetchEnquiries();
            }}
          >
            {isLoading ? "Refreshing..." : "Refresh"}
          </Button>
        }
      />

      {/* Live DB KPI cards */}
      <section aria-label="Enquiry summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard
            label="Total Enquiries"
            value={data.counts.total}
            icon={<Inbox className="h-5 w-5" />}
            description="All stored submissions"
          />
          <AdminStatCard
            label="New"
            value={data.counts.new}
            icon={<Sparkles className="h-5 w-5" />}
            description="Awaiting initial review"
          />
          <AdminStatCard
            label="Contacted"
            value={data.counts.contacted}
            icon={<PhoneCall className="h-5 w-5" />}
            description="Follow-up initiated"
          />
          <AdminStatCard
            label="Resolved"
            value={data.counts.resolved}
            icon={<CheckCircle2 className="h-5 w-5" />}
            description="Closed enquiries"
          />
        </div>
      </section>

      {/* Toolbar */}
      <TableToolbar
        search={
          <SearchInput
            id="enquiry-search"
            value={search}
            placeholder="Search name, email, phone, or message..."
            onChange={(nextValue) => {
              setSearch(nextValue);
              setPage(1);
              void fetchEnquiries({ search: nextValue, page: 1 });
            }}
          />
        }
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={statusFilter}
              onValueChange={(value) => {
                setStatusFilter(value);
                setPage(1);
                void fetchEnquiries({ status: value, page: 1 });
              }}
            >
              <SelectTrigger
                className="w-40 bg-surface-white"
                aria-label="Filter by status"
              >
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="contacted">Contacted</SelectItem>
                <SelectItem value="closed">Resolved</SelectItem>
                <SelectItem value="spam">Spam</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={categoryFilter}
              onValueChange={(value) => {
                setCategoryFilter(value);
                setPage(1);
                void fetchEnquiries({ category: value, page: 1 });
              }}
            >
              <SelectTrigger
                className="w-44 bg-surface-white"
                aria-label="Filter by business category"
              >
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {data.categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      {error ? (
        <ErrorState
          title="Could not load enquiries"
          message={error}
          onRetry={() => {
            void fetchEnquiries();
          }}
          retrying={isLoading}
        />
      ) : null}

      <AdminDataTable
        caption="Customer enquiries received through the website"
        columns={columns}
        data={data.items}
        getRowKey={(row) => row.id}
        loading={isLoading}
        emptyState={
          <EmptyState
            icon={<Inbox className="h-6 w-6" />}
            title="No enquiries found"
            description="Submissions from the public Contact page form will appear here automatically."
          />
        }
      />

      {data.pagination.totalPages > 1 ? (
        <Pagination
          page={data.pagination.page}
          pageSize={data.pagination.pageSize}
          total={data.pagination.total}
          totalPages={data.pagination.totalPages}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            void fetchEnquiries({ page: nextPage });
          }}
        />
      ) : null}

      {/* Detail / Follow-up Dialog */}
      <DialogPrimitive.Root
        open={Boolean(selected)}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
          <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-mobile-menu w-full max-w-2xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
            {selected ? (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4 sm:px-6">
                  <div className="min-w-0 space-y-1">
                    <DialogPrimitive.Title className="truncate text-feature-title font-display text-forest">
                      {selected.full_name}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="text-xs text-text-secondary">
                      Received {formatDateTime(selected.created_at)} ·{" "}
                      {selected.business_category || "General Enquiry"}
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Close enquiry details"
                    className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary transition-colors duration-150 hover:bg-cream hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-5 sm:p-6">
                  {/* Direct Contact Actions */}
                  <div className="flex flex-wrap items-center gap-2 rounded-card border border-subtle bg-cream/40 p-3">
                    {selectedTelHref ? (
                      <Button asChild variant="outline" size="sm">
                        <a href={selectedTelHref}>
                          <Phone className="h-4 w-4" aria-hidden="true" />
                          <span>Call {selected.phone}</span>
                        </a>
                      </Button>
                    ) : null}

                    <Button asChild variant="outline" size="sm">
                      <a href={`mailto:${selected.email}`}>
                        <Mail className="h-4 w-4" aria-hidden="true" />
                        <span>Email Customer</span>
                      </a>
                    </Button>

                    {selectedWhatsAppHref ? (
                      <Button asChild variant="coral" size="sm">
                        <a
                          href={selectedWhatsAppHref}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          <WhatsAppIcon className="h-4 w-4" />
                          <span>WhatsApp</span>
                        </a>
                      </Button>
                    ) : null}
                  </div>

                  {/* Customer Info & Message */}
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-input border border-subtle bg-cream/25 p-3">
                      <p className="text-xs font-medium text-text-secondary">
                        Email Address
                      </p>
                      <p className="text-supporting font-medium break-all text-forest">
                        {selected.email}
                      </p>
                    </div>
                    <div className="rounded-input border border-subtle bg-cream/25 p-3">
                      <p className="text-xs font-medium text-text-secondary">
                        Phone Number
                      </p>
                      <p className="text-supporting font-medium text-forest tabular-nums">
                        {selected.phone}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col gap-1.5 rounded-input border border-subtle bg-cream/25 p-3">
                    <div className="flex items-center gap-1.5 text-xs font-medium text-text-secondary">
                      <MessageSquare
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      <span>Customer Message</span>
                    </div>
                    <p className="text-supporting whitespace-pre-wrap text-forest">
                      {selected.message || "No message provided."}
                    </p>
                  </div>

                  {/* Status & Internal Notes */}
                  <div className="flex flex-col gap-4 rounded-card border border-subtle bg-surface-white p-4">
                    <FormField
                      id="enquiry-detail-status"
                      label="Enquiry Status"
                    >
                      <Select
                        value={editStatus}
                        onValueChange={(value) =>
                          setEditStatus(value as EnquiryStatusValue)
                        }
                      >
                        <SelectTrigger id="enquiry-detail-status">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="new">New</SelectItem>
                          <SelectItem value="in_review">In Review</SelectItem>
                          <SelectItem value="contacted">Contacted</SelectItem>
                          <SelectItem value="closed">Resolved</SelectItem>
                          <SelectItem value="spam">Spam</SelectItem>
                        </SelectContent>
                      </Select>
                    </FormField>

                    <FormField
                      id="enquiry-detail-notes"
                      label="Internal Admin Notes"
                      hint="Private to admin only — never visible to customers."
                    >
                      <Textarea
                        id="enquiry-detail-notes"
                        rows={3}
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        placeholder="Record follow-up calls, site visit dates, or next steps..."
                      />
                    </FormField>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leadingIcon={<Trash2 className="h-4 w-4" />}
                        onClick={() => setDeleteTarget(selected)}
                        className="border-error/40 text-error hover:bg-error-surface hover:text-error"
                      >
                        Delete Enquiry
                      </Button>

                      <Button
                        type="button"
                        variant="coral"
                        size="sm"
                        loading={isSaving}
                        leadingIcon={<Save className="h-4 w-4" />}
                        onClick={() => {
                          void handleSaveEnquiry();
                        }}
                      >
                        {isSaving ? "Saving..." : "Save Changes"}
                      </Button>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Enquiry"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete the enquiry from "${deleteTarget.full_name}"? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Enquiry"
        variant="danger"
        loading={isDeleting}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </div>
  );
}
