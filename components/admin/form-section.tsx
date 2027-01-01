import type { ReactNode } from "react";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils/cn";

export interface FormSectionProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  columns?: 1 | 2;
  children: ReactNode;
  className?: string;
}

export function FormSection({
  title,
  description,
  actions,
  columns = 2,
  children,
  className,
}: FormSectionProps) {
  return (
    <Card variant="flat" padding="compact" className={cn("sm:p-6", className)}>
      <section>
        <div className="flex flex-col gap-2 pb-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-feature-title font-display text-forest">
              {title}
            </h2>
            {description ? (
              <p className="text-supporting text-text-secondary">
                {description}
              </p>
            ) : null}
          </div>
          {actions ? <div className="shrink-0">{actions}</div> : null}
        </div>
        <Separator />
        <div
          className={cn(
            "mt-5",
            columns === 1
              ? "flex flex-col gap-4"
              : "grid grid-cols-1 gap-5 md:grid-cols-2",
          )}
        >
          {children}
        </div>
      </section>
    </Card>
  );
}
