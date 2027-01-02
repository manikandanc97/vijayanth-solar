import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  projectRouteParamsSchema,
  projectUpdateSchema,
} from "@/lib/validations/projects";
import {
  deleteProject,
  updateProject,
} from "@/services/admin-projects/mutations";
import { getProjectEditorData } from "@/services/admin-projects/queries";

/**
 * GET /api/admin/projects/[id]
 * Loads a single project record along with its gallery images,
 * business categories, and approved public media options.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const data = await getProjectEditorData(ctx.supabase, id);
    return apiSuccess(data, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/projects/[id]
 * Updates allowlisted fields on a project record with Zod validation,
 * slug uniqueness checks, placeholder safeguards, audit logging, and cache invalidation.
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const input = await parseJsonBody(request, projectUpdateSchema);
    const updated = await updateProject(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/projects/[id]
 * Permanently deletes a project record and its gallery join rows.
 * Shared `media_assets` are never deleted.
 */
export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      projectRouteParamsSchema,
    );
    const deleted = await deleteProject(ctx, id);
    return apiSuccess(deleted, { status: 200, isPrivate: true });
  },
);
