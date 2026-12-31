import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface TableToolbarProps {
  search?: ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  resultCount?: string;
  className?: string;
}

export function TableToolbar({
  search,
  filters,
  actions,
  resultCount,
  className,
}: TableToolbarProps) {
  return (
    <div
      className={cn(
        "flex flex-col gap-3 rounded-card border border-subtle bg-surface-white p-4 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between",
        className,
      )}
    >
      <div className="flex flex-1 flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
        {search}
        {filters}
        {resultCount ? (
          <p className="text-supporting text-text-secondary tabular-nums sm:ml-1">
            {resultCount}
          </p>
        ) : null}
      </div>

      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
