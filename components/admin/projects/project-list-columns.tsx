"use client";

import {
  Archive,
  ArchiveRestore,
  Image as ImageIcon,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { StatusBadge, type AdminDataTableColumn } from "@/components/admin";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { ProjectListItem } from "@/services/admin-projects/shared";

const capacityFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

export function formatCapacityKw(kw: number): string {
  if (kw >= 1000) {
    return `${capacityFormatter.format(kw / 1000)} MW`;
  }
  return `${capacityFormatter.format(kw)} kW`;
}

export function formatProjectCapacity(project: ProjectListItem): string {
  if (
    typeof project.capacity_value !== "number" ||
    !Number.isFinite(project.capacity_value)
  ) {
    return "—";
  }
  return `${capacityFormatter.format(project.capacity_value)} ${project.capacity_unit}`;
}

export function createProjectListColumns({
  onArchive,
  onDelete,
}: {
  onArchive: (row: ProjectListItem) => void;
  onDelete: (row: ProjectListItem) => void;
}): readonly AdminDataTableColumn<ProjectListItem>[] {
  return [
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
            onClick={() => onArchive(row)}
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
            onClick={() => onDelete(row)}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];
}
