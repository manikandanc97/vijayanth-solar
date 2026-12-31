import { z } from "zod";
import { createListQuerySchema } from "@/lib/validations/api";

export const MEDIA_SORT_COLUMNS = [
  "created_at",
  "updated_at",
  "file_name",
  "byte_size",
] as const;

export const mediaListQuerySchema = createListQuerySchema({
  sortFields: MEDIA_SORT_COLUMNS,
  defaultSort: "created_at",
  extraShape: {
    mimeType: z
      .enum(["all", "image/jpeg", "image/png", "image/webp", "image/avif"])
      .default("all"),
    illustrative: z.enum(["all", "true", "false"]).default("all"),
    usage: z.enum(["all", "used", "unused"]).default("all"),
  },
});

export const MEDIA_UPDATE_ALLOWED_FIELDS = [
  "file_name",
  "alt_text",
  "caption",
  "is_illustrative",
] as const;

export type MediaListQuery = z.infer<typeof mediaListQuerySchema>;

export const mediaUpdateSchema = z
  .object({
    file_name: z
      .string()
      .trim()
      .min(1, "File name cannot be empty.")
      .max(140, "File name must be 140 characters or fewer.")
      .refine((value) => !/[\\/]/.test(value), {
        message: "File name cannot contain path separators.",
      })
      .optional(),
    alt_text: z
      .string()
      .trim()
      .max(300, "Alt text must be 300 characters or fewer.")
      .optional(),
    caption: z
      .string()
      .trim()
      .max(500, "Caption must be 500 characters or fewer.")
      .nullable()
      .optional(),
    is_illustrative: z.boolean().optional(),
  })
  .strict();

export type MediaUpdateInput = z.infer<typeof mediaUpdateSchema>;
