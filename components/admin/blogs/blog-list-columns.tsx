"use client";

import {
  Archive,
  ArchiveRestore,
  Clock,
  Image as ImageIcon,
  Pencil,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { AdminDataTableColumn } from "@/components/admin/admin-data-table";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";
import { formatReadingTime } from "@/lib/utils/reading-time";
import type { BlogListItem } from "@/services/admin-blogs/shared";

function formatShortDate(iso: string | null): string {
  if (!iso) return "Not published";
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return "Invalid date";
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function createBlogListColumns({
  onArchive,
  onDelete,
}: {
  onArchive: (row: BlogListItem) => void;
  onDelete: (row: BlogListItem) => void;
}): readonly AdminDataTableColumn<BlogListItem>[] {
  return [
    {
      id: "article",
      header: "Article",
      cell: (row) => (
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative h-12 w-18 shrink-0 overflow-hidden rounded-button border border-subtle bg-cream">
            {row.cover_image_url ? (
              <Image
                src={row.cover_image_url}
                alt={row.cover_image_alt || row.title}
                fill
                sizes="72px"
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-text-secondary/60">
                <ImageIcon className="h-4 w-4" aria-hidden="true" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <Link
                href={`/admin/blogs/${row.id}/edit`}
                className="max-w-xs truncate font-medium text-forest hover:text-coral-accessible hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
              >
                {row.title}
              </Link>
              {row.is_featured ? (
                <span
                  title="Featured article"
                  className="inline-flex items-center gap-1 rounded-full bg-warning-surface px-2 py-0.5 text-xs font-medium text-warning"
                >
                  <Star className="h-3 w-3" aria-hidden="true" />
                  <span>Featured</span>
                </span>
              ) : null}
            </div>
            <p className="max-w-xs truncate text-xs text-text-secondary">
              /blogs/{row.slug}
            </p>
          </div>
        </div>
      ),
    },
    {
      id: "category",
      header: "Category",
      cell: (row) => (
        <span className="inline-flex rounded-button bg-cream px-2.5 py-1 text-xs font-medium text-forest">
          {row.category_name ?? "Uncategorized"}
        </span>
      ),
    },
    {
      id: "reading_time",
      header: "Reading Time",
      cell: (row) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-text-secondary tabular-nums">
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{formatReadingTime(row.reading_time_minutes)}</span>
        </span>
      ),
    },
    {
      id: "published_at",
      header: "Published",
      cell: (row) => (
        <span className="text-xs whitespace-nowrap text-text-secondary tabular-nums">
          {formatShortDate(row.published_at)}
        </span>
      ),
    },
    {
      id: "status",
      header: "Status",
      cell: (row) => <StatusBadge status={row.status} />,
    },
    {
      id: "actions",
      header: "Actions",
      align: "right",
      cell: (row) => (
        <div className="flex items-center justify-end gap-1">
          <Button asChild variant="outline" size="sm">
            <Link href={`/admin/blogs/${row.id}/edit`}>
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Edit</span>
            </Link>
          </Button>
          <button
            type="button"
            onClick={() => onArchive(row)}
            aria-label={
              row.status === "archived"
                ? `Restore ${row.title}`
                : `Archive ${row.title}`
            }
            title={
              row.status === "archived" ? "Restore to draft" : "Archive article"
            }
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            {row.status === "archived" ? (
              <ArchiveRestore className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Archive className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            onClick={() => onDelete(row)}
            aria-label={`Delete ${row.title}`}
            title="Delete permanently"
            className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-error transition-colors hover:bg-error-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus-ring"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      ),
    },
  ];
}
