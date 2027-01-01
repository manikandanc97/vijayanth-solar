import { z } from "zod";
import { contentStatusSchema, uuidSchema } from "@/lib/validations/api";
import { isSafeHttpUrl } from "@/lib/validations/settings";

/**
 * Validates internal routes, same-page anchors, and safe http(s) URLs.
 * Rejects script/data schemes, protocol-relative URLs, and HTML characters.
 */
export function isSafePageHref(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("<") || trimmed.includes(">")) {
    return false;
  }
  if (trimmed.startsWith("#")) {
    return /^#[a-zA-Z0-9\-_]+$/.test(trimmed);
  }
  if (trimmed.startsWith("/")) {
    // Disallow protocol-relative "//"
    return /^\/(?!\/)[a-zA-Z0-9\-._~/#?&=%]*$/.test(trimmed);
  }
  return isSafeHttpUrl(trimmed);
}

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
        "Use an internal path (e.g. /about), anchor (e.g. #projects), or http(s) URL.",
      ),
  ])
  .transform((v) => (v === "" ? null : v))
  .optional();

const safeHref = z
  .string()
  .trim()
  .min(1, "Link is required.")
  .max(400)
  .refine(
    isSafePageHref,
    "Use an internal path (e.g. /about), anchor (e.g. #projects), or http(s) URL.",
  );

const optionalAltText = z.string().trim().max(300).optional();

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

/**
 * Editable fields on `public.pages`. Prevents modifying slug, route_path, or id.
 */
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

// ---------------------------------------------------------------------------
// Section-specific JSONB content schemas
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// About Us page section schemas
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Business detail page section schemas
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Contact page section schemas
// ---------------------------------------------------------------------------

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

/**
 * Registry mapping fixed `page_sections.section_key` (and optional `pageSlug:sectionKey`)
 * values to strict Zod schemas.
 */
export const SECTION_CONTENT_SCHEMAS: Record<string, z.ZodTypeAny> = {
  // Home
  hero: heroContentSchema,
  about_preview: aboutPreviewContentSchema,
  businesses_intro: businessesIntroContentSchema,
  featured_projects: featuredProjectsContentSchema,
  energy_footprint: energyFootprintContentSchema,
  why_choose_us: whyChooseUsContentSchema,
  contact_section: contactSectionContentSchema,
  google_reviews: googleReviewsContentSchema,
  blogs_insights: blogsInsightsContentSchema,
  faq_header: faqHeaderContentSchema,
  // About
  "about:story": aboutStoryContentSchema,
  "about:vision_mission": aboutVisionMissionContentSchema,
  "about:portfolio": aboutPortfolioContentSchema,
  "about:core_values": aboutCoreValuesContentSchema,
  "about:approach": aboutApproachContentSchema,
  "about:sustainability": aboutSustainabilityContentSchema,
  // Businesses
  "solar-plant:overview": solarOverviewContentSchema,
  "wind-mill:overview": windOverviewContentSchema,
  "power-sales:overview": powerOverviewContentSchema,
  projects_intro: projectsIntroContentSchema,
  energy_flow_intro: energyFlowIntroContentSchema,
  // Contact
  "contact:overview": contactOverviewContentSchema,
  "contact:enquiry_focus": contactEnquiryFocusContentSchema,
  "contact:location": contactLocationContentSchema,
  // Blogs
  "blogs:listing_header": blogsListingHeaderContentSchema,
};

export const HOME_SECTION_KEYS = [
  "hero",
  "about_preview",
  "businesses_intro",
  "featured_projects",
  "energy_footprint",
  "why_choose_us",
  "contact_section",
  "google_reviews",
  "blogs_insights",
  "faq_header",
] as const;

export type HomeSectionKey = (typeof HOME_SECTION_KEYS)[number];

/**
 * Editable fields on `public.page_sections`. Prevents reassigning `page_id`,
 * `section_key`, or `display_order` through the section editor.
 */
export const pageSectionUpdateSchema = z
  .object({
    eyebrow: nullableTrimmed(120),
    heading: nullableTrimmed(200),
    heading_accent: nullableTrimmed(200),
    description: nullableTrimmed(1500),
    content: z.record(z.string(), z.unknown()).optional(),
    cta_label: nullableTrimmed(100),
    cta_href: nullableSafeHref,
    secondary_cta_label: nullableTrimmed(100),
    secondary_cta_href: nullableSafeHref,
    image_id: nullableUuid,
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
          "Placeholder sections cannot be published. Verify content before publishing.",
      });
    }
  });

export const PAGE_SECTION_ALLOWED_FIELDS = [
  "eyebrow",
  "heading",
  "heading_accent",
  "description",
  "cta_label",
  "cta_href",
  "secondary_cta_label",
  "secondary_cta_href",
  "image_id",
  "is_visible",
  "status",
  "is_placeholder",
] as const;

export type PageSectionUpdateInput = z.infer<typeof pageSectionUpdateSchema>;

export function validateSectionContent(
  sectionKey: string,
  content: Record<string, unknown>,
  pageSlug?: string,
):
  | { ok: true; data: Record<string, unknown> }
  | { ok: false; fieldErrors: Record<string, string[]> } {
  const scopedKey = pageSlug ? `${pageSlug}:${sectionKey}` : null;
  const schema =
    (scopedKey ? SECTION_CONTENT_SCHEMAS[scopedKey] : undefined) ??
    SECTION_CONTENT_SCHEMAS[sectionKey];
  if (!schema) {
    // Reject unknown section keys to avoid unvalidated arbitrary JSONB writes.
    return {
      ok: false,
      fieldErrors: {
        content: [
          `Unsupported section key "${sectionKey}" for structured editing.`,
        ],
      },
    };
  }

  const parsed = schema.safeParse(content);
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const path =
        issue.path.length > 0 ? `content.${issue.path.join(".")}` : "content";
      if (!fieldErrors[path]) {
        fieldErrors[path] = [];
      }
      fieldErrors[path].push(issue.message);
    }
    return { ok: false, fieldErrors };
  }

  return { ok: true, data: parsed.data as Record<string, unknown> };
}
