import { NextResponse, type NextRequest } from "next/server";
import { sanitizeAdminRedirect } from "@/lib/auth/redirect";
import {
  applyPrivateNoCacheHeaders,
  updateSession,
} from "@/lib/supabase/proxy";

/**
 * Next.js 16 root proxy scoped strictly to auth and admin routes.
 * Public marketing pages are excluded so static rendering and Cache Components
 * behavior remain completely unaffected.
 *
 * Proxy redirects are strictly UX convenience; every protected page and API
 * route independently verifies identity, active profile, role, and RLS.
 */
export async function proxy(request: NextRequest) {
  const { response, claims } = await updateSession(request);
  const { pathname, search } = request.nextUrl;

  const isAdminPage =
    pathname === "/admin" ||
    (pathname.startsWith("/admin/") && pathname !== "/admin/login");

  if (isAdminPage && !claims) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/admin/login";
    loginUrl.search = "";

    const safeNext = sanitizeAdminRedirect(`${pathname}${search}`);
    if (safeNext !== "/admin") {
      loginUrl.searchParams.set("next", safeNext);
    }

    const redirectResponse = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => {
      redirectResponse.cookies.set(cookie);
    });
    return applyPrivateNoCacheHeaders(redirectResponse);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/auth/:path*", "/login"],
};
