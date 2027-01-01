"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  AlertTriangle,
  ArrowLeft,
  Eye,
  EyeOff,
  FolderPlus,
  Pencil,
  Save,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useState } from "react";
import {
  AdminDataTable,
  type AdminDataTableColumn,
} from "@/components/admin/admin-data-table";
import { AdminPageHeader } from "@/components/admin/admin-page-header";
import { EmptyState } from "@/components/admin/empty-state";
import { FormField } from "@/components/admin/form-field";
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
import type { BlogCategoryWithCount } from "@/services/admin-blogs.service";

export interface AdminBlogCategoriesViewProps {
  initialCategories: BlogCategoryWithCount[];
}

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

function slugifyName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

interface CategoryFormState {
  name: string;
  slug: string;
  description: string;
  display_order: string;
  is_visible: boolean;
}

const EMPTY_FORM: CategoryFormState = {
  name: "",
  slug: "",
  description: "",
  display_order: "0",
  is_visible: true,
};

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
  const [form, setForm] = useState<CategoryFormState>(EMPTY_FORM);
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
      ...EMPTY_FORM,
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

      {/* Create / Edit Modal */}
      <DialogPrimitive.Root open={editorOpen} onOpenChange={setEditorOpen}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
          <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
            <form onSubmit={(e) => void handleSaveCategory(e)}>
              <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
                <div className="space-y-1">
                  <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                    {editingCategory ? "Edit Category" : "Create Category"}
                  </DialogPrimitive.Title>
                  <DialogPrimitive.Description className="text-supporting text-text-secondary">
                    Category names and slugs must be unique.
                  </DialogPrimitive.Description>
                </div>
                <DialogPrimitive.Close
                  aria-label="Close dialog"
                  className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </DialogPrimitive.Close>
              </div>

              <div className="flex flex-col gap-4 p-5">
                {formError ? (
                  <p
                    role="alert"
                    className="rounded-input border border-error bg-error-surface p-3 text-xs font-medium text-error"
                  >
                    {formError}
                  </p>
                ) : null}

                <FormField id="cat-name" label="Category Name" required>
                  <input
                    id="cat-name"
                    type="text"
                    required
                    maxLength={80}
                    value={form.name}
                    placeholder="e.g. Solar Energy"
                    onChange={(e) => {
                      const name = e.target.value;
                      setForm((prev) => ({
                        ...prev,
                        name,
                        slug: slugTouched ? prev.slug : slugifyName(name),
                      }));
                    }}
                    className={INPUT_BASE}
                  />
                </FormField>

                <FormField
                  id="cat-slug"
                  label="Slug"
                  required
                  hint="Lowercase letters, numbers, and hyphens only."
                >
                  <input
                    id="cat-slug"
                    type="text"
                    required
                    maxLength={80}
                    value={form.slug}
                    placeholder="solar-energy"
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((prev) => ({
                        ...prev,
                        slug: e.target.value.toLowerCase(),
                      }));
                    }}
                    className={INPUT_BASE}
                  />
                </FormField>

                <FormField id="cat-description" label="Description">
                  <textarea
                    id="cat-description"
                    rows={2}
                    maxLength={400}
                    value={form.description}
                    placeholder="Optional short description for this topic..."
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        description: e.target.value,
                      }))
                    }
                    className={INPUT_BASE}
                  />
                </FormField>

                <div className="grid grid-cols-2 gap-4">
                  <FormField id="cat-order" label="Display Order">
                    <input
                      id="cat-order"
                      type="number"
                      min={0}
                      max={1000}
                      value={form.display_order}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          display_order: e.target.value,
                        }))
                      }
                      className={INPUT_BASE}
                    />
                  </FormField>

                  <label className="mt-6 flex cursor-pointer items-center gap-2.5 text-supporting text-forest">
                    <input
                      type="checkbox"
                      checked={form.is_visible}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          is_visible: e.target.checked,
                        }))
                      }
                      className="h-4 w-4 accent-forest"
                    />
                    <span>Visible on site</span>
                  </label>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-subtle px-5 py-4">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leadingIcon={<X className="h-4 w-4" />}
                  onClick={() => setEditorOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="coral"
                  size="sm"
                  loading={isSaving}
                  leadingIcon={<Save className="h-4 w-4" />}
                >
                  {editingCategory ? "Save Changes" : "Create Category"}
                </Button>
              </div>
            </form>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Safe Delete Dialog with Reassignment */}
      <DialogPrimitive.Root
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) {
            setDeleteTarget(null);
            setReassignToId("");
          }
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
          <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
            <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4">
              <div className="space-y-1">
                <DialogPrimitive.Title className="text-feature-title font-display text-forest">
                  Delete category?
                </DialogPrimitive.Title>
                <DialogPrimitive.Description className="text-supporting text-text-secondary">
                  {deleteTarget
                    ? `Preparing to delete "${deleteTarget.name}".`
                    : ""}
                </DialogPrimitive.Description>
              </div>
              <DialogPrimitive.Close
                aria-label="Close dialog"
                className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary hover:bg-cream hover:text-forest"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </DialogPrimitive.Close>
            </div>

            <div className="flex flex-col gap-4 p-5">
              {deleteTarget && deleteTarget.article_count > 0 ? (
                reassignOptions.length > 0 ? (
                  <>
                    <div className="flex items-start gap-2.5 rounded-input border border-warning bg-warning-surface p-3 text-xs text-forest">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-warning" />
                      <p>
                        <strong>{deleteTarget.article_count}</strong> article(s)
                        currently reference this category. Select a destination
                        category to safely reassign them before deletion.
                      </p>
                    </div>
                    <FormField
                      id="reassign-category"
                      label="Reassign Articles To"
                      required
                    >
                      <Select
                        value={reassignToId}
                        onValueChange={setReassignToId}
                      >
                        <SelectTrigger
                          id="reassign-category"
                          className="h-11 text-supporting"
                        >
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectGroup>
                            {reassignOptions.map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    </FormField>
                  </>
                ) : (
                  <p className="rounded-input border border-error bg-error-surface p-3 text-xs text-error">
                    This is the only remaining category and is referenced by{" "}
                    {deleteTarget.article_count} article(s). Create another
                    category before deleting this one.
                  </p>
                )
              ) : (
                <p className="text-supporting text-text-secondary">
                  No articles reference this category. It can be deleted safely.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-subtle px-5 py-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                leadingIcon={<X className="h-4 w-4" />}
                onClick={() => setDeleteTarget(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="coral"
                size="sm"
                loading={isDeleting}
                disabled={
                  Boolean(deleteTarget && deleteTarget.article_count > 0) &&
                  reassignOptions.length === 0
                }
                leadingIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => void handleDeleteCategory()}
              >
                {deleteTarget && deleteTarget.article_count > 0
                  ? "Reassign & Delete"
                  : "Delete Category"}
              </Button>
            </div>
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </div>
  );
}
