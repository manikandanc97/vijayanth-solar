import { apiSuccess, withAdminHandler } from "@/lib/api";
import { syncGoogleReviews } from "@/services/admin-reviews.service";

/**
 * POST /api/admin/reviews/sync-google
 * Pulls live Google Business Profile rating, review count, and reviews from
 * Google Places API (New) and upserts them into `public.reviews` as verified
 * records (new items default to Draft so admin curates what goes live).
 */
export const POST = withAdminHandler(async (_request, ctx) => {
  const result = await syncGoogleReviews(ctx);
  return apiSuccess(result, { status: 200, isPrivate: true });
});
