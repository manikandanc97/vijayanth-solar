"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  onPageChange: (nextPage: number) => void;
  disabled?: boolean;
  className?: string;
}

export function Pagination({
  page,
  pageSize,
  total,
  totalPages,
  onPageChange,
  disabled = false,
  className,
}: PaginationProps) {
  if (total === 0 && totalPages <= 1) {
    return null;
  }

  const safeTotalPages = Math.max(totalPages, 1);
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);
  const canGoPrev = page > 1 && !disabled;
  const canGoNext = page < safeTotalPages && !disabled;

  return (
    <nav
      aria-label="Pagination"
      className={cn(
        "flex flex-col items-center justify-between gap-3 rounded-card border border-subtle bg-surface-white px-4 py-3 sm:flex-row",
        className,
      )}
    >
      <p className="text-supporting text-text-secondary tabular-nums">
        Showing <span className="font-medium text-forest">{start}</span> to{" "}
        <span className="font-medium text-forest">{end}</span> of{" "}
        <span className="font-medium text-forest">{total}</span> results
      </p>

      <div className="flex items-center gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canGoPrev}
          leadingIcon={<ChevronLeft className="h-4 w-4" />}
          onClick={() => onPageChange(page - 1)}
          aria-label="Go to previous page"
        >
          Previous
        </Button>

        <span
          aria-current="page"
          className="px-2 text-supporting font-medium text-forest tabular-nums"
        >
          Page {page} of {safeTotalPages}
        </span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={!canGoNext}
          trailingIcon={<ChevronRight className="h-4 w-4" />}
          onClick={() => onPageChange(page + 1)}
          aria-label="Go to next page"
        >
          Next
        </Button>
      </div>
    </nav>
  );
}
