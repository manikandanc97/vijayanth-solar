import { NextResponse } from "next/server";
import { ApiError } from "@/lib/api/errors";
import { assertSameOrigin } from "@/lib/api/security";
import { getAdminAuthConfig } from "@/lib/auth/config";
import {
  checkLoginRateLimit,
  clearLoginFailures,
  extractClientIp,
  RateLimitUnavailableError,
  recordLoginFailure,
} from "@/lib/auth/rate-limit";
import { sanitizeAdminRedirect } from "@/lib/auth/redirect";
import { applyPrivateNoCacheHeaders } from "@/lib/supabase/proxy";
import { createClient } from "@/lib/supabase/server";
import { adminLoginSchema } from "@/lib/validations/auth";

const GENERIC_AUTH_ERROR = "Invalid username or password.";

function jsonPrivate(
  body: Record<string, unknown>,
  status: number,
  extraHeaders?: Record<string, string>,
): NextResponse {
  const response = NextResponse.json(body, { status });
  if (extraHeaders) {
    Object.entries(extraHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });
  }
  return applyPrivateNoCacheHeaders(response);
}

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
  } catch (error) {
    if (error instanceof ApiError) {
      return jsonPrivate({ ok: false, error: error.message }, error.status);
    }
    return jsonPrivate(
      { ok: false, error: "Cross-origin request rejected." },
      403,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return jsonPrivate({ ok: false, error: "Invalid request payload." }, 400);
  }

  const parsed = adminLoginSchema.safeParse(rawBody);
  if (!parsed.success) {
    const firstIssue = parsed.error.issues[0]?.message;
    return jsonPrivate(
      { ok: false, error: firstIssue || "Invalid username or password." },
      400,
    );
  }

  const { username, password, next } = parsed.data;
  const normalizedUsername = username.toLowerCase();
  const ip = extractClientIp(request);

  let rateLimit;
  try {
    rateLimit = await checkLoginRateLimit(ip, normalizedUsername);
  } catch (error) {
    if (error instanceof RateLimitUnavailableError) {
      return jsonPrivate(
        {
          ok: false,
          error:
            "Login service is temporarily unavailable. Please try again later.",
        },
        503,
      );
    }
    throw error;
  }

  if (!rateLimit.allowed) {
    return jsonPrivate(
      {
        ok: false,
        error: "Too many login attempts. Please wait and try again.",
      },
      429,
      { "Retry-After": String(rateLimit.retryAfterSeconds) },
    );
  }

  const alreadyReserved = Boolean(rateLimit.attemptIds?.length);

  let adminConfig;
  try {
    adminConfig = getAdminAuthConfig();
  } catch {
    return jsonPrivate(
      { ok: false, error: "Admin authentication is not configured." },
      500,
    );
  }

  if (normalizedUsername !== adminConfig.username) {
    await recordLoginFailure(ip, normalizedUsername, alreadyReserved).catch(
      () => undefined,
    );
    return jsonPrivate({ ok: false, error: GENERIC_AUTH_ERROR }, 401);
  }

  const supabase = await createClient();
  const { data: signInData, error: signInError } =
    await supabase.auth.signInWithPassword({
      email: adminConfig.email,
      password,
    });

  if (signInError || !signInData.user) {
    await recordLoginFailure(ip, normalizedUsername, alreadyReserved).catch(
      () => undefined,
    );
    return jsonPrivate({ ok: false, error: GENERIC_AUTH_ERROR }, 401);
  }

  const { data: profile, error: profileError } = await supabase
    .from("admin_profiles")
    .select("id, role, is_active")
    .eq("id", signInData.user.id)
    .maybeSingle();

  if (
    profileError ||
    !profile ||
    !profile.is_active ||
    profile.role !== "super_admin"
  ) {
    await supabase.auth.signOut();
    await recordLoginFailure(ip, normalizedUsername, alreadyReserved).catch(
      () => undefined,
    );
    return jsonPrivate({ ok: false, error: "Access denied." }, 403);
  }

  await clearLoginFailures(ip, normalizedUsername, rateLimit.ipAttemptId);

  return jsonPrivate(
    { ok: true, redirectTo: sanitizeAdminRedirect(next) },
    200,
  );
}
