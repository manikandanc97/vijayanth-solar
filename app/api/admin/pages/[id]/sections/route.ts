import { apiSuccess, parseRouteParams, withAdminHandler } from "@/lib/api";
import { pageRouteParamsSchema } from "@/lib/validations/pages/shared";
import { getPageSections } from "@/services/admin-pages.service";

/**
 * GET /api/admin/pages/[id]/sections
 * Returns all ordered `public.page_sections` belonging to the specified page.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      pageRouteParamsSchema,
    );
    const sections = await getPageSections(ctx.supabase, id);
    return apiSuccess(sections, { status: 200, isPrivate: true });
  },
);
