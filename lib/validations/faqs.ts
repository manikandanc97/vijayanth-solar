import { z } from "zod";
import {
  contentStatusSchema,
  createListQuerySchema,
  uuidSchema,
} from "@/lib/validations/api";

export const FAQ_SCOPES = [
  "global",
  "home",
  "solar-plant",
  "wind-mill",
  "power-sales",
  "contact",
] as const;

export const BUSINESS_FAQ_SCOPES = [
  "solar-plant",
  "wind-mill",
  "power-sales",
] as const;

export const PAGE_FAQ_SCOPES = ["home", "contact"] as const;

export const faqScopeSchema = z.enum(FAQ_SCOPES);

export type FaqScope = z.infer<typeof faqScopeSchema>;

const booleanFilterSchema = z
  .enum(["true", "false"])
  .transform((value) => value === "true")
  .optional();

export const faqRouteParamsSchema = z.object({
  id: uuidSchema,
});

export const faqListQuerySchema = createListQuerySchema({
  sortFields: [
    "display_order",
    "updated_at",
    "created_at",
    "question",
    "status",
  ],
  defaultSort: "display_order",
  defaultOrder: "asc",
  extraShape: {
    scope: faqScopeSchema.optional(),
    page_id: uuidSchema.optional(),
    business_id: uuidSchema.optional(),
    status: contentStatusSchema.optional(),
    is_visible: booleanFilterSchema,
    is_placeholder: booleanFilterSchema,
  },
});

export type FaqListQuery = z.infer<typeof faqListQuerySchema>;

const faqFieldsSchema = z.object({
  scope: faqScopeSchema.default("global"),
  page_id: uuidSchema.nullable().optional(),
  business_id: uuidSchema.nullable().optional(),
  question: z
    .string()
    .trim()
    .min(3, "Question must be at least 3 characters.")
    .max(500, "Question must be 500 characters or fewer."),
  answer: z
    .string()
    .trim()
    .min(3, "Answer must be at least 3 characters.")
    .max(5000, "Answer must be 5,000 characters or fewer."),
  display_order: z.coerce
    .number()
    .int("Display order must be a whole number.")
    .min(0, "Display order cannot be negative.")
    .max(10000, "Display order is too large.")
    .default(0),
  is_visible: z.boolean().default(true),
  status: contentStatusSchema.default("draft"),
  is_placeholder: z.boolean().default(false),
});

function validateFaqShapeRules(
  data: {
    scope?: FaqScope;
    page_id?: string | null;
    business_id?: string | null;
    status?: "draft" | "published" | "archived";
    is_placeholder?: boolean;
  },
  ctx: z.RefinementCtx,
) {
  if (data.status === "published" && data.is_placeholder === true) {
    ctx.addIssue({
      code: "custom",
      path: ["status"],
      message:
        "Placeholder FAQs cannot be published. Mark as non-placeholder after verification first.",
    });
  }

  if (data.scope === "global") {
    if (data.page_id) {
      ctx.addIssue({
        code: "custom",
        path: ["page_id"],
        message: "Global FAQs cannot be linked to a specific page.",
      });
    }
    if (data.business_id) {
      ctx.addIssue({
        code: "custom",
        path: ["business_id"],
        message: "Global FAQs cannot be linked to a specific business.",
      });
    }
  }

  if (data.scope === "home" || data.scope === "contact") {
    if (data.business_id) {
      ctx.addIssue({
        code: "custom",
        path: ["business_id"],
        message:
          "Page-scoped FAQs (Home / Contact) cannot be assigned to a business.",
      });
    }
  }
}

export const faqCreateSchema = faqFieldsSchema.superRefine(
  validateFaqShapeRules,
);

export type FaqCreateInput = z.infer<typeof faqCreateSchema>;

export const faqUpdateSchema = faqFieldsSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "Provide at least one field to update.",
  })
  .superRefine(validateFaqShapeRules);

export type FaqUpdateInput = z.infer<typeof faqUpdateSchema>;

export const faqReorderItemSchema = z.object({
  id: uuidSchema,
  display_order: z.coerce
    .number()
    .int("Display order must be a whole number.")
    .min(0, "Display order cannot be negative.")
    .max(10000, "Display order is too large."),
});

export const faqReorderSchema = z
  .object({
    items: z
      .array(faqReorderItemSchema)
      .min(1, "At least one FAQ item is required.")
      .max(200, "Too many items in a single reorder request."),
  })
  .superRefine((data, ctx) => {
    const seen = new Set<string>();
    for (const [index, item] of data.items.entries()) {
      if (seen.has(item.id)) {
        ctx.addIssue({
          code: "custom",
          path: ["items", index, "id"],
          message: "Duplicate FAQ ID in reorder payload.",
        });
      }
      seen.add(item.id);
    }
  });

export type FaqReorderInput = z.infer<typeof faqReorderSchema>;

export function isBusinessFaqScope(
  scope: FaqScope,
): scope is (typeof BUSINESS_FAQ_SCOPES)[number] {
  return (BUSINESS_FAQ_SCOPES as readonly string[]).includes(scope);
}
