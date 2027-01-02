import {
  apiSuccess,
  parseJsonBody,
  parseQueryParams,
  withAdminHandler,
} from "@/lib/api";
import {
  projectCreateSchema,
  projectListQuerySchema,
} from "@/lib/validations/projects";
import { createProject } from "@/services/admin-projects/mutations";
import { listProjects } from "@/services/admin-projects/queries";

/**
 * GET /api/admin/projects
 * Lists projects with search, filters, sorting, pagination, status counts,
 * and normalized capacity totals.
 */
export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, projectListQuerySchema);
  const result = await listProjects(ctx.supabase, query);
  return apiSuccess(result, { status: 200, isPrivate: true });
});

/**
 * POST /api/admin/projects
 * Creates a new project record after validating business ownership,
 * slug uniqueness, capacity constraints, approved media, and placeholder guards.
 */
export const POST = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, projectCreateSchema);
  const created = await createProject(ctx, input);
  return apiSuccess(created, { status: 201, isPrivate: true });
});
