"use client";

import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  Save,
  Trash2,
  Wand2,
} from "lucide-react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";
import {
  AdminPageHeader,
  ConfirmDialog,
  EditModeActions,
  EditModeFieldset,
  FormField,
  FormSection,
  LoadingSkeleton,
  StatusBadge,
  useAdminToast,
} from "@/components/admin";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { normalizeCapacityToKw } from "@/lib/utils/capacity";
import type {
  ProjectBusinessOption,
  ProjectImageWithAsset,
  ProjectRow,
} from "@/services/admin-projects.service";
import type { MediaAssetOption } from "@/services/admin-settings.service";

const MediaAssetPicker = dynamic(
  () =>
    import("@/components/admin/settings/media-asset-picker").then(
      (mod) => mod.MediaAssetPicker,
    ),
  {
    loading: () => <LoadingSkeleton className="h-24 w-full rounded-card" />,
  },
);

const ProjectGalleryManager = dynamic(
  () =>
    import("./project-gallery-manager").then(
      (mod) => mod.ProjectGalleryManager,
    ),
  {
    loading: () => <LoadingSkeleton className="h-56 w-full rounded-card" />,
  },
);

export interface AdminProjectFormProps {
  mode: "create" | "edit";
  initialProject?: ProjectRow;
  initialImages?: readonly ProjectImageWithAsset[];
  businesses: readonly ProjectBusinessOption[];
  mediaAssets: readonly MediaAssetOption[];
  defaultDisplayOrder?: number;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
}

const numberFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 3,
});

