import { apiSuccess, parseJsonBody, withAdminHandler } from "@/lib/api";
import { siteSettingsUpdateSchema } from "@/lib/validations/settings";
import {
  getSiteSettingsData,
  updateSiteSettings,
} from "@/services/admin-settings.service";

/**
 * GET /api/admin/settings
 * Returns singleton `site_settings` row and approved public raster `media_assets`.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const data = await getSiteSettingsData(ctx.supabase);
  return apiSuccess(data, { status: 200, isPrivate: true });
});

/**
 * PATCH /api/admin/settings
 * Validates and persists allowlisted fields on `site_settings` (id = 1).
 */
export const PATCH = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, siteSettingsUpdateSchema);
  const updated = await updateSiteSettings(ctx, input);
  return apiSuccess(updated, { status: 200, isPrivate: true });
});
