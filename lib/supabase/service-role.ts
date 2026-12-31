import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

/**
 * Narrowly scoped server-only Supabase client using SUPABASE_SECRET_KEY.
 * Strictly reserved for trusted server-side operations where RLS intentionally
 * denies anonymous access (currently: validated public enquiry insertion in
 * POST /api/enquiries).
 *
 * NEVER import this module into Client Components, expose the key via
 * NEXT_PUBLIC_*, or use it for normal admin CRUD (use lib/supabase/server.ts).
 */
export function createServiceRoleClient() {
  if (typeof window !== "undefined") {
    throw new Error("createServiceRoleClient cannot be used in browser code.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url) {
    throw new Error(
      "Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL",
    );
  }

  if (!secretKey) {
    throw new Error(
      "Missing required environment variable: SUPABASE_SECRET_KEY",
    );
  }

  return createSupabaseClient<Database>(url, secretKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
