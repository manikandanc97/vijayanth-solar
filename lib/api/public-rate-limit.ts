interface PublicRateLimitEntry {
  timestamps: number[];
}

const WINDOW_MS = 15 * 60 * 1000;
const MAX_SUBMISSIONS_PER_IP = 6;

const ipBuckets = new Map<string, PublicRateLimitEntry>();

function prune(key: string, now: number): number[] {
  const entry = ipBuckets.get(key);
  if (!entry) return [];
  const active = entry.timestamps.filter((ts) => now - ts < WINDOW_MS);
  if (active.length === 0) {
    ipBuckets.delete(key);
  } else {
    entry.timestamps = active;
  }
  return active;
}

/**
 * Per-IP in-memory sliding window burst guard for public POST /api/enquiries.
 * Paired with durable database-backed per-sender and duplicate checks in
 * `services/public-enquiries.service.ts`.
 */
export function checkPublicEnquiryIpLimit(ip: string): {
  allowed: boolean;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  const key = `enquiry-ip:${ip}`;
  const active = prune(key, now);

  if (active.length >= MAX_SUBMISSIONS_PER_IP) {
    const oldest = active[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((WINDOW_MS - (now - oldest)) / 1000),
    );
    return { allowed: false, retryAfterSeconds };
  }

  return { allowed: true, retryAfterSeconds: 0 };
}

export function recordPublicEnquiryIpAttempt(ip: string): void {
  const now = Date.now();
  const key = `enquiry-ip:${ip}`;
  const active = prune(key, now);
  active.push(now);
  ipBuckets.set(key, { timestamps: active });
}
