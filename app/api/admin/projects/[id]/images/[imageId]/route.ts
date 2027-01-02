import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  projectImageRouteParamsSchema,
  projectImageUpdateSchema,
} from "@/lib/validations/projects";
import {
  deleteProjectImage,
  updateProjectImage,
} from "@/services/admin-projects/mutations";

/**
 * PATCH /api/admin/projects/[id]/images/[imageId]
 * Updates alt text override, caption, display order, or cover flag for a gallery image.
 */
export const PATCH = withAdminHandler<{ id: string; imageId: string }>(
  async (request, ctx, routeContext) => {
    const { id, imageId } = await parseRouteParams(
      routeContext.params,
      projectImageRouteParamsSchema,
    );
    const input = await parseJsonBody(request, projectImageUpdateSchema);
    const updated = await updateProjectImage(ctx, id, imageId, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/projects/[id]/images/[imageId]
 * Removes a gallery link from a project without deleting the shared media asset.
 */
export const DELETE = withAdminHandler<{ id: string; imageId: string }>(
  async (_request, ctx, routeContext) => {
    const { id, imageId } = await parseRouteParams(
      routeContext.params,
      projectImageRouteParamsSchema,
    );
    const deleted = await deleteProjectImage(ctx, id, imageId);
    return apiSuccess(deleted, { status: 200, isPrivate: true });
  },
);
