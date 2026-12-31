import type { ZodIssue, ZodType } from "zod";
import { ApiError } from "@/lib/api/errors";

function formatFieldErrors(issues: ZodIssue[]): Record<string, string[]> {
  const fieldErrors: Record<string, string[]> = {};

  for (const issue of issues) {
    const key = issue.path.length > 0 ? issue.path.join(".") : "_root";
    if (!fieldErrors[key]) {
      fieldErrors[key] = [];
    }
    fieldErrors[key].push(issue.message);
  }

  return fieldErrors;
}

function createValidationError(issues: ZodIssue[], message: string): ApiError {
  return new ApiError({
    status: 400,
    code: "VALIDATION_ERROR",
    message,
    fieldErrors: formatFieldErrors(issues),
  });
}

export async function parseJsonBody<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<T> {
  let raw: unknown;

  try {
    raw = await request.json();
  } catch {
    throw new ApiError({
      status: 400,
      code: "BAD_REQUEST",
      message: "Invalid JSON request body.",
    });
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw createValidationError(
      parsed.error.issues,
      "Request validation failed.",
    );
  }

  return parsed.data;
}

export function parseQueryParams<T>(request: Request, schema: ZodType<T>): T {
  const { searchParams } = new URL(request.url);
  const raw: Record<string, string> = {};

  for (const [key, value] of searchParams.entries()) {
    raw[key] = value;
  }

  const parsed = schema.safeParse(raw);
  if (!parsed.success) {
    throw createValidationError(
      parsed.error.issues,
      "Invalid query parameters.",
    );
  }

  return parsed.data;
}

export async function parseRouteParams<T>(
  params: unknown,
  schema: ZodType<T>,
): Promise<T> {
  const resolved = await params;
  const parsed = schema.safeParse(resolved);
  if (!parsed.success) {
    throw createValidationError(
      parsed.error.issues,
      "Invalid route parameters.",
    );
  }

  return parsed.data;
}
