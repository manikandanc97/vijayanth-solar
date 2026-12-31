import { cn } from "@/lib/utils/cn";

export interface LoadingSkeletonProps {
  className?: string;
}

export function LoadingSkeleton({ className }: LoadingSkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-button bg-muted", className)}
    />
  );
}

export function StatCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col justify-between rounded-card border border-subtle bg-surface-white p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-2.5">
          <LoadingSkeleton className="h-4 w-24" />
          <LoadingSkeleton className="h-9 w-16" />
        </div>
        <LoadingSkeleton className="h-10 w-10 rounded-button" />
      </div>
      <div className="mt-4 flex gap-2 border-t border-subtle/80 pt-3">
        <LoadingSkeleton className="h-6 w-20" />
        <LoadingSkeleton className="h-6 w-16" />
      </div>
    </div>
  );
}

export interface TableSkeletonProps {
  rows?: number;
  columns?: number;
}

export function TableSkeleton({ rows = 5, columns = 4 }: TableSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading table data"
      className="overflow-hidden rounded-card border border-subtle bg-surface-white"
    >
      <span className="sr-only">Loading table data...</span>
      <div className="flex items-center gap-4 border-b border-subtle bg-cream/60 px-4 py-3">
        {Array.from({ length: columns }).map((_, colIdx) => (
          <LoadingSkeleton key={colIdx} className="h-4 flex-1" />
        ))}
      </div>
      <div className="divide-y divide-subtle/70">
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <div key={rowIdx} className="flex items-center gap-4 px-4 py-3.5">
            {Array.from({ length: columns }).map((_, colIdx) => (
              <LoadingSkeleton
                key={colIdx}
                className={cn("h-4 flex-1", colIdx === 0 && "max-w-xs")}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div
      role="status"
      aria-label="Loading dashboard"
      className="flex flex-col gap-6"
    >
      <span className="sr-only">Loading dashboard data...</span>
      <div className="flex flex-col gap-2 border-b border-subtle pb-5">
        <LoadingSkeleton className="h-8 w-56" />
        <LoadingSkeleton className="h-4 w-80 max-w-full" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {Array.from({ length: 5 }).map((_, idx) => (
          <StatCardSkeleton key={idx} />
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="space-y-3 rounded-card border border-subtle bg-surface-white p-5">
          <LoadingSkeleton className="h-6 w-48" />
          <LoadingSkeleton className="h-4 w-64 max-w-full" />
          <div className="space-y-2.5 pt-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <LoadingSkeleton key={idx} className="h-12 w-full" />
            ))}
          </div>
        </div>
        <div className="space-y-3 rounded-card border border-subtle bg-surface-white p-5">
          <LoadingSkeleton className="h-6 w-44" />
          <LoadingSkeleton className="h-4 w-60 max-w-full" />
          <div className="space-y-2.5 pt-2">
            {Array.from({ length: 4 }).map((_, idx) => (
              <LoadingSkeleton key={idx} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
