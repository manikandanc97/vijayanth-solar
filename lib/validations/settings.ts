import { z } from "zod";
import { uuidSchema } from "@/lib/validations/api";

const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

const GOOGLE_MAPS_HOSTNAMES = new Set([
  "www.google.com",
  "google.com",
  "maps.google.com",
  "maps.app.goo.gl",
  "goo.gl",
]);

export function isApprovedImageMimeType(mimeType: string): boolean {
  return ALLOWED_IMAGE_MIME_TYPES.has(mimeType.toLowerCase());
}

/**
 * Checks that an absolute URL uses only http(s) and contains no credentials
 * or script/data schemes.
 */
export function isSafeHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return false;
    }
    if (parsed.username || parsed.password) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Validates Google Maps directions/place URLs against an explicit host
 * allowlist. Rejects arbitrary URLs, HTML snippets, and unsafe schemes.
 */
export function isSafeGoogleMapsUrl(value: string): boolean {
  if (!isSafeHttpUrl(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    if (!GOOGLE_MAPS_HOSTNAMES.has(parsed.hostname.toLowerCase())) {
      return false;
    }
    if (parsed.hostname.toLowerCase() === "goo.gl") {
      return parsed.pathname.startsWith("/maps/");
    }
    if (
      parsed.hostname.toLowerCase() === "www.google.com" ||
      parsed.hostname.toLowerCase() === "google.com"
    ) {
      return parsed.pathname.startsWith("/maps");
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Derives a safe Google Maps embed URL strictly from validated coordinates or
 * a validated Google Maps search/query URL. Never accepts raw iframe HTML.
 */
export function buildSafeGoogleMapsEmbedUrl(options: {
  latitude: number | null;
  longitude: number | null;
  directionsUrl: string | null;
  fallbackLabel?: string | null;
}): string | null {
  const { latitude, longitude, directionsUrl, fallbackLabel } = options;

  if (
    typeof latitude === "number" &&
    Number.isFinite(latitude) &&
    latitude >= -90 &&
    latitude <= 90 &&
    typeof longitude === "number" &&
    Number.isFinite(longitude) &&
    longitude >= -180 &&
    longitude <= 180
  ) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(`${latitude},${longitude}`)}&z=13&output=embed`;
  }

  if (directionsUrl && isSafeGoogleMapsUrl(directionsUrl)) {
    try {
      const parsed = new URL(directionsUrl);
      const query =
        parsed.searchParams.get("query") ?? parsed.searchParams.get("q");
      if (query && query.trim().length > 0 && query.trim().length <= 200) {
        return `https://maps.google.com/maps?q=${encodeURIComponent(query.trim())}&z=12&output=embed`;
      }
    } catch {
      return null;
    }
  }

  if (
    fallbackLabel &&
    fallbackLabel.trim().length > 0 &&
    fallbackLabel.trim().length <= 120
  ) {
    return `https://maps.google.com/maps?q=${encodeURIComponent(fallbackLabel.trim())}&z=11&output=embed`;
  }

  return null;
}

export function isSafeSocialHref(value: string): boolean {
  const trimmed = value.trim();
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(trimmed)) {
    return true;
  }
  if (/^tel:\+?[0-9\s\-()]{7,20}$/i.test(trimmed)) {
    return true;
  }
  return isSafeHttpUrl(trimmed);
}

export function isSafeNavigationHref(
  value: string,
  isExternal: boolean,
): boolean {
  const trimmed = value.trim();
  if (!trimmed || trimmed.includes("<") || trimmed.includes(">")) {
    return false;
  }
  if (isExternal) {
    return isSafeHttpUrl(trimmed);
  }
  // Internal routes must start with a single "/" and not "//" (protocol-relative)
  return /^\/(?!\/)[a-zA-Z0-9\-._~/#?&=%]*$/.test(trimmed);
}

const nullableTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullable()
    .optional();

const nullableUuidSchema = z
  .union([uuidSchema, z.literal(""), z.null()])
  .transform((v) => (v === "" ? null : v))
  .optional();

const nullableCoordinateSchema = (min: number, max: number, label: string) =>
  z
    .union([
      z
        .number()
        .finite()
        .min(min, `${label} must be at least ${min}.`)
        .max(max, `${label} must be at most ${max}.`),
      z
        .string()
        .trim()
        .transform((v, ctx) => {
          if (v === "") return null;
          const num = Number(v);
          if (!Number.isFinite(num) || num < min || num > max) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `${label} must be between ${min} and ${max}.`,
            });
            return z.NEVER;
          }
          return num;
        }),
      z.null(),
    ])
    .optional();

/**
 * Explicit allowlisted update schema matching the deployed `public.site_settings`
 * table columns (singleton row id = 1).
 */
