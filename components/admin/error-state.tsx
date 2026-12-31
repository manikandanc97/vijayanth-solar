"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  retrying?: boolean;
  className?: string;
}

export function ErrorState({
  title = "Unable to load data",
  message,
  onRetry,
  retryLabel = "Try Again",
  retrying = false,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      aria-live="assertive"
      className={cn(
        "flex flex-col items-center justify-center rounded-card border border-error/25 bg-surface-white px-6 py-10 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-error-surface text-error"
      >
        <AlertCircle className="h-5 w-5" />
      </span>
      <h3 className="font-display text-base font-semibold text-forest">
        {title}
      </h3>
      <p className="mt-1 max-w-md text-supporting text-text-secondary">
        {message}
      </p>
      {onRetry ? (
        <div className="mt-4">
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={retrying}
            leadingIcon={<RefreshCw className="h-4 w-4" />}
            onClick={onRetry}
          >
            {retrying ? "Retrying..." : retryLabel}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
