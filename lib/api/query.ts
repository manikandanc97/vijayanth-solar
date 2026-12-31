import type { PaginationMeta } from "@/lib/api/response";

/**
 * Converts 1-based page/pageSize values into inclusive Supabase `.range(from, to)`
 * bounds.
 */
export function getPaginationRange(
  page: number,
  pageSize: number,
): { from: number; to: number } {
  const safePage = Math.max(1, Math.floor(page));
  const safePageSize = Math.min(100, Math.max(1, Math.floor(pageSize)));
  const from = (safePage - 1) * safePageSize;
  const to = from + safePageSize - 1;
  return { from, to };
}

export function buildPaginationMeta(
  page: number,
  pageSize: number,
  total: number,
): PaginationMeta {
  const safeTotal = Math.max(0, total);
  return {
    page,
    pageSize,
    total: safeTotal,
    totalPages: safeTotal === 0 ? 0 : Math.ceil(safeTotal / pageSize),
  };
}

/**
 * Sanitizes free-text search terms before using them in Supabase PostgREST
 * `ilike` filters by escaping LIKE wildcards and stripping filter separators.
 */
export function sanitizeSearchTerm(input: string | undefined): string | null {
  if (!input) return null;

  const cleaned = input
    .trim()
    .slice(0, 120)
    .replaceAll("%", "\\%")
    .replaceAll("_", "\\_")
    .replaceAll(",", " ")
    .replaceAll("(", " ")
    .replaceAll(")", " ")
    .replaceAll('"', " ");

  return cleaned.length > 0 ? cleaned : null;
}

/**
 * Validates that a sort column is strictly inside the caller's allowlist.
 */
export function resolveSortColumn<const T extends readonly string[]>(
  requested: string,
  allowed: T,
  fallback: T[number],
): T[number] {
  return (allowed as readonly string[]).includes(requested)
    ? (requested as T[number])
    : fallback;
}
