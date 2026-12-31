import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

export interface FormSectionProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function FormSection({
  title,
  description,
  actions,
  children,
  className,
}: FormSectionProps) {
  return (
    <section
      className={cn(
        "rounded-card border border-subtle bg-surface-white p-5 sm:p-6",
        className,
      )}
    >
      <div className="flex flex-col gap-2 border-b border-subtle pb-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h2 className="text-feature-title font-display text-forest">
            {title}
          </h2>
          {description ? (
            <p className="text-supporting text-text-secondary">{description}</p>
          ) : null}
        </div>
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
      <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
        {children}
      </div>
    </section>
  );
}
