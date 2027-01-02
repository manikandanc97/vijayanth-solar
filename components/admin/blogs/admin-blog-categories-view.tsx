"use client";

import {
  ArrowLeft,
  Eye,
  EyeOff,
  FolderPlus,
  Pencil,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
  AdminDataTable,
  type AdminDataTableColumn,
} from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { useAdminToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import type { BlogCategoryWithCount } from "@/services/admin-blogs/shared";
import {
  CategoryDeleteDialog,
  CategoryEditorDialog,
  EMPTY_CATEGORY_FORM,
  type CategoryFormState,
} from "./category-dialogs";

export interface AdminBlogCategoriesViewProps {
  initialCategories: BlogCategoryWithCount[];
}

export function AdminBlogCategoriesView({
  initialCategories,
}: AdminBlogCategoriesViewProps) {
  const { toast } = useAdminToast();
  const [categories, setCategories] =
    useState<BlogCategoryWithCount[]>(initialCategories);
  const [loading, setLoading] = useState(false);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<BlogCategoryWithCount | null>(null);
  const [form, setForm] = useState<CategoryFormState>(EMPTY_CATEGORY_FORM);
  const [slugTouched, setSlugTouched] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] =
    useState<BlogCategoryWithCount | null>(null);
  const [reassignToId, setReassignToId] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);

  const refreshCategories = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/admin/blog-categories", {
        method: "GET",
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as
        | { ok: true; data: BlogCategoryWithCount[] }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !payload || !payload.ok) {
        throw new Error(
          (payload && !payload.ok && payload.error?.message) ||
            "Failed to reload blog categories.",
        );
      }

      setCategories(payload.data);
    } catch (err) {
      toast({
        title: "Refresh failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not refresh blog categories.",
        variant: "error",
      });
    } finally {
      setLoading(false);
    }
  }, [toast]);

  function openCreateDialog() {
    setEditingCategory(null);
    setForm({
      ...EMPTY_CATEGORY_FORM,
      display_order: String(categories.length),
    });
    setSlugTouched(false);
    setFormError(null);
    setEditorOpen(true);
  }

  function openEditDialog(category: BlogCategoryWithCount) {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      description: category.description ?? "",
      display_order: String(category.display_order),
      is_visible: category.is_visible,
    });
    setSlugTouched(true);
    setFormError(null);
    setEditorOpen(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setFormError(null);
    setIsSaving(true);

    const parsedOrder = Number.parseInt(form.display_order, 10);
    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim(),
      description: form.description.trim() || null,
      display_order: Number.isNaN(parsedOrder) ? 0 : Math.max(0, parsedOrder),
      is_visible: form.is_visible,
    };

    try {
      const url = editingCategory
        ? `/api/admin/blog-categories/${editingCategory.id}`
        : "/api/admin/blog-categories";
      const method = editingCategory ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const body = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !body || !body.ok) {
        throw new Error(
          (body && !body.ok && body.error?.message) ||
            "Failed to save category.",
        );
      }

      toast({
        title: editingCategory ? "Category updated" : "Category created",
        description: `"${payload.name}" saved successfully.`,
        variant: "success",
      });
      setEditorOpen(false);
      await refreshCategories();
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : "Could not save category.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleVisibility(category: BlogCategoryWithCount) {
    try {
      const response = await fetch(
        `/api/admin/blog-categories/${category.id}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_visible: !category.is_visible }),
        },
      );

      const body = (await response.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!response.ok || !body || !body.ok) {
        throw new Error(
          (body && !body.ok && body.error?.message) ||
            "Failed to update category visibility.",
        );
      }

      toast({
        title: category.is_visible ? "Category hidden" : "Category visible",
        description: `"${category.name}" visibility updated.`,
        variant: "success",
      });
      await refreshCategories();
    } catch (err) {
      toast({
        title: "Update failed",
        description:
          err instanceof Error
            ? err.message
            : "Could not update category visibility.",
        variant: "error",
      });
    }
  }

  async function handleDeleteCategory() {
    if (!deleteTarget) return;
    if (deleteTarget.article_count > 0 && !reassignToId) {
      toast({
        title: "Reassignment required",
        description:
          "Select another category to reassign articles before deleting.",
        variant: "error",
      });
      return;
    }

    setIsDeleting(true);
    try {
      const query = reassignToId
        ? `?reassignToCategoryId=${encodeURIComponent(reassignToId)}`
        : "";
      const response = await fetch(
        `/api/admin/blog-categories/${deleteTarget.id}${query}`,
        { method: "DELETE" },
      );

      const body = (await response.json().catch(() => null)) as
        | { ok: true; data: { reassignedCount: number } }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!response.ok || !body || !body.ok) {
        throw new Error(
          (body && !body.ok && body.error?.message) ||
            "Failed to delete category.",
        );
      }

      toast({
        title: "Category deleted",
        description:
          body.data.reassignedCount > 0
            ? `"${deleteTarget.name}" deleted after reassigning ${body.data.reassignedCount} article(s).`
            : `"${deleteTarget.name}" deleted successfully.`,
        variant: "success",
      });
      setDeleteTarget(null);
      setReassignToId("");
      await refreshCategories();
    } catch (err) {
      toast({
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete category.",
        variant: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  }

  const reassignOptions = deleteTarget
    ? categories.filter((c) => c.id !== deleteTarget.id)
    : [];

  const columns: readonly AdminDataTableColumn<BlogCategoryWithCount>[] = [
    {
      id: "order",
      header: "Order",
      className: "w-16 tabular-nums text-text-secondary",
      cell: (row) => row.display_order,
    },
    {
      id: "name",
      header: "Category",
      cell: (row) => (
        <div className="min-w-0">
          <p className="font-medium text-forest">{row.name}</p>
          <p className="truncate text-xs text-text-secondary">{row.slug}</p>
        </div>
      ),
    },
    {
      id: "description",
      header: "Description",
      cell: (row) => (
        <p className="max-w-md truncate text-xs text-text-secondary">
          {row.description || "—"}
        </p>
      ),
    },
    {
      id: "articles",
      header: "Articles",
      cell: (row) => (
        <span className="inline-flex rounded-full bg-cream px-2.5 py-0.5 text-xs font-medium text-forest tabular-nums">
          {row.article_count}
        </span>
      ),
    },
    {
      id: "visibility",
      header: "Visibility",
      cell: (row) => (
        <span
          className={
            row.is_visible
              ? "inline-flex items-center gap-1 rounded-full bg-success-surface px-2.5 py-0.5 text-xs font-medium text-success"
              : "inline-flex items-center gap-1 rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary"
          }
        >
          {row.is_visible ? (
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{row.is_visible ? "Visible" : "Hidden"}</span>
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Pencil className="h-3.5 w-3.5" />}
            onClick={() => openEditDialog(row)}
          >
            Edit
          </Button>
          <button
            type="button"
            onClick={() => {
              void handleToggleVisibility(row);
            }}
            aria-label={
              row.is_visible ? `Hide ${row.name}` : `Show ${row.name}`
            }
            title={row.is_visible ? "Hide category" : "Show category"}
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {row.is_visible ? (
              <EyeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Eye className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setDeleteTarget(row);
              const firstOther = categories.find((c) => c.id !== row.id);
              setReassignToId(firstOther?.id ?? "");
            }}
            aria-label={`Delete ${row.name}`}
            title="Delete category"
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-error transition-colors hover:bg-error-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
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
          { label: "Blogs & Insights", href: "/admin/blogs" },
          { label: "Categories" },
        ]}
        title="Blog Categories"
        description="Organize editorial topics, control display ordering and visibility, and safely reassign articles before deleting categories."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/blogs">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Back to Blogs</span>
              </Link>
            </Button>
            <Button
              type="button"
              variant="coral"
              size="sm"
              leadingIcon={<FolderPlus className="h-4 w-4" />}
              onClick={openCreateDialog}
            >
              Add Category
            </Button>
          </div>
        }
      />

      <AdminDataTable
        caption="Blog categories ordered by display order"
        columns={columns}
        data={categories}
        loading={loading}
        getRowKey={(row) => row.id}
        emptyState={
          <EmptyState
            icon={<FolderPlus className="h-6 w-6" />}
            title="No blog categories yet"
            description="Create a category such as Solar Energy or Wind Energy to organize articles."
            action={
              <Button
                type="button"
                variant="coral"
                size="sm"
                leadingIcon={<FolderPlus className="h-4 w-4" />}
                onClick={openCreateDialog}
              >
                Add Category
              </Button>
            }
          />
        }
      />

      <CategoryEditorDialog
        open={editorOpen}
        onOpenChange={setEditorOpen}
        editingCategory={editingCategory}
        form={form}
        setForm={setForm}
        slugTouched={slugTouched}
        setSlugTouched={setSlugTouched}
        formError={formError}
        isSaving={isSaving}
        onSubmit={(e) => void handleSaveCategory(e)}
      />

      <CategoryDeleteDialog
        deleteTarget={deleteTarget}
        reassignOptions={reassignOptions}
        reassignToId={reassignToId}
        setReassignToId={setReassignToId}
        isDeleting={isDeleting}
        onClose={() => {
          setDeleteTarget(null);
          setReassignToId("");
        }}
        onConfirm={() => void handleDeleteCategory()}
      />
    </div>
  );
}
