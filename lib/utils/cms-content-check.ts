import type { BlogContentBlock } from "@/types/content";

/**
 * Recursively checks whether a CMS value contains any meaningful user content.
 *
 * - `null`, `undefined`, and whitespace-only strings are treated as empty.
 * - `boolean` is considered populated only when `true`.
 * - Finite numbers are considered populated.
 * - Arrays and plain objects are populated if any entry contains meaningful content.
 */
export function hasMeaningfulContent(
  value: unknown,
  seen: WeakSet<object> = new WeakSet(),
): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "boolean") return value;
  if (typeof value !== "object") return false;

  if (seen.has(value)) return false;
  seen.add(value);

  if (Array.isArray(value)) {
    return value.some((item) => hasMeaningfulContent(item, seen));
  }

  return Object.values(value as Record<string, unknown>).some((entry) =>
    hasMeaningfulContent(entry, seen),
  );
}

/**
 * Checks whether a single text item contains no visible characters.
 */
export function isStringItemEmpty(value: string): boolean {
  return value.trim().length === 0;
}

/**
 * Checks whether a record object is empty across all fields or a specific
 * subset of content-bearing keys (ignoring metadata such as `id` or `order`).
 */
export function isRecordEmpty(
  record: Record<string, unknown>,
  keys?: readonly string[],
): boolean {
  if (!keys) {
    return !hasMeaningfulContent(record);
  }
  return keys.every((key) => !hasMeaningfulContent(record[key]));
}

/**
 * Normalizes whitespace and truncates text for confirmation dialog previews.
 */
export function truncatePreview(text: string, maxLength = 80): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  return `${normalized.slice(0, Math.max(0, maxLength - 1)).trimEnd()}…`;
}

/**
 * Returns `true` when a blog content block has no non-whitespace content.
 * - Heading / paragraph: `text` is blank or whitespace-only.
 * - List: every item in `items` is blank or whitespace-only.
 */
export function isBlogContentBlockEmpty(block: BlogContentBlock): boolean {
  if (block.type === "list") {
    return block.items.every((item) => isStringItemEmpty(item));
  }
  return isStringItemEmpty(block.text);
}

/**
 * Human-readable block type label for confirmation prompts.
 */
export function getBlogContentBlockLabel(block: BlogContentBlock): string {
  if (block.type === "heading") return "heading block";
  if (block.type === "paragraph") return "paragraph block";
  return "bullet list block";
}

/**
 * Produces a concise preview string describing what will be deleted from a
 * blog content block.
 */
export function getBlogContentBlockPreview(
  block: BlogContentBlock,
  maxLength = 80,
): string {
  if (block.type === "list") {
    const nonEmptyItems = block.items
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
    if (nonEmptyItems.length === 0) return "";
    const first = truncatePreview(nonEmptyItems[0] ?? "", maxLength);
    if (nonEmptyItems.length === 1) {
      return `1 item: "${first}"`;
    }
    return `${nonEmptyItems.length} items (starting with "${first}")`;
  }

  return `"${truncatePreview(block.text, maxLength)}"`;
}

/**
 * Checks whether a contact enquiry category option has neither label nor value.
 */
export function isCategoryOptionEmpty(
  option: Record<string, unknown>,
): boolean {
  return isRecordEmpty(option, ["label", "value"]);
}

/**
 * Produces a concise preview string for a contact enquiry category option.
 */
export function getCategoryOptionPreview(
  option: Record<string, unknown>,
  maxLength = 80,
): string {
  const label = typeof option.label === "string" ? option.label.trim() : "";
  const value = typeof option.value === "string" ? option.value.trim() : "";

  if (label && value && label !== value) {
    return `"${truncatePreview(label, maxLength)}" (${truncatePreview(value, maxLength)})`;
  }
  const single = label || value;
  return single ? `"${truncatePreview(single, maxLength)}"` : "";
}
