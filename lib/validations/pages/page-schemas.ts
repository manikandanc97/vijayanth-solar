import { z } from "zod";
import { nullableUuid, optionalAltText, safeHref } from "./shared";

export const aboutStoryContentSchema = z
  .object({
    paragraphs: z
      .array(z.string().trim().min(1, "Paragraph cannot be empty.").max(1200))
      .min(1)
      .max(6),
    highlight: z
      .object({
        count: z.string().trim().min(1, "Highlight count is required.").max(12),
        label: z
          .string()
          .trim()
          .min(1, "Highlight label is required.")
          .max(100),
        areas: z.array(z.string().trim().min(1).max(40)).min(1).max(6),
      })
      .strict(),
    secondaryImageId: nullableUuid,
    secondaryImageSrc: z.string().trim().max(500).nullable().optional(),
    imageAlt: optionalAltText,
    secondaryImageAlt: optionalAltText,
  })
  .strict();

const visionMissionCardSchema = z
  .object({
    id: z.string().trim().min(1).max(60),
    label: z.string().trim().min(1, "Card label is required.").max(60),
    title: z.string().trim().min(1, "Card title is required.").max(160),
    description: z
      .string()
      .trim()
      .min(1, "Card description is required.")
      .max(600),
    pillars: z.array(z.string().trim().min(1).max(80)).min(1).max(6),
  })
  .strict();

export const aboutVisionMissionContentSchema = z
  .object({
    vision: visionMissionCardSchema,
    mission: visionMissionCardSchema,
  })
  .strict();

const aboutPortfolioItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    slug: z.enum(["solar-plant", "wind-mill", "power-sales"]),
    number: z.string().trim().min(1).max(8),
    label: z.string().trim().min(1, "Label is required.").max(80),
    title: z.string().trim().min(1, "Title is required.").max(120),
    description: z.string().trim().min(1, "Description is required.").max(500),
    ctaLabel: z.string().trim().min(1, "CTA label is required.").max(80),
    ctaHref: safeHref,
    icon: z.enum(["solar", "wind", "power"]),
    imageId: nullableUuid,
    image: z
      .object({
        src: z.string().trim().min(1).max(500),
        alt: z.string().trim().max(300),
        isIllustrative: z.boolean().optional(),
      })
      .strict(),
  })
  .strict();

export const aboutPortfolioContentSchema = z
  .object({
    items: z.array(aboutPortfolioItemSchema).min(1).max(3),
  })
  .strict();

const coreValueItemSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    number: z.string().trim().min(1).max(8),
    title: z.string().trim().min(1, "Value title is required.").max(100),
    description: z.string().trim().min(1, "Description is required.").max(400),
    icon: z.enum([
      "responsibility",
      "integrity",
      "sustainability",
      "collaboration",
    ]),
  })
  .strict();

export const aboutCoreValuesContentSchema = z
  .object({
    items: z.array(coreValueItemSchema).min(1).max(6),
  })
  .strict();

const approachStageSchema = z
  .object({
    id: z.string().trim().min(1).max(80),
    number: z.string().trim().min(1).max(8),
    title: z.string().trim().min(1, "Stage title is required.").max(120),
    description: z.string().trim().min(1, "Description is required.").max(400),
    icon: z.enum(["understand", "plan", "develop", "support"]),
  })
  .strict();

export const aboutApproachContentSchema = z
  .object({
    stages: z.array(approachStageSchema).min(1).max(6),
  })
  .strict();

export const aboutSustainabilityContentSchema = z
  .object({
    commitments: z
      .array(z.string().trim().min(1, "Commitment cannot be empty.").max(240))
      .min(1)
      .max(8),
    imageAlt: optionalAltText,
  })
  .strict();

export const solarOverviewContentSchema = z
  .object({
    paragraphs: z
      .array(z.string().trim().min(1, "Paragraph cannot be empty.").max(1200))
      .min(1)
      .max(6),
    keyPoints: z
      .array(z.string().trim().min(1, "Key point cannot be empty.").max(240))
      .min(1)
      .max(8),
    imageAlt: optionalAltText,
  })
  .strict();

export const windOverviewContentSchema = z
  .object({
    paragraphs: z
      .array(z.string().trim().min(1, "Paragraph cannot be empty.").max(1200))
      .min(1)
      .max(6),
    note: z.string().trim().max(400),
    imageAlt: optionalAltText,
  })
  .strict();

export const powerOverviewContentSchema = z
  .object({
    paragraphs: z
      .array(z.string().trim().min(1, "Paragraph cannot be empty.").max(1200))
      .min(1)
      .max(6),
    summaryLabel: z.string().trim().max(100),
    summaryText: z.string().trim().max(400),
    imageAlt: optionalAltText,
  })
  .strict();

export const projectsIntroContentSchema = z.object({}).strict();

export const energyFlowIntroContentSchema = z
  .object({
    disclaimer: z.string().trim().max(500),
  })
  .strict();

export const contactOverviewContentSchema = z
  .object({
    workingHoursLabel: z
      .string()
      .trim()
      .min(1, "Working hours label is required.")
      .max(80),
    workingHoursValue: z.string().trim().max(160),
    socialLabel: z.string().trim().min(1, "Social label is required.").max(80),
    formTitle: z.string().trim().min(1, "Form title is required.").max(120),
    formSubtitle: z.string().trim().max(240),
    submitLabel: z
      .string()
      .trim()
      .min(1, "Submit button label is required.")
      .max(80),
    manualSendNote: z.string().trim().max(400),
    whatsappUnavailableNote: z.string().trim().max(300),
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

export const contactEnquiryFocusContentSchema = z
  .object({
    items: z
      .array(
        z
          .object({
            id: z.string().trim().min(1).max(80),
            title: z.string().trim().min(1, "Title is required.").max(100),
            description: z
              .string()
              .trim()
              .min(1, "Description is required.")
              .max(400),
            href: safeHref,
            icon: z.enum(["solar", "wind", "power"]),
          })
          .strict(),
      )
      .min(1)
      .max(4),
  })
  .strict();

export const contactLocationContentSchema = z
  .object({
    addressLabel: z
      .string()
      .trim()
      .min(1, "Address label is required.")
      .max(80),
    addressPlaceholder: z.string().trim().max(300),
    hoursLabel: z.string().trim().min(1, "Hours label is required.").max(80),
    hoursPlaceholder: z.string().trim().max(300),
    mapTitle: z.string().trim().min(1, "Map title is required.").max(160),
    mapDescription: z.string().trim().max(300),
    mapStatusLabel: z.string().trim().max(120),
  })
  .strict();

export const blogsListingHeaderContentSchema = z
  .object({
    readMoreLabel: z.string().trim().max(80).optional(),
    provisionalNote: z.string().trim().max(400).optional(),
  })
  .strict();
