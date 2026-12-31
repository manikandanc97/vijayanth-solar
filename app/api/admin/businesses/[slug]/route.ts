import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  businessRouteParamsSchema,
  businessUpdateSchema,
} from "@/lib/validations/businesses";
import {
  getBusinessEditorDataBySlug,
  updateBusinessBySlug,
} from "@/services/admin-businesses.service";

/**
 * GET /api/admin/businesses/[slug]
 * Returns business metadata, linked page, sections, structured features,
 * media assets, related projects, and scoped FAQs.
 */
export const GET = withAdminHandler<{ slug: string }>(
  async (_request, ctx, routeContext) => {
    const { slug } = await parseRouteParams(
      routeContext.params,
      businessRouteParamsSchema,
    );
    const data = await getBusinessEditorDataBySlug(ctx.supabase, slug);
    return apiSuccess(data, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/businesses/[slug]
 * Updates allowlisted metadata fields on `public.businesses`.
 */
export const PATCH = withAdminHandler<{ slug: string }>(
  async (request, ctx, routeContext) => {
    const { slug } = await parseRouteParams(
      routeContext.params,
      businessRouteParamsSchema,
    );
    const input = await parseJsonBody(request, businessUpdateSchema);
    const updated = await updateBusinessBySlug(ctx, slug, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);
