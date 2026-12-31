import { ApiError, apiSuccess, toErrorResponse } from "@/lib/api";
import {
  checkPublicEnquiryIpLimit,
  recordPublicEnquiryIpAttempt,
} from "@/lib/api/public-rate-limit";
import { extractClientIp } from "@/lib/auth/rate-limit";
import { publicEnquirySubmissionSchema } from "@/lib/validations/enquiry";
import { submitPublicEnquiry } from "@/services/public-enquiries.service";

const MAX_REQUEST_BYTES = 16 * 1024; // 16 KB cap for JSON enquiry payload

export async function POST(request: Request) {
  try {
    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const length = Number.parseInt(contentLengthHeader, 10);
      if (Number.isFinite(length) && length > MAX_REQUEST_BYTES) {
        throw new ApiError({
          status: 400,
          code: "VALIDATION_ERROR",
          message: "Enquiry payload exceeds the maximum allowed size.",
        });
      }
    }

    const clientIp = extractClientIp(request);
    const ipCheck = checkPublicEnquiryIpLimit(clientIp);
    if (!ipCheck.allowed) {
      const response = toErrorResponse(
        new ApiError({
          status: 429,
          code: "RATE_LIMITED",
          message:
            "Too many enquiry submissions from this connection. Please try again later.",
        }),
        { isPrivate: true },
      );
      response.headers.set("Retry-After", String(ipCheck.retryAfterSeconds));
      return response;
    }

    const rawText = await request.text();
    if (Buffer.byteLength(rawText, "utf8") > MAX_REQUEST_BYTES) {
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Enquiry payload exceeds the maximum allowed size.",
      });
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      throw new ApiError({
        status: 400,
        code: "BAD_REQUEST",
        message: "Invalid JSON request body.",
      });
    }

    const parsed = publicEnquirySubmissionSchema.safeParse(rawJson);
    if (!parsed.success) {
      const fieldErrors: Record<string, string[]> = {};
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] ?? "body");
        if (!fieldErrors[key]) fieldErrors[key] = [];
        fieldErrors[key].push(issue.message);
      }
      throw new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "Please check your enquiry details and try again.",
        fieldErrors,
      });
    }

    recordPublicEnquiryIpAttempt(clientIp);

    // Honeypot check: silently accept without inserting spam into DB
    if (parsed.data.website && parsed.data.website.trim().length > 0) {
      return apiSuccess(
        {
          id: "00000000-0000-0000-0000-000000000000",
          createdAt: new Date().toISOString(),
        },
        { status: 201, isPrivate: true },
      );
    }

    const receipt = await submitPublicEnquiry(parsed.data);

    return apiSuccess(receipt, { status: 201, isPrivate: true });
  } catch (error) {
    return toErrorResponse(error, { isPrivate: true });
  }
}
