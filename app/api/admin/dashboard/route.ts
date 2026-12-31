import { apiSuccess, withAdminHandler } from "@/lib/api";
import { getAdminDashboardData } from "@/services/admin-dashboard.service";

/**
 * GET /api/admin/dashboard
 * Returns live database counts, recent content updates, and recent audit
 * activity for the authenticated super_admin.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const data = await getAdminDashboardData(ctx.supabase);
  return apiSuccess(data, { status: 200, isPrivate: true });
});
