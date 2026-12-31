export type ApiErrorCode =
  | "BAD_REQUEST"
  | "VALIDATION_ERROR"
  | "UNAUTHORIZED"
  | "FORBIDDEN"
  | "NOT_FOUND"
  | "CONFLICT"
  | "RATE_LIMITED"
  | "INTERNAL_ERROR";

export interface ApiErrorDetails {
  code: ApiErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: ApiErrorCode;
  readonly fieldErrors?: Record<string, string[]>;

  constructor(options: {
    status: number;
    code: ApiErrorCode;
    message: string;
    fieldErrors?: Record<string, string[]>;
  }) {
    super(options.message);
    this.name = "ApiError";
    this.status = options.status;
    this.code = options.code;
    this.fieldErrors = options.fieldErrors;
  }
}

interface SupabaseLikeError {
  code?: string;
  message?: string;
  status?: number;
}

/**
 * Maps Supabase / PostgREST error codes to safe client-facing ApiError
 * instances without exposing SQL internals, table names, or stack traces.
 */
export function mapSupabaseError(
  error: unknown,
  fallbackMessage = "The request could not be completed.",
): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const err = (error ?? {}) as SupabaseLikeError;
  const code = typeof err.code === "string" ? err.code : "";

  switch (code) {
    case "PGRST116":
      return new ApiError({
        status: 404,
        code: "NOT_FOUND",
        message: "The requested resource was not found.",
      });
    case "23505":
      return new ApiError({
        status: 409,
        code: "CONFLICT",
        message: "A record with this unique value already exists.",
      });
    case "23503":
      return new ApiError({
        status: 409,
        code: "CONFLICT",
        message:
          "This record cannot be modified or removed because related records depend on it.",
      });
    case "23514":
    case "22P02":
    case "22003":
      return new ApiError({
        status: 400,
        code: "VALIDATION_ERROR",
        message: "One or more provided values are invalid.",
      });
    case "42501":
      return new ApiError({
        status: 403,
        code: "FORBIDDEN",
        message: "You do not have permission to perform this action.",
      });
    case "PGRST301":
    case "PGRST302":
      return new ApiError({
        status: 401,
        code: "UNAUTHORIZED",
        message: "Authentication required.",
      });
    default:
      return new ApiError({
        status: 500,
        code: "INTERNAL_ERROR",
        message: fallbackMessage,
      });
  }
}

export function normalizeApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  if (typeof error === "object" && error !== null && "code" in error) {
    return mapSupabaseError(error);
  }

  return new ApiError({
    status: 500,
    code: "INTERNAL_ERROR",
    message: "An unexpected error occurred.",
  });
}
