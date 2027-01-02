import { apiSuccess, parseJsonBody, withAdminHandler } from "@/lib/api";
import { blogCategoryCreateSchema } from "@/lib/validations/blogs";
import {
  createBlogCategory,
  listBlogCategoriesWithCounts,
} from "@/services/admin-blogs/categories";

/**
 * GET /api/admin/blog-categories
 * Lists all blog categories ordered by display_order with live article counts.
 */
export const GET = withAdminHandler(async (_request, ctx) => {
  const categories = await listBlogCategoriesWithCounts(ctx.supabase);
  return apiSuccess(categories, { status: 200, isPrivate: true });
});

/**
 * POST /api/admin/blog-categories
 * Creates a new blog category with unique name and slug validation.
 */
export const POST = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, blogCategoryCreateSchema);
  const created = await createBlogCategory(ctx, input);
  return apiSuccess(created, { status: 201, isPrivate: true });
});
