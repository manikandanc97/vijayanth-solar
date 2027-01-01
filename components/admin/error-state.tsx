"use client";

import { AlertCircle, RefreshCw } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
    <Alert
      variant="destructive"
      aria-live="assertive"
      className={cn(
        "flex-col items-center bg-surface-white px-6 py-10 text-center",
        className,
      )}
    >
      <span
        aria-hidden="true"
        className="mb-1 inline-flex h-11 w-11 items-center justify-center rounded-full bg-error-surface text-error"
      >
        <AlertCircle className="h-5 w-5" />
      </span>
      <AlertTitle className="font-display text-base font-semibold text-forest">
        {title}
      </AlertTitle>
      <AlertDescription className="max-w-md">{message}</AlertDescription>
      {onRetry ? (
        <div className="mt-3">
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
    </Alert>
  );
}
