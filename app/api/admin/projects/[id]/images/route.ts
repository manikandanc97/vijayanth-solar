import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  projectImageCreateSchema,
  projectImagesReorderSchema,
  projectRouteParamsSchema,
} from "@/lib/validations/projects";
import {
  addProjectImage,
  reorderProjectImages,
} from "@/services/admin-projects/mutations";
import { listProjectImages } from "@/services/admin-projects/queries";

/**
 * GET /api/admin/projects/[id]/images
 * Lists ordered gallery images for a project.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const images = await listProjectImages(ctx.supabase, id);
    return apiSuccess(images, { status: 200, isPrivate: true });
  },
);

/**
 * POST /api/admin/projects/[id]/images
 * Attaches an approved public media asset to a project gallery.
 */
export const POST = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const input = await parseJsonBody(request, projectImageCreateSchema);
    const created = await addProjectImage(ctx, id, input);
    return apiSuccess(created, { status: 201, isPrivate: true });
  },
);

/**
 * PUT /api/admin/projects/[id]/images
 * Reorders all gallery images belonging to the project.
 */
export const PUT = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const input = await parseJsonBody(request, projectImagesReorderSchema);
    const reordered = await reorderProjectImages(ctx, id, input);
    return apiSuccess(reordered, { status: 200, isPrivate: true });
  },
);
