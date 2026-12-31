import { createHash } from "node:crypto";
import { createServiceRoleClient } from "@/lib/supabase/service-role";

interface RateLimitEntry {
  failures: number[];
}

const WINDOW_MS = 15 * 60 * 1000;
const CLEANUP_AGE_MS = 60 * 60 * 1000; // 1 hour
const MAX_ATTEMPTS_PER_USER_IP = 5;
const MAX_ATTEMPTS_PER_IP = 10;

// In-memory fallback used only when SUPABASE_SECRET_KEY is unavailable or the
// durable login_attempts table has not yet been applied in an environment.
const memoryBuckets = new Map<string, RateLimitEntry>();

function hashKey(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

function getRateKeys(ip: string, username: string) {
  const normalizedUser = username.trim().toLowerCase();
  const normalizedIp = ip.trim().toLowerCase() || "local";
  return {
    userIpKey: hashKey(`ip-user:${normalizedIp}:${normalizedUser}`),
    ipKey: hashKey(`ip:${normalizedIp}`),
  };
}

function canUseDurableStore(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SECRET_KEY,
  );
}

function pruneMemoryEntry(key: string, now: number): number[] {
  const entry = memoryBuckets.get(key);
  if (!entry) {
    return [];
  }

  const active = entry.failures.filter(
    (timestamp) => now - timestamp < WINDOW_MS,
  );
  if (active.length === 0) {
    memoryBuckets.delete(key);
  } else {
    entry.failures = active;
  }
  return active;
}

function checkMemoryRateLimit(
  userIpKey: string,
  ipKey: string,
): RateLimitResult {
  const now = Date.now();
  const userIpFailures = pruneMemoryEntry(userIpKey, now);
  const ipFailures = pruneMemoryEntry(ipKey, now);

  if (
    userIpFailures.length >= MAX_ATTEMPTS_PER_USER_IP ||
    ipFailures.length >= MAX_ATTEMPTS_PER_IP
  ) {
    const oldest = Math.min(userIpFailures[0] ?? now, ipFailures[0] ?? now);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

function recordMemoryFailure(userIpKey: string, ipKey: string): void {
  const now = Date.now();
  for (const key of [userIpKey, ipKey]) {
    const active = pruneMemoryEntry(key, now);
    active.push(now);
    memoryBuckets.set(key, { failures: active });
  }
}

export class RateLimitUnavailableError extends Error {
  constructor(message = "Durable login rate limiting is unavailable.") {
    super(message);
    this.name = "RateLimitUnavailableError";
  }
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  /** IDs of reserved rows in `public.login_attempts` for cleanup on success. */
  attemptIds?: string[];
  ipAttemptId?: string;
}

function isDeploymentEnvironment(): boolean {
  return (
    process.env.NODE_ENV === "production" ||
    Boolean(process.env.VERCEL) ||
    Boolean(process.env.VERCEL_ENV)
  );
}

let warnedMemoryFallback = false;

function warnMemoryFallbackOnce(): void {
  if (!warnedMemoryFallback) {
    warnedMemoryFallback = true;
    console.warn(
      "[auth/rate-limit] SUPABASE_SECRET_KEY is missing in non-production; using in-memory rate limiter.",
    );
  }
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) {
      return first;
    }
  }

  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "local";
}

/**
 * Durable multi-instance sliding-window login abuse guard backed by
 * PostgreSQL (`public.login_attempts`) via the server-only service-role client.
 * Stores SHA-256 hashed keys only (never raw IPs or usernames).
 *
 * Security invariants:
 * - In deployment (`NODE_ENV === "production"` or Vercel), missing Supabase
 *   credentials throw `RateLimitUnavailableError` (fail closed, HTTP 503).
 * - Whenever the durable store is configured, any database error throws
 *   `RateLimitUnavailableError` instead of silently falling back to memory.
 * - Atomically inserts attempt rows before counting so concurrent requests
 *   cannot race past the sliding-window threshold.
 */
