import { apiSuccess, parseQueryParams, withAdminHandler } from "@/lib/api";
import { adminEnquiryListQuerySchema } from "@/lib/validations/enquiry";
import { listAdminEnquiries } from "@/services/admin-enquiries.service";

export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, adminEnquiryListQuerySchema);
  const result = await listAdminEnquiries(ctx.supabase, query);

  return apiSuccess(
    {
      items: result.items,
      pagination: result.pagination,
      counts: result.counts,
      categories: result.categories,
    },
    { isPrivate: true },
  );
});
