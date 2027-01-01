import { z } from "zod";

export const uuidSchema = z.string().uuid("Invalid identifier format.");

export const slugSchema = z
  .string()
  .trim()
  .min(1, "Slug is required.")
  .max(160, "Slug is too long.")
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "Slug may only contain lowercase letters, numbers, and single hyphens.",
  );

export const contentStatusSchema = z.enum(["draft", "published", "archived"]);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(10),
});

export const sortOrderSchema = z.enum(["asc", "desc"]).default("desc");

export const idRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const slugRouteParamsSchema = z.object({
  slug: slugSchema,
});

/**
 * Builds a typed list query schema with strict allowlisted sorting and
 * optional module-specific filters.
 */
export function createListQuerySchema<
  const TSortFields extends readonly [string, ...string[]],
  TExtraShape extends z.ZodRawShape = Record<string, never>,
>(options: {
  sortFields: TSortFields;
  defaultSort: TSortFields[number];
  defaultOrder?: "asc" | "desc";
  extraShape?: TExtraShape;
}) {
  const {
    sortFields,
    defaultSort,
    defaultOrder = "desc",
    extraShape = {} as TExtraShape,
  } = options;

  return paginationQuerySchema.extend({
    search: z.string().trim().max(120).optional(),
    sortBy: z.enum(sortFields).default(defaultSort as never),
    sortOrder: z.enum(["asc", "desc"]).default(defaultOrder),
    ...extraShape,
  });
}

/**
 * Picks only allowlisted keys from a validated partial update object and
 * strips `undefined` properties to prevent mass assignment and unintended nulls.
 */
export function pickDefinedFields<
  T extends Record<string, unknown>,
  K extends keyof T,
>(input: T, allowedKeys: readonly K[]): Partial<Pick<T, K>> {
  const result: Partial<Pick<T, K>> = {};

  for (const key of allowedKeys) {
    if (key in input && input[key] !== undefined) {
      result[key] = input[key];
    }
  }

  return result;
}
