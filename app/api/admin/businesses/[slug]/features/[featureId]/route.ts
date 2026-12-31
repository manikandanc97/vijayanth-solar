import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  businessFeatureRouteParamsSchema,
  businessFeatureUpdateSchema,
} from "@/lib/validations/businesses";
import {
  deleteBusinessFeature,
  updateBusinessFeature,
} from "@/services/admin-businesses.service";

/**
 * PATCH /api/admin/businesses/[slug]/features/[featureId]
 * Updates a `business_features` item after verifying business ownership.
 */
export const PATCH = withAdminHandler<{ slug: string; featureId: string }>(
  async (request, ctx, routeContext) => {
    const { slug, featureId } = await parseRouteParams(
      routeContext.params,
      businessFeatureRouteParamsSchema,
    );
    const input = await parseJsonBody(request, businessFeatureUpdateSchema);
    const updated = await updateBusinessFeature(ctx, slug, featureId, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/businesses/[slug]/features/[featureId]
 * Deletes a `business_features` item after verifying business ownership.
 */
export const DELETE = withAdminHandler<{ slug: string; featureId: string }>(
  async (_request, ctx, routeContext) => {
    const { slug, featureId } = await parseRouteParams(
      routeContext.params,
      businessFeatureRouteParamsSchema,
    );
    const deleted = await deleteBusinessFeature(ctx, slug, featureId);
    return apiSuccess(deleted, { status: 200, isPrivate: true });
  },
);
