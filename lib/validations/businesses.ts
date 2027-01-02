import { z } from "zod";
import { contentStatusSchema, uuidSchema } from "@/lib/validations/api";
import { isSafePageHref } from "@/lib/validations/pages/shared";

/**
 * Fixed business routes/slugs enforced by architecture.
 * Arbitrary new business categories/slugs are intentionally disallowed.
 */
export const FIXED_BUSINESS_SLUGS = [
  "solar-plant",
  "wind-mill",
  "power-sales",
] as const;

export type FixedBusinessSlug = (typeof FIXED_BUSINESS_SLUGS)[number];

export const businessSlugSchema = z.enum(FIXED_BUSINESS_SLUGS);

export const BUSINESS_FEATURE_GROUPS = [
  "solution",
  "process_step",
  "benefit",
  "diagram_stage",
  "infrastructure",
  "flow_node",
  "sector",
  "highlight",
] as const;

export const businessFeatureGroupSchema = z.enum(BUSINESS_FEATURE_GROUPS);

export type BusinessFeatureGroup = (typeof BUSINESS_FEATURE_GROUPS)[number];

/**
 * Allowed feature groups per business matching existing fixed public layouts.
 */
export const ALLOWED_GROUPS_BY_BUSINESS: Record<
  FixedBusinessSlug,
  readonly BusinessFeatureGroup[]
> = {
  "solar-plant": ["solution", "process_step", "benefit"],
  "wind-mill": ["diagram_stage", "infrastructure", "benefit"],
  "power-sales": ["flow_node", "sector", "benefit", "process_step"],
};

const nullableTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const nullableUuid = z
  .union([uuidSchema, z.literal(""), z.null()])
  .transform((v) => (v === "" ? null : v))
  .optional();

const nullableSafeHref = z
  .union([
    z.literal(""),
    z.null(),
    z
      .string()
      .trim()
      .max(400)
      .refine(
        isSafePageHref,
        "Use an internal path (e.g. /businesses/solar-plant) or safe https:// URL.",
      ),
  ])
  .transform((v) => (v === "" ? null : v))
  .optional();

export const businessRouteParamsSchema = z.object({
  slug: businessSlugSchema,
});

export const businessFeatureRouteParamsSchema = z.object({
  slug: businessSlugSchema,
  featureId: uuidSchema,
});

/**
 * Editable fields on `public.businesses`. Slug and page_slug remain fixed.
 */
export const businessUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Business title is required.")
      .max(120)
      .optional(),
    short_title: z
      .string()
      .trim()
      .min(1, "Short title is required.")
      .max(40)
      .optional(),
    category_label: z.string().trim().max(80).optional(),
    summary: z.string().trim().max(600).optional(),
    description: z.string().trim().max(1500).optional(),
    icon_name: nullableTrimmed(40),
    image_id: nullableUuid,
    cta_label: nullableTrimmed(100),
    cta_href: nullableSafeHref,
    is_visible: z.boolean().optional(),
    status: contentStatusSchema.optional(),
    is_placeholder: z.boolean().optional(),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.status === "published" && data.is_placeholder === true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message:
          "Placeholder businesses cannot be published. Verify content before publishing.",
      });
    }
  });

export const BUSINESS_ALLOWED_FIELDS = [
  "title",
  "short_title",
  "category_label",
  "summary",
  "description",
  "icon_name",
  "image_id",
  "cta_label",
  "cta_href",
  "is_visible",
  "status",
  "is_placeholder",
] as const;

export type BusinessUpdateInput = z.infer<typeof businessUpdateSchema>;

export const businessFeatureCreateSchema = z
  .object({
    feature_group: businessFeatureGroupSchema,
    item_number: nullableTrimmed(12),
    tag: nullableTrimmed(80),
    label: nullableTrimmed(80),
    title: z.string().trim().min(1, "Title is required.").max(160),
    subtitle: nullableTrimmed(160),
    description: z.string().trim().max(800).default(""),
    highlights: z.array(z.string().trim().min(1).max(200)).max(8).default([]),
    icon_name: nullableTrimmed(40),
    image_id: nullableUuid,
    display_order: z.coerce.number().int().min(0).max(100).optional(),
    is_visible: z.boolean().default(true),
    status: contentStatusSchema.default("draft"),
  })
  .strict();

export type BusinessFeatureCreateInput = z.infer<
  typeof businessFeatureCreateSchema
>;

export const businessFeatureUpdateSchema = z
  .object({
    item_number: nullableTrimmed(12),
    tag: nullableTrimmed(80),
    label: nullableTrimmed(80),
    title: z.string().trim().min(1, "Title is required.").max(160).optional(),
    subtitle: nullableTrimmed(160),
    description: z.string().trim().max(800).optional(),
    highlights: z.array(z.string().trim().min(1).max(200)).max(8).optional(),
    icon_name: nullableTrimmed(40),
    image_id: nullableUuid,
    display_order: z.coerce.number().int().min(0).max(100).optional(),
    is_visible: z.boolean().optional(),
    status: contentStatusSchema.optional(),
  })
  .strict();

export const BUSINESS_FEATURE_ALLOWED_FIELDS = [
  "item_number",
  "tag",
  "label",
  "title",
  "subtitle",
  "description",
  "highlights",
  "icon_name",
  "image_id",
  "display_order",
  "is_visible",
  "status",
] as const;

export type BusinessFeatureUpdateInput = z.infer<
  typeof businessFeatureUpdateSchema
>;

export const businessFeatureReorderSchema = z
  .object({
    feature_group: businessFeatureGroupSchema,
    ordered_ids: z.array(uuidSchema).min(1).max(50),
  })
  .strict();

export type BusinessFeatureReorderInput = z.infer<
  typeof businessFeatureReorderSchema
>;
