import { z } from "zod";
import { contentStatusSchema, uuidSchema } from "@/lib/validations/api";
import { isSafeHttpUrl } from "@/lib/validations/settings";

export function isSafePageHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("<") || trimmed.includes(">")) {
    return false;
  }
  if (trimmed.startsWith("#")) {
    return /^#[a-zA-Z0-9\-_]+$/.test(trimmed);
  }
  if (trimmed.startsWith("/")) {
    return /^\/(?!\/)[a-zA-Z0-9\-._~/#?&=%]*$/.test(trimmed);
  }
  return isSafeHttpUrl(trimmed);
}

export const nullableTrimmed = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

export const nullableUuid = z
  .union([uuidSchema, z.literal(""), z.null()])
  .transform((v) => (v === "" ? null : v))
  .optional();

export const nullableSafeHref = z
  .union([
    z.literal(""),
    z.null(),
    z
      .string()
      .trim()
      .max(400)
      .refine(
        isSafePageHref,
        "Use an internal path (e.g. /about), anchor (e.g. #projects), or http(s) URL.",
      ),
  ])
  .transform((v) => (v === "" ? null : v))
  .optional();

export const safeHref = z
  .string()
  .trim()
  .min(1, "Link is required.")
  .max(400)
  .refine(
    isSafePageHref,
    "Use an internal path (e.g. /about), anchor (e.g. #projects), or http(s) URL.",
  );

export const optionalAltText = z.string().trim().max(300).optional();

export const pageRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const pageSectionRouteParamsSchema = z.object({
  id: uuidSchema,
  sectionId: uuidSchema,
});

const breadcrumbItemSchema = z
  .object({
    label: z.string().trim().min(1, "Breadcrumb label is required.").max(80),
    href: z
      .string()
      .trim()
      .max(400)
      .refine(
        isSafePageHref,
        "Use an internal path (e.g. /about) or safe https:// URL.",
      )
      .optional(),
  })
  .strict();

export const pageUpdateSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Page title is required.")
      .max(160, "Page title must be 160 characters or fewer.")
      .optional(),
    hero_eyebrow: nullableTrimmed(120),
    hero_heading: nullableTrimmed(200),
    hero_heading_accent: nullableTrimmed(200),
    hero_description: nullableTrimmed(1200),
    hero_image_id: nullableUuid,
    breadcrumbs: z.array(breadcrumbItemSchema).max(6).optional(),
    seo_title: nullableTrimmed(160),
    seo_description: nullableTrimmed(320),
    canonical_path: z
      .union([
        z.literal(""),
        z.null(),
        z
          .string()
          .trim()
          .max(240)
          .refine(
            (v) => /^\/(?!\/)[a-zA-Z0-9\-._~/]*$/.test(v),
            "Canonical path must start with '/' (for example, /).",
          ),
      ])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    og_image_id: nullableUuid,
    no_index: z.boolean().optional(),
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
          "Placeholder pages cannot be published. Uncheck provisional/placeholder only after verifying content.",
      });
    }
  });

export const PAGE_ALLOWED_FIELDS = [
  "title",
  "hero_eyebrow",
  "hero_heading",
  "hero_heading_accent",
  "hero_description",
  "hero_image_id",
  "breadcrumbs",
  "seo_title",
  "seo_description",
  "canonical_path",
  "og_image_id",
  "no_index",
  "status",
  "is_placeholder",
] as const;

export type PageUpdateInput = z.infer<typeof pageUpdateSchema>;
