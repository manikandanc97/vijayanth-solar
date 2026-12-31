import { ApiError, mapSupabaseError } from "@/lib/api";
import { createServiceRoleClient } from "@/lib/supabase/service-role";
import type { PublicEnquirySubmissionInput } from "@/lib/validations/enquiry";

const DUPLICATE_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
const SENDER_RATE_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_PER_SENDER_PER_HOUR = 3;
const GLOBAL_BURST_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MAX_GLOBAL_PER_15_MIN = 60;

export interface PublicEnquiryReceipt {
  id: string;
  createdAt: string;
}

/**
 * Narrowly scoped server-side insertion for validated public enquiries.
 * Uses `createServiceRoleClient()` strictly because anonymous direct INSERT
 * into `public.enquiries` is intentionally disabled by RLS.
 *
 * Enforces durable PostgreSQL-backed protections:
 * - Duplicate submission detection within 5 minutes
 * - Per-sender hourly cap (email/phone)
 * - Global 15-minute burst cap
 * - Strictly allowlisted fields only (never accepts client status/notes/role)
 */
export async function submitPublicEnquiry(
  input: PublicEnquirySubmissionInput,
): Promise<PublicEnquiryReceipt> {
  const supabase = createServiceRoleClient();
  const now = Date.now();
  const normalizedEmail = input.email.trim().toLowerCase();
  const normalizedPhone = input.phone.trim();
  const normalizedCategory = (input.businessCategory ?? "").trim();
  const normalizedMessage = (input.message ?? "").trim();

  const duplicateSince = new Date(now - DUPLICATE_WINDOW_MS).toISOString();
  const senderSince = new Date(now - SENDER_RATE_WINDOW_MS).toISOString();
  const globalSince = new Date(now - GLOBAL_BURST_WINDOW_MS).toISOString();

  const [globalCountRes, emailCountRes, phoneCountRes, recentDupRes] =
    await Promise.all([
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .gte("created_at", globalSince),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .gte("created_at", senderSince)
        .ilike("email", normalizedEmail),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .gte("created_at", senderSince)
        .eq("phone", normalizedPhone),
      supabase
        .from("enquiries")
        .select("id, business_category, message, created_at")
        .eq("phone", normalizedPhone)
        .ilike("email", normalizedEmail)
        .gte("created_at", duplicateSince)
        .limit(5),
    ]);

  if (globalCountRes.error) {
    throw mapSupabaseError(
      globalCountRes.error,
      "Unable to process your enquiry right now.",
    );
  }
  if ((globalCountRes.count ?? 0) >= MAX_GLOBAL_PER_15_MIN) {
    throw new ApiError({
      status: 429,
      code: "RATE_LIMITED",
      message:
        "We are receiving a high volume of enquiries. Please try again in a few minutes.",
    });
  }

  if (emailCountRes.error || phoneCountRes.error) {
    throw mapSupabaseError(
      emailCountRes.error ?? phoneCountRes.error ?? { code: "PGRST116" },
      "Unable to process your enquiry right now.",
    );
  }
  if (
    Math.max(emailCountRes.count ?? 0, phoneCountRes.count ?? 0) >=
    MAX_PER_SENDER_PER_HOUR
  ) {
    throw new ApiError({
      status: 429,
      code: "RATE_LIMITED",
      message:
        "Too many enquiries submitted from this contact recently. Please try again later.",
    });
  }

  if (recentDupRes.data) {
    const isDuplicate = recentDupRes.data.some(
      (row) =>
        (row.business_category ?? "").trim() === normalizedCategory &&
        (row.message ?? "").trim() === normalizedMessage,
    );
    if (isDuplicate) {
      throw new ApiError({
        status: 409,
        code: "CONFLICT",
        message:
          "This enquiry was already received moments ago. Our team will review it shortly.",
      });
    }
  }

  const { data, error } = await supabase
    .from("enquiries")
    .insert({
      full_name: input.fullName.trim(),
      email: normalizedEmail,
      phone: normalizedPhone,
      business_category: normalizedCategory,
      message: normalizedMessage,
      source: "website_form",
      enquiry_status: "new",
    })
    .select("id, created_at")
    .single();

  if (error || !data) {
    throw mapSupabaseError(
      error ?? { code: "PGRST116" },
      "Failed to save your enquiry. Please try again.",
    );
  }

  return {
    id: data.id,
    createdAt: data.created_at,
  };
}
