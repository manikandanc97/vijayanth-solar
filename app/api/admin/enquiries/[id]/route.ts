import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import { uuidSchema } from "@/lib/validations/api";
import { adminEnquiryUpdateSchema } from "@/lib/validations/enquiry";
import {
  deleteAdminEnquiry,
  getAdminEnquiryById,
  updateAdminEnquiry,
} from "@/services/admin-enquiries.service";
import { z } from "zod";

const idParamSchema = z.object({ id: uuidSchema });

export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const enquiry = await getAdminEnquiryById(ctx.supabase, id);
    return apiSuccess(enquiry, { isPrivate: true });
  },
);

export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const body = await parseJsonBody(request, adminEnquiryUpdateSchema);
    const updated = await updateAdminEnquiry(ctx, id, body);
    return apiSuccess(updated, { isPrivate: true });
  },
);

export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const result = await deleteAdminEnquiry(ctx, id);
    return apiSuccess(result, { isPrivate: true });
  },
);
