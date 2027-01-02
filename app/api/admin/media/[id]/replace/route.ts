import {
  ApiError,
  apiSuccess,
  parseRouteParams,
  withAdminHandler,
} from "@/lib/api";
import { MAX_PUBLIC_MEDIA_BYTES } from "@/lib/media/validate";
import { uuidSchema } from "@/lib/validations/api";
import { replaceMediaAsset } from "@/services/admin-media/mutations";
import { z } from "zod";

const idParamSchema = z.object({ id: uuidSchema });

export const POST = withAdminHandler<{ id: string }>(
  async (request, ctx, routeContext) => {
    const { id } = await parseRouteParams(routeContext.params, idParamSchema);

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const contentLength = Number.parseInt(contentLengthHeader, 10);
      if (
        Number.isFinite(contentLength) &&
        contentLength > MAX_PUBLIC_MEDIA_BYTES + 256 * 1024
      ) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: "Replacement image exceeds the 10 MB file size limit.",
        });
      }
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new ApiError({
        status: 400,
        code: "BAD_REQUEST",
        message: "Expected multipart/form-data containing an image file.",
      });
    }

    const fileEntry = formData.get("file");
    if (!(fileEntry instanceof File)) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Please select a replacement image file.",
      });
    }

    const altTextRaw = formData.get("alt_text");
    const captionRaw = formData.get("caption");
    const illustrativeRaw = formData.get("is_illustrative");

    const updated = await replaceMediaAsset(ctx, id, fileEntry, {
      altText:
        typeof altTextRaw === "string" ? altTextRaw.slice(0, 300) : undefined,
      caption:
        typeof captionRaw === "string" ? captionRaw.slice(0, 500) : undefined,
      isIllustrative:
        illustrativeRaw === "true"
          ? true
          : illustrativeRaw === "false"
            ? false
            : undefined,
    });

    return apiSuccess(updated, { isPrivate: true });
  },
);
