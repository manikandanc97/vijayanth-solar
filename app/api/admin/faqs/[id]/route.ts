import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import { faqRouteParamsSchema, faqUpdateSchema } from "@/lib/validations/faqs";
import { deleteFaq, updateFaq } from "@/services/admin-faqs/mutations";
import { getFaqById } from "@/services/admin-faqs/queries";

/**
 * GET /api/admin/faqs/[id]
 * Retrieves a single FAQ record with linked page and business metadata.
 */
export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      faqRouteParamsSchema,
    );
    const faq = await getFaqById(ctx.supabase, id);
    return apiSuccess(faq, { status: 200, isPrivate: true });
  },
);

/**
 * PATCH /api/admin/faqs/[id]
 * Updates allowlisted FAQ fields after verifying merged scope relationships and
 * placeholder publication safeguards.
 */
export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      faqRouteParamsSchema,
    );
    const input = await parseJsonBody(request, faqUpdateSchema);
    const updated = await updateFaq(ctx, id, input);
    return apiSuccess(updated, { status: 200, isPrivate: true });
  },
);

/**
 * DELETE /api/admin/faqs/[id]
 * Permanently deletes an FAQ record with audit logging and cache invalidation.
 */
export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(
      routeContext.params,
      faqRouteParamsSchema,
    );
    const result = await deleteFaq(ctx, id);
    return apiSuccess(result, { status: 200, isPrivate: true });
  },
);
