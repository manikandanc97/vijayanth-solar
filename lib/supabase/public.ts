import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { getSupabasePublicEnv } from "@/lib/supabase/env";
import type { Database } from "@/types/database";

/**
 * Session-independent, RLS-scoped anonymous Supabase client for public website
 * rendering inside cached Server Components (`"use cache"`).
 *
 * - Uses only `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
 * - Never reads cookies, sessions, or `SUPABASE_SECRET_KEY`.
 * - All queries are enforced strictly by PostgreSQL `anon` Row Level Security.
 */
export function createPublicClient() {
  const { url, publishableKey } = getSupabasePublicEnv();

  return createSupabaseClient<Database>(url, publishableKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}
