import {
  ApiError,
  apiPaginated,
  apiSuccess,
  parseQueryParams,
  withAdminHandler,
} from "@/lib/api";
import { MAX_PUBLIC_MEDIA_BYTES } from "@/lib/media/validate";
import { mediaListQuerySchema } from "@/lib/validations/media";
import { listAdminMediaAssets } from "@/services/admin-media/queries";
import { uploadMediaAsset } from "@/services/admin-media/mutations";

export const GET = withAdminHandler(async (request, ctx) => {
  const query = parseQueryParams(request, mediaListQuerySchema);
  const result = await listAdminMediaAssets(ctx.supabase, query);

  const response = apiPaginated(result.items, result.pagination, {
    isPrivate: true,
  });

  // Attach summary counts in a custom safe JSON shape while staying consistent
  return apiSuccess(
    {
      items: result.items,
      pagination: result.pagination,
      summary: result.summary,
    },
    { isPrivate: true, status: response.status },
  );
});

export const POST = withAdminHandler(async (request, ctx) => {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const contentLength = Number.parseInt(contentLengthHeader, 10);
    // Allow modest multipart boundary/metadata overhead above the 10 MB file cap
    if (
      Number.isFinite(contentLength) &&
      contentLength > MAX_PUBLIC_MEDIA_BYTES + 256 * 1024
    ) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Upload request exceeds the 10 MB file size limit.",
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
      message: "Please select an image file to upload.",
    });
  }

  const altTextRaw = formData.get("alt_text");
  const captionRaw = formData.get("caption");
  const illustrativeRaw = formData.get("is_illustrative");

  const altText =
    typeof altTextRaw === "string" ? altTextRaw.slice(0, 300) : "";
  const caption =
    typeof captionRaw === "string" ? captionRaw.slice(0, 500) : null;
  const isIllustrative = illustrativeRaw === "true" || illustrativeRaw === "1";

  const asset = await uploadMediaAsset(ctx, fileEntry, {
    altText,
    caption,
    isIllustrative,
  });

  return apiSuccess(asset, { status: 201, isPrivate: true });
});
