import { z } from "zod";
import {
  contentStatusSchema,
  createListQuerySchema,
  slugSchema,
  uuidSchema,
} from "@/lib/validations/api";
import { isSafePageHref } from "@/lib/validations/pages/shared";

export const PROJECT_STATUSES = ["completed", "ongoing"] as const;
export const projectStatusSchema = z.enum(PROJECT_STATUSES);
export type ProjectStatusValue = (typeof PROJECT_STATUSES)[number];

export const CAPACITY_TYPES = ["installed", "planned"] as const;
export const capacityTypeSchema = z.enum(CAPACITY_TYPES);
export type CapacityTypeValue = (typeof CAPACITY_TYPES)[number];

export const CAPACITY_UNITS = ["kW", "MW"] as const;
export const capacityUnitSchema = z.enum(CAPACITY_UNITS);
export type CapacityUnitValue = (typeof CAPACITY_UNITS)[number];

export const PROJECT_ICON_NAMES = ["solar", "wind", "power"] as const;
export const projectIconNameSchema = z.enum(PROJECT_ICON_NAMES);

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

const nullableCapacityValue = z
  .union([z.number(), z.string(), z.null()])
  .transform((v, ctx) => {
    if (v === null) return null;
    if (typeof v === "string") {
      const trimmed = v.trim();
      if (trimmed === "") return null;
      const parsed = Number(trimmed);
      if (!Number.isFinite(parsed)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Capacity value must be a valid number.",
        });
        return z.NEVER;
      }
      return parsed;
    }
    if (!Number.isFinite(v)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Capacity value must be a valid number.",
      });
      return z.NEVER;
    }
    return v;
  })
  .refine((v) => v === null || v >= 0, {
    message: "Capacity value must be zero or greater.",
  })
  .refine((v) => v === null || v <= 999999999, {
    message: "Capacity value exceeds the allowed range.",
  })
  .optional();

export const projectRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const projectImageRouteParamsSchema = z.object({
  id: uuidSchema,
  imageId: uuidSchema,
});

export const PROJECT_SORT_FIELDS = [
  "display_order",
  "updated_at",
  "created_at",
  "title",
  "capacity_kw",
] as const;

export const projectListQuerySchema = createListQuerySchema({
  sortFields: PROJECT_SORT_FIELDS,
  defaultSort: "display_order",
  defaultOrder: "asc",
  extraShape: {
    businessId: uuidSchema.optional(),
    projectStatus: projectStatusSchema.optional(),
    capacityType: capacityTypeSchema.optional(),
    status: contentStatusSchema.optional(),
    isFeatured: z.enum(["true", "false"]).optional(),
  },
});

export type ProjectListQuery = z.infer<typeof projectListQuerySchema>;

export const projectCreateSchema = z
  .object({
    business_id: uuidSchema,
    slug: slugSchema,
    title: z
      .string()
      .trim()
      .min(2, "Project title must be at least 2 characters.")
      .max(160, "Project title is too long."),
    category_label: z
      .string()
      .trim()
      .min(1, "Category label is required.")
      .max(80, "Category label is too long."),
    project_status: projectStatusSchema.default("ongoing"),
    location: z.string().trim().max(200).default(""),
    capacity_type: capacityTypeSchema,
    capacity_value: nullableCapacityValue.default(null),
    capacity_unit: capacityUnitSchema.default("kW"),
    summary: z.string().trim().max(1500).default(""),
    href: nullableSafeHref,
    icon_name: z
      .union([projectIconNameSchema, z.literal(""), z.null()])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    cover_image_id: nullableUuid,
    is_featured: z.boolean().default(false),
    display_order: z.coerce.number().int().min(0).max(1000).default(0),
    status: contentStatusSchema.default("draft"),
    is_placeholder: z.boolean().default(false),
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.status === "published" && data.is_placeholder) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message:
          "Placeholder projects cannot be published. Verify project data before publishing.",
      });
    }
  });

export type ProjectCreateInput = z.infer<typeof projectCreateSchema>;

export const projectUpdateSchema = z
  .object({
    business_id: uuidSchema.optional(),
    slug: slugSchema.optional(),
    title: z
      .string()
      .trim()
      .min(2, "Project title must be at least 2 characters.")
      .max(160, "Project title is too long.")
      .optional(),
    category_label: z
      .string()
      .trim()
      .min(1, "Category label is required.")
      .max(80, "Category label is too long.")
      .optional(),
    project_status: projectStatusSchema.optional(),
    location: z.string().trim().max(200).optional(),
    capacity_type: capacityTypeSchema.optional(),
    capacity_value: nullableCapacityValue,
    capacity_unit: capacityUnitSchema.optional(),
    summary: z.string().trim().max(1500).optional(),
    href: nullableSafeHref,
    icon_name: z
      .union([projectIconNameSchema, z.literal(""), z.null()])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    cover_image_id: nullableUuid,
    is_featured: z.boolean().optional(),
    display_order: z.coerce.number().int().min(0).max(1000).optional(),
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
          "Placeholder projects cannot be published. Verify project data before publishing.",
      });
    }
  });

export type ProjectUpdateInput = z.infer<typeof projectUpdateSchema>;

export const PROJECT_ALLOWED_FIELDS = [
  "business_id",
  "slug",
  "title",
  "category_label",
  "project_status",
  "location",
  "capacity_type",
  "capacity_value",
  "capacity_unit",
  "summary",
  "href",
  "icon_name",
  "cover_image_id",
  "is_featured",
  "display_order",
  "status",
  "is_placeholder",
] as const;

export const projectImageCreateSchema = z
  .object({
    media_asset_id: uuidSchema,
    alt_text_override: nullableTrimmed(300),
    caption: nullableTrimmed(400),
    is_cover: z.boolean().default(false),
    display_order: z.coerce.number().int().min(0).max(1000).optional(),
  })
  .strict();

export type ProjectImageCreateInput = z.infer<typeof projectImageCreateSchema>;

export const projectImageUpdateSchema = z
  .object({
    alt_text_override: nullableTrimmed(300),
    caption: nullableTrimmed(400),
    is_cover: z.boolean().optional(),
    display_order: z.coerce.number().int().min(0).max(1000).optional(),
  })
  .strict();

export type ProjectImageUpdateInput = z.infer<typeof projectImageUpdateSchema>;

export const PROJECT_IMAGE_ALLOWED_FIELDS = [
  "alt_text_override",
  "caption",
  "is_cover",
  "display_order",
] as const;

export const projectImagesReorderSchema = z
  .object({
    ordered_ids: z
      .array(uuidSchema)
      .min(1, "Provide at least one image ID to reorder.")
      .max(100),
  })
  .strict();

export type ProjectImagesReorderInput = z.infer<
  typeof projectImagesReorderSchema
>;