export function AdminProjectForm({
  mode,
  initialProject,
  initialImages = [],
  businesses,
  mediaAssets,
  defaultDisplayOrder = 0,
}: AdminProjectFormProps) {
  const router = useRouter();
  const { toast } = useAdminToast();

  const defaultBusiness = businesses[0];

  const [title, setTitle] = useState(initialProject?.title ?? "");
  const [slug, setSlug] = useState(initialProject?.slug ?? "");
  const [businessId, setBusinessId] = useState(
    initialProject?.business_id ?? defaultBusiness?.id ?? "",
  );
  const [categoryLabel, setCategoryLabel] = useState(
    initialProject?.category_label ?? defaultBusiness?.category_label ?? "",
  );
  const [summary, setSummary] = useState(initialProject?.summary ?? "");
  const [location, setLocation] = useState(initialProject?.location ?? "");
  const [projectStatus, setProjectStatus] = useState<"ongoing" | "completed">(
    initialProject?.project_status ?? "ongoing",
  );
  const [capacityType, setCapacityType] = useState<"installed" | "planned">(
    initialProject?.capacity_type ?? "planned",
  );
  const [capacityValue, setCapacityValue] = useState(
    initialProject?.capacity_value !== null &&
      initialProject?.capacity_value !== undefined
      ? String(initialProject.capacity_value)
      : "",
  );
  const [capacityUnit, setCapacityUnit] = useState<"kW" | "MW">(
    initialProject?.capacity_unit ?? "kW",
  );
  const [coverImageId, setCoverImageId] = useState<string | null>(
    initialProject?.cover_image_id ?? null,
  );
  const [href, setHref] = useState(initialProject?.href ?? "");
  const [iconName, setIconName] = useState(initialProject?.icon_name ?? "");
  const [isFeatured, setIsFeatured] = useState(
    initialProject?.is_featured ?? false,
  );
  const [displayOrder, setDisplayOrder] = useState(
    String(initialProject?.display_order ?? defaultDisplayOrder),
  );
  const [status, setStatus] = useState<"draft" | "published" | "archived">(
    initialProject?.status ?? "draft",
  );
  const [isPlaceholder, setIsPlaceholder] = useState(
    initialProject?.is_placeholder ?? true,
  );

  const [isEditing, setIsEditing] = useState(mode === "create");
  const [saving, setSaving] = useState(false);
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const currentSnapshot = JSON.stringify({
    title,
    slug,
    businessId,
    categoryLabel,
    summary,
    location,
    projectStatus,
    capacityType,
    capacityValue,
    capacityUnit,
    coverImageId,
    href,
    iconName,
    isFeatured,
    displayOrder,
    status,
    isPlaceholder,
  });

  const [savedSnapshot, setSavedSnapshot] = useState(currentSnapshot);
  const isDirty = currentSnapshot !== savedSnapshot;

  const handleCancelEdit = () => {
    const parsed = JSON.parse(savedSnapshot) as {
      title: string;
      slug: string;
      businessId: string;
      categoryLabel: string;
      summary: string;
      location: string;
      projectStatus: "ongoing" | "completed";
      capacityType: "installed" | "planned";
      capacityValue: string;
      capacityUnit: "kW" | "MW";
      coverImageId: string | null;
      href: string;
      iconName: string;
      isFeatured: boolean;
      displayOrder: string;
      status: "draft" | "published" | "archived";
      isPlaceholder: boolean;
    };
    setTitle(parsed.title);
    setSlug(parsed.slug);
    setBusinessId(parsed.businessId);
    setCategoryLabel(parsed.categoryLabel);
    setSummary(parsed.summary);
    setLocation(parsed.location);
    setProjectStatus(parsed.projectStatus);
    setCapacityType(parsed.capacityType);
    setCapacityValue(parsed.capacityValue);
    setCapacityUnit(parsed.capacityUnit);
    setCoverImageId(parsed.coverImageId);
    setHref(parsed.href);
    setIconName(parsed.iconName);
    setIsFeatured(parsed.isFeatured);
    setDisplayOrder(parsed.displayOrder);
    setStatus(parsed.status);
    setIsPlaceholder(parsed.isPlaceholder);
    setFormError(null);
    setFieldErrors({});
    setIsEditing(false);
  };

  const normalizedKwPreview = useMemo(() => {
    const trimmed = capacityValue.trim();
    if (!trimmed) return null;
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed < 0) return null;
    return normalizeCapacityToKw(parsed, capacityUnit);
  }, [capacityUnit, capacityValue]);

  const isPublishedSlugChanged =
    mode === "edit" &&
    initialProject?.status === "published" &&
    slug.trim() !== initialProject.slug;

  const handleBusinessChange = (nextBusinessId: string) => {
    setBusinessId(nextBusinessId);
    const biz = businesses.find((b) => b.id === nextBusinessId);
    if (biz && !categoryLabel.trim()) {
      setCategoryLabel(biz.category_label || biz.title);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError(null);
    setFieldErrors({});

    const parsedOrder = Number.parseInt(displayOrder, 10);
    const payload = {
      business_id: businessId,
      slug: slug.trim(),
      title: title.trim(),
      category_label: categoryLabel.trim(),
      project_status: projectStatus,
      location: location.trim(),
      capacity_type: capacityType,
      capacity_value:
        capacityValue.trim() === "" ? null : Number(capacityValue.trim()),
      capacity_unit: capacityUnit,
      summary: summary.trim(),
      href: href.trim() || null,
      icon_name: iconName || null,
      cover_image_id: coverImageId,
      is_featured: isFeatured,
      display_order: Number.isFinite(parsedOrder) ? parsedOrder : 0,
      status,
      is_placeholder: false,
    };

    setSaving(true);
    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/projects"
          : `/api/admin/projects/${initialProject?.id}`;
      const method = mode === "create" ? "POST" : "PATCH";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await res.json();

      if (!res.ok || !result.ok) {
        const message =
          result?.error?.message ?? "Could not save project changes.";
        setFormError(message);
        if (result?.error?.fieldErrors) {
          setFieldErrors(result.error.fieldErrors);
        }
        toast({
          variant: "error",
          title: "Save failed",
          description: message,
        });
        return;
      }

      const saved = result.data as ProjectRow;
      toast({
        variant: "success",
        title: mode === "create" ? "Project created" : "Project updated",
        description: saved.title,
      });

      if (mode === "create") {
        router.push(`/admin/projects/${saved.id}/edit`);
        router.refresh();
      } else {
        setSavedSnapshot(currentSnapshot);
        setIsEditing(false);
        router.refresh();
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Network error while saving.";
      setFormError(message);
      toast({
        variant: "error",
        title: "Save failed",
        description: message,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    if (!initialProject) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/projects/${initialProject.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "archived" }),
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        throw new Error(result?.error?.message ?? "Failed to archive project.");
      }
      setStatus("archived");
      setArchiveOpen(false);
      toast({
        variant: "success",
        title: "Project archived",
        description: initialProject.title,
      });
      router.refresh();
    } catch (err) {
      toast({
        variant: "error",
        title: "Archive failed",
        description:
          err instanceof Error ? err.message : "Could not archive project.",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!initialProject) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/projects/${initialProject.id}`, {
        method: "DELETE",
      });
      const result = await res.json();
      if (!res.ok || !result.ok) {
        throw new Error(result?.error?.message ?? "Failed to delete project.");
      }
      toast({
        variant: "success",
        title: "Project deleted",
        description: "Shared media assets were preserved.",
      });
      router.push("/admin/projects");
      router.refresh();
    } catch (err) {
      toast({
        variant: "error",
        title: "Delete failed",
        description:
          err instanceof Error ? err.message : "Could not delete project.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        breadcrumbs={[
          { label: "Dashboard", href: "/admin" },
          { label: "Projects", href: "/admin/projects" },
          { label: mode === "create" ? "New Project" : "Edit Project" },
        ]}
        title={
          mode === "create"
            ? "Add Project"
            : `Edit: ${initialProject?.title ?? "Project"}`
        }
        description={
          mode === "create"
            ? "Create a new renewable energy project record. Save as draft until all capacity values and details are verified."
            : "Update project metadata, operational status, capacity figures, cover image, and gallery order."
        }
        actions={
          <div className="flex flex-wrap items-center gap-2">
            {mode === "edit" && initialProject ? (
              <StatusBadge status={status} />
            ) : null}
            {mode === "edit" ? (
              <EditModeActions
                isEditing={isEditing}
                isDirty={isDirty}
                isSaving={saving}
                saveLabel="Save Changes"
                onEdit={() => setIsEditing(true)}
                onCancel={handleCancelEdit}
                onSave={() => {
                  const formEl = document.getElementById(
                    "admin-project-form",
                  ) as HTMLFormElement | null;
                  formEl?.requestSubmit();
                }}
              />
            ) : null}
            <Button asChild variant="outline" size="sm">
              <Link href="/admin/projects">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Back to Projects
              </Link>
            </Button>
          </div>
        }
      />

      {formError ? (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-card border border-error/30 bg-error-surface px-4 py-3 text-supporting text-error"
        >
          <AlertTriangle
            className="mt-0.5 h-5 w-5 shrink-0"
            aria-hidden="true"
          />
          <p>{formError}</p>
        </div>
      ) : null}

      <form
        id="admin-project-form"
        onSubmit={handleSubmit}
        className="flex flex-col gap-6"
      >
        <EditModeFieldset isEditing={isEditing} className="flex flex-col gap-6">
          {/* Basic Details */}
          <FormSection
            title="Project Identity"
            description="Core display details shown on homepage cards and business pages."
          >
            <FormField
              id="project-title"
              label="Project Title"
              required
              error={fieldErrors.title?.[0]}
            >
              <Input
                id="project-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={160}
                required
                placeholder="e.g. Solar Plant Phase I"
              />
            </FormField>

            <FormField
              id="project-slug"
              label="URL Slug"
              required
              error={fieldErrors.slug?.[0]}
              hint="Lowercase letters, numbers, and hyphens only."
            >
              <div className="flex items-center gap-2">
                <Input
                  id="project-slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  maxLength={160}
                  required
                  placeholder="solar-plant-phase-1"
                  className="font-mono"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  leadingIcon={<Wand2 className="h-4 w-4" />}
                  onClick={() => setSlug(slugify(title))}
                >
                  Auto
                </Button>
              </div>
            </FormField>

            {isPublishedSlugChanged ? (
              <div className="flex items-start gap-2.5 rounded-input border border-warning/30 bg-warning-surface px-3 py-2 text-xs text-warning sm:col-span-2">
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <p>
                  Changing the slug of a published project may break existing
                  links. Confirm this change is intentional before saving.
                </p>
              </div>
            ) : null}

            <FormField
              id="project-business"
              label="Business Category"
              required
              error={fieldErrors.business_id?.[0]}
            >
              <Select value={businessId} onValueChange={handleBusinessChange}>
                <SelectTrigger
                  id="project-business"
                  className="h-11 text-supporting"
                >
                  <SelectValue placeholder="Select business category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {businesses.map((biz) => (
                      <SelectItem key={biz.id} value={biz.id}>
                        {biz.title}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="project-category-label"
              label="Display Category Label"
              required
              error={fieldErrors.category_label?.[0]}
              hint="Badge label shown on project cards (e.g. Solar Energy)."
            >
              <Input
                id="project-category-label"
                value={categoryLabel}
                onChange={(e) => setCategoryLabel(e.target.value)}
                maxLength={80}
                required
              />
            </FormField>

            <FormField
              id="project-summary"
              label="Summary / Excerpt"
              error={fieldErrors.summary?.[0]}
              className="sm:col-span-2"
              hint="Displayed on public project cards. Avoid unverified claims or placeholder metrics."
            >
              <Textarea
                id="project-summary"
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                maxLength={1500}
                rows={4}
                placeholder="Concise factual summary of the project..."
              />
            </FormField>
          </FormSection>

          {/* Location & Status */}
          <FormSection
            title="Location, Status & Placement"
            description="Keep operational project status separate from CMS publication status."
          >
            <FormField
              id="project-location"
              label="Location"
              error={fieldErrors.location?.[0]}
            >
              <Input
                id="project-location"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                maxLength={200}
                placeholder="e.g. Tamil Nadu, India"
              />
            </FormField>

            <FormField
              id="project-operational-status"
              label="Operational Project Status"
              required
              error={fieldErrors.project_status?.[0]}
              hint="Indicates field execution progress."
            >
              <Select
                value={projectStatus}
                onValueChange={(value) =>
                  setProjectStatus(value as "ongoing" | "completed")
                }
              >
                <SelectTrigger
                  id="project-operational-status"
                  className="h-11 text-supporting"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="ongoing">Ongoing</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="project-publication-status"
              label="Publication Status"
              required
              error={fieldErrors.status?.[0]}
              hint="Controls visibility on the public website and capacity summary view."
            >
              <Select
                value={status}
                onValueChange={(value) =>
                  setStatus(value as "draft" | "published" | "archived")
                }
              >
                <SelectTrigger
                  id="project-publication-status"
                  className="h-11 text-supporting"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="draft">Draft</SelectItem>
                    <SelectItem value="published">Published</SelectItem>
                    <SelectItem value="archived">Archived</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormField>

            <FormField
              id="project-display-order"
              label="Display Order"
              error={fieldErrors.display_order?.[0]}
              hint="Lower numbers appear first."
            >
              <Input
                id="project-display-order"
                type="number"
                min={0}
                max={1000}
                value={displayOrder}
                onChange={(e) => setDisplayOrder(e.target.value)}
              />
            </FormField>

            <FormField
              id="project-href"
              label="Destination Link (Optional)"
              error={fieldErrors.href?.[0]}
              hint="Internal path (e.g. /businesses/solar-plant) or https:// URL."
            >
              <Input
                id="project-href"
                value={href}
                onChange={(e) => setHref(e.target.value)}
                maxLength={400}
                placeholder="/businesses/solar-plant"
              />
            </FormField>

            <FormField
              id="project-icon"
              label="Category Icon"
              error={fieldErrors.icon_name?.[0]}
            >
              <Select
                value={iconName || "default"}
                onValueChange={(value) =>
                  setIconName(value === "default" ? "" : value)
                }
              >
                <SelectTrigger
                  id="project-icon"
                  className="h-11 text-supporting"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="default">
                      Default (by business)
                    </SelectItem>
                    <SelectItem value="solar">Solar Panel</SelectItem>
                    <SelectItem value="wind">Wind Turbine</SelectItem>
                    <SelectItem value="power">Power Energy</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormField>

            <div className="flex flex-col gap-3 rounded-card border border-subtle bg-cream/40 p-4 sm:col-span-2">
              <label className="flex items-center gap-2.5 text-supporting font-medium text-forest">
                <input
                  type="checkbox"
                  checked={isFeatured}
                  onChange={(e) => setIsFeatured(e.target.checked)}
                  className="h-4 w-4 accent-forest"
                />
                Featured project (highlight on homepage)
              </label>
            </div>
          </FormSection>

          {/* Capacity */}
          <FormSection
            title="Capacity"
            description="Installed and planned capacities are stored separately and automatically normalized to kW in PostgreSQL."
          >
            <FormField
              id="project-capacity-type"
              label="Capacity Classification"
              required
              error={fieldErrors.capacity_type?.[0]}
            >
              <Select
                value={capacityType}
                onValueChange={(value) =>
                  setCapacityType(value as "installed" | "planned")
                }
              >
                <SelectTrigger
                  id="project-capacity-type"
                  className="h-11 text-supporting"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="installed">Installed</SelectItem>
                    <SelectItem value="planned">Planned / Ongoing</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </FormField>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                id="project-capacity-value"
                label="Capacity Value"
                error={fieldErrors.capacity_value?.[0]}
                hint="Leave blank if unverified."
              >
                <Input
                  id="project-capacity-value"
                  type="number"
                  step="0.001"
                  min={0}
                  value={capacityValue}
                  onChange={(e) => setCapacityValue(e.target.value)}
                  placeholder="e.g. 500"
                />
              </FormField>

              <FormField
                id="project-capacity-unit"
                label="Unit"
                required
                error={fieldErrors.capacity_unit?.[0]}
              >
                <Select
                  value={capacityUnit}
                  onValueChange={(value) =>
                    setCapacityUnit(value as "kW" | "MW")
                  }
                >
                  <SelectTrigger
                    id="project-capacity-unit"
                    className="h-11 text-supporting"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectGroup>
                      <SelectItem value="kW">kW</SelectItem>
                      <SelectItem value="MW">MW</SelectItem>
                    </SelectGroup>
                  </SelectContent>
                </Select>
              </FormField>
            </div>

            <div className="rounded-input border border-subtle bg-cream/40 px-4 py-3 text-supporting text-text-secondary sm:col-span-2">
              Normalized capacity (database{" "}
              <code className="font-mono text-xs text-forest">capacity_kw</code>
              ):{" "}
              <span className="font-semibold text-forest tabular-nums">
                {normalizedKwPreview !== null
                  ? `${numberFormatter.format(normalizedKwPreview)} kW`
                  : "Not set (excluded from numeric totals)"}
              </span>
            </div>
          </FormSection>

          {/* Cover Image */}
          <FormSection
            title="Cover Image"
            description="Select an approved public image for project cards and previews."
          >
            <div className="sm:col-span-2">
              <MediaAssetPicker
                id="project-cover-image"
                label="Project Cover Image"
                value={coverImageId}
                assets={mediaAssets}
                previewAspect="og"
                error={fieldErrors.cover_image_id?.[0]}
                onChange={setCoverImageId}
              />
            </div>
          </FormSection>

          {/* Schema Transparency Note */}
          <div className="rounded-card border border-subtle bg-surface-white px-5 py-3 text-xs text-text-secondary">
            Note: The deployed <code className="font-mono">projects</code> table
            currently stores <code className="font-mono">summary</code>,{" "}
            <code className="font-mono">href</code>, and gallery captions/alt
            text. Dedicated project SEO and long-form detail columns are not
            part of the current schema and are intentionally not simulated here.
          </div>

          {/* Form Actions */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-subtle bg-surface-white px-5 py-4">
            <div className="flex flex-wrap items-center gap-2">
              {mode === "edit" && initialProject ? (
                <>
                  {status !== "archived" ? (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={saving}
                      leadingIcon={<Archive className="h-4 w-4" />}
                      onClick={() => setArchiveOpen(true)}
                    >
                      Archive
                    </Button>
                  ) : null}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={saving}
                    className="text-error hover:bg-error-surface hover:text-error"
                    leadingIcon={<Trash2 className="h-4 w-4" />}
                    onClick={() => setDeleteOpen(true)}
                  >
                    Delete
                  </Button>
                </>
              ) : null}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button asChild variant="outline" size="sm">
                <Link href="/admin/projects">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Cancel
                </Link>
              </Button>
              <Button
                type="submit"
                variant="coral"
                size="sm"
                loading={saving}
                disabled={mode === "edit" && (!isEditing || !isDirty)}
                leadingIcon={<Save className="h-4 w-4" />}
              >
                {mode === "create" ? "Create Project" : "Save Changes"}
              </Button>
            </div>
          </div>
        </EditModeFieldset>
      </form>

      {/* Gallery Management (Edit Mode) */}
      {mode === "edit" && initialProject ? (
        <ProjectGalleryManager
          projectId={initialProject.id}
          initialImages={initialImages}
          mediaAssets={mediaAssets}
          onCoverSynced={(nextCoverId) => setCoverImageId(nextCoverId)}
        />
      ) : (
        <div className="rounded-card border border-dashed border-subtle bg-surface-white px-5 py-4 text-supporting text-text-secondary">
          Save this project first to attach and reorder multiple gallery images.
        </div>
      )}

      {/* Archive Confirm */}
      {initialProject ? (
        <ConfirmDialog
          open={archiveOpen}
          onOpenChange={setArchiveOpen}
          title="Archive this project?"
          description={`"${initialProject.title}" will be hidden from public views and excluded from published capacity totals, while preserving all data.`}
          confirmLabel="Archive"
          loading={saving}
          onConfirm={() => void handleArchive()}
        />
      ) : null}

      {/* Delete Confirm */}
      {initialProject ? (
        <ConfirmDialog
          open={deleteOpen}
          onOpenChange={setDeleteOpen}
          title="Permanently delete project?"
          description="This permanently removes the project record and gallery links. Shared media assets remain safely in Supabase Storage."
          confirmLabel="Delete Project"
          variant="danger"
          loading={saving}
          onConfirm={() => void handleDelete()}
        />
      ) : null}
    </div>
  );
}
