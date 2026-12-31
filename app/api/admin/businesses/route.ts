import { apiSuccess, withAdminHandler } from "@/lib/api";
import { listBusinesses } from "@/services/admin-businesses.service";

/**
 * GET /api/admin/businesses
 * Lists the three fixed business records (Solar Plant, Wind Mill, Power Sales)
 * with linked feature counts, project counts, and page status.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const businesses = await listBusinesses(ctx.supabase);
  return apiSuccess(businesses, { status: 200, isPrivate: true });
});
