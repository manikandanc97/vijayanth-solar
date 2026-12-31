import { z } from "zod";
import { createListQuerySchema } from "@/lib/validations/api";

export const enquirySchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, "Please enter your full name.")
    .max(100, "Name must be 100 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(120, "Email must be 120 characters or fewer."),
  phone: z
    .string()
    .trim()
    .refine(
      (value) => {
        const digits = value.replace(/\D/g, "");
        return digits.length >= 10 && digits.length <= 15;
      },
      { message: "Please enter a valid 10-digit phone number." },
    ),
  businessCategory: z.string().trim().max(100).optional().or(z.literal("")),
  message: z.string().trim().max(1000).optional().or(z.literal("")),
});

export type EnquiryFormValues = z.infer<typeof enquirySchema>;

export const publicEnquirySubmissionSchema = enquirySchema
  .extend({
    /** Honeypot field: real users leave this blank. */
    website: z.string().trim().max(200).optional().or(z.literal("")),
  })
  .strict();

export type PublicEnquirySubmissionInput = z.infer<
  typeof publicEnquirySubmissionSchema
>;

export const ENQUIRY_STATUS_VALUES = [
  "new",
  "in_review",
  "contacted",
  "closed",
  "spam",
] as const;

export type EnquiryStatusValue = (typeof ENQUIRY_STATUS_VALUES)[number];

export const ENQUIRY_SORT_COLUMNS = [
  "created_at",
  "updated_at",
  "full_name",
  "enquiry_status",
] as const;

export const adminEnquiryListQuerySchema = createListQuerySchema({
  sortFields: ENQUIRY_SORT_COLUMNS,
  defaultSort: "created_at",
  extraShape: {
    status: z.enum(["all", ...ENQUIRY_STATUS_VALUES]).default("all"),
    category: z.string().trim().max(100).default("all"),
  },
});

export const ADMIN_ENQUIRY_UPDATE_ALLOWED_FIELDS = [
  "enquiry_status",
  "admin_notes",
  "assigned_to",
] as const;

export type AdminEnquiryListQuery = z.infer<typeof adminEnquiryListQuerySchema>;

export const adminEnquiryUpdateSchema = z
  .object({
    enquiry_status: z.enum(ENQUIRY_STATUS_VALUES).optional(),
    admin_notes: z
      .string()
      .trim()
      .max(2000, "Notes must be 2000 characters or fewer.")
      .nullable()
      .optional(),
    assigned_to: z.string().uuid().nullable().optional(),
  })
  .strict();

export type AdminEnquiryUpdateInput = z.infer<typeof adminEnquiryUpdateSchema>;
