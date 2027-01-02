import type { BreadcrumbItem } from "@/types/content";

/**
 * Type guard checking that a value is a non-null plain object (not an array).
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Safely returns a record object or an empty object fallback.
 */
export function asRecord(value: unknown): Record<string, unknown> {
  return isRecord(value) ? value : {};
}

/**
 * Safely narrows an unknown JSON value into an array of plain records.
 */
export function asRecordArray(value: unknown): Record<string, unknown>[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is Record<string, unknown> =>
    isRecord(item),
  );
}

/**
 * Safely extracts a string value or returns the provided fallback.
 */
export function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

/**
 * Returns a non-empty string value, or null when blank or non-string.
 */
export function asNullableString(value: unknown): string | null {
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

/**
 * Safely extracts string items from an unknown JSON array.
 */
export function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string");
}

/**
 * Parses a raw JSON breadcrumb list into typed BreadcrumbItem entries.
 */
export function parseBreadcrumbs(raw: unknown): BreadcrumbItem[] {
  if (!Array.isArray(raw)) return [];
  const items: BreadcrumbItem[] = [];
  for (const entry of raw) {
    if (!isRecord(entry)) continue;
    const label = asString(entry.label).trim();
    if (!label) continue;
    const href = asNullableString(entry.href);
    items.push(href ? { label, href } : { label });
  }
  return items;
}
