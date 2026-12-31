import { recordAuditLog, type AuditAction } from "@/lib/api/audit";
import type { AdminApiContext } from "@/lib/api/auth";
import { invalidatePublicContent, type PublicCacheTag } from "@/lib/api/cache";
import { mapSupabaseError } from "@/lib/api/errors";
import type { Json } from "@/types/database";

export interface SafeMutationOptions<T> {
  ctx: AdminApiContext;
  action: AuditAction;
  tableName: string;
  recordId?: string | null;
  oldData?: Json | null;
  getNewData?: (result: T) => Json | null;
  getRecordId?: (result: T) => string | null;
  revalidateTags?: readonly PublicCacheTag[];
  revalidatePaths?: readonly string[];
  errorMessage?: string;
  execute: () => Promise<{ data: T | null; error: unknown }>;
}

/**
 * Executes a validated admin mutation with consistent Supabase error mapping,
 * best-effort audit logging (using verified actor identity), and optional
 * public cache invalidation.
 */
export async function runSafeMutation<T>(
  options: SafeMutationOptions<T>,
): Promise<T> {
  const {
    ctx,
    action,
    tableName,
    recordId = null,
    oldData = null,
    getNewData,
    getRecordId,
    revalidateTags,
    revalidatePaths,
    errorMessage,
    execute,
  } = options;

  const { data, error } = await execute();

  if (error) {
    throw mapSupabaseError(error, errorMessage);
  }

  if (data === null) {
    throw mapSupabaseError(
      { code: "PGRST116" },
      errorMessage ?? "The requested resource was not found.",
    );
  }

  await recordAuditLog({
    supabase: ctx.supabase,
    actor: ctx.session,
    action,
    tableName,
    recordId: getRecordId ? getRecordId(data) : recordId,
    oldData,
    newData: getNewData ? getNewData(data) : null,
  });

  if (revalidateTags?.length || revalidatePaths?.length) {
    invalidatePublicContent({
      tags: revalidateTags,
      paths: revalidatePaths,
    });
  }

  return data;
}
