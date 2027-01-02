"use client";

import {
  Archive,
  FilePlus2,
  FileText,
  FilterX,
  FolderKanban,
  LayoutTemplate,
  Pencil,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AdminDataTable } from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { AdminStatCard } from "@/components/admin/admin-stat-card";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { EmptyState } from "@/components/admin/empty-state";
import { ErrorState } from "@/components/admin/error-state";
import { Pagination } from "@/components/admin/pagination";
import { SearchInput } from "@/components/admin/search-input";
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
  BlogListItem,
  BlogListResult,
} from "@/services/admin-blogs/shared";
import type { Database } from "@/types/database";
import { createBlogListColumns } from "./blog-list-columns";

type ContentStatus = Database["public"]["Enums"]["content_status"];

export interface AdminBlogsListViewProps {
  initialData: BlogListResult;
}

export function AdminBlogsListView({ initialData }: AdminBlogsListViewProps) {
  const { toast } = useAdminToast();

  const [data, setData] = useState<BlogListResult>(initialData);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [status, setStatus] = useState<ContentStatus | "">("");
  const [isFeatured, setIsFeatured] = useState<"" | "true" | "false">("");
  const [page, setPage] = useState(initialData.pagination.page);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [archiveTarget, setArchiveTarget] = useState<BlogListItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<BlogListItem | null>(null);
  const [isMutating, setIsMutating] = useState(false);

  const isFirstRender = useRef(true);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  const fetchBlogs = useCallback(
    async (params: {
      page: number;
      search: string;
      categoryId: string;
      status: ContentStatus | "";
      isFeatured: "" | "true" | "false";
    }) => {
      setLoading(true);
      setError(null);

      const query = new URLSearchParams();
      query.set("page", String(params.page));
      query.set("pageSize", "10");
      query.set("sortBy", "updated_at");
      query.set("sortOrder", "desc");
      if (params.search) query.set("search", params.search);
      if (params.categoryId) query.set("categoryId", params.categoryId);
      if (params.status) query.set("status", params.status);
      if (params.isFeatured) query.set("isFeatured", params.isFeatured);

      try {
        const response = await fetch(`/api/admin/blogs?${query.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        const payload = (await response.json().catch(() => null)) as
          | { ok: true; data: BlogListResult }
          | { ok: false; error?: { message?: string } }
          | null;

        if (!response.ok || !payload || !payload.ok) {
          throw new Error(
            (payload && !payload.ok && payload.error?.message) ||
              "Failed to load blog articles.",
          );
        }

        setData(payload.data);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to load blog articles. Please try again.";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    void fetchBlogs({
      page,
      search: debouncedSearch,
      categoryId,
      status,
      isFeatured,
    });
  }, [page, debouncedSearch, categoryId, status, isFeatured, fetchBlogs]);

  function resetFilters() {
    setSearch("");
    setDebouncedSearch("");
    setCategoryId("");
    setStatus("");
    setIsFeatured("");
    setPage(1);
  }

  async function handleToggleArchive(target: BlogListItem) {
    setIsMutating(true);
    const nextStatus: ContentStatus =
      target.status === "archived" ? "draft" : "archived";
    const actionLabel = nextStatus === "archived" ? "Archived" : "Restored";

    try {
      const response = await fetch(`/api/admin/blogs/${target.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });

      const payload = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !payload || !payload.ok) {
        throw new Error(
          (payload && !payload.ok && payload.error?.message) ||
            "Failed to update article status.",
        );
      }

      toast({
        title: `Article ${actionLabel.toLowerCase()}`,
        description:
          nextStatus === "archived"
            ? `"${target.title}" has been archived.`
            : `"${target.title}" has been restored as a draft.`,
        variant: "success",
      });
      setArchiveTarget(null);
      await fetchBlogs({
        page,
        search: debouncedSearch,
        categoryId,
        status,
        isFeatured,
      });
    } catch (err) {
      toast({
        title: "Action failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not update article status.",
        variant: "error",
      });
    } finally {
      setIsMutating(false);
    }
  }

  async function handleDelete(target: BlogListItem) {
    setIsMutating(true);
    try {
      const response = await fetch(`/api/admin/blogs/${target.id}`, {
        method: "DELETE",
      });

      const payload = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !payload || !payload.ok) {
        throw new Error(
          (payload && !payload.ok && payload.error?.message) ||
            "Failed to delete article.",
        );
      }

      toast({
        title: "Article deleted",
        description: `"${target.title}" was removed permanently. Shared media assets were preserved.`,
        variant: "success",
      });
      setDeleteTarget(null);
      await fetchBlogs({
        page: data.items.length === 1 && page > 1 ? page - 1 : page,
        search: debouncedSearch,
        categoryId,
        status,
        isFeatured,
      });
      if (data.items.length === 1 && page > 1) {
        setPage((prev) => Math.max(1, prev - 1));
      }
    } catch (err) {
      toast({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete article.",
        variant: "error",
      });
    } finally {
      setIsMutating(false);
    }
  }

  const hasFilters = Boolean(
    debouncedSearch || categoryId || status || isFeatured,
  );

  const columns = useMemo(
    () =>
      createBlogListColumns({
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
          { label: "Blogs & Insights" },
        ]}
        title="Blogs & Insights"
        description="Manage editorial articles, structured content blocks, categories, and publishing workflows."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/blogs/page-content">
                <LayoutTemplate className="h-4 w-4" aria-hidden="true" />
                <span>Edit Page &amp; Hero</span>
              </Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/blogs/categories">
                <FolderKanban className="h-4 w-4" aria-hidden="true" />
                <span>Manage Categories</span>
              </Link>
            </Button>
            <Button asChild variant="coral" size="sm">
              <Link href="/admin/blogs/new">
                <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                <span>Create Article</span>
              </Link>
            </Button>
          </div>
        }
      />

      <section aria-label="Blog counts summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard
            label="Total Articles"
            value={data.counts.total}
            icon={<FileText className="h-5 w-5" />}
            description={`${data.categories.length} categories`}
          />
          <AdminStatCard
            label="Published"
            value={data.counts.published}
            icon={<FileText className="h-5 w-5" />}
            description="Live when public reads switch"
          />
          <AdminStatCard
            label="Drafts"
            value={data.counts.draft}
            icon={<Pencil className="h-5 w-5" />}
            description="In review or provisional"
          />
          <AdminStatCard
            label="Archived"
            value={data.counts.archived}
            icon={<Archive className="h-5 w-5" />}
            description="Hidden from public listings"
          />
        </div>
      </section>

      {error ? (
        <ErrorState
          title="Could not load articles"
          message={error}
          onRetry={() => {
            void fetchBlogs({
              page,
              search: debouncedSearch,
              categoryId,
              status,
              isFeatured,
            });
          }}
          retrying={loading}
        />
      ) : null}

      <div className="flex flex-col gap-4">
        <TableToolbar
          search={
            <SearchInput
              value={search}
              onChange={(value) => {
                setSearch(value);
                setPage(1);
              }}
              placeholder="Search title, slug, or excerpt..."
              aria-label="Search blog articles"
            />
          }
          filters={
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={categoryId || "all"}
                onValueChange={(value) => {
                  setCategoryId(value === "all" ? "" : value);
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by category"
                  className="h-11 w-44 text-supporting"
                >
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Categories</SelectItem>
                    {data.categories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.id}>
                        {cat.name} ({cat.article_count})
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select
                value={status || "all"}
                onValueChange={(value) => {
                  setStatus(value === "all" ? "" : (value as ContentStatus));
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by publication status"
                  className="h-11 w-40 text-supporting"
                >
                  <SelectValue placeholder="All Statuses" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Statuses</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              <Select
                value={isFeatured || "all"}
                onValueChange={(value) => {
                  setIsFeatured(
                    value === "all" ? "" : (value as "true" | "false"),
                  );
                  setPage(1);
                }}
              >
                <SelectTrigger
                  aria-label="Filter by featured state"
                  className="h-11 w-40 text-supporting"
                >
                  <SelectValue placeholder="All Articles" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="all">All Articles</SelectItem>
                    <SelectItem value="true">Featured Only</SelectItem>
                    <SelectItem value="false">Non-Featured</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>

              {hasFilters ? (
                <Button
                  type="button"
                  variant="link"
                  size="sm"
                  onClick={resetFilters}
                >
                  Clear Filters
                </Button>
              ) : null}
            </div>
          }
        />

        <AdminDataTable
          caption="Blog articles and editorial insights"
          columns={columns}
          data={data.items}
          loading={loading}
          getRowKey={(row) => row.id}
          emptyState={
            <EmptyState
              icon={<FileText className="h-6 w-6" />}
              title={
                hasFilters ? "No matching articles" : "No blog articles yet"
              }
              description={
                hasFilters
                  ? "Try clearing your search or adjusting the category and status filters."
                  : "Create your first editorial article to start managing Blogs & Insights."
              }
              action={
                hasFilters ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leadingIcon={<FilterX className="h-4 w-4" />}
                    onClick={resetFilters}
                  >
                    Clear Filters
                  </Button>
                ) : (
                  <Button asChild variant="coral" size="sm">
                    <Link href="/admin/blogs/new">
                      <FilePlus2 className="h-4 w-4" aria-hidden="true" />
                      <span>Create Article</span>
                    </Link>
                  </Button>
                )
              }
            />
          }
        />

        <Pagination
          page={data.pagination.page}
          pageSize={data.pagination.pageSize}
          total={data.pagination.total}
          totalPages={data.pagination.totalPages}
          onPageChange={setPage}
        />
      </div>

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        onOpenChange={(open) => {
          if (!open) setArchiveTarget(null);
        }}
        title={
          archiveTarget?.status === "archived"
            ? "Restore article to draft?"
            : "Archive article?"
        }
        description={
          archiveTarget?.status === "archived"
            ? `"${archiveTarget.title}" will be restored as a draft for review before publishing.`
            : `"${archiveTarget?.title ?? ""}" will be archived and excluded from published views. You can restore it anytime.`
        }
        confirmLabel={
          archiveTarget?.status === "archived"
            ? "Restore as Draft"
            : "Archive Article"
        }
        variant={archiveTarget?.status === "archived" ? "default" : "danger"}
        loading={isMutating}
        onConfirm={() => {
          if (archiveTarget) {
            void handleToggleArchive(archiveTarget);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete article permanently?"
        description={`This will permanently remove "${deleteTarget?.title ?? ""}". Shared media assets will remain intact in the library. Consider archiving instead if you might restore this article later.`}
        confirmLabel="Delete Permanently"
        variant="danger"
        loading={isMutating}
        onConfirm={() => {
          if (deleteTarget) {
            void handleDelete(deleteTarget);
          }
        }}
      />
    </div>
  );
}
