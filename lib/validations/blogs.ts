import { z } from "zod";
import {
  contentStatusSchema,
  createListQuerySchema,
  slugSchema,
  uuidSchema,
} from "@/lib/validations/api";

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

const nullablePublishedAt = z
  .union([z.string(), z.null()])
  .transform((v, ctx) => {
    if (v === null) return null;
    const trimmed = v.trim();
    if (trimmed === "") return null;
    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Publication date must be a valid date.",
      });
      return z.NEVER;
    }
    return parsed.toISOString();
  })
  .optional();

export const blogRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const blogCategoryRouteParamsSchema = z.object({
  id: uuidSchema,
});

/**
 * Matches the existing public `BlogContentBlock` contract in `types/content.ts`
 * and rendered by `components/sections/blogs/blog-article-body.tsx`.
 */
export const blogHeadingBlockSchema = z
  .object({
    type: z.literal("heading"),
    text: z
      .string()
      .trim()
      .min(1, "Heading text cannot be empty.")
      .max(240, "Heading text is too long."),
  })
  .strict();

export const blogParagraphBlockSchema = z
  .object({
    type: z.literal("paragraph"),
    text: z
      .string()
      .trim()
      .min(1, "Paragraph text cannot be empty.")
      .max(5000, "Paragraph text is too long."),
  })
  .strict();

export const blogListBlockSchema = z
  .object({
    type: z.literal("list"),
    items: z
      .array(
        z
          .string()
          .trim()
          .min(1, "List item cannot be empty.")
          .max(1000, "List item is too long."),
      )
      .min(1, "List block must contain at least one item.")
      .max(40, "List block cannot exceed 40 items."),
  })
  .strict();

export const blogContentBlockSchema = z.discriminatedUnion("type", [
  blogHeadingBlockSchema,
  blogParagraphBlockSchema,
  blogListBlockSchema,
]);

export const blogContentBlocksSchema = z
  .array(blogContentBlockSchema)
  .max(120, "Article cannot exceed 120 content blocks.");

export const BLOG_SORT_FIELDS = [
  "published_at",
  "updated_at",
  "created_at",
  "title",
  "reading_time_minutes",
] as const;

export const blogListQuerySchema = createListQuerySchema({
  sortFields: BLOG_SORT_FIELDS,
  defaultSort: "updated_at",
  defaultOrder: "desc",
  extraShape: {
    categoryId: uuidSchema.optional(),
    status: contentStatusSchema.optional(),
    isFeatured: z.enum(["true", "false"]).optional(),
  },
});

export type BlogListQuery = z.infer<typeof blogListQuerySchema>;

export const blogCreateSchema = z
  .object({
    category_id: uuidSchema,
    slug: slugSchema,
    title: z
      .string()
      .trim()
      .min(2, "Article title must be at least 2 characters.")
      .max(200, "Article title is too long."),
    excerpt: z.string().trim().max(600, "Excerpt is too long.").default(""),
    content_blocks: blogContentBlocksSchema.default([]),
    cover_image_id: nullableUuid,
    hero_image_id: nullableUuid,
    seo_title: nullableTrimmed(120),
    seo_description: nullableTrimmed(320),
    is_featured: z.boolean().default(false),
    is_placeholder: z.boolean().default(true),
    status: contentStatusSchema.default("draft"),
    published_at: nullablePublishedAt,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.status === "published" && data.is_placeholder) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message:
          "Provisional articles cannot be published. Uncheck the provisional flag after editorial review.",
      });
    }
    if (data.status === "published" && data.content_blocks.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["content_blocks"],
        message: "Add at least one content block before publishing.",
      });
    }
  });

export type BlogCreateInput = z.infer<typeof blogCreateSchema>;

export const blogUpdateSchema = z
  .object({
    category_id: uuidSchema.optional(),
    slug: slugSchema.optional(),
    title: z
      .string()
      .trim()
      .min(2, "Article title must be at least 2 characters.")
      .max(200, "Article title is too long.")
      .optional(),
    excerpt: z.string().trim().max(600, "Excerpt is too long.").optional(),
    content_blocks: blogContentBlocksSchema.optional(),
    cover_image_id: nullableUuid,
    hero_image_id: nullableUuid,
    seo_title: nullableTrimmed(120),
    seo_description: nullableTrimmed(320),
    is_featured: z.boolean().optional(),
    is_placeholder: z.boolean().optional(),
    status: contentStatusSchema.optional(),
    published_at: nullablePublishedAt,
  })
  .strict()
  .superRefine((data, ctx) => {
    if (data.status === "published" && data.is_placeholder === true) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["status"],
        message:
          "Provisional articles cannot be published. Uncheck the provisional flag after editorial review.",
      });
    }
  });

export type BlogUpdateInput = z.infer<typeof blogUpdateSchema>;

export const BLOG_ALLOWED_FIELDS = [
  "category_id",
  "slug",
  "title",
  "excerpt",
  "content_blocks",
  "cover_image_id",
  "hero_image_id",
  "seo_title",
  "seo_description",
  "is_featured",
  "is_placeholder",
  "status",
  "published_at",
] as const;

export const blogCategoryCreateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters.")
      .max(80, "Category name is too long."),
    slug: slugSchema,
    description: nullableTrimmed(400),
    display_order: z.coerce.number().int().min(0).max(1000).default(0),
    is_visible: z.boolean().default(true),
  })
  .strict();

export type BlogCategoryCreateInput = z.infer<typeof blogCategoryCreateSchema>;

export const blogCategoryUpdateSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Category name must be at least 2 characters.")
      .max(80, "Category name is too long.")
      .optional(),
    slug: slugSchema.optional(),
    description: nullableTrimmed(400),
    display_order: z.coerce.number().int().min(0).max(1000).optional(),
    is_visible: z.boolean().optional(),
  })
  .strict();

export type BlogCategoryUpdateInput = z.infer<typeof blogCategoryUpdateSchema>;

export const BLOG_CATEGORY_ALLOWED_FIELDS = [
  "name",
  "slug",
  "description",
  "display_order",
  "is_visible",
] as const;

export const blogCategoryDeleteQuerySchema = z.object({
  reassignToCategoryId: uuidSchema.optional(),
});
