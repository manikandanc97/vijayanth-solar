import {
  apiSuccess,
  parseJsonBody,
  parseQueryParams,
  withAdminHandler,
} from "@/lib/api";
import { faqCreateSchema, faqListQuerySchema } from "@/lib/validations/faqs";
import { createFaq } from "@/services/admin-faqs/mutations";
import { listFaqs } from "@/services/admin-faqs/queries";

/**
 * GET /api/admin/faqs
 * Lists FAQs with search, scope/page/business filters, status/visibility/placeholder
 * filters, sorting, pagination, live counts, and valid scope options.
 */
export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, faqListQuerySchema);
  const result = await listFaqs(ctx.supabase, query);
  return apiSuccess(result, { status: 200, isPrivate: true });
});

/**
 * POST /api/admin/faqs
 * Creates a new FAQ after validating scope/page/business relationships and
 * placeholder publication safeguards.
 */
export const POST = withAdminHandler(async (request, ctx) => {
  const input = await parseJsonBody(request, faqCreateSchema);
  const created = await createFaq(ctx, input);
  return apiSuccess(created, { status: 201, isPrivate: true });
});
