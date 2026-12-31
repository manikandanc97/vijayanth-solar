import { z } from "zod";
import {
  contentStatusSchema,
  createListQuerySchema,
  uuidSchema,
} from "@/lib/validations/api";

const booleanFilterSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true")
  .optional();

const isoDateRegex = /^\d{4}-\d{2}-\d{2}$/;

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .max(500, "Source URL must be 500 characters or fewer.")
  .refine(
    (value) => {
      if (value.length === 0) return true;
      try {
        const parsed = new URL(value);
        return parsed.protocol === "http:" || parsed.protocol === "https:";
      } catch {
        return false;
      }
    },
    {
      message: "Source URL must be a valid http:// or https:// URL.",
    },
  )
  .transform((value) => (value.length === 0 ? null : value));

const optionalDateSchema = z
  .string()
  .trim()
  .refine((value) => value.length === 0 || isoDateRegex.test(value), {
    message: "Review date must use YYYY-MM-DD format.",
  })
  .transform((value) => (value.length === 0 ? null : value));

export const reviewRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const reviewListQuerySchema = createListQuerySchema({
  sortFields: [
    "display_order",
    "updated_at",
    "created_at",
    "reviewed_at",
    "rating",
    "reviewer_name",
  ],
  defaultSort: "display_order",
  defaultOrder: "asc",
  extraShape: {
    status: contentStatusSchema.optional(),
    is_verified: booleanFilterSchema,
    is_visible: booleanFilterSchema,
    is_placeholder: booleanFilterSchema,
    rating: z.coerce.number().int().min(1).max(5).optional(),
  },
});

export type ReviewListQuery = z.infer<typeof reviewListQuerySchema>;

const reviewFieldsSchema = z.object({
  reviewer_name: z
    .string()
    .trim()
    .min(2, "Reviewer name must be at least 2 characters.")
    .max(120, "Reviewer name must be 120 characters or fewer."),
  quote: z
    .string()
    .trim()
    .min(10, "Review quote must be at least 10 characters.")
    .max(3000, "Review quote must be 3,000 characters or fewer."),
  rating: z.union([z.coerce.number().int().min(1).max(5), z.null()]).optional(),
  source_label: z
    .string()
    .trim()
    .min(2, "Source label must be at least 2 characters.")
    .max(100, "Source label must be 100 characters or fewer.")
    .default("Google Review"),
  source_url: z.union([optionalHttpUrlSchema, z.null()]).optional(),
  display_order: z.coerce
    .number()
    .int("Display order must be a whole number.")
    .min(0, "Display order cannot be negative.")
    .max(10000, "Display order is too large.")
    .default(0),
  is_verified: z.boolean().default(false),
  is_placeholder: z.boolean().default(false),
  is_visible: z.boolean().default(true),
  status: contentStatusSchema.default("draft"),
  reviewed_at: z.union([optionalDateSchema, z.null()]).optional(),
});

function validateReviewVerificationRules(
  data: {
    is_verified?: boolean;
    is_placeholder?: boolean;
    status?: "draft" | "published" | "archived";
    source_label?: string;
    source_url?: string | null;
  },
  ctx: z.RefinementCtx,
) {
  if (data.is_placeholder === true && data.is_verified === true) {
    ctx.addIssue({
      code: "custom",
      path: ["is_verified"],
      message: "Placeholder reviews cannot be marked as verified.",
    });
  }

  if (data.status === "published" && data.is_placeholder === true) {
    ctx.addIssue({
      code: "custom",
      path: ["status"],
      message:
        "Placeholder reviews cannot be published. Replace with a verified customer review first.",
    });
  }

  if (data.status === "published" && data.is_verified === false) {
    ctx.addIssue({
      code: "custom",
      path: ["status"],
      message: "Only verified reviews with source evidence can be published.",
    });
  }
}

export const reviewCreateSchema = reviewFieldsSchema.superRefine(
  (data, ctx) => {
    validateReviewVerificationRules(data, ctx);

    if (data.is_verified && (!data.source_url || !data.source_label.trim())) {
      ctx.addIssue({
        code: "custom",
        path: ["source_url"],
        message:
          "A valid source URL and source label are required before marking a review as verified.",
      });
    }
  },
);

export type ReviewCreateInput = z.infer<typeof reviewCreateSchema>;

export const reviewUpdateSchema = reviewFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  })
  .superRefine(validateReviewVerificationRules);

export type ReviewUpdateInput = z.infer<typeof reviewUpdateSchema>;
