import { ApiError } from "@/lib/api/errors";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

function normalizeOrigin(value: string | null): string | null {
  if (!value) return null;
  try {
    return new URL(value).origin.toLowerCase();
  } catch {
    return null;
  }
}

function getAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>();

  const requestOrigin = normalizeOrigin(request.url);
  if (requestOrigin) {
    allowed.add(requestOrigin);
  }

  const forwardedHost = request.headers
    .get("x-forwarded-host")
    ?.split(",")[0]
    ?.trim();
  const host = forwardedHost || request.headers.get("host")?.trim();
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    (requestOrigin?.startsWith("https://") ? "https" : "http");

  if (host) {
    const headerOrigin = normalizeOrigin(`${proto}://${host}`);
    if (headerOrigin) {
      allowed.add(headerOrigin);
    }
  }

  const siteOrigin = normalizeOrigin(process.env.NEXT_PUBLIC_SITE_URL ?? null);
  if (siteOrigin) {
    allowed.add(siteOrigin);
  }

  return allowed;
}

/**
 * Enforces same-origin / CSRF protection for cookie-authenticated mutating
 * requests (`POST`, `PUT`, `PATCH`, `DELETE`).
 *
 * Requires a matching `Origin` header (or `Referer` fallback) against the
 * request host or configured `NEXT_PUBLIC_SITE_URL`.
 */
export function assertSameOrigin(request: Request): void {
  if (SAFE_METHODS.has(request.method.toUpperCase())) {
    return;
  }

  const sourceOrigin =
    normalizeOrigin(request.headers.get("origin")) ??
    normalizeOrigin(request.headers.get("referer"));

  if (!sourceOrigin) {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "Cross-origin request rejected.",
    });
  }

  const allowedOrigins = getAllowedOrigins(request);
  if (!allowedOrigins.has(sourceOrigin)) {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "Cross-origin request rejected.",
    });
  }
}
