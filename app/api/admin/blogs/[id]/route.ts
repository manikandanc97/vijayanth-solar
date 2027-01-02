import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  blogRouteParamsSchema,
  blogUpdateSchema,
} from "@/lib/validations/blogs";
import {
  deleteBlog,
  getBlogEditorData,
  updateBlog,
} from "@/services/admin-blogs/articles";

/**
 * GET /api/admin/blogs/[id]
 * Loads a single blog article with parsed content blocks, word count,
 * categories, and approved public media options.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      blogRouteParamsSchema,
    );
    const data = await getBlogEditorData(ctx.supabase, id);
    return apiSuccess(data, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/blogs/[id]
 * Updates allowlisted blog fields with strict Zod validation, reading-time recalculation,
 * slug uniqueness checks, placeholder safeguards, audit logging, and cache invalidation.
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      blogRouteParamsSchema,
    );
    const input = await parseJsonBody(request, blogUpdateSchema);
    const updated = await updateBlog(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/blogs/[id]
 * Permanently deletes a blog article. Shared `media_assets` are never deleted.
 */
export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      blogRouteParamsSchema,
    );
    const deleted = await deleteBlog(ctx, id);
    return apiSuccess(deleted, { status: 200, isPrivate: true });
  },
);