export async function checkLoginRateLimit(
  ip: string,
  username: string,
): Promise<RateLimitResult> {
  const { userIpKey, ipKey } = getRateKeys(ip, username);

  if (!canUseDurableStore()) {
    if (isDeploymentEnvironment()) {
      throw new RateLimitUnavailableError(
        "Durable login rate limiting is not configured in this environment.",
      );
    }
    warnMemoryFallbackOnce();
    return checkMemoryRateLimit(userIpKey, ipKey);
  }

  let supabase;
  try {
    supabase = createServiceRoleClient();
  } catch (error) {
    throw new RateLimitUnavailableError(
      error instanceof Error
        ? error.message
        : "Failed to initialize durable login rate limiter.",
    );
  }

  const now = Date.now();
  const windowStartIso = new Date(now - WINDOW_MS).toISOString();

  // Reserve this attempt atomically BEFORE counting so concurrent brute-force
  // requests observe each other's rows under PostgreSQL statement visibility.
  const insertRes = await supabase
    .from("login_attempts")
    .insert([{ rate_key: userIpKey }, { rate_key: ipKey }])
    .select("id, rate_key");

  if (insertRes.error || !insertRes.data || insertRes.data.length !== 2) {
    throw new RateLimitUnavailableError(
      "Unable to record login attempt in durable rate-limit store.",
    );
  }

  const attemptIds = insertRes.data.map((row) => row.id);
  const ipAttemptId = insertRes.data.find((row) => row.rate_key === ipKey)?.id;

  const [userIpRes, ipRes] = await Promise.all([
    supabase
      .from("login_attempts")
      .select("created_at")
      .eq("rate_key", userIpKey)
      .gte("created_at", windowStartIso)
      .order("created_at", { ascending: true })
      .limit(MAX_ATTEMPTS_PER_USER_IP + 1),
    supabase
      .from("login_attempts")
      .select("created_at")
      .eq("rate_key", ipKey)
      .gte("created_at", windowStartIso)
      .order("created_at", { ascending: true })
      .limit(MAX_ATTEMPTS_PER_IP + 1),
  ]);

  if (userIpRes.error || ipRes.error) {
    await supabase.from("login_attempts").delete().in("id", attemptIds);
    throw new RateLimitUnavailableError(
      "Unable to verify login attempts in durable rate-limit store.",
    );
  }

  const userIpRows = userIpRes.data ?? [];
  const ipRows = ipRes.data ?? [];

  if (
    userIpRows.length > MAX_ATTEMPTS_PER_USER_IP ||
    ipRows.length > MAX_ATTEMPTS_PER_IP
  ) {
    // Reject immediately and drop only the excess reservation rows so the
    // table cannot grow unbounded under a flood while existing failures stay.
    await supabase.from("login_attempts").delete().in("id", attemptIds);

    const oldestUserMs = userIpRows[0]
      ? new Date(userIpRows[0].created_at).getTime()
      : now;
    const oldestIpMs = ipRows[0]
      ? new Date(ipRows[0].created_at).getTime()
      : now;
    const oldest = Math.min(oldestUserMs, oldestIpMs);
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0, attemptIds, ipAttemptId };
}

export async function recordLoginFailure(
  ip: string,
  username: string,
  alreadyReserved = false,
): Promise<void> {
  const { userIpKey, ipKey } = getRateKeys(ip, username);

  if (!canUseDurableStore()) {
    if (isDeploymentEnvironment()) {
      throw new RateLimitUnavailableError(
        "Durable login rate limiting is not configured in this environment.",
      );
    }
    recordMemoryFailure(userIpKey, ipKey);
    return;
  }

  const supabase = createServiceRoleClient();
  const cleanupBeforeIso = new Date(Date.now() - CLEANUP_AGE_MS).toISOString();

  if (!alreadyReserved) {
    const insertRes = await supabase
      .from("login_attempts")
      .insert([{ rate_key: userIpKey }, { rate_key: ipKey }]);
    if (insertRes.error) {
      throw new RateLimitUnavailableError(
        "Unable to persist failed login attempt.",
      );
    }
  }

  // Opportunistic cleanup of expired rows to keep table compact.
  await supabase
    .from("login_attempts")
    .delete()
    .lt("created_at", cleanupBeforeIso);
}

export async function clearLoginFailures(
  ip: string,
  username: string,
  ipAttemptId?: string,
): Promise<void> {
  const { userIpKey } = getRateKeys(ip, username);
  memoryBuckets.delete(userIpKey);

  if (!canUseDurableStore()) {
    return;
  }

  try {
    const supabase = createServiceRoleClient();
    await supabase.from("login_attempts").delete().eq("rate_key", userIpKey);
    if (ipAttemptId) {
      await supabase.from("login_attempts").delete().eq("id", ipAttemptId);
    }
  } catch {
    // Non-fatal cleanup failure after a successful authenticated login.
  }
}
