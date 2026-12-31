"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import {
  Check,
  Copy,
  HardDrive,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Link2,
  List,
  RefreshCw,
  Save,
  Trash2,
  UploadCloud,
  X,
} from "lucide-react";
import Image from "next/image";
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
import { TableToolbar } from "@/components/admin/table-toolbar";
import { useAdminToast } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils/cn";
import type {
  MediaAssetWithUsage,
  MediaListResult,
} from "@/services/admin-media.service";
import { MediaUploadDropzone } from "./media-upload-dropzone";

export interface AdminMediaViewProps {
  initialData: MediaListResult;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatMimeLabel(mime: string): string {
  return mime.replace("image/", "").toUpperCase();
}

export function AdminMediaView({ initialData }: AdminMediaViewProps) {
  const { toast } = useAdminToast();
  const [data, setData] = useState<MediaListResult>(initialData);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showUploadPanel, setShowUploadPanel] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [mimeType, setMimeType] = useState("all");
  const [usage, setUsage] = useState("all");
  const [illustrative, setIllustrative] = useState("all");
  const [page, setPage] = useState(1);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Selected asset modal
  const [selectedAsset, setSelectedAsset] =
    useState<MediaAssetWithUsage | null>(null);
  const [editFileName, setEditFileName] = useState("");
  const [editAltText, setEditAltText] = useState("");
  const [editCaption, setEditCaption] = useState("");
  const [editIllustrative, setEditIllustrative] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<MediaAssetWithUsage | null>(
    null,
  );
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchMedia = useCallback(
    async (overrides?: {
      page?: number;
      search?: string;
      mimeType?: string;
      usage?: string;
      illustrative?: string;
    }) => {
      const nextPage = overrides?.page ?? page;
      const nextSearch = overrides?.search ?? search;
      const nextMime = overrides?.mimeType ?? mimeType;
      const nextUsage = overrides?.usage ?? usage;
      const nextIllustrative = overrides?.illustrative ?? illustrative;

      setIsLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(nextPage),
          pageSize: "24",
          mimeType: nextMime,
          usage: nextUsage,
          illustrative: nextIllustrative,
        });
        if (nextSearch.trim()) {
          params.set("search", nextSearch.trim());
        }

        const res = await fetch(`/api/admin/media?${params.toString()}`, {
          method: "GET",
          cache: "no-store",
        });

        const payload = (await res.json().catch(() => null)) as
          | { ok: true; data: MediaListResult }
          | { ok: false; error?: { message?: string } }
          | null;

        if (!res.ok || !payload || !payload.ok) {
          throw new Error(
            payload && !payload.ok
              ? payload.error?.message || "Failed to load media library."
              : "Failed to load media library.",
          );
        }

