"use client";

import {
  Archive,
  ArchiveRestore,
  FolderKanban,
  Image as ImageIcon,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Star,
  Trash2,
  Zap,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  AdminDataTable,
  AdminPageHeader,
  AdminStatCard,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  StatusBadge,
  TableToolbar,
  useAdminToast,
  type AdminDataTableColumn,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type {
  ProjectListItem,
  ProjectListResult,
} from "@/services/admin-projects.service";

export interface AdminProjectsListViewProps {
  initialData: ProjectListResult;
}

const capacityFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

function formatCapacityKw(kw: number): string {
  if (kw >= 1000) {
    return `${capacityFormatter.format(kw / 1000)} MW`;
  }
  return `${capacityFormatter.format(kw)} kW`;
}

function formatProjectCapacity(project: ProjectListItem): string {
  if (
    typeof project.capacity_value !== "number" ||
    !Number.isFinite(project.capacity_value)
  ) {
    return "—";
  }
  return `${capacityFormatter.format(project.capacity_value)} ${project.capacity_unit}`;
}

export function AdminProjectsListView({
  initialData,
}: AdminProjectsListViewProps) {
  const { toast } = useAdminToast();

  const [data, setData] = useState<ProjectListResult>(initialData);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [businessId, setBusinessId] = useState("");
  const [projectStatus, setProjectStatus] = useState("");
  const [publicationStatus, setPublicationStatus] = useState("");
  const [page, setPage] = useState(initialData.pagination.page);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [archiveTarget, setArchiveTarget] = useState<ProjectListItem | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = useState<ProjectListItem | null>(
    null,
  );
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchProjects = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      businessId?: string;
      projectStatus?: string;
      status?: string;
    }) => {
      const nextPage = overrides?.page ?? page;
      const nextSearch = overrides?.search ?? debouncedSearch;
      const nextBusinessId = overrides?.businessId ?? businessId;
      const nextProjectStatus = overrides?.projectStatus ?? projectStatus;
      const nextStatus = overrides?.status ?? publicationStatus;

      const params = new URLSearchParams();
      params.set("page", String(nextPage));
      params.set("pageSize", String(data.pagination.pageSize || 10));
      if (nextSearch) params.set("search", nextSearch);
      if (nextBusinessId) params.set("businessId", nextBusinessId);
      if (nextProjectStatus) params.set("projectStatus", nextProjectStatus);
      if (nextStatus) params.set("status", nextStatus);

      setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/admin/projects?${params.toString()}`, {
          cache: "no-store",
        });
        const payload = await res.json();
        if (!res.ok || !payload.ok) {
          throw new Error(
            payload?.error?.message ?? "Failed to load projects.",
          );
        }
        setData(payload.data as ProjectListResult);
        setPage(nextPage);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load projects.",
        );
      } finally {
        setLoading(false);
      }
    },
    [
      businessId,
      data.pagination.pageSize,
      debouncedSearch,
      page,
      projectStatus,
      publicationStatus,
    ],
  );

  // Skip initial fetch on mount since SSR provided `initialData`.
  const didMountRef = useRef(false);
  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      return;
    }
    void fetchProjects({ page: 1 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedSearch, businessId, projectStatus, publicationStatus]);

  const hasFilters = Boolean(
    search.trim() || businessId || projectStatus || publicationStatus,
  );

  const handleResetFilters = () => {
    setSearch("");
    setDebouncedSearch("");
    setBusinessId("");
    setProjectStatus("");
    setPublicationStatus("");
  };

  const handleToggleArchive = async () => {
    if (!archiveTarget) return;
    const isArchived = archiveTarget.status === "archived";
    const nextStatus = isArchived ? "draft" : "archived";

    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/projects/${archiveTarget.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(
          payload?.error?.message ?? "Failed to update project status.",
        );
      }
      toast({
        variant: "success",
        title: isArchived ? "Project restored to draft" : "Project archived",
        description: archiveTarget.title,
      });
      setArchiveTarget(null);
      await fetchProjects({ page });
    } catch (err) {
      toast({
        variant: "error",
        title: "Status update failed",
        description:
          err instanceof Error ? err.message : "Could not update project.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setActionLoading(true);
    try {
      const res = await fetch(`/api/admin/projects/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload = await res.json();
      if (!res.ok || !payload.ok) {
        throw new Error(payload?.error?.message ?? "Failed to delete project.");
      }
      toast({
        variant: "success",
        title: "Project deleted",
        description: `"${deleteTarget.title}" was removed. Shared media assets were preserved.`,
      });
      setDeleteTarget(null);
      const nextPage = data.items.length === 1 && page > 1 ? page - 1 : page;
      await fetchProjects({ page: nextPage });
    } catch (err) {
      toast({
        variant: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete project.",
      });
    } finally {
      setActionLoading(false);
    }
  };

  const columns: readonly AdminDataTableColumn<ProjectListItem>[] = [
    {
      id: "project",
      header: "Project",
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-16 shrink-0 overflow-hidden rounded-input border border-subtle bg-cream">
            {row.cover_image_url ? (
              <Image
                src={row.cover_image_url}
                alt={row.cover_image_alt || row.title}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-text-secondary">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/admin/projects/${row.id}/edit`}
                className="max-w-xs truncate font-medium text-forest hover:underline"
              >
                {row.title}
              </Link>
              {row.is_placeholder ? (
                <span className="rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                  Placeholder
                </span>
              ) : null}
            </div>
            <p className="max-w-xs truncate font-mono text-xs text-text-secondary">
              /{row.slug}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="text-supporting font-medium text-forest">
            {row.business_title || row.category_label}
          </p>
          <p className="text-xs text-text-secondary">{row.category_label}</p>
        </div>
      ),
    },
    {
      id: "location",
      header: "Location",
      className: "text-supporting text-text-secondary",
      cell: (row) => row.location || "—",
    },
    {
      id: "capacity",
      header: "Capacity",
      cell: (row) => (
        <div className="space-y-0.5 whitespace-nowrap">
          <p className="text-supporting font-medium text-forest tabular-nums">
            {formatProjectCapacity(row)}
          </p>
          <span
            className={cn(
              "inline-flex rounded-full px-2 py-0.5 text-xs font-medium capitalize",
              row.capacity_type === "installed"
                ? "bg-success-surface text-success"
                : "bg-info-surface text-info",
            )}
          >
            {row.capacity_type}
          </span>
        </div>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => (
        <div className="flex flex-col items-start gap-1">
          <StatusBadge status={row.status} />
          <span className="inline-flex rounded-button bg-cream px-2 py-0.5 text-xs font-medium text-text-secondary capitalize">
            {row.project_status}
          </span>
        </div>
      ),
    },
    {
      id: "featured",
      header: "Featured",
      cell: (row) =>
        row.is_featured ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-xs font-medium text-forest">
            <Star
              className="h-3.5 w-3.5 fill-coral text-coral-accessible"
              aria-hidden="true"
            />
            Featured
          </span>
        ) : (
          <span className="text-xs text-text-secondary">Standard</span>
        ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/projects/${row.id}/edit`}>
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Edit
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={
              row.status === "archived"
                ? `Restore ${row.title} to draft`
                : `Archive ${row.title}`
            }
            leadingIcon={
              row.status === "archived" ? (
                <ArchiveRestore className="h-4 w-4" />
              ) : (
                <Archive className="h-4 w-4" />
              )
            }
            onClick={() => setArchiveTarget(row)}
          >
            {row.status === "archived" ? "Restore" : "Archive"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Delete ${row.title}`}
            className="text-error hover:bg-error-surface hover:text-error"
            leadingIcon={<Trash2 className="h-4 w-4" />}
            onClick={() => setDeleteTarget(row)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Projects" },
        ]}
        title="Projects"
        description="Manage renewable energy projects, installed/planned capacities, operational statuses, and image galleries."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={loading}
              leadingIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => void fetchProjects({ page })}
            >
              Refresh
            </Button>
            <Button asChild variant="coral" size="sm">
              <Link href="/admin/projects/new">
                <Plus className="h-4 w-4" aria-hidden="true" />
                Add Project
              </Link>
            </Button>
          </div>
        }
      />

      {/* Counts & Derived Capacity Overview */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <AdminStatCard
          label="Total Projects"
          value={data.counts.total}
          icon={<FolderKanban className="h-5 w-5" aria-hidden="true" />}
          description={`${data.counts.archived} archived`}
        />
        <AdminStatCard
          label="Published"
          value={data.counts.published}
          icon={<Star className="h-5 w-5" aria-hidden="true" />}
          description="Live on public portfolio"
        />
        <AdminStatCard
          label="Drafts"
          value={data.counts.draft}
          icon={<Pencil className="h-5 w-5" aria-hidden="true" />}
          description="Pending review or verification"
        />
        <AdminStatCard
          label="Published Capacity"
          value={
            data.capacity.publishedInstalledKw > 0
              ? formatCapacityKw(data.capacity.publishedInstalledKw)
              : "0 kW"
          }
          icon={<Zap className="h-5 w-5" aria-hidden="true" />}
          description={`Installed (${data.capacity.publishedInstalledCount}) · Planned: ${formatCapacityKw(data.capacity.publishedPlannedKw)}`}
        />
      </div>

      {/* Filters Toolbar */}
      <TableToolbar
        search={
          <SearchInput
            value={search}
            onChange={setSearch}
            placeholder="Search title, slug, location..."
            label="Search projects"
          />
        }
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <label className="sr-only" htmlFor="filter-business">
              Filter by business category
            </label>
            <select
              id="filter-business"
              value={businessId}
              onChange={(event) => setBusinessId(event.target.value)}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 text-supporting text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <option value="">All Businesses</option>
              {data.businesses.map((biz) => (
                <option key={biz.id} value={biz.id}>
                  {biz.title}
                </option>
              ))}
            </select>

            <label className="sr-only" htmlFor="filter-project-status">
              Filter by operational status
            </label>
            <select
              id="filter-project-status"
              value={projectStatus}
              onChange={(event) => setProjectStatus(event.target.value)}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 text-supporting text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <option value="">All Operational</option>
              <option value="ongoing">Ongoing</option>
              <option value="completed">Completed</option>
            </select>

            <label className="sr-only" htmlFor="filter-publication-status">
              Filter by publication status
            </label>
            <select
              id="filter-publication-status"
              value={publicationStatus}
              onChange={(event) => setPublicationStatus(event.target.value)}
              className="min-h-touch rounded-input border border-subtle bg-surface-white px-3 text-supporting text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
            >
              <option value="">All Publication</option>
              <option value="published">Published</option>
              <option value="draft">Draft</option>
              <option value="archived">Archived</option>
            </select>

            {hasFilters ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                leadingIcon={<RotateCcw className="h-4 w-4" />}
                onClick={handleResetFilters}
              >
                Reset
              </Button>
            ) : null}
          </div>
        }
        resultCount={`${data.pagination.total} matching`}
      />

      {/* Data Table / Error / Empty */}
      {error ? (
        <ErrorState
          title="Could not load projects"
          message={error}
          onRetry={() => void fetchProjects({ page })}
        />
      ) : (
        <AdminDataTable
          caption="Projects listing"
          columns={columns}
          data={data.items}
          getRowKey={(row) => row.id}
          loading={loading}
          emptyState={
            <EmptyState
              icon={<FolderKanban className="h-6 w-6" aria-hidden="true" />}
              title={
                hasFilters
                  ? "No projects match your filters"
                  : "No projects added yet"
              }
              description={
                hasFilters
                  ? "Try clearing your search term or switching filters to view other project records."
                  : "Add your first renewable energy project to start managing portfolio records and capacity totals."
              }
              action={
                hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leadingIcon={<RotateCcw className="h-4 w-4" />}
                    onClick={handleResetFilters}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button asChild variant="coral" size="sm">
                    <Link href="/admin/projects/new">
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      Add Project
                    </Link>
                  </Button>
                )
              }
            />
          }
        />
      )}

      {/* Pagination */}
      {!error && data.pagination.totalPages > 1 ? (
        <Pagination
          page={data.pagination.page}
          totalPages={data.pagination.totalPages}
          total={data.pagination.total}
          pageSize={data.pagination.pageSize}
          disabled={loading}
          onPageChange={(nextPage) => void fetchProjects({ page: nextPage })}
        />
      ) : null}

      {/* Archive / Restore Dialog */}
      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={
          archiveTarget?.status === "archived"
            ? "Restore project to draft?"
            : "Archive this project?"
        }
        description={
          archiveTarget?.status === "archived"
            ? `"${archiveTarget.title}" will be moved back to Draft status so you can edit or publish it again.`
            : `"${archiveTarget?.title}" will be hidden from public views and excluded from published capacity totals, while preserving all data and gallery links.`
        }
        confirmLabel={
          archiveTarget?.status === "archived" ? "Restore" : "Archive"
        }
        loading={actionLoading}
        onConfirm={() => void handleToggleArchive()}
      />

      {/* Delete Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Permanently delete project?"
        description={
          deleteTarget?.status === "published"
            ? `"${deleteTarget.title}" is currently published. Archiving is strongly recommended instead. Deleting permanently removes the project and its gallery links (shared media files remain safe).`
            : `Permanently delete "${deleteTarget?.title}" and its gallery links? Shared media assets in Storage will not be deleted.`
        }
        confirmLabel="Delete Project"
        variant="danger"
        loading={actionLoading}
        onConfirm={() => void handleDelete()}
      />
    </div>
  );
}
