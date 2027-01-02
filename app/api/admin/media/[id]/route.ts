import {
  apiSuccess,
  parseJsonBody,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import { uuidSchema } from "@/lib/validations/api";
import { mediaUpdateSchema } from "@/lib/validations/media";
import {
  deleteMediaAsset,
  updateMediaAsset,
} from "@/services/admin-media/mutations";
import { getAdminMediaAssetById } from "@/services/admin-media/queries";
import { z } from "zod";

const idParamSchema = z.object({ id: uuidSchema });

export const GET = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const asset = await getAdminMediaAssetById(ctx.supabase, id);
    return apiSuccess(asset, { isPrivate: true });
  },
);

export const PATCH = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const body = await parseJsonBody(request, mediaUpdateSchema);
    const updated = await updateMediaAsset(ctx, id, body);
    return apiSuccess(updated, { isPrivate: true });
  },
);

export const DELETE = withAdminHandler<{ id: string }>(
  async (_request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);
    const result = await deleteMediaAsset(ctx, id);
    return apiSuccess(result, { isPrivate: true });
  },
);
