import {
  apiSuccess,
  parseJsonBody,
  parseQueryParams,
  withAdminHandler,
} from "@/lib/api";
import { blogCreateSchema, blogListQuerySchema } from "@/lib/validations/blogs";
import { createBlog, listBlogs } from "@/services/admin-blogs/articles";

/**
 * GET /api/admin/blogs
 * Lists blog articles with search, category filter, status filter,
 * featured filter, sorting, pagination, and global status counts.
 */
export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, blogListQuerySchema);
  const result = await listBlogs(ctx.supabase, query);
  return apiSuccess(result, { status: 200, isPrivate: true });
});

/**
 * POST /api/admin/blogs
 * Creates a new blog article after validating category existence, slug uniqueness,
 * approved media assets, structured content blocks, reading time, and placeholder guards.
 */
export const POST = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, blogCreateSchema);
  const created = await createBlog(ctx, input);
  return apiSuccess(created, { status: 201, isPrivate: true });
});
