import { apiSuccess, parseJsonBody, withAdminHandler } from "@/lib/api";
import { socialLinksUpdateSchema } from "@/lib/validations/settings";
import {
  getSocialLinks,
  updateSocialLinks,
} from "@/services/admin-settings.service";

/**
 * GET /api/admin/social-links
 * Returns ordered `social_links` records for admin editing.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const data = await getSocialLinks(ctx.supabase);
  return apiSuccess(data, { status: 200, isPrivate: true });
});

/**
 * PATCH /api/admin/social-links
 * Updates existing social links with URL validation and rollback on failure.
 */
export const PATCH = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, socialLinksUpdateSchema);
  const updated = await updateSocialLinks(ctx, input);
  return apiSuccess(updated, { status: 200, isPrivate: true });
});
