import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";
import { ErrorState } from "./error-state";
import { TableSkeleton } from "./loading-skeleton";

export interface AdminDataTableColumn<T> {
  id: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  align?: "left" | "center" | "right";
  className?: string;
  headerClassName?: string;
}

export interface AdminDataTableProps<T> {
  caption: string;
  columns: readonly AdminDataTableColumn<T>[];
  data: readonly T[];
  getRowKey: (row: T) => string;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  emptyState?: ReactNode;
  className?: string;
  skeletonRows?: number;
}

const alignClasses: Record<
  NonNullable<AdminDataTableColumn<unknown>["align"]>,
  string
> = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
};

export function AdminDataTable<T>({
  caption,
  columns,
  data,
  getRowKey,
  loading = false,
  error = null,
  onRetry,
  emptyState,
  className,
  skeletonRows = 5,
}: AdminDataTableProps<T>) {
  if (loading) {
    return <TableSkeleton rows={skeletonRows} columns={columns.length} />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={onRetry} />;
  }

  if (data.length === 0) {
    return emptyState ? (
      <>{emptyState}</>
    ) : (
      <div className="rounded-card border border-dashed border-subtle bg-surface-white px-6 py-10 text-center text-supporting text-text-secondary">
        No records found.
      </div>
    );
  }

  return (
    <div
      className={cn(
        "overflow-hidden rounded-card border border-subtle bg-surface-white",
        className,
      )}
    >
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-supporting">
          <caption className="sr-only">{caption}</caption>
          <thead className="border-b border-subtle bg-cream/70">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.id}
                  scope="col"
                  className={cn(
                    "px-4 py-3 text-xs font-semibold tracking-wider whitespace-nowrap text-text-secondary uppercase",
                    alignClasses[column.align ?? "left"],
                    column.headerClassName,
                  )}
                >
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle/70">
            {data.map((row) => (
              <tr
                key={getRowKey(row)}
                className="transition-colors duration-150 hover:bg-cream/40"
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      "px-4 py-3.5 align-middle text-forest",
                      alignClasses[column.align ?? "left"],
                      column.className,
                    )}
                  >
                    {column.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
