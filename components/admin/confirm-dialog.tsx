"use client";

import { AlertTriangle, Check, X } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export interface ConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
  loading?: boolean;
  onConfirm: () => void | Promise<void>;
}

export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "default",
  loading = false,
  onConfirm,
}: ConfirmDialogProps) {
  function handleOpenChange(nextOpen: boolean) {
    if (loading) return;
    onOpenChange(nextOpen);
  }

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent
        onEscapeKeyDown={(event) => {
          if (loading) event.preventDefault();
        }}
      >
        <div className="flex items-start gap-3.5">
          <span
            aria-hidden="true"
            className={
              variant === "danger"
                ? "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-error-surface text-error"
                : "inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-cream text-forest"
            }
          >
            {variant === "danger" ? (
              <AlertTriangle className="h-5 w-5" />
            ) : (
              <Check className="h-5 w-5" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <AlertDialogTitle>{title}</AlertDialogTitle>
            <AlertDialogDescription className="mt-1.5">
              {description}
            </AlertDialogDescription>
          </div>
        </div>

        <AlertDialogFooter className="mt-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loading}
            leadingIcon={<X className="h-4 w-4" />}
            onClick={() => handleOpenChange(false)}
          >
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant === "danger" ? "destructive" : "coral"}
            size="sm"
            loading={loading}
            leadingIcon={
              variant === "danger" ? (
                <AlertTriangle className="h-4 w-4" />
              ) : (
                <Check className="h-4 w-4" />
              )
            }
            onClick={() => {
              void onConfirm();
            }}
          >
            {loading ? "Processing..." : confirmLabel}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
