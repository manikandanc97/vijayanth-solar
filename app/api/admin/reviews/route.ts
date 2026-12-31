import {
  apiSuccess,
  parseJsonBody,
  parseQueryParams,
  withAdminHandler,
} from "@/lib/api";
import {
  reviewCreateSchema,
  reviewListQuerySchema,
} from "@/lib/validations/reviews";
import { createReview, listReviews } from "@/services/admin-reviews.service";

/**
 * GET /api/admin/reviews
 * Lists managed customer reviews with search, status/verification/visibility/
 * placeholder/rating filters, sorting, pagination, and actual record counts.
 */
export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, reviewListQuerySchema);
  const result = await listReviews(ctx.supabase, query);
  return apiSuccess(result, { status: 200, isPrivate: true });
});

/**
 * POST /api/admin/reviews
 * Creates a new customer review record after enforcing source-evidence,
 * verification, and placeholder publication safeguards.
 */
export const POST = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, reviewCreateSchema);
  const created = await createReview(ctx, input);
  return apiSuccess(created, { status: 201, isPrivate: true });
});
