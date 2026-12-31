import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  businessFeatureCreateSchema,
  businessFeatureReorderSchema,
  businessRouteParamsSchema,
} from "@/lib/validations/businesses";
import {
  createBusinessFeature,
  reorderBusinessFeatures,
} from "@/services/admin-businesses.service";

/**
 * POST /api/admin/businesses/[slug]/features
 * Adds a structured `business_features` record to a fixed business and group.
 */
export const POST = withAdminHandler<{ slug: string }>(
  async (request, ctx, routeContext) => {
    const { slug } = await parseRouteParams(
      routeContext.params,
      businessRouteParamsSchema,
    );
    const input = await parseJsonBody(request, businessFeatureCreateSchema);
    const created = await createBusinessFeature(ctx, slug, input);
    return apiSuccess(created, { status: 201, isPrivate: true });
  },
);

/**
 * PUT /api/admin/businesses/[slug]/features
 * Reorders all features within an allowed `feature_group` for the business.
 */
export const PUT = withAdminHandler<{ slug: string }>(
  async (request, ctx, routeContext) => {
    const { slug } = await parseRouteParams(
      routeContext.params,
      businessRouteParamsSchema,
    );
    const input = await parseJsonBody(request, businessFeatureReorderSchema);
    const reordered = await reorderBusinessFeatures(ctx, slug, input);
    return apiSuccess(reordered, { status: 200, isPrivate: true });
  },
);
