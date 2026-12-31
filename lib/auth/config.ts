export interface AdminAuthConfig {
  username: string;
  email: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Reads server-only admin username-to-email mapping configuration.
 * Never import this module in Client Components or expose its values publicly.
 */
export function getAdminAuthConfig(): AdminAuthConfig {
  const email = process.env.ADMIN_LOGIN_EMAIL?.trim().toLowerCase();
  const username = (
    process.env.ADMIN_LOGIN_USERNAME?.trim() || "admin"
  ).toLowerCase();

  if (!email || !EMAIL_PATTERN.test(email)) {
    throw new Error(
      "Missing or invalid server-only environment variable: ADMIN_LOGIN_EMAIL",
    );
  }

  return { username, email };
}
