import { z } from "zod";
import { contentStatusSchema } from "@/lib/validations/api";
import {
  aboutPreviewContentSchema,
  blogsInsightsContentSchema,
  businessesIntroContentSchema,
  contactSectionContentSchema,
  energyFootprintContentSchema,
  faqHeaderContentSchema,
  featuredProjectsContentSchema,
  googleReviewsContentSchema,
  heroContentSchema,
  whyChooseUsContentSchema,
} from "./home-schemas";
import {
  aboutApproachContentSchema,
  aboutCoreValuesContentSchema,
  aboutPortfolioContentSchema,
  aboutStoryContentSchema,
  aboutSustainabilityContentSchema,
  aboutVisionMissionContentSchema,
  blogsListingHeaderContentSchema,
  contactEnquiryFocusContentSchema,
  contactLocationContentSchema,
  contactOverviewContentSchema,
  energyFlowIntroContentSchema,
  powerOverviewContentSchema,
  projectsIntroContentSchema,
  solarOverviewContentSchema,
  windOverviewContentSchema,
} from "./page-schemas";
import { nullableSafeHref, nullableTrimmed, nullableUuid } from "./shared";

export const SECTION_CONTENT_SCHEMAS: Record<string, z.ZodTypeAny> = {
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
  "about:story": aboutStoryContentSchema,
  "about:vision_mission": aboutVisionMissionContentSchema,
  "about:portfolio": aboutPortfolioContentSchema,
  "about:core_values": aboutCoreValuesContentSchema,
  "about:approach": aboutApproachContentSchema,
  "about:sustainability": aboutSustainabilityContentSchema,
  "solar-plant:overview": solarOverviewContentSchema,
  "wind-mill:overview": windOverviewContentSchema,
  "power-sales:overview": powerOverviewContentSchema,
  projects_intro: projectsIntroContentSchema,
  energy_flow_intro: energyFlowIntroContentSchema,
  "contact:overview": contactOverviewContentSchema,
  "contact:enquiry_focus": contactEnquiryFocusContentSchema,
  "contact:location": contactLocationContentSchema,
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