export const siteSettingsUpdateSchema = z
  .object({
    company_name: z
      .string()
      .trim()
      .min(1, "Company name is required.")
      .max(160, "Company name must be 160 characters or fewer.")
      .optional(),
    brand_subtitle: z
      .string()
      .trim()
      .max(160, "Brand subtitle must be 160 characters or fewer.")
      .optional(),
    tagline: z
      .string()
      .trim()
      .max(240, "Tagline must be 240 characters or fewer.")
      .optional(),
    description: z
      .string()
      .trim()
      .max(1200, "Description must be 1,200 characters or fewer.")
      .optional(),
    logo_media_id: nullableUuidSchema,
    logo_dark_media_id: nullableUuidSchema,
    default_og_media_id: nullableUuidSchema,
    phone: nullableTrimmedString(40),
    email: z
      .union([
        z.literal(""),
        z.null(),
        z.string().trim().email("Enter a valid email address.").max(160),
      ])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    whatsapp_number: z
      .union([
        z.literal(""),
        z.null(),
        z
          .string()
          .trim()
          .max(30)
          .regex(
            /^\+?[0-9][0-9\s\-()]{6,22}$/,
            "Enter a valid phone or WhatsApp number.",
          ),
      ])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    address: nullableTrimmedString(500),
    working_hours: nullableTrimmedString(240),
    map_title: nullableTrimmedString(160),
    map_description: nullableTrimmedString(400),
    map_status_label: nullableTrimmedString(120),
    map_directions_url: z
      .union([
        z.literal(""),
        z.null(),
        z
          .string()
          .trim()
          .max(600)
          .refine(
            isSafeGoogleMapsUrl,
            "Enter a valid Google Maps URL (https://www.google.com/maps/... or https://maps.google.com/...).",
          ),
      ])
      .transform((v) => (v === "" ? null : v))
      .optional(),
    map_latitude: nullableCoordinateSchema(-90, 90, "Latitude"),
    map_longitude: nullableCoordinateSchema(-180, 180, "Longitude"),
    default_seo_title: nullableTrimmedString(160),
    default_seo_description: nullableTrimmedString(320),
    is_verified: z.boolean().optional(),
  })
  .strict();

export const SITE_SETTINGS_ALLOWED_FIELDS = [
  "company_name",
  "brand_subtitle",
  "tagline",
  "description",
  "logo_media_id",
  "logo_dark_media_id",
  "default_og_media_id",
  "phone",
  "email",
  "whatsapp_number",
  "address",
  "working_hours",
  "map_title",
  "map_description",
  "map_status_label",
  "map_directions_url",
  "map_latitude",
  "map_longitude",
  "default_seo_title",
  "default_seo_description",
  "is_verified",
] as const;

export type SiteSettingsUpdateInput = z.infer<typeof siteSettingsUpdateSchema>;

export const socialLinkUpdateItemSchema = z
  .object({
    id: uuidSchema,
    label: z
      .string()
      .trim()
      .min(1, "Label is required.")
      .max(80, "Label must be 80 characters or fewer."),
    href: z
      .union([
        z.literal(""),
        z.null(),
        z
          .string()
          .trim()
          .max(400)
          .refine(
            isSafeSocialHref,
            "Enter a valid https://, http://, mailto:, or tel: URL.",
          ),
      ])
      .transform((v) => (v === "" ? null : v)),
    is_verified: z.boolean(),
    is_visible: z.boolean(),
    display_order: z.coerce.number().int().min(0).max(999),
  })
  .strict();

export const socialLinksUpdateSchema = z
  .object({
    items: z
      .array(socialLinkUpdateItemSchema)
      .min(1, "Provide at least one social link to update.")
      .max(20, "Too many social links in a single request."),
  })
  .strict();

export type SocialLinksUpdateInput = z.infer<typeof socialLinksUpdateSchema>;

export const navigationItemUpdateSchema = z
  .object({
    id: uuidSchema,
    label: z
      .string()
      .trim()
      .min(1, "Menu label is required.")
      .max(80, "Menu label must be 80 characters or fewer."),
    href: z
      .string()
      .trim()
      .min(1, "Menu link is required.")
      .max(300, "Menu link must be 300 characters or fewer."),
    description: nullableTrimmedString(240),
    is_external: z.boolean(),
    is_pending_route: z.boolean(),
    is_visible: z.boolean(),
    display_order: z.coerce.number().int().min(0).max(999),
  })
  .strict()
  .superRefine((item, ctx) => {
    if (!isSafeNavigationHref(item.href, item.is_external)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["href"],
        message: item.is_external
          ? "External links must use a valid http:// or https:// URL."
          : "Internal links must start with '/' (for example, /about).",
      });
    }
  });

export const navigationItemsUpdateSchema = z
  .object({
    items: z
      .array(navigationItemUpdateSchema)
      .min(1, "Provide at least one navigation item to update.")
      .max(50, "Too many navigation items in a single request."),
  })
  .strict();

export type NavigationItemsUpdateInput = z.infer<
  typeof navigationItemsUpdateSchema
>;
