import * as LabelPrimitive from "@radix-ui/react-label";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface FormFieldProps {
  id: string;
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  surface?: "light" | "dark";
  className?: string;
  children: ReactNode;
}

export function FormField({
  id,
  label,
  required = false,
  hint,
  error,
  surface = "light",
  className,
  children,
}: FormFieldProps) {
  const isDark = surface === "dark";

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <LabelPrimitive.Root
        htmlFor={id}
        className={cn(
          "text-supporting font-medium",
          isDark ? "text-cream" : "text-forest",
        )}
      >
        {label}
        {required ? (
          <span
            className={cn("ml-1", isDark ? "text-coral" : "text-error")}
            aria-hidden="true"
          >
            *
          </span>
        ) : null}
      </LabelPrimitive.Root>
      {children}
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className={cn(
            "text-supporting",
            isDark ? "text-cream" : "text-error",
          )}
        >
          {error}
        </p>
      ) : hint ? (
        <p
          id={`${id}-hint`}
          className={cn(
            "text-supporting",
            isDark ? "text-text-inverse-muted" : "text-text-secondary",
          )}
        >
          {hint}
        </p>
      ) : null}
    </div>
  );
}