        setData(payload.data);
      } catch (err) {
        const msg =
          err instanceof Error ? err.message : "Failed to load media library.";
        setError(msg);
      } finally {
        setIsLoading(false);
      }
    },
    [illustrative, mimeType, page, search, usage],
  );

  const openAsset = useCallback((asset: MediaAssetWithUsage) => {
    setSelectedAsset(asset);
    setEditFileName(asset.file_name);
    setEditAltText(asset.alt_text);
    setEditCaption(asset.caption ?? "");
    setEditIllustrative(asset.is_illustrative);
  }, []);

  const handleCopyUrl = useCallback(
    async (asset: MediaAssetWithUsage) => {
      if (!asset.public_url) return;
      try {
        await navigator.clipboard.writeText(asset.public_url);
        setCopiedId(asset.id);
        toast({
          title: "URL copied",
          description: "Public image URL copied to clipboard.",
          variant: "success",
        });
        window.setTimeout(() => {
          setCopiedId((prev) => (prev === asset.id ? null : prev));
        }, 2000);
      } catch {
        toast({
          title: "Copy failed",
          description: "Unable to access clipboard.",
          variant: "error",
        });
      }
    },
    [toast],
  );

  const handleSaveMetadata = async () => {
    if (!selectedAsset) return;
    setIsSaving(true);
    try {
      const res = await fetch(`/api/admin/media/${selectedAsset.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file_name: editFileName.trim(),
          alt_text: editAltText.trim(),
          caption: editCaption.trim() || null,
          is_illustrative: editIllustrative,
        }),
      });

      const payload = (await res.json().catch(() => null)) as
        | { ok: true; data: MediaAssetWithUsage }
        | { ok: false; error?: { message?: string } }
        | null;

      if (!res.ok || !payload || !payload.ok) {
        throw new Error(
          payload && !payload.ok
            ? payload.error?.message || "Failed to update metadata."
            : "Failed to update metadata.",
        );
      }

      setSelectedAsset(payload.data);
      toast({
        title: "Metadata updated",
        description: `Saved changes for ${payload.data.file_name}.`,
        variant: "success",
      });
      void fetchMedia();
    } catch (err) {
      toast({
        title: "Update failed",
        description:
          err instanceof Error ? err.message : "Failed to update metadata.",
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
      const res = await fetch(`/api/admin/media/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const payload = (await res.json().catch(() => null)) as
        { ok: true } | { ok: false; error?: { message?: string } } | null;

      if (!res.ok || !payload || !payload.ok) {
        throw new Error(
          payload && !payload.ok
            ? payload.error?.message || "Failed to delete media asset."
            : "Failed to delete media asset.",
        );
      }

      toast({
        title: "Image deleted",
        description: `Removed ${deleteTarget.file_name} from the Media Library.`,
        variant: "success",
      });
      setDeleteTarget(null);
      if (selectedAsset?.id === deleteTarget.id) {
        setSelectedAsset(null);
      }
      void fetchMedia();
    } catch (err) {
      toast({
        title: "Cannot delete image",
        description:
          err instanceof Error ? err.message : "Failed to delete image.",
        variant: "error",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const listColumns: readonly AdminDataTableColumn<MediaAssetWithUsage>[] = [
    {
      id: "preview",
      header: "Asset",
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-input border border-subtle bg-cream">
            {row.public_url ? (
              <Image
                src={row.public_url}
                alt={row.alt_text || row.file_name}
                fill
                sizes="64px"
                className="object-cover"
              />
            ) : null}
          </div>
          <div className="min-w-0">
            <p className="max-w-xs truncate font-medium text-forest">
              {row.file_name}
            </p>
            <p className="max-w-xs truncate text-xs text-text-secondary">
              {row.alt_text || "No alt text"}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "format",
      header: "Format / Size",
      cell: (row) => (
        <div className="text-xs text-text-secondary tabular-nums">
          <p className="font-medium text-forest">
            {formatMimeLabel(row.mime_type)}
          </p>
          <p>{formatBytes(row.byte_size)}</p>
        </div>
      ),
    },
    {
      id: "dimensions",
      header: "Dimensions",
      cell: (row) => (
        <span className="text-xs text-text-secondary tabular-nums">
          {row.width && row.height ? `${row.width} × ${row.height}` : "—"}
        </span>
      ),
    },
    {
      id: "usage",
      header: "Usage",
      cell: (row) =>
        row.usageCount > 0 ? (
          <span className="inline-flex items-center gap-1 rounded-full bg-success-surface px-2.5 py-0.5 text-xs font-medium text-success">
            <Link2 className="h-3 w-3" aria-hidden="true" />
            {row.usageCount} {row.usageCount === 1 ? "ref" : "refs"}
          </span>
        ) : (
          <span className="inline-flex rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary">
            Unused
          </span>
        ),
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
            leadingIcon={<ImageIcon className="h-3.5 w-3.5" />}
            onClick={() => openAsset(row)}
          >
            Manage
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            aria-label={`Copy URL for ${row.file_name}`}
            leadingIcon={
              copiedId === row.id ? (
                <Check className="h-3.5 w-3.5 text-success" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )
            }
            onClick={() => {
              void handleCopyUrl(row);
            }}
          >
            Copy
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
          { label: "Media Library" },
        ]}
        title="Media Library"
        description="Upload, organize, inspect usage references, and replace approved public raster images."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              loading={isLoading}
              leadingIcon={<RefreshCw className="h-4 w-4" />}
              onClick={() => {
                void fetchMedia();
              }}
            >
              Refresh
            </Button>
            <Button
              type="button"
              variant="coral"
              size="sm"
              leadingIcon={<UploadCloud className="h-4 w-4" />}
              onClick={() => setShowUploadPanel((prev) => !prev)}
            >
              {showUploadPanel ? "Hide Uploader" : "Upload Images"}
            </Button>
          </div>
        }
      />

      {/* Summary KPI cards */}
      <section aria-label="Media summary">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <AdminStatCard
            label="Total Assets"
            value={data.summary.total}
            icon={<ImageIcon className="h-5 w-5" />}
            description="Public raster images"
          />
          <AdminStatCard
            label="Referenced Assets"
            value={data.summary.used}
            icon={<Link2 className="h-5 w-5" />}
            description="Protected from deletion"
          />
          <AdminStatCard
            label="Unused Assets"
            value={data.summary.unused}
            icon={<Layers className="h-5 w-5" />}
            description="Safe to review or remove"
          />
          <AdminStatCard
            label="Total Storage"
            value={formatBytes(data.summary.totalBytes)}
            icon={<HardDrive className="h-5 w-5" />}
            description="In public-media bucket"
          />
        </div>
      </section>

      {/* Collapsible Upload Dropzone */}
      {showUploadPanel ? (
        <section
          aria-label="Upload new images"
          className="rounded-card border border-subtle bg-surface-white p-5"
        >
          <MediaUploadDropzone
            multiple
            onUploaded={(asset) => {
              toast({
                title: "Image uploaded",
                description: `${asset.file_name} added to the Media Library.`,
                variant: "success",
              });
              void fetchMedia({ page: 1 });
              setPage(1);
            }}
            onDuplicate={(_duplicateId, message) => {
              toast({
                title: "Duplicate detected",
                description: message,
                variant: "info",
              });
            }}
          />
        </section>
      ) : null}

      {/* Toolbar */}
      <TableToolbar
        search={
          <SearchInput
            id="media-search"
            value={search}
            placeholder="Search filename, alt text, or caption..."
            onChange={(nextValue) => {
              setSearch(nextValue);
              setPage(1);
              void fetchMedia({ search: nextValue, page: 1 });
            }}
          />
        }
        filters={
          <div className="flex flex-wrap items-center gap-2">
            <Select
              value={mimeType}
              onValueChange={(value) => {
                setMimeType(value);
                setPage(1);
                void fetchMedia({ mimeType: value, page: 1 });
              }}
            >
              <SelectTrigger
                className="w-36 bg-surface-white"
                aria-label="Filter by format"
              >
                <SelectValue placeholder="Format" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All formats</SelectItem>
                <SelectItem value="image/jpeg">JPEG</SelectItem>
                <SelectItem value="image/png">PNG</SelectItem>
                <SelectItem value="image/webp">WebP</SelectItem>
                <SelectItem value="image/avif">AVIF</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={usage}
              onValueChange={(value) => {
                setUsage(value);
                setPage(1);
                void fetchMedia({ usage: value, page: 1 });
              }}
            >
              <SelectTrigger
                className="w-36 bg-surface-white"
                aria-label="Filter by usage"
              >
                <SelectValue placeholder="Usage" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All usage</SelectItem>
                <SelectItem value="used">Referenced</SelectItem>
                <SelectItem value="unused">Unused</SelectItem>
              </SelectContent>
            </Select>

            <Select
              value={illustrative}
              onValueChange={(value) => {
                setIllustrative(value);
                setPage(1);
                void fetchMedia({ illustrative: value, page: 1 });
              }}
            >
              <SelectTrigger
                className="w-40 bg-surface-white"
                aria-label="Filter by classification"
              >
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All assets</SelectItem>
                <SelectItem value="true">Illustrative</SelectItem>
                <SelectItem value="false">Brand / Real</SelectItem>
              </SelectContent>
            </Select>
          </div>
        }
        actions={
          <div className="inline-flex items-center gap-1 rounded-button border border-subtle bg-surface-white p-0.5">
            <Button
              type="button"
              variant={viewMode === "grid" ? "forest" : "outline"}
              size="sm"
              aria-label="Grid view"
              aria-pressed={viewMode === "grid"}
              leadingIcon={<LayoutGrid className="h-4 w-4" />}
              onClick={() => setViewMode("grid")}
              className="min-h-8 border-transparent px-2.5"
            >
              Grid
            </Button>
            <Button
              type="button"
              variant={viewMode === "list" ? "forest" : "outline"}
              size="sm"
              aria-label="List view"
              aria-pressed={viewMode === "list"}
              leadingIcon={<List className="h-4 w-4" />}
              onClick={() => setViewMode("list")}
              className="min-h-8 border-transparent px-2.5"
            >
              List
            </Button>
          </div>
        }
      />

      {error ? (
        <ErrorState
          title="Could not load media library"
          message={error}
          onRetry={() => {
            void fetchMedia();
          }}
          retrying={isLoading}
        />
      ) : null}

      {/* Content */}
      {data.items.length === 0 && !isLoading ? (
        <EmptyState
          icon={<ImageIcon className="h-6 w-6" />}
          title="No media assets found"
          description="Try adjusting your search or filters, or upload a new approved raster image."
          action={
            <Button
              type="button"
              variant="coral"
              size="sm"
              leadingIcon={<UploadCloud className="h-4 w-4" />}
              onClick={() => setShowUploadPanel(true)}
            >
              Upload Images
            </Button>
          }
        />
      ) : viewMode === "grid" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data.items.map((asset) => (
            <div
              key={asset.id}
              className="group flex flex-col overflow-hidden rounded-card border border-subtle bg-surface-white transition-colors duration-150 hover:border-forest/45"
            >
              <button
                type="button"
                onClick={() => openAsset(asset)}
                className="relative aspect-video w-full overflow-hidden border-b border-subtle bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {asset.public_url ? (
                  <Image
                    src={asset.public_url}
                    alt={asset.alt_text || asset.file_name}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 280px"
                    className={cn(
                      asset.storage_path.startsWith("logos/")
                        ? "object-contain p-3"
                        : "object-cover",
                    )}
                  />
                ) : null}
                {asset.usageCount > 0 ? (
                  <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-forest/90 px-2 py-0.5 text-xs font-medium text-cream">
                    <Link2 className="h-3 w-3" aria-hidden="true" />
                    {asset.usageCount}
                  </span>
                ) : null}
                {asset.is_illustrative ? (
                  <span className="absolute top-2 right-2 rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning">
                    Illustrative
                  </span>
                ) : null}
              </button>

              <div className="flex flex-1 flex-col gap-2 p-3">
                <div className="min-w-0">
                  <p className="truncate text-supporting font-semibold text-forest">
                    {asset.file_name}
                  </p>
                  <p className="truncate text-xs text-text-secondary">
                    {asset.alt_text || "No alt text added"}
                  </p>
                </div>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-subtle pt-2 text-xs text-text-secondary tabular-nums">
                  <span>
                    {formatMimeLabel(asset.mime_type)} ·{" "}
                    {formatBytes(asset.byte_size)}
                  </span>
                  {asset.width && asset.height ? (
                    <span>
                      {asset.width}×{asset.height}
                    </span>
                  ) : null}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    leadingIcon={<ImageIcon className="h-3.5 w-3.5" />}
                    onClick={() => openAsset(asset)}
                  >
                    Manage
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label={`Copy URL for ${asset.file_name}`}
                    leadingIcon={
                      copiedId === asset.id ? (
                        <Check className="h-3.5 w-3.5 text-success" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={() => {
                      void handleCopyUrl(asset);
                    }}
                  >
                    Copy
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <AdminDataTable
          caption="Media library assets"
          columns={listColumns}
          data={data.items}
          getRowKey={(row) => row.id}
          loading={isLoading}
        />
      )}

      {data.pagination.totalPages > 1 ? (
        <Pagination
          page={data.pagination.page}
          pageSize={data.pagination.pageSize}
          total={data.pagination.total}
          totalPages={data.pagination.totalPages}
          onPageChange={(nextPage) => {
            setPage(nextPage);
            void fetchMedia({ page: nextPage });
          }}
        />
      ) : null}

      {/* Asset Detail / Edit / Replace Dialog */}
      <DialogPrimitive.Root
        open={Boolean(selectedAsset)}
        onOpenChange={(open) => {
          if (!open) setSelectedAsset(null);
        }}
      >
        <DialogPrimitive.Portal>
          <DialogPrimitive.Overlay className="fixed inset-0 z-40 bg-dark/60 backdrop-blur-xs" />
          <DialogPrimitive.Content className="fixed top-1/2 left-1/2 z-50 flex max-h-mobile-menu w-full max-w-4xl -translate-x-1/2 -translate-y-1/2 flex-col rounded-card border border-subtle bg-surface-white shadow-floating focus:outline-none">
            {selectedAsset ? (
              <>
                <div className="flex items-start justify-between gap-4 border-b border-subtle px-5 py-4 sm:px-6">
                  <div className="min-w-0 space-y-1">
                    <DialogPrimitive.Title className="truncate text-feature-title font-display text-forest">
                      {selectedAsset.file_name}
                    </DialogPrimitive.Title>
                    <DialogPrimitive.Description className="text-xs text-text-secondary">
                      {formatMimeLabel(selectedAsset.mime_type)} ·{" "}
                      {formatBytes(selectedAsset.byte_size)}
                      {selectedAsset.width && selectedAsset.height
                        ? ` · ${selectedAsset.width} × ${selectedAsset.height}px`
                        : ""}
                    </DialogPrimitive.Description>
                  </div>
                  <DialogPrimitive.Close
                    aria-label="Close asset details"
                    className="inline-flex min-h-touch min-w-touch shrink-0 items-center justify-center rounded-button text-text-secondary transition-colors duration-150 hover:bg-cream hover:text-forest focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
                  >
                    <X className="h-5 w-5" aria-hidden="true" />
                  </DialogPrimitive.Close>
                </div>

                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left: Preview + Replace + URL */}
                    <div className="flex flex-col gap-4 lg:col-span-5">
                      <div className="relative aspect-video w-full overflow-hidden rounded-card border border-subtle bg-cream">
                        {selectedAsset.public_url ? (
                          <Image
                            src={selectedAsset.public_url}
                            alt={
                              selectedAsset.alt_text || selectedAsset.file_name
                            }
                            fill
                            sizes="(max-width: 1024px) 100vw, 380px"
                            className={cn(
                              selectedAsset.storage_path.startsWith("logos/")
                                ? "object-contain p-4"
                                : "object-cover",
                            )}
                          />
                        ) : null}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          leadingIcon={
                            copiedId === selectedAsset.id ? (
                              <Check className="h-4 w-4 text-success" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )
                          }
                          onClick={() => {
                            void handleCopyUrl(selectedAsset);
                          }}
                        >
                          {copiedId === selectedAsset.id
                            ? "Copied URL"
                            : "Copy Public URL"}
                        </Button>

                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={selectedAsset.usageCount > 0}
                          leadingIcon={<Trash2 className="h-4 w-4" />}
                          onClick={() => setDeleteTarget(selectedAsset)}
                          className={cn(
                            selectedAsset.usageCount === 0 &&
                              "border-error/40 text-error hover:bg-error-surface hover:text-error",
                          )}
                        >
                          Delete
                        </Button>
                      </div>

                      {/* Replace image upload */}
                      <div className="space-y-2 rounded-card border border-subtle bg-cream/40 p-3">
                        <p className="text-xs font-semibold text-forest">
                          Replace Image File
                        </p>
                        <p className="text-xs text-text-secondary">
                          Replaces the underlying file at a new unique path
                          while preserving all {selectedAsset.usageCount}{" "}
                          content reference(s).
                        </p>
                        <MediaUploadDropzone
                          compact
                          multiple={false}
                          endpoint={`/api/admin/media/${selectedAsset.id}/replace`}
                          onUploaded={(updated) => {
                            setSelectedAsset(updated);
                            toast({
                              title: "Image replaced",
                              description:
                                "Content references were preserved with the new image URL.",
                              variant: "success",
                            });
                            void fetchMedia();
                          }}
                          onDuplicate={(_dupId, message) => {
                            toast({
                              title: "Duplicate image",
                              description: message,
                              variant: "info",
                            });
                          }}
                        />
                      </div>
                    </div>

                    {/* Right: Metadata editor & Usage References */}
                    <div className="flex flex-col gap-5 lg:col-span-7">
                      <div className="flex flex-col gap-4 rounded-card border border-subtle bg-cream/30 p-4">
                        <h3 className="text-supporting font-semibold text-forest">
                          Image Metadata
                        </h3>

                        <FormField id="media-edit-filename" label="File Name">
                          <Input
                            id="media-edit-filename"
                            value={editFileName}
                            onChange={(e) => setEditFileName(e.target.value)}
                            className="bg-surface-white"
                          />
                        </FormField>

                        <FormField
                          id="media-edit-alt"
                          label="Alt Text"
                          hint="Describe the image clearly for accessibility and SEO."
                        >
                          <Textarea
                            id="media-edit-alt"
                            rows={2}
                            value={editAltText}
                            onChange={(e) => setEditAltText(e.target.value)}
                            className="bg-surface-white"
                          />
                        </FormField>

                        <FormField id="media-edit-caption" label="Caption">
                          <Input
                            id="media-edit-caption"
                            value={editCaption}
                            onChange={(e) => setEditCaption(e.target.value)}
                            placeholder="Optional caption"
                            className="bg-surface-white"
                          />
                        </FormField>

                        <label className="inline-flex cursor-pointer items-center gap-2 text-supporting text-forest">
                          <input
                            type="checkbox"
                            checked={editIllustrative}
                            onChange={(e) =>
                              setEditIllustrative(e.target.checked)
                            }
                            className="h-4 w-4 rounded border-subtle accent-forest"
                          />
                          <span>Mark as illustrative / stock photography</span>
                        </label>

                        <div className="flex justify-end">
                          <Button
                            type="button"
                            variant="coral"
                            size="sm"
                            loading={isSaving}
                            leadingIcon={<Save className="h-4 w-4" />}
                            onClick={() => {
                              void handleSaveMetadata();
                            }}
                          >
                            {isSaving ? "Saving..." : "Save Metadata"}
                          </Button>
                        </div>
                      </div>

                      {/* Usage References */}
                      <div className="flex flex-col gap-3 rounded-card border border-subtle bg-surface-white p-4">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-supporting font-semibold text-forest">
                            Usage References ({selectedAsset.usageCount})
                          </h3>
                          {selectedAsset.usageCount > 0 ? (
                            <span className="rounded-full bg-warning-surface px-2.5 py-0.5 text-xs font-medium text-warning">
                              Delete Protected
                            </span>
                          ) : (
                            <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-medium text-text-secondary">
                              Unused
                            </span>
                          )}
                        </div>

                        {selectedAsset.usages.length === 0 ? (
                          <p className="text-xs text-text-secondary">
                            This image is not currently referenced by any page,
                            section, business, project, blog, or site setting.
                          </p>
                        ) : (
                          <ul className="flex max-h-48 flex-col gap-1.5 overflow-y-auto">
                            {selectedAsset.usages.map((ref) => (
                              <li
                                key={`${ref.entity}-${ref.recordId}-${ref.field}`}
                                className="flex items-center justify-between gap-2 rounded-input border border-subtle bg-cream/40 px-3 py-2 text-xs"
                              >
                                <span className="min-w-0 truncate font-medium text-forest">
                                  {ref.label}
                                </span>
                                <span className="shrink-0 rounded-full bg-surface-white px-2 py-0.5 text-xs text-text-secondary">
                                  {ref.source === "jsonb" ? "JSONB" : "Field"}
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </DialogPrimitive.Content>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>

      {/* Safe Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        title="Delete Media Asset"
        description={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.file_name}" from Supabase Storage and the Media Library? This action cannot be undone.`
            : ""
        }
        confirmLabel="Delete Image"
        variant="danger"
        loading={isDeleting}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
      />
    </div>
  );
}
