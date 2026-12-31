import type { SupabaseClient } from "@supabase/supabase-js";
import type { VerifiedAdminSession } from "@/lib/auth/admin";
import type { Database, Json } from "@/types/database";

export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "publish"
  | "unpublish"
  | "archive"
  | "status_change"
  | "upload";

export interface AuditLogInput {
  supabase: SupabaseClient<Database>;
  actor: VerifiedAdminSession;
  action: AuditAction;
  tableName: string;
  recordId?: string | null;
  oldData?: Json | null;
  newData?: Json | null;
}

/**
 * Records an admin mutation in `public.audit_logs` using the verified actor's
 * ID and request-scoped RLS client (no `SUPABASE_SECRET_KEY`).
 *
 * Note: This is best-effort application-layer audit logging backed by
 * append-only API RLS policies. It does not guarantee tamper-proof immutability
 * against privileged database owners.
 */
export async function recordAuditLog(input: AuditLogInput): Promise<void> {
  const {
    supabase,
    actor,
    action,
    tableName,
    recordId = null,
    oldData = null,
    newData = null,
  } = input;

  const { error } = await supabase.from("audit_logs").insert({
    actor_id: actor.userId,
    actor_email: null,
    action,
    table_name: tableName,
    record_id: recordId,
    old_data: oldData,
    new_data: newData,
  });

  if (error) {
    console.error("[api:audit] Failed to record audit log", {
      action,
      tableName,
      code: error.code,
    });
  }
}
