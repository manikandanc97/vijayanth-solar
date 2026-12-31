import { io } from "next/cache";
import { redirect } from "next/navigation";
import { NextResponse } from "next/server";
import { applyPrivateNoCacheHeaders } from "@/lib/supabase/proxy";
import { createClient } from "@/lib/supabase/server";

export interface VerifiedAdminSession {
  userId: string;
  role: "super_admin";
  displayRole: "Admin";
  fullName: string;
}

export type AdminVerificationResult =
  | { status: "authorized"; session: VerifiedAdminSession }
  | { status: "unauthenticated" }
  | { status: "forbidden" };

/**
 * Verifies the caller's Supabase Auth identity server-side using `getUser()`
 * and confirms an active `super_admin` row exists in `public.admin_profiles`.
 *
 * Never relies on `getSession()`, client metadata, or proxy checks alone.
 */
export async function verifyAdminSession(): Promise<AdminVerificationResult> {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { status: "unauthenticated" };
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id, full_name, role, is_active")
    .eq("id", user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    profile.role !== "super_admin"
  ) {
    return { status: "forbidden" };
  }

  return {
    status: "authorized",
    session: {
      userId: user.id,
      role: "super_admin",
      displayRole: "Admin",
      fullName: profile.full_name?.trim() || "Admin",
    },
  };
}

export async function getVerifiedAdminSession(): Promise<VerifiedAdminSession | null> {
  const result = await verifyAdminSession();
  return result.status === "authorized" ? result.session : null;
}

/**
 * Server Component guard for protected `/admin` pages.
 * Redirects unauthenticated, unauthorized, or inactive sessions to `/admin/login`.
 */
export async function requireAdminPage(): Promise<VerifiedAdminSession> {
  await io();
  const result = await verifyAdminSession();

  if (result.status === "unauthenticated") {
    redirect("/admin/login");
  }

  if (result.status === "forbidden") {
    redirect("/admin/login?error=unauthorized");
  }

  return result.session;
}

/**
 * Route Handler guard for protected `/api/admin/*` endpoints.
 * Returns a private, non-cacheable 401/403 NextResponse when access is denied.
 */
export async function requireAdminApi(): Promise<
  | { ok: true; session: VerifiedAdminSession }
  | { ok: false; response: NextResponse }
> {
  const result = await verifyAdminSession();

  if (result.status === "unauthenticated") {
    const response = NextResponse.json(
      { ok: false, error: "Authentication required." },
      { status: 401 },
    );
    return { ok: false, response: applyPrivateNoCacheHeaders(response) };
  }

  if (result.status === "forbidden") {
    const response = NextResponse.json(
      { ok: false, error: "Access denied." },
      { status: 403 },
    );
    return { ok: false, response: applyPrivateNoCacheHeaders(response) };
  }

  return { ok: true, session: result.session };
}
