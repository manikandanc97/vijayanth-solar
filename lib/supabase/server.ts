import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Creates a fresh, request-scoped Supabase client for Server Components,
 * Route Handlers, and Server Actions.
 *
 * Always use `supabase.auth.getClaims()` or `supabase.auth.getUser()` for
 * authorization checks — never trust `supabase.auth.getSession()` on the server.
 */
export async function createClient() {
  const { url, publishableKey } = getSupabasePublicEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() {
        return cookieStore.getAll();
      },
      setAll(cookiesToSet) {
        try {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        } catch {
          // Called from a Server Component where mutating cookies is not allowed.
          // Session refreshes are handled by `lib/supabase/proxy.ts` in root `proxy.ts`.
        }
      },
    },
  });
}
