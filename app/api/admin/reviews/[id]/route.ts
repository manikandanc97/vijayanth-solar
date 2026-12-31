import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  reviewRouteParamsSchema,
  reviewUpdateSchema,
} from "@/lib/validations/reviews";
import {
  deleteReview,
  getReviewById,
  updateReview,
} from "@/services/admin-reviews.service";

/**
 * GET /api/admin/reviews/[id]
 * Retrieves a single managed customer review record.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      reviewRouteParamsSchema,
    );
    const review = await getReviewById(ctx.supabase, id);
    return apiSuccess(review, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/reviews/[id]
 * Updates allowlisted review fields after validating merged verification,
 * source-evidence, and placeholder publication safeguards.
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      reviewRouteParamsSchema,
    );
    const input = await parseJsonBody(request, reviewUpdateSchema);
    const updated = await updateReview(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/reviews/[id]
 * Permanently deletes a review record with audit logging and cache invalidation.
 */
export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      reviewRouteParamsSchema,
    );
    const result = await deleteReview(ctx, id);
    return apiSuccess(result, { status: 200, isPrivate: true });
  },
);
