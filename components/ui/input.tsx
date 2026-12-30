import type { ComponentPropsWithoutRef } from "react";
import { cn } from "@/lib/utils/cn";

export type InputProps = ComponentPropsWithoutRef<"input">;

export function Input({ className, type = "text", ...props }: InputProps) {
  return (
    <input
      type={type}
      className={cn(
        "h-button w-full rounded-input border border-subtle bg-surface-white px-4 text-body text-forest transition-colors duration-200 placeholder:text-text-secondary/70 focus-visible:border-forest focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-focus-ring disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-error",
        className,
      )}
      {...props}
    />
  );
}
