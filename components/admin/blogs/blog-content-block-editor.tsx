"use client";

import {
  AlignLeft,
  ArrowDown,
  ArrowUp,
  BookOpen,
  Heading2,
  List,
  ListTree,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { Button } from "@/components/ui/button";
import { extractArticleHeadings } from "@/lib/utils/blog-editorial";
import {
  getBlogContentBlockLabel,
  getBlogContentBlockPreview,
  isBlogContentBlockEmpty,
  isStringItemEmpty,
  truncatePreview,
} from "@/lib/utils/cms-content-check";
import { cn } from "@/lib/utils/cn";
import {
  calculateReadingTimeMinutes,
  countArticleWords,
  formatReadingTime,
} from "@/lib/utils/reading-time";
import type { BlogContentBlock } from "@/types/content";

export interface BlogContentBlockEditorProps {
  blocks: BlogContentBlock[];
  onChange: (nextBlocks: BlogContentBlock[]) => void;
  error?: string;
}

const INPUT_BASE =
  "w-full rounded-input border border-subtle bg-surface-white px-3.5 py-2.5 text-supporting text-text-primary placeholder:text-text-secondary/60 transition-colors duration-150 focus:border-forest focus:outline-2 focus:outline-offset-0 focus:outline-focus-ring";

function moveItem<T>(items: T[], fromIndex: number, toIndex: number): T[] {
  if (toIndex < 0 || toIndex >= items.length) return items;
  const next = [...items];
  const [moved] = next.splice(fromIndex, 1);
  if (moved === undefined) return items;
  next.splice(toIndex, 0, moved);
  return next;
}

type PendingDelete =
  | { kind: "block"; index: number }
  | { kind: "list-item"; blockIndex: number; itemIndex: number };

export function BlogContentBlockEditor({
  blocks,
  onChange,
  error,
}: BlogContentBlockEditorProps) {
  const [pendingDelete, setPendingDelete] = useState<PendingDelete | null>(
    null,
  );
  const wordCount = useMemo(() => countArticleWords(blocks), [blocks]);
  const readingTime = useMemo(
    () => calculateReadingTimeMinutes(blocks),
    [blocks],
  );
  const headings = useMemo(() => extractArticleHeadings(blocks), [blocks]);

  function addBlock(type: BlogContentBlock["type"]) {
    if (type === "heading") {
      onChange([...blocks, { type: "heading", text: "" }]);
    } else if (type === "paragraph") {
      onChange([...blocks, { type: "paragraph", text: "" }]);
    } else {
      onChange([...blocks, { type: "list", items: [""] }]);
    }
  }

  function removeBlock(index: number) {
    if (index < 0 || index >= blocks.length) return;
    onChange(blocks.filter((_, i) => i !== index));
  }

  function requestRemoveBlock(index: number) {
    const block = blocks[index];
    if (!block) return;
    if (isBlogContentBlockEmpty(block)) {
      removeBlock(index);
      return;
    }
    setPendingDelete({ kind: "block", index });
  }

  function moveBlock(index: number, direction: -1 | 1) {
    onChange(moveItem(blocks, index, index + direction));
  }

  function updateTextBlock(index: number, text: string) {
    const next = blocks.map((block, i) => {
      if (i !== index || block.type === "list") return block;
      return { ...block, text };
    });
    onChange(next);
  }

  function addListItem(blockIndex: number) {
    const next = blocks.map((block, i) => {
      if (i !== blockIndex || block.type !== "list") return block;
      return { ...block, items: [...block.items, ""] };
    });
    onChange(next);
  }

  function updateListItem(
    blockIndex: number,
    itemIndex: number,
    value: string,
  ) {
    const next = blocks.map((block, i) => {
      if (i !== blockIndex || block.type !== "list") return block;
      return {
        ...block,
        items: block.items.map((item, idx) =>
          idx === itemIndex ? value : item,
        ),
      };
    });
    onChange(next);
  }

  function removeListItem(blockIndex: number, itemIndex: number) {
    const next = blocks.map((block, i) => {
      if (i !== blockIndex || block.type !== "list") return block;
      if (block.items.length <= 1) return block;
      return {
        ...block,
        items: block.items.filter((_, idx) => idx !== itemIndex),
      };
    });
    onChange(next);
  }

  function requestRemoveListItem(blockIndex: number, itemIndex: number) {
    const block = blocks[blockIndex];
    if (!block || block.type !== "list" || block.items.length <= 1) return;
    const item = block.items[itemIndex];
    if (item === undefined) return;
    if (isStringItemEmpty(item)) {
      removeListItem(blockIndex, itemIndex);
      return;
    }
    setPendingDelete({ kind: "list-item", blockIndex, itemIndex });
  }

  function handleConfirmDelete() {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "block") {
      removeBlock(pendingDelete.index);
    } else {
      removeListItem(pendingDelete.blockIndex, pendingDelete.itemIndex);
    }
    setPendingDelete(null);
  }

  const pendingDialogCopy = (() => {
    if (!pendingDelete) return null;
    if (pendingDelete.kind === "block") {
      const block = blocks[pendingDelete.index];
      if (!block) return null;
      const label = getBlogContentBlockLabel(block);
      const preview = getBlogContentBlockPreview(block);
      return {
        title: `Delete ${label}?`,
        description: `Block ${pendingDelete.index + 1} contains ${preview}. Remove it from this draft? Changes are not saved until you save the article.`,
        confirmLabel: "Delete Block",
      };
    }

    const block = blocks[pendingDelete.blockIndex];
    if (!block || block.type !== "list") return null;
    const item = block.items[pendingDelete.itemIndex] ?? "";
    return {
      title: "Delete list item?",
      description: `Item ${pendingDelete.itemIndex + 1} contains "${truncatePreview(item)}". Remove it from this bullet list?`,
      confirmLabel: "Delete Item",
    };
  })();

  function moveListItem(
    blockIndex: number,
    itemIndex: number,
    direction: -1 | 1,
  ) {
    const next = blocks.map((block, i) => {
      if (i !== blockIndex || block.type !== "list") return block;
      return {
        ...block,
        items: moveItem(block.items, itemIndex, itemIndex + direction),
      };
    });
    onChange(next);
  }

  return (
    <div className="flex flex-col gap-5">
      {/* Live metrics & supported block toolbar */}
      <div className="flex flex-col gap-4 rounded-card border border-subtle bg-cream/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-supporting">
          <span className="inline-flex items-center gap-2 font-medium text-forest">
            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="tabular-nums">{wordCount} words</span>
          </span>
          <span className="text-text-secondary tabular-nums">
            {formatReadingTime(readingTime)}
          </span>
          <span className="text-text-secondary tabular-nums">
            {blocks.length} {blocks.length === 1 ? "block" : "blocks"}
          </span>
          <span className="text-text-secondary tabular-nums">
            {headings.length} {headings.length === 1 ? "heading" : "headings"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<Heading2 className="h-4 w-4" />}
            onClick={() => addBlock("heading")}
          >
            Add Heading
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<AlignLeft className="h-4 w-4" />}
            onClick={() => addBlock("paragraph")}
          >
            Add Paragraph
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leadingIcon={<List className="h-4 w-4" />}
            onClick={() => addBlock("list")}
          >
            Add List
          </Button>
        </div>
      </div>

      <p className="text-xs text-text-secondary">
        Supports the structured blocks rendered on the public article page
        (Heading, Paragraph, and Bullet List). Quote, link, image, and inline
        insight blocks are not yet supported by the public article renderer and
        are intentionally omitted to preserve data integrity.
      </p>

      {error ? (
        <p role="alert" className="text-supporting font-medium text-error">
          {error}
        </p>
      ) : null}

      {/* Table of Contents preview */}
      {headings.length > 0 ? (
        <div className="rounded-card border border-subtle bg-muted/60 p-4">
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-forest uppercase">
            <ListTree className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Article Table of Contents Preview</span>
          </p>
          <ol className="flex flex-col gap-1 border-l border-forest/25 pl-3 text-supporting text-text-secondary">
            {headings.map((heading, idx) => (
              <li key={`${heading.id}-${idx}`} className="truncate">
                {idx + 1}. {heading.text || "Untitled heading"}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      {/* Block list */}
      {blocks.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-card border border-dashed border-subtle bg-surface-white px-6 py-10 text-center">
          <p className="text-supporting font-medium text-forest">
            No content blocks yet
          </p>
          <p className="max-w-md text-xs text-text-secondary">
            Use the buttons above to add your opening paragraph, section
            headings, or bullet lists.
          </p>
          <Button
            type="button"
            variant="coral"
            size="sm"
            leadingIcon={<Plus className="h-4 w-4" />}
            onClick={() => addBlock("paragraph")}
          >
            Add First Paragraph
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {blocks.map((block, index) => {
            const isFirst = index === 0;
            const isLast = index === blocks.length - 1;
            const typeLabel =
              block.type === "heading"
                ? "Section Heading (H2)"
                : block.type === "paragraph"
                  ? "Paragraph"
                  : "Bullet List";

            return (
              <div
                key={`block-${index}`}
                className="flex flex-col gap-3 rounded-card border border-subtle bg-surface-white p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-subtle pb-3">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-button bg-cream px-1.5 text-xs font-semibold text-forest tabular-nums">
                      {index + 1}
                    </span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                        block.type === "heading"
                          ? "bg-forest/10 text-forest"
                          : block.type === "list"
                            ? "bg-coral/15 text-forest"
                            : "bg-cream text-text-secondary",
                      )}
                    >
                      {block.type === "heading" ? (
                        <Heading2 className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : block.type === "list" ? (
                        <List className="h-3.5 w-3.5" aria-hidden="true" />
                      ) : (
                        <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      <span>{typeLabel}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => moveBlock(index, -1)}
                      disabled={isFirst}
                      aria-label={`Move block ${index + 1} up`}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowUp className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveBlock(index, 1)}
                      disabled={isLast}
                      aria-label={`Move block ${index + 1} down`}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <ArrowDown className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => requestRemoveBlock(index)}
                      aria-label={`Remove block ${index + 1}`}
                      className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-error transition-colors hover:bg-error-surface"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {block.type === "heading" ? (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`block-heading-${index}`}
                      className="text-xs font-medium text-text-secondary"
                    >
                      Heading Text (appears in Table of Contents)
                    </label>
                    <input
                      id={`block-heading-${index}`}
                      type="text"
                      value={block.text}
                      maxLength={240}
                      placeholder="e.g. Key Engineering Priorities"
                      onChange={(e) => updateTextBlock(index, e.target.value)}
                      className={cn(INPUT_BASE, "font-display font-semibold")}
                    />
                  </div>
                ) : null}

                {block.type === "paragraph" ? (
                  <div className="flex flex-col gap-1.5">
                    <label
                      htmlFor={`block-paragraph-${index}`}
                      className="text-xs font-medium text-text-secondary"
                    >
                      Paragraph Copy
                    </label>
                    <textarea
                      id={`block-paragraph-${index}`}
                      rows={4}
                      value={block.text}
                      maxLength={5000}
                      placeholder="Write a clear, informative paragraph..."
                      onChange={(e) => updateTextBlock(index, e.target.value)}
                      className={INPUT_BASE}
                    />
                  </div>
                ) : null}

                {block.type === "list" ? (
                  <div className="flex flex-col gap-3">
                    <p className="text-xs font-medium text-text-secondary">
                      List Items ({block.items.length})
                    </p>
                    <div className="flex flex-col gap-2.5">
                      {block.items.map((item, itemIdx) => (
                        <div
                          key={`block-${index}-item-${itemIdx}`}
                          className="flex items-start gap-2"
                        >
                          <span className="mt-2.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-cream text-xs font-medium text-forest tabular-nums">
                            {itemIdx + 1}
                          </span>
                          <input
                            type="text"
                            value={item}
                            maxLength={1000}
                            aria-label={`Block ${index + 1} list item ${itemIdx + 1}`}
                            placeholder="Enter bullet point text..."
                            onChange={(e) =>
                              updateListItem(index, itemIdx, e.target.value)
                            }
                            className={cn(INPUT_BASE, "flex-1")}
                          />
                          <div className="flex shrink-0 items-center gap-1 pt-0.5">
                            <button
                              type="button"
                              onClick={() => moveListItem(index, itemIdx, -1)}
                              disabled={itemIdx === 0}
                              aria-label={`Move item ${itemIdx + 1} up`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowUp
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => moveListItem(index, itemIdx, 1)}
                              disabled={itemIdx === block.items.length - 1}
                              aria-label={`Move item ${itemIdx + 1} down`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-forest transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <ArrowDown
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                requestRemoveListItem(index, itemIdx)
                              }
                              disabled={block.items.length <= 1}
                              aria-label={`Remove item ${itemIdx + 1}`}
                              className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-button border border-subtle text-error transition-colors hover:bg-error-surface disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Trash2
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                              />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        leadingIcon={<Plus className="h-4 w-4" />}
                        onClick={() => addListItem(index)}
                      >
                        Add List Item
                      </Button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
      <ConfirmDialog
        open={pendingDialogCopy !== null}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDialogCopy?.title ?? "Delete content?"}
        description={pendingDialogCopy?.description ?? ""}
        confirmLabel={pendingDialogCopy?.confirmLabel ?? "Delete"}
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
