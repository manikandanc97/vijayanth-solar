import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Applies cache-prevention headers so authenticated or session-bearing
 * responses are never cached by shared proxies or CDNs.
 */
export function applyPrivateNoCacheHeaders(
  response: NextResponse,
): NextResponse {
  response.headers.set(
    "Cache-Control",
    "private, no-store, no-cache, must-revalidate",
  );
  response.headers.set("Pragma", "no-cache");

  const existingVary = response.headers.get("Vary");
  if (!existingVary) {
    response.headers.set("Vary", "Cookie");
  } else if (!existingVary.toLowerCase().includes("cookie")) {
    response.headers.set("Vary", `${existingVary}, Cookie`);
  }

  return response;
}

/**
 * Refreshes Supabase auth tokens and validates JWT claims via `getClaims()`.
 *
 * Note: Proxy-level checks refresh cookies and prevent stale sessions only.
 * Future Route Handlers, Server Actions, and data services must independently
 * enforce authentication, role authorization, and PostgreSQL RLS.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const { url, publishableKey } = getSupabasePublicEnv();

  const supabase = createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });

        supabaseResponse = NextResponse.next({
          request,
        });

        cookiesToSet.forEach(({ name, value, options }) => {
          supabaseResponse.cookies.set(name, value, options);
        });
      },
    },
  });

  // Do not run code between createServerClient and supabase.auth.getClaims().
  const { data, error } = await supabase.auth.getClaims();

  applyPrivateNoCacheHeaders(supabaseResponse);

  return {
    response: supabaseResponse,
    claims: data?.claims ?? null,
    error,
  };
}
