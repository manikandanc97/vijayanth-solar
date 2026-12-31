"use client";

import { Minus, Plus } from "lucide-react";
import { useState } from "react";
import { StaggerReveal } from "@/components/animations/stagger-reveal";
import { MOTION_PRESETS } from "@/lib/animations/presets";
import { cn } from "@/lib/utils/cn";
import type { FaqItem } from "@/types/content";

export interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [expandedId, setExpandedId] = useState<string>(items[0]?.id ?? "");

  const toggleItem = (id: string) => {
    setExpandedId((current) => (current === id ? "" : id));
  };

  return (
    <StaggerReveal
      selector="[data-faq-item]"
      stagger={MOTION_PRESETS.stagger.column}
      className="flex flex-col gap-3"
    >
      {items.map((item) => {
        const isExpanded = expandedId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const triggerId = `faq-trigger-${item.id}`;

        return (
          <div
            key={item.id}
            data-faq-item={item.id}
            data-expanded={isExpanded ? "true" : "false"}
            className={cn(
              "faq-card-motion overflow-hidden rounded-card border motion-reduce:transition-none",
              isExpanded
                ? "border-forest bg-forest text-cream shadow-card"
                : "border-subtle bg-cream text-forest hover:border-forest/30",
            )}
          >
            <button
              id={triggerId}
              type="button"
              onClick={() => toggleItem(item.id)}
              aria-expanded={isExpanded}
              aria-controls={panelId}
              className={cn(
                "flex w-full items-center justify-between gap-4 p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 lg:p-6",
                isExpanded
                  ? "focus-visible:outline-coral"
                  : "focus-visible:outline-forest",
              )}
            >
              <span className="flex items-start gap-3 lg:items-center lg:gap-4">
                <span
                  className={cn(
                    "shrink-0 pt-0.5 text-supporting font-display font-bold tabular-nums transition-colors duration-300 lg:pt-0",
                    isExpanded ? "text-coral-on-dark" : "text-text-secondary",
                  )}
                >
                  {item.number}
                </span>
                <span
                  className={cn(
                    "font-display transition-all duration-300 ease-out motion-reduce:transition-none",
                    isExpanded
                      ? "text-feature-title font-semibold text-cream"
                      : "text-body font-medium text-forest",
                  )}
                >
                  {item.question}
                </span>
              </span>

              <span
                aria-hidden="true"
                className={cn(
                  "relative inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition-colors duration-300 motion-reduce:transition-none",
                  isExpanded
                    ? "bg-coral text-coral-foreground"
                    : "bg-muted text-forest",
                )}
              >
                <Plus
                  strokeWidth={2.2}
                  className={cn(
                    "faq-icon-glyph absolute h-4 w-4 shrink-0 motion-reduce:transition-none",
                    isExpanded
                      ? "scale-75 rotate-90 opacity-0"
                      : "scale-100 rotate-0 opacity-100",
                  )}
                />
                <Minus
                  strokeWidth={2.2}
                  className={cn(
                    "faq-icon-glyph absolute h-4 w-4 shrink-0 motion-reduce:transition-none",
                    isExpanded
                      ? "scale-100 rotate-0 opacity-100"
                      : "scale-75 -rotate-90 opacity-0",
                  )}
                />
              </span>
            </button>

            <div
              id={panelId}
              role="region"
              aria-labelledby={triggerId}
              aria-hidden={!isExpanded}
              className={cn(
                "faq-panel-grid motion-reduce:transition-none",
                isExpanded && "faq-panel-grid-open",
              )}
            >
              <div className="faq-panel-inner motion-reduce:transition-none">
                <div className="px-4 pb-4 pl-11 lg:px-6 lg:pb-6 lg:pl-16">
                  <p className="text-body text-pretty text-text-inverse-muted">
                    {item.answer}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </StaggerReveal>
  );
}
