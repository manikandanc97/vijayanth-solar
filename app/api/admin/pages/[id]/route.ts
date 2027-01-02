import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  pageRouteParamsSchema,
  pageUpdateSchema,
} from "@/lib/validations/pages/shared";
import { getPageById, updatePage } from "@/services/admin-pages.service";

/**
 * GET /api/admin/pages/[id]
 * Returns a single `public.pages` record by UUID.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      pageRouteParamsSchema,
    );
    const page = await getPageById(ctx.supabase, id);
    return apiSuccess(page, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/pages/[id]
 * Validates and persists allowlisted fields on `public.pages` (metadata, SEO, hero).
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      pageRouteParamsSchema,
    );
    const input = await parseJsonBody(request, pageUpdateSchema);
    const updated = await updatePage(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);
