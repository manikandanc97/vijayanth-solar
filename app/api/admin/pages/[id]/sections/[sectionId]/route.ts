import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import { pageSectionRouteParamsSchema } from "@/lib/validations/pages/shared";
import { pageSectionUpdateSchema } from "@/lib/validations/pages/section-update";
import { updatePageSection } from "@/services/admin-pages.service";

/**
 * PATCH /api/admin/pages/[id]/sections/[sectionId]
 * Validates ownership, section-specific JSONB schema, media references, and
 * persists allowlisted fields on `public.page_sections`.
 */
export const PATCH = withAdminHandler<{ id: string; sectionId: string }>(
  async (request, ctx, routeContext) => {
    const { id, sectionId } = await parseRouteParams(
      routeContext.params,
      pageSectionRouteParamsSchema,
    );
    const input = await parseJsonBody(request, pageSectionUpdateSchema);
    const updated = await updatePageSection(ctx, id, sectionId, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);
