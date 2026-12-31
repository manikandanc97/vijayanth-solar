const DEFAULT_ADMIN_PATH = "/admin";

/**
 * Restricts post-login redirects to safe relative paths inside `/admin`
 * (excluding `/admin/login` itself) to prevent open-redirect vulnerabilities.
 */
export function sanitizeAdminRedirect(raw: string | null | undefined): string {
  if (!raw) {
    return DEFAULT_ADMIN_PATH;
  }

  const trimmed = raw.trim();

  if (
    !trimmed.startsWith("/admin") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    trimmed.startsWith("/admin/login")
  ) {
    return DEFAULT_ADMIN_PATH;
  }

  return trimmed;
}
