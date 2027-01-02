import { z } from "zod";
import { nullableUuid, optionalAltText, safeHref } from "./shared";

export const heroContentSchema = z
  .object({
    imageAlt: optionalAltText,
  })
  .strict();

export const aboutFeatureItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    title: z.string().trim().min(1, "Feature title is required.").max(120),
    description: z
      .string()
      .trim()
      .min(1, "Feature description is required.")
      .max(400),
    icon: z.enum(["solar", "wind", "power", "transmission", "portfolio"]),
  })
  .strict();

export const aboutPreviewContentSchema = z
  .object({
    circularBadge: z
      .object({
        ringText: z.string().trim().min(1, "Ring text is required.").max(80),
        ariaLabel: z.string().trim().min(1, "ARIA label is required.").max(160),
        href: safeHref,
      })
      .strict(),
    highlight: z
      .object({
        count: z.string().trim().min(1, "Highlight count is required.").max(12),
        label: z.string().trim().min(1, "Highlight label is required.").max(80),
        tags: z.array(z.string().trim().min(1).max(32)).min(1).max(6),
      })
      .strict(),
    features: z.array(aboutFeatureItemSchema).min(1).max(4),
    secondaryImageId: nullableUuid,
    secondaryImageSrc: z.string().trim().max(500).nullable().optional(),
    supportingImageId: nullableUuid,
    supportingImageSrc: z.string().trim().max(500).nullable().optional(),
    imageAlt: optionalAltText,
    secondaryImageAlt: optionalAltText,
    supportingImageAlt: optionalAltText,
  })
  .strict();

export const businessesIntroContentSchema = z.object({}).strict();

export const featuredProjectsContentSchema = z
  .object({
    imageAlt: optionalAltText,
  })
  .strict();

const energyMetaItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    label: z.string().trim().min(1, "Label is required.").max(120),
    description: z.string().trim().min(1, "Description is required.").max(300),
  })
  .strict();

export const energyFootprintContentSchema = z
  .object({
    totalMeta: energyMetaItemSchema,
    metricMeta: z
      .object({
        solar: energyMetaItemSchema,
        wind: energyMetaItemSchema,
        ongoing: energyMetaItemSchema,
      })
      .strict(),
    disclaimer: z.string().trim().max(400),
  })
  .strict();

export const whyChooseUsFeatureSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    order: z.coerce.number().int().min(1).max(20),
    number: z.string().trim().min(1).max(8),
    title: z.string().trim().min(1, "Feature title is required.").max(120),
    description: z
      .string()
      .trim()
      .min(1, "Feature description is required.")
      .max(400),
    icon: z.enum(["solar", "wind", "power", "transmission", "portfolio"]),
  })
  .strict();

export const whyChooseUsContentSchema = z
  .object({
    statementPanel: z
      .object({
        label: z.string().trim().min(1, "Panel label is required.").max(80),
        title: z.string().trim().min(1, "Panel title is required.").max(160),
      })
      .strict(),
    features: z.array(whyChooseUsFeatureSchema).min(1).max(6),
    imageAlt: optionalAltText,
  })
  .strict();

export const contactSectionContentSchema = z
  .object({
    directWhatsappLabel: z
      .string()
      .trim()
      .min(1, "WhatsApp button label is required.")
      .max(80),
    whatsappUnavailableNote: z.string().trim().max(300),
    formTitle: z.string().trim().min(1, "Form title is required.").max(120),
    formSubtitle: z.string().trim().max(200),
    submitLabel: z.string().trim().min(1, "Submit label is required.").max(80),
    manualSendNote: z.string().trim().max(300),
    businessCategoryOptions: z
      .array(
        z
          .object({
            value: z.string().trim().min(1).max(80),
            label: z.string().trim().min(1).max(80),
          })
          .strict(),
      )
      .min(1)
      .max(10),
  })
  .strict();

export const googleReviewsContentSchema = z
  .object({
    summaryTitle: z
      .string()
      .trim()
      .min(1, "Summary title is required.")
      .max(120),
    summaryStatus: z.string().trim().max(200),
    ratingPlaceholderLabel: z.string().trim().max(120),
  })
  .strict();

export const blogsInsightsContentSchema = z
  .object({
    featuredBadgeLabel: z
      .string()
      .trim()
      .min(1, "Featured badge label is required.")
      .max(80),
    readMoreLabel: z
      .string()
      .trim()
      .min(1, "Read more label is required.")
      .max(80),
  })
  .strict();

export const faqHeaderContentSchema = z.object({}).strict();
