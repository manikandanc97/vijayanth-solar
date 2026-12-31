import { NextResponse } from "next/server";
import { applyPrivateNoCacheHeaders } from "@/lib/supabase/proxy";
import {
  normalizeApiError,
  type ApiErrorCode,
  type ApiErrorDetails,
} from "@/lib/api/errors";

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiSuccessResponse<T> {
  ok: true;
  data: T;
}

export interface ApiPaginatedResponse<T> {
  ok: true;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiErrorResponse {
  ok: false;
  error: ApiErrorDetails;
}

interface ResponseOptions {
  status?: number;
  isPrivate?: boolean;
  headers?: Record<string, string>;
}

function finalizeResponse<T>(
  body: T,
  options: ResponseOptions = {},
): NextResponse<T> {
  const { status = 200, isPrivate = true, headers } = options;
  const response = NextResponse.json(body, { status });

  if (headers) {
    for (const [key, value] of Object.entries(headers)) {
      response.headers.set(key, value);
    }
  }

  return isPrivate
    ? (applyPrivateNoCacheHeaders(response) as NextResponse<T>)
    : response;
}

export function apiSuccess<T>(
  data: T,
  options: ResponseOptions = {},
): NextResponse<ApiSuccessResponse<T>> {
  return finalizeResponse({ ok: true, data }, options);
}

export function apiPaginated<T>(
  data: T[],
  pagination: PaginationMeta,
  options: ResponseOptions = {},
): NextResponse<ApiPaginatedResponse<T>> {
  return finalizeResponse({ ok: true, data, pagination }, options);
}

export function apiError(options: {
  status: number;
  code: ApiErrorCode;
  message: string;
  fieldErrors?: Record<string, string[]>;
  isPrivate?: boolean;
  headers?: Record<string, string>;
}): NextResponse<ApiErrorResponse> {
  const {
    status,
    code,
    message,
    fieldErrors,
    isPrivate = true,
    headers,
  } = options;

  const error: ApiErrorDetails = fieldErrors
    ? { code, message, fieldErrors }
    : { code, message };

  return finalizeResponse({ ok: false, error }, { status, isPrivate, headers });
}

export function toErrorResponse(
  error: unknown,
  options: { isPrivate?: boolean } = {},
): NextResponse<ApiErrorResponse> {
  const normalized = normalizeApiError(error);

  if (normalized.status >= 500) {
    console.error("[api:error]", {
      code: normalized.code,
      status: normalized.status,
    });
  }

  return apiError({
    status: normalized.status,
    code: normalized.code,
    message: normalized.message,
    fieldErrors: normalized.fieldErrors,
    isPrivate: options.isPrivate ?? true,
  });
}
