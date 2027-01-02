"use client";

import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/admin";
import { EditorFormField } from "@/components/admin/pages/section-editors/shared-fields";
import { Button } from "@/components/ui/button";
import {
  isStringItemEmpty,
  truncatePreview,
} from "@/lib/utils/cms-content-check";

export function StringListEditor({
  idPrefix,
  label,
  addLabel,
  items,
  maxItems = 6,
  rows = 3,
  error,
  onChange,
}: {
  idPrefix: string;
  label: string;
  addLabel: string;
  items: string[];
  maxItems?: number;
  rows?: number;
  error?: string;
  onChange: (next: string[]) => void;
}) {
  const [pendingDeleteIndex, setPendingDeleteIndex] = useState<number | null>(
    null,
  );

  function requestRemove(idx: number) {
    const value = items[idx];
    if (value === undefined) return;
    if (isStringItemEmpty(value)) {
      onChange(items.filter((_, i) => i !== idx));
      return;
    }
    setPendingDeleteIndex(idx);
  }

  function handleConfirmRemove() {
    if (pendingDeleteIndex === null) return;
    if (pendingDeleteIndex >= 0 && pendingDeleteIndex < items.length) {
      onChange(items.filter((_, i) => i !== pendingDeleteIndex));
    }
    setPendingDeleteIndex(null);
  }

  const pendingValue =
    pendingDeleteIndex !== null ? (items[pendingDeleteIndex] ?? "") : "";

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-supporting font-medium text-forest">{label}</p>
        {items.length < maxItems ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Plus className="h-4 w-4" />}
            onClick={() => onChange([...items, ""])}
          >
            {addLabel}
          </Button>
        ) : null}
      </div>
      {items.map((item, idx) => (
        <div
          key={`${idPrefix}-${idx}`}
          className="flex flex-col gap-2 rounded-card border border-subtle bg-cream/40 p-3 sm:flex-row sm:items-start"
        >
          <div className="min-w-0 flex-1">
            <EditorFormField
              as={rows > 1 ? "textarea" : "input"}
              id={`${idPrefix}-${idx}`}
              label={`Item ${idx + 1}`}
              rows={rows}
              value={item}
              maxLength={1200}
              onChange={(e) => {
                const next = items.map((v, i) =>
                  i === idx ? e.target.value : v,
                );
                onChange(next);
              }}
            />
          </div>
          {items.length > 1 ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label={`Remove item ${idx + 1}`}
              leadingIcon={<Trash2 className="h-4 w-4 text-error" />}
              onClick={() => requestRemove(idx)}
              className="mt-0 shrink-0 sm:mt-6"
            >
              Remove
            </Button>
          ) : null}
        </div>
      ))}
      {error ? (
        <p role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      ) : null}
      <ConfirmDialog
        open={pendingDeleteIndex !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteIndex(null);
        }}
        title="Delete item?"
        description={`Item ${(pendingDeleteIndex ?? 0) + 1} contains "${truncatePreview(pendingValue)}". Remove it from ${label.toLowerCase()}?`}
        confirmLabel="Delete Item"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmRemove}
      />
    </div>
  );
}
