import {
  apiSuccess,
  parseJsonBody,
  parseQueryParams,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import {
  blogCategoryDeleteQuerySchema,
  blogCategoryRouteParamsSchema,
  blogCategoryUpdateSchema,
} from "@/lib/validations/blogs";
import {
  deleteBlogCategory,
  updateBlogCategory,
} from "@/services/admin-blogs/categories";

/**
 * PATCH /api/admin/blog-categories/[id]
 * Updates allowlisted blog category fields (name, slug, description, display_order, is_visible).
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      blogCategoryRouteParamsSchema,
    );
    const input = await parseJsonBody(request, blogCategoryUpdateSchema);
    const updated = await updateBlogCategory(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/blog-categories/[id]
 * Deletes a blog category. Blocked when articles reference it unless
 * `?reassignToCategoryId=<uuid>` is supplied to safely reassign those articles first.
 */
export const DELETE = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      blogCategoryRouteParamsSchema,
    );
    const query = parseQueryParams(request, blogCategoryDeleteQuerySchema);
    const result = await deleteBlogCategory(ctx, id, {
      reassignToCategoryId: query.reassignToCategoryId,
    });
    return apiSuccess(result, { status: 200, isPrivate: true });
  },
);
