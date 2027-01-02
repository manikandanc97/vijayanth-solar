import { apiSuccess, parseJsonBody, withAdminHandler } from "@/lib/api";
import { faqReorderSchema } from "@/lib/validations/faqs";
import { reorderFaqs } from "@/services/admin-faqs/mutations";

/**
 * PUT /api/admin/faqs/reorder
 * Updates display_order for a validated batch of FAQ items after verifying all
 * target IDs exist through RLS.
 */
export const PUT = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, faqReorderSchema);
  const result = await reorderFaqs(ctx, input);
  return apiSuccess(result, { status: 200, isPrivate: true });
});
