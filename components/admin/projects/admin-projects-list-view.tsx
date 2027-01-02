"use client";

import { FolderKanban, Pencil, Plus, RotateCcw, Star, Zap } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AdminDataTable,
  AdminPageHeader,
  AdminStatCard,
  ConfirmDialog,
  EmptyState,
  ErrorState,
  Pagination,
  SearchInput,
  TableToolbar,
  useAdminToast,
} from "@/components/admin";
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
  ProjectListItem,
  ProjectListResult,
} from "@/services/admin-projects/shared";
import {
  createProjectListColumns,
  formatCapacityKw,
} from "./project-list-columns";

export interface AdminProjectsListViewProps {
  initialData: ProjectListResult;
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

  const columns = useMemo(
    () =>
      createProjectListColumns({
        onArchive: (row) => setArchiveTarget(row),
        onDelete: (row) => setDeleteTarget(row),
      }),
    [],
  );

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
          <Button asChild variant="coral" size="sm">
            <Link href="/admin/projects/new">
              <Plus className="h-4 w-4" aria-hidden="true" />
              Add Project
            </Link>
          </Button>
        }
      />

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
            <Select
              value={businessId || "all"}
              onValueChange={(value) =>
                setBusinessId(value === "all" ? "" : value)
              }
            >
              <SelectTrigger
                id="filter-business"
                aria-label="Filter by business category"
                className="h-11 w-44 text-supporting"
              >
                <SelectValue placeholder="All Businesses" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All Businesses</SelectItem>
                  {data.businesses.map((biz) => (
                    <SelectItem key={biz.id} value={biz.id}>
                      {biz.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              value={projectStatus || "all"}
              onValueChange={(value) =>
                setProjectStatus(value === "all" ? "" : value)
              }
            >
              <SelectTrigger
                id="filter-project-status"
                aria-label="Filter by operational status"
                className="h-11 w-40 text-supporting"
              >
                <SelectValue placeholder="All Operational" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All Operational</SelectItem>
                  <SelectItem value="ongoing">Ongoing</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

            <Select
              value={publicationStatus || "all"}
              onValueChange={(value) =>
                setPublicationStatus(value === "all" ? "" : value)
              }
            >
              <SelectTrigger
                id="filter-publication-status"
                aria-label="Filter by publication status"
                className="h-11 w-40 text-supporting"
              >
                <SelectValue placeholder="All Publication" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="all">All Publication</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="archived">Archived</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>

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
