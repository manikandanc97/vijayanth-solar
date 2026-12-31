import type { SupabaseClient } from "@supabase/supabase-js";
import { unstable_rethrow } from "next/navigation";
import type { NextResponse } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { toErrorResponse } from "@/lib/api/response";
import { assertSameOrigin } from "@/lib/api/security";
import {
  verifyAdminSession,
  type VerifiedAdminSession,
} from "@/lib/auth/admin";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export type TypedSupabaseClient = SupabaseClient<Database>;

export interface AdminApiContext {
  session: VerifiedAdminSession;
  supabase: TypedSupabaseClient;
}

export interface AdminRouteHandlerParams<
  TParams extends Record<string, string | string[] | undefined> = Record<
    string,
    string | string[] | undefined
  >,
> {
  params: Promise<TParams>;
}

/**
 * Independently verifies an active `super_admin` session using `getUser()` and
 * `public.admin_profiles`, returning the verified session and a request-scoped
 * authenticated Supabase client (RLS-enforced, never `SUPABASE_SECRET_KEY`).
 */
export async function requireAdminContext(): Promise<AdminApiContext> {
  const result = await verifyAdminSession();

  if (result.status === "unauthenticated") {
    throw new ApiError({
      status: 401,
      code: "UNAUTHORIZED",
      message: "Authentication required.",
    });
  }

  if (result.status === "forbidden") {
    throw new ApiError({
      status: 403,
      code: "FORBIDDEN",
      message: "Access denied.",
    });
  }

  const supabase = await createClient();

  return {
    session: result.session,
    supabase,
  };
}

interface AdminHandlerOptions {
  /**
   * Enforce same-origin / CSRF check on non-safe HTTP methods (`POST`, `PUT`,
   * `PATCH`, `DELETE`). Defaults to `true`.
   */
  requireSameOrigin?: boolean;
}

/**
 * Wraps protected `/api/admin/*` Route Handlers with same-origin protection,
 * independent `super_admin` verification, and safe private error handling.
 */
export function withAdminHandler<
  TParams extends Record<string, string | string[] | undefined> = Record<
    string,
    string | string[] | undefined
  >,
>(
  handler: (
    request: Request,
    ctx: AdminApiContext,
    routeContext: AdminRouteHandlerParams<TParams>,
  ) => Promise<NextResponse>,
  options: AdminHandlerOptions = {},
) {
  const { requireSameOrigin = true } = options;

  return async (
    request: Request,
    routeContext: AdminRouteHandlerParams<TParams>,
  ): Promise<NextResponse> => {
    try {
      if (requireSameOrigin) {
        assertSameOrigin(request);
      }

      const adminCtx = await requireAdminContext();
      return await handler(request, adminCtx, routeContext);
    } catch (error) {
      unstable_rethrow(error);
      return toErrorResponse(error, { isPrivate: true });
    }
  };
}
