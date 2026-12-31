import { apiSuccess, parseJsonBody, withAdminHandler } from "@/lib/api";
import { navigationItemsUpdateSchema } from "@/lib/validations/settings";
import {
  getNavigationItems,
  updateNavigationItems,
} from "@/services/admin-settings.service";

/**
 * GET /api/admin/navigation
 * Returns ordered `navigation_items` preserving header/footer hierarchy.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const data = await getNavigationItems(ctx.supabase);
  return apiSuccess(data, { status: 200, isPrivate: true });
});

/**
 * PATCH /api/admin/navigation
 * Updates labels, approved links, visibility, and order while preserving
 * required parent-child hierarchy and location relationships.
 */
export const PATCH = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, navigationItemsUpdateSchema);
  const updated = await updateNavigationItems(ctx, input);
  return apiSuccess(updated, { status: 200, isPrivate: true });
});
