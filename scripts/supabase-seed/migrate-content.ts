import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database, Json } from "@/types/database";
import { registerAliasLoader } from "./loader.mjs";

registerAliasLoader();

const EXPECTED_PROJECT_REF = "pabyrujoicexccwlgsff";
const REPO_ROOT = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  "..",
);

type Mode = "dry-run" | "apply" | "verify-only";

function loadDotEnvLocal() {
  const envPath = path.join(REPO_ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;

  const content = fs.readFileSync(envPath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

function parseMode(): Mode {
  const args = process.argv.slice(2);
  if (args.includes("--verify-only")) return "verify-only";
  if (args.includes("--apply")) return "apply";
  return "dry-run";
}

function assertEnvAndProjectRef(): { url: string; secretKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (!url) {
    throw new Error("Missing NEXT_PUBLIC_SUPABASE_URL in environment.");
  }
  if (!secretKey) {
    throw new Error(
      "Missing SUPABASE_SECRET_KEY in environment (required for one-time migration).",
    );
  }

  const parsed = new URL(url);
  if (!parsed.hostname.startsWith(`${EXPECTED_PROJECT_REF}.`)) {
    throw new Error(
      `Safety check failed: target host "${parsed.hostname}" does not match expected project ref "${EXPECTED_PROJECT_REF}".`,
    );
  }

  return { url: parsed.origin, secretKey };
}

const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const sectionKeySchema = z.string().regex(/^[a-z0-9]+(?:[-_][a-z0-9]+)*$/);
const contentStatusSchema = z.enum(["draft", "published", "archived"]);

const siteSettingsSchema = z.object({
  id: z.literal(1),
  company_name: z.string().trim().min(1),
  brand_subtitle: z.string(),
  tagline: z.string(),
  description: z.string(),
  phone: z.string().nullable(),
  email: z.string().nullable(),
  whatsapp_number: z.string().nullable(),
  address: z.string().nullable(),
  working_hours: z.string().nullable(),
  map_title: z.string().nullable(),
  map_description: z.string().nullable(),
  map_status_label: z.string().nullable(),
  map_directions_url: z.string().url().nullable(),
  map_latitude: z.number().min(-90).max(90).nullable(),
  map_longitude: z.number().min(-180).max(180).nullable(),
  default_seo_title: z.string().nullable(),
  default_seo_description: z.string().nullable(),
  is_verified: z.boolean(),
});

const socialLinkSchema = z.object({
  platform: z.enum(["whatsapp", "facebook", "instagram", "linkedin"]),
  label: z.string().trim().min(1),
  href: z.string().url().nullable(),
  is_verified: z.boolean(),
  is_visible: z.boolean(),
  display_order: z.number().int().min(0),
});

const pageSchema = z.object({
  slug: slugSchema,
  route_path: z.string().startsWith("/"),
  title: z.string().trim().min(1),
  hero_eyebrow: z.string().nullable(),
  hero_heading: z.string().nullable(),
  hero_heading_accent: z.string().nullable(),
  hero_description: z.string().nullable(),
  hero_image_src: z.string().nullable(),
  breadcrumbs: z.array(
    z.object({ label: z.string(), href: z.string().optional() }),
  ),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  canonical_path: z.string().nullable(),
  no_index: z.boolean(),
  status: contentStatusSchema,
  is_placeholder: z.boolean(),
});

const businessSchema = z.object({
  slug: slugSchema,
  page_slug: slugSchema.nullable(),
  title: z.string().trim().min(1),
  short_title: z.string().trim().min(1),
  category_label: z.string(),
  summary: z.string(),
  description: z.string(),
  icon_name: z.string().nullable(),
  image_src: z.string().nullable(),
  cta_label: z.string().nullable(),
  cta_href: z.string().nullable(),
  display_order: z.number().int().min(0),
  is_visible: z.boolean(),
  status: contentStatusSchema,
  is_placeholder: z.boolean(),
});

const projectSchema = z.object({
  business_slug: slugSchema,
  slug: slugSchema,
  title: z.string().trim().min(1),
  category_label: z.string().trim().min(1),
  project_status: z.enum(["completed", "ongoing"]),
  location: z.string(),
  capacity_type: z.enum(["installed", "planned"]),
  capacity_value: z.number().nonnegative().nullable(),
  capacity_unit: z.enum(["kW", "MW"]),
  summary: z.string(),
  href: z.string().nullable(),
  icon_name: z.string().nullable(),
  cover_image_src: z.string().nullable(),
  cover_image_alt: z.string().nullable(),
  is_featured: z.boolean(),
  display_order: z.number().int().min(0),
  status: contentStatusSchema,
  is_placeholder: z.boolean(),
});

const blogSchema = z.object({
  category_slug: slugSchema,
  slug: slugSchema,
  title: z.string().trim().min(1),
  excerpt: z.string(),
  content_blocks: z.array(z.record(z.string(), z.unknown())),
  reading_time_minutes: z.number().int().min(1),
  cover_image_src: z.string().nullable(),
  hero_image_src: z.string().nullable(),
  seo_title: z.string().nullable(),
  seo_description: z.string().nullable(),
  is_featured: z.boolean(),
  is_placeholder: z.boolean(),
  status: contentStatusSchema,
  published_at: z.string().nullable(),
});

const reviewSchema = z.object({
  reviewer_name: z.string().trim().min(1),
  quote: z.string().trim().min(1),
  rating: z.number().int().min(1).max(5).nullable(),
  source_label: z.string().trim().min(1),
  source_url: z.string().url().nullable(),
  display_order: z.number().int().min(0),
  is_verified: z.boolean(),
  is_placeholder: z.boolean(),
  is_visible: z.boolean(),
  status: contentStatusSchema,
});

const faqSchema = z.object({
  scope: z.enum([
    "home",
    "solar-plant",
    "wind-mill",
    "power-sales",
    "contact",
    "global",
  ]),
  page_slug: slugSchema.nullable(),
  business_slug: slugSchema.nullable(),
  question: z.string().trim().min(1),
  answer: z.string().trim().min(1),
  display_order: z.number().int().min(0),
  is_visible: z.boolean(),
  status: contentStatusSchema,
  is_placeholder: z.boolean(),
});

interface TableStats {
  table: string;
  planned: number;
  inserted: number;
  skipped: number;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function mapBusinessSlugFromCategory(category: string): string {
  if (category === "solar-energy") return "solar-plant";
  if (category === "wind-energy") return "wind-mill";
  if (category === "power-supply") return "power-sales";
  return category;
}

async function printTableCounts(supabase: SupabaseClient<Database>) {
  const tables: Array<keyof Database["public"]["Tables"]> = [
    "admin_profiles",
    "media_assets",
    "site_settings",
    "navigation_items",
    "social_links",
    "pages",
    "page_sections",
    "businesses",
    "business_features",
    "projects",
    "project_images",
    "blog_categories",
    "blogs",
    "reviews",
    "faqs",
    "enquiries",
    "audit_logs",
  ];

  console.log("\nTable counts:");
  for (const t of tables) {
    const { count, error } = await supabase
      .from(t)
      .select("*", { count: "exact", head: true });
    console.log(`  ${t.padEnd(20)} ${error ? `ERR: ${error.message}` : count}`);
  }
}

async function verifyMigration(
  url: string,
  adminClient: SupabaseClient<Database>,
) {
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  console.log("\n=== Verification ===");
  await printTableCounts(adminClient);

  const { data: capView, error: capErr } = await adminClient
    .from("project_capacity_summary")
    .select("*");
  console.log(
    `\nproject_capacity_summary (published only): ${capErr ? capErr.message : `${capView?.length ?? 0} rows`}`,
  );

  const { data: pubMedia, error: mediaErr } = await adminClient
    .from("media_assets")
    .select("storage_path, public_url")
    .eq("bucket_id", "public-media");

  let accessibleCount = 0;
  if (!mediaErr && pubMedia) {
    for (const row of pubMedia) {
      if (!row.public_url) continue;
      const res = await fetch(row.public_url, { method: "HEAD" });
      if (res.ok) accessibleCount += 1;
    }
    console.log(
      `Public media accessibility: ${accessibleCount}/${pubMedia.length} HTTP 200`,
    );
  }

  if (anonKey) {
    const anonClient = createClient(url, anonKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const privateChecks: Array<keyof Database["public"]["Tables"]> = [
      "pages",
      "projects",
      "blogs",
      "reviews",
      "faqs",
      "enquiries",
      "admin_profiles",
    ];
    console.log("Anon read restriction checks (expect 0 draft/private rows):");
    for (const table of privateChecks) {
      const { count, error } = await anonClient
        .from(table)
        .select("*", { count: "exact", head: true });
      const status = error
        ? `blocked (${error.code ?? error.message})`
        : `${count ?? 0} visible`;
      console.log(`  ${table.padEnd(18)} ${status}`);
    }
  }
}

async function main() {
  loadDotEnvLocal();
  const mode = parseMode();
  const { url, secretKey } = assertEnvAndProjectRef();

  console.log(`=== Static Content Migration (${mode}) ===`);
  console.log(`Target project: ${EXPECTED_PROJECT_REF}`);

  const supabase = createClient<Database>(url, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  if (mode === "verify-only") {
    await verifyMigration(url, supabase);
    return;
  }

  // Dynamically import repository modules via alias loader
  const [
    { siteConfig },
    { primaryNavigation },
    { companyContent, contactContent, socialLinksContent, projectsContent },
    { contactPageContent },
    {
      heroContent,
      aboutContent,
      businessesContent,
      featuredProjectsSectionContent,
      energyCapacitySectionContent,
      whyChooseUsContent,
      contactSectionContent,
      googleReviewsContent,
      blogsInsightsContent,
      faqSectionContent,
    },
    { aboutPageContent },
    { solarPlantPageContent, windMillPageContent, powerSalesPageContent },
    { BLOG_CATEGORIES, blogArticlesContent, blogsPageContent },
    { migratePublicMedia },
  ] = await Promise.all([
    import("@/config/site"),
    import("@/config/navigation"),
    import("@/content/company"),
    import("@/content/contact"),
    import("@/content/home"),
    import("@/content/about"),
    import("@/content/businesses"),
    import("@/content/blogs"),
    import("./media"),
  ]);

  // 1. Validate & migrate public media assets
  const mediaReport = await migratePublicMedia(supabase, REPO_ROOT, mode);
  console.log("\n[Media Migration]");
  console.log(
    `  Discovered: ${mediaReport.discovered} files (${mediaReport.uniqueAssets} unique)`,
  );
  if (mediaReport.duplicatesDetected.length > 0) {
    console.log(
      `  Duplicates reused: ${mediaReport.duplicatesDetected.map((d) => `${d.localSrc} -> ${d.reuses}`).join(", ")}`,
    );
  }
  console.log(
    `  Storage planned/uploaded/skipped: ${mediaReport.plannedUploads.length} / ${mediaReport.uploaded.length} / ${mediaReport.skippedStorage.length}`,
  );
  console.log(
    `  media_assets inserted/skipped: ${mediaReport.insertedRows.length} / ${mediaReport.skippedRows.length}`,
  );
  if (mediaReport.validationErrors.length > 0) {
    throw new Error(
      `Media validation failed:\n- ${mediaReport.validationErrors.join("\n- ")}`,
    );
  }

  const getMediaId = (src: string | null | undefined): string | null => {
    if (!src) return null;
    return mediaReport.idByLocalSrc.get(src) ?? null;
  };

  // 2. Build & Zod-validate all structured seed payloads
  const siteSettingsPayload = siteSettingsSchema.parse({
    id: 1,
    company_name: companyContent.name,
    brand_subtitle: companyContent.brandSubtitle,
    tagline: companyContent.tagline,
    description: companyContent.description,
    phone: contactContent.phone,
    email: contactContent.email,
    whatsapp_number: contactContent.whatsappNumber,
    address: contactContent.address,
    working_hours: null,
    map_title: contactPageContent.location.mapTitle,
    map_description: contactPageContent.location.mapDescription,
    map_status_label: contactPageContent.location.mapStatusLabel,
    map_directions_url: contactPageContent.location.directionsHref,
    map_latitude: null,
    map_longitude: null,
    default_seo_title: siteConfig.name,
    default_seo_description: siteConfig.description,
    is_verified: false,
  });

  const socialLinksPayloads = socialLinksContent.map((link, idx) =>
    socialLinkSchema.parse({
      platform: link.id,
      label: link.label,
      href: link.href,
      is_verified: link.verified,
      is_visible: true,
      display_order: idx + 1,
    }),
  );

  // All pages containing provisional copy remain `draft` and `is_placeholder: true`
  // so unverified corporate claims cannot be published prematurely.
  const pagePayloads = [
    {
      slug: "home",
      route_path: "/",
      title: "Home",
      hero_eyebrow: heroContent.eyebrow,
      hero_heading: heroContent.heading,
      hero_heading_accent: null,
      hero_description: heroContent.description,
      hero_image_src: heroContent.image.src,
      breadcrumbs: [],
      seo_title: siteConfig.name,
      seo_description: siteConfig.description,
      canonical_path: "/",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "about",
      route_path: "/about",
      title: "About Us",
      hero_eyebrow: aboutPageContent.hero.eyebrow,
      hero_heading: aboutPageContent.hero.heading,
      hero_heading_accent: aboutPageContent.hero.headingAccent,
      hero_description: aboutPageContent.hero.description,
      hero_image_src: aboutPageContent.hero.image.src,
      breadcrumbs: aboutPageContent.hero.breadcrumbs,
      seo_title: `About Us | ${siteConfig.name}`,
      seo_description: aboutPageContent.hero.description,
      canonical_path: "/about",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "solar-plant",
      route_path: "/businesses/solar-plant",
      title: "Solar Plant",
      hero_eyebrow: solarPlantPageContent.hero.eyebrow,
      hero_heading: solarPlantPageContent.hero.heading,
      hero_heading_accent: solarPlantPageContent.hero.headingAccent,
      hero_description: solarPlantPageContent.hero.description,
      hero_image_src: solarPlantPageContent.hero.image.src,
      breadcrumbs: solarPlantPageContent.hero.breadcrumbs,
      seo_title: `Solar Plant | ${siteConfig.name}`,
      seo_description: solarPlantPageContent.hero.description,
      canonical_path: "/businesses/solar-plant",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "wind-mill",
      route_path: "/businesses/wind-mill",
      title: "Wind Mill",
      hero_eyebrow: windMillPageContent.hero.eyebrow,
      hero_heading: windMillPageContent.hero.heading,
      hero_heading_accent: windMillPageContent.hero.headingAccent,
      hero_description: windMillPageContent.hero.description,
      hero_image_src: windMillPageContent.hero.image.src,
      breadcrumbs: windMillPageContent.hero.breadcrumbs,
      seo_title: `Wind Mill | ${siteConfig.name}`,
      seo_description: windMillPageContent.hero.description,
      canonical_path: "/businesses/wind-mill",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "power-sales",
      route_path: "/businesses/power-sales",
      title: "Power Sales",
      hero_eyebrow: powerSalesPageContent.hero.eyebrow,
      hero_heading: powerSalesPageContent.hero.heading,
      hero_heading_accent: powerSalesPageContent.hero.headingAccent,
      hero_description: powerSalesPageContent.hero.description,
      hero_image_src: powerSalesPageContent.hero.image.src,
      breadcrumbs: powerSalesPageContent.hero.breadcrumbs,
      seo_title: `Power Sales | ${siteConfig.name}`,
      seo_description: powerSalesPageContent.hero.description,
      canonical_path: "/businesses/power-sales",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "blogs",
      route_path: "/blogs",
      title: "Blogs & Insights",
      hero_eyebrow: blogsPageContent.eyebrow,
      hero_heading: blogsPageContent.hero.heading,
      hero_heading_accent: null,
      hero_description: blogsPageContent.hero.description,
      hero_image_src: blogsPageContent.hero.image.src,
      breadcrumbs: blogsPageContent.hero.breadcrumbs,
      seo_title: `Blogs & Insights | ${siteConfig.name}`,
      seo_description: blogsPageContent.hero.description,
      canonical_path: "/blogs",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
    {
      slug: "contact",
      route_path: "/contact",
      title: "Contact",
      hero_eyebrow: contactPageContent.hero.eyebrow,
      hero_heading: contactPageContent.hero.heading,
      hero_heading_accent: contactPageContent.hero.headingAccent,
      hero_description: contactPageContent.hero.description,
      hero_image_src: contactPageContent.hero.image.src,
      breadcrumbs: contactPageContent.hero.breadcrumbs,
      seo_title: `Contact | ${siteConfig.name}`,
      seo_description: contactPageContent.hero.description,
      canonical_path: "/contact",
      no_index: false,
      status: "draft" as const,
      is_placeholder: true,
    },
  ].map((p) => pageSchema.parse(p));

  const businessPayloads = businessesContent.items.map((item) =>
    businessSchema.parse({
      slug: item.slug,
      page_slug: item.slug,
      title: item.title,
      short_title:
        item.slug === "solar-plant"
          ? "Solar"
          : item.slug === "wind-mill"
            ? "Wind"
            : "Power",
      category_label: item.categoryLabel,
      summary: item.description,
      description: item.description,
      icon_name: item.icon,
      image_src: item.image.src,
      cta_label: item.ctaLabel,
      cta_href: item.ctaHref,
      display_order: item.order,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    }),
  );

  // Page sections (editable slots for fixed page layouts)
  interface SectionSeed {
    page_slug: string;
    section_key: string;
    eyebrow: string | null;
    heading: string | null;
    heading_accent: string | null;
    description: string | null;
    content: Record<string, unknown>;
    cta_label: string | null;
    cta_href: string | null;
    secondary_cta_label: string | null;
    secondary_cta_href: string | null;
    image_src: string | null;
    display_order: number;
  }

  const sectionPayloads: SectionSeed[] = [
    // HOME
    {
      page_slug: "home",
      section_key: "hero",
      eyebrow: heroContent.eyebrow,
      heading: heroContent.heading,
      heading_accent: null,
      description: heroContent.description,
      content: {},
      cta_label: heroContent.primaryCta.label,
      cta_href: heroContent.primaryCta.href,
      secondary_cta_label: heroContent.secondaryCta.label,
      secondary_cta_href: heroContent.secondaryCta.href,
      image_src: heroContent.image.src,
      display_order: 1,
    },
    {
      page_slug: "home",
      section_key: "about_preview",
      eyebrow: aboutContent.eyebrow,
      heading: aboutContent.heading,
      heading_accent: aboutContent.headingAccent,
      description: aboutContent.description,
      content: {
        circularBadge: aboutContent.circularBadge,
        highlight: aboutContent.highlight,
        features: aboutContent.features,
        secondaryImageSrc: aboutContent.images.secondary.src,
        supportingImageSrc: aboutContent.images.supporting.src,
      },
      cta_label: aboutContent.primaryCta.label,
      cta_href: aboutContent.primaryCta.href,
      secondary_cta_label: aboutContent.secondaryCta.label,
      secondary_cta_href: aboutContent.secondaryCta.href,
      image_src: aboutContent.images.primary.src,
      display_order: 2,
    },
    {
      page_slug: "home",
      section_key: "businesses_intro",
      eyebrow: businessesContent.eyebrow,
      heading: businessesContent.heading,
      heading_accent: businessesContent.headingAccent,
      description: businessesContent.description,
      content: {},
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    {
      page_slug: "home",
      section_key: "featured_projects",
      eyebrow: featuredProjectsSectionContent.eyebrow,
      heading: featuredProjectsSectionContent.heading,
      heading_accent: featuredProjectsSectionContent.headingAccent,
      description: featuredProjectsSectionContent.description,
      content: {},
      cta_label: featuredProjectsSectionContent.cta.label,
      cta_href: featuredProjectsSectionContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: featuredProjectsSectionContent.backgroundImage.src,
      display_order: 4,
    },
    {
      page_slug: "home",
      section_key: "energy_footprint",
      eyebrow: energyCapacitySectionContent.eyebrow,
      heading: energyCapacitySectionContent.heading,
      heading_accent: energyCapacitySectionContent.headingAccent,
      description: energyCapacitySectionContent.description,
      content: {
        totalMeta: energyCapacitySectionContent.totalMeta,
        metricMeta: energyCapacitySectionContent.metricMeta,
        disclaimer: energyCapacitySectionContent.disclaimer,
      },
      cta_label: energyCapacitySectionContent.cta.label,
      cta_href: energyCapacitySectionContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 5,
    },
    {
      page_slug: "home",
      section_key: "why_choose_us",
      eyebrow: whyChooseUsContent.eyebrow,
      heading: whyChooseUsContent.heading,
      heading_accent: whyChooseUsContent.headingAccent,
      description: whyChooseUsContent.description,
      content: {
        statementPanel: whyChooseUsContent.statementPanel,
        features: whyChooseUsContent.features,
      },
      cta_label: whyChooseUsContent.cta.label,
      cta_href: whyChooseUsContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: whyChooseUsContent.image.src,
      display_order: 6,
    },
    {
      page_slug: "home",
      section_key: "contact_section",
      eyebrow: contactSectionContent.eyebrow,
      heading: contactSectionContent.heading,
      heading_accent: contactSectionContent.headingAccent,
      description: contactSectionContent.description,
      content: {
        directWhatsappLabel: contactSectionContent.directWhatsappLabel,
        whatsappUnavailableNote: contactSectionContent.whatsappUnavailableNote,
        formTitle: contactSectionContent.formTitle,
        formSubtitle: contactSectionContent.formSubtitle,
        submitLabel: contactSectionContent.submitLabel,
        manualSendNote: contactSectionContent.manualSendNote,
        businessCategoryOptions: contactSectionContent.businessCategoryOptions,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 7,
    },
    {
      page_slug: "home",
      section_key: "google_reviews",
      eyebrow: googleReviewsContent.eyebrow,
      heading: googleReviewsContent.heading,
      heading_accent: googleReviewsContent.headingAccent,
      description: googleReviewsContent.description,
      content: {
        summaryTitle: googleReviewsContent.summaryTitle,
        summaryStatus: googleReviewsContent.summaryStatus,
        ratingPlaceholderLabel: googleReviewsContent.ratingPlaceholderLabel,
      },
      cta_label: googleReviewsContent.cta.label,
      cta_href: googleReviewsContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 8,
    },
    {
      page_slug: "home",
      section_key: "blogs_insights",
      eyebrow: blogsInsightsContent.eyebrow,
      heading: blogsInsightsContent.heading,
      heading_accent: blogsInsightsContent.headingAccent,
      description: blogsInsightsContent.description,
      content: {
        featuredBadgeLabel: blogsInsightsContent.featuredBadgeLabel,
        readMoreLabel: blogsInsightsContent.readMoreLabel,
      },
      cta_label: blogsInsightsContent.cta.label,
      cta_href: blogsInsightsContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 9,
    },
    {
      page_slug: "home",
      section_key: "faq_header",
      eyebrow: faqSectionContent.eyebrow,
      heading: faqSectionContent.heading,
      heading_accent: faqSectionContent.headingAccent,
      description: faqSectionContent.description,
      content: {},
      cta_label: faqSectionContent.cta.label,
      cta_href: faqSectionContent.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 10,
    },
    // ABOUT
    {
      page_slug: "about",
      section_key: "story",
      eyebrow: aboutPageContent.story.eyebrow,
      heading: aboutPageContent.story.heading,
      heading_accent: aboutPageContent.story.headingAccent,
      description: null,
      content: {
        paragraphs: aboutPageContent.story.paragraphs,
        highlight: aboutPageContent.story.highlight,
        secondaryImageSrc: aboutPageContent.story.secondaryImage.src,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: aboutPageContent.story.primaryImage.src,
      display_order: 1,
    },
    {
      page_slug: "about",
      section_key: "vision_mission",
      eyebrow: aboutPageContent.visionMission.eyebrow,
      heading: aboutPageContent.visionMission.heading,
      heading_accent: aboutPageContent.visionMission.headingAccent,
      description: null,
      content: {
        vision: aboutPageContent.visionMission.vision,
        mission: aboutPageContent.visionMission.mission,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 2,
    },
    {
      page_slug: "about",
      section_key: "portfolio",
      eyebrow: aboutPageContent.portfolio.eyebrow,
      heading: aboutPageContent.portfolio.heading,
      heading_accent: aboutPageContent.portfolio.headingAccent,
      description: aboutPageContent.portfolio.description,
      content: { items: aboutPageContent.portfolio.items },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    {
      page_slug: "about",
      section_key: "core_values",
      eyebrow: aboutPageContent.coreValues.eyebrow,
      heading: aboutPageContent.coreValues.heading,
      heading_accent: aboutPageContent.coreValues.headingAccent,
      description: aboutPageContent.coreValues.description,
      content: { items: aboutPageContent.coreValues.items },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 4,
    },
    {
      page_slug: "about",
      section_key: "approach",
      eyebrow: aboutPageContent.approach.eyebrow,
      heading: aboutPageContent.approach.heading,
      heading_accent: aboutPageContent.approach.headingAccent,
      description: aboutPageContent.approach.description,
      content: { stages: aboutPageContent.approach.stages },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 5,
    },
    {
      page_slug: "about",
      section_key: "sustainability",
      eyebrow: aboutPageContent.sustainability.eyebrow,
      heading: aboutPageContent.sustainability.heading,
      heading_accent: aboutPageContent.sustainability.headingAccent,
      description: aboutPageContent.sustainability.description,
      content: { commitments: aboutPageContent.sustainability.commitments },
      cta_label: aboutPageContent.sustainability.cta.label,
      cta_href: aboutPageContent.sustainability.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: aboutPageContent.sustainability.image.src,
      display_order: 6,
    },
    // SOLAR PLANT
    {
      page_slug: "solar-plant",
      section_key: "overview",
      eyebrow: solarPlantPageContent.overview.eyebrow,
      heading: solarPlantPageContent.overview.heading,
      heading_accent: solarPlantPageContent.overview.headingAccent,
      description: null,
      content: {
        paragraphs: solarPlantPageContent.overview.paragraphs,
        keyPoints: solarPlantPageContent.overview.keyPoints,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: solarPlantPageContent.overview.image.src,
      display_order: 1,
    },
    {
      page_slug: "solar-plant",
      section_key: "projects_intro",
      eyebrow: solarPlantPageContent.projects.eyebrow,
      heading: solarPlantPageContent.projects.heading,
      heading_accent: solarPlantPageContent.projects.headingAccent,
      description: solarPlantPageContent.projects.description,
      content: {},
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 2,
    },
    {
      page_slug: "solar-plant",
      section_key: "faq_header",
      eyebrow: solarPlantPageContent.faq.eyebrow,
      heading: solarPlantPageContent.faq.heading,
      heading_accent: solarPlantPageContent.faq.headingAccent,
      description: solarPlantPageContent.faq.description,
      content: {},
      cta_label: solarPlantPageContent.faq.cta.label,
      cta_href: solarPlantPageContent.faq.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    // WIND MILL
    {
      page_slug: "wind-mill",
      section_key: "overview",
      eyebrow: windMillPageContent.overview.eyebrow,
      heading: windMillPageContent.overview.heading,
      heading_accent: windMillPageContent.overview.headingAccent,
      description: null,
      content: {
        paragraphs: windMillPageContent.overview.paragraphs,
        note: windMillPageContent.overview.note,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: windMillPageContent.overview.image.src,
      display_order: 1,
    },
    {
      page_slug: "wind-mill",
      section_key: "projects_intro",
      eyebrow: windMillPageContent.projects.eyebrow,
      heading: windMillPageContent.projects.heading,
      heading_accent: windMillPageContent.projects.headingAccent,
      description: windMillPageContent.projects.description,
      content: {},
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 2,
    },
    {
      page_slug: "wind-mill",
      section_key: "faq_header",
      eyebrow: windMillPageContent.faq.eyebrow,
      heading: windMillPageContent.faq.heading,
      heading_accent: windMillPageContent.faq.headingAccent,
      description: windMillPageContent.faq.description,
      content: {},
      cta_label: windMillPageContent.faq.cta.label,
      cta_href: windMillPageContent.faq.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    // POWER SALES
    {
      page_slug: "power-sales",
      section_key: "overview",
      eyebrow: powerSalesPageContent.overview.eyebrow,
      heading: powerSalesPageContent.overview.heading,
      heading_accent: powerSalesPageContent.overview.headingAccent,
      description: null,
      content: {
        paragraphs: powerSalesPageContent.overview.paragraphs,
        summaryLabel: powerSalesPageContent.overview.summaryLabel,
        summaryText: powerSalesPageContent.overview.summaryText,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: powerSalesPageContent.overview.image.src,
      display_order: 1,
    },
    {
      page_slug: "power-sales",
      section_key: "energy_flow_intro",
      eyebrow: powerSalesPageContent.energyFlow.eyebrow,
      heading: powerSalesPageContent.energyFlow.heading,
      heading_accent: powerSalesPageContent.energyFlow.headingAccent,
      description: powerSalesPageContent.energyFlow.description,
      content: { disclaimer: powerSalesPageContent.energyFlow.disclaimer },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 2,
    },
    {
      page_slug: "power-sales",
      section_key: "faq_header",
      eyebrow: powerSalesPageContent.faq.eyebrow,
      heading: powerSalesPageContent.faq.heading,
      heading_accent: powerSalesPageContent.faq.headingAccent,
      description: powerSalesPageContent.faq.description,
      content: {},
      cta_label: powerSalesPageContent.faq.cta.label,
      cta_href: powerSalesPageContent.faq.cta.href,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    // BLOGS
    {
      page_slug: "blogs",
      section_key: "listing_header",
      eyebrow: blogsPageContent.eyebrow,
      heading: blogsPageContent.heading,
      heading_accent: blogsPageContent.headingAccent,
      description: blogsPageContent.description,
      content: {
        readMoreLabel: blogsPageContent.readMoreLabel,
        provisionalNote: blogsPageContent.provisionalNote,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 1,
    },
    // CONTACT
    {
      page_slug: "contact",
      section_key: "overview",
      eyebrow: contactPageContent.overview.eyebrow,
      heading: contactPageContent.overview.heading,
      heading_accent: contactPageContent.overview.headingAccent,
      description: contactPageContent.overview.description,
      content: {
        workingHoursLabel: contactPageContent.overview.workingHoursLabel,
        workingHoursValue: contactPageContent.overview.workingHoursValue,
        socialLabel: contactPageContent.overview.socialLabel,
        formTitle: contactPageContent.overview.formTitle,
        formSubtitle: contactPageContent.overview.formSubtitle,
        submitLabel: contactPageContent.overview.submitLabel,
        manualSendNote: contactPageContent.overview.manualSendNote,
        whatsappUnavailableNote:
          contactPageContent.overview.whatsappUnavailableNote,
        businessCategoryOptions:
          contactPageContent.overview.businessCategoryOptions,
      },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 1,
    },
    {
      page_slug: "contact",
      section_key: "enquiry_focus",
      eyebrow: contactPageContent.enquiryFocus.eyebrow,
      heading: contactPageContent.enquiryFocus.heading,
      heading_accent: contactPageContent.enquiryFocus.headingAccent,
      description: contactPageContent.enquiryFocus.description,
      content: { items: contactPageContent.enquiryFocus.items },
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 2,
    },
    {
      page_slug: "contact",
      section_key: "location",
      eyebrow: contactPageContent.location.eyebrow,
      heading: contactPageContent.location.heading,
      heading_accent: contactPageContent.location.headingAccent,
      description: contactPageContent.location.description,
      content: {
        addressLabel: contactPageContent.location.addressLabel,
        addressPlaceholder: contactPageContent.location.addressPlaceholder,
        hoursLabel: contactPageContent.location.hoursLabel,
        hoursPlaceholder: contactPageContent.location.hoursPlaceholder,
        mapTitle: contactPageContent.location.mapTitle,
        mapDescription: contactPageContent.location.mapDescription,
        mapStatusLabel: contactPageContent.location.mapStatusLabel,
      },
      cta_label: contactPageContent.location.directionsLabel,
      cta_href: contactPageContent.location.directionsHref,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 3,
    },
    {
      page_slug: "contact",
      section_key: "faq_header",
      eyebrow: contactPageContent.faq.eyebrow,
      heading: contactPageContent.faq.heading,
      heading_accent: contactPageContent.faq.headingAccent,
      description: contactPageContent.faq.description,
      content: {},
      cta_label: null,
      cta_href: null,
      secondary_cta_label: null,
      secondary_cta_href: null,
      image_src: null,
      display_order: 4,
    },
  ];
  for (const s of sectionPayloads) {
    sectionKeySchema.parse(s.section_key);
  }

  // Business features (solutions, process_step, benefit, diagram_stage, infrastructure, flow_node, sector)
  interface BusinessFeatureSeed {
    business_slug: string;
    feature_group:
      | "solution"
      | "process_step"
      | "benefit"
      | "diagram_stage"
      | "infrastructure"
      | "flow_node"
      | "sector"
      | "highlight";
    item_number: string | null;
    tag: string | null;
    label: string | null;
    title: string;
    subtitle: string | null;
    description: string;
    highlights: string[];
    icon_name: string | null;
    image_src: string | null;
    display_order: number;
  }

  const featurePayloads: BusinessFeatureSeed[] = [
    // Solar Plant
    ...solarPlantPageContent.solutions.items.map((item, idx) => ({
      business_slug: "solar-plant",
      feature_group: "solution" as const,
      item_number: item.number,
      tag: item.tag,
      label: null,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: item.highlights,
      icon_name: null,
      image_src: item.image.src,
      display_order: idx + 1,
    })),
    ...solarPlantPageContent.process.steps.map((step, idx) => ({
      business_slug: "solar-plant",
      feature_group: "process_step" as const,
      item_number: step.number,
      tag: null,
      label: null,
      title: step.title,
      subtitle: null,
      description: step.description,
      highlights: [],
      icon_name: step.icon,
      image_src: null,
      display_order: idx + 1,
    })),
    ...solarPlantPageContent.benefits.items.map((item, idx) => ({
      business_slug: "solar-plant",
      feature_group: "benefit" as const,
      item_number: item.number,
      tag: null,
      label: null,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: [],
      icon_name: null,
      image_src: null,
      display_order: idx + 1,
    })),
    // Wind Mill
    ...windMillPageContent.howItWorks.stages.map((stage, idx) => ({
      business_slug: "wind-mill",
      feature_group: "diagram_stage" as const,
      item_number: stage.number,
      tag: null,
      label: null,
      title: stage.title,
      subtitle: null,
      description: stage.description,
      highlights: [],
      icon_name: null,
      image_src: null,
      display_order: idx + 1,
    })),
    ...windMillPageContent.infrastructure.items.map((item, idx) => ({
      business_slug: "wind-mill",
      feature_group: "infrastructure" as const,
      item_number: item.number,
      tag: null,
      label: item.label,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: [],
      icon_name: null,
      image_src: item.image.src,
      display_order: idx + 1,
    })),
    ...windMillPageContent.advantages.items.map((item, idx) => ({
      business_slug: "wind-mill",
      feature_group: "benefit" as const,
      item_number: item.number,
      tag: null,
      label: null,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: [],
      icon_name: null,
      image_src: null,
      display_order: idx + 1,
    })),
    // Power Sales
    ...powerSalesPageContent.energyFlow.nodes.map((node, idx) => ({
      business_slug: "power-sales",
      feature_group: "flow_node" as const,
      item_number: node.number,
      tag: null,
      label: null,
      title: node.title,
      subtitle: node.subtitle,
      description: node.description,
      highlights: [],
      icon_name: null,
      image_src: null,
      display_order: idx + 1,
    })),
    ...powerSalesPageContent.whoWeServe.items.map((item, idx) => ({
      business_slug: "power-sales",
      feature_group: "sector" as const,
      item_number: null,
      tag: null,
      label: item.label,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: [],
      icon_name: null,
      image_src: item.image.src,
      display_order: idx + 1,
    })),
    ...powerSalesPageContent.benefits.items.map((item, idx) => ({
      business_slug: "power-sales",
      feature_group: "benefit" as const,
      item_number: item.number,
      tag: null,
      label: null,
      title: item.title,
      subtitle: null,
      description: item.description,
      highlights: [],
      icon_name: null,
      image_src: null,
      display_order: idx + 1,
    })),
    ...powerSalesPageContent.enquiryProcess.steps.map((step, idx) => ({
      business_slug: "power-sales",
      feature_group: "process_step" as const,
      item_number: step.number,
      tag: null,
      label: null,
      title: step.title,
      subtitle: null,
      description: step.description,
      highlights: [],
      icon_name: step.icon,
      image_src: null,
      display_order: idx + 1,
    })),
  ];

  // Projects (all placeholder records stay `draft` + `is_placeholder: true`)
  const projectPayloads = projectsContent.map((p) =>
    projectSchema.parse({
      business_slug: mapBusinessSlugFromCategory(p.category),
      slug: p.slug,
      title: p.title,
      category_label: p.categoryLabel,
      project_status: p.status,
      location: p.location,
      capacity_type: p.capacityType,
      capacity_value: p.capacityValue,
      capacity_unit: p.capacityUnit,
      summary: p.summary,
      href: p.href,
      icon_name: p.icon,
      cover_image_src: p.imageSrc ?? null,
      cover_image_alt: p.imageAlt ?? null,
      is_featured: p.featured,
      display_order: p.order,
      status: "draft" as const,
      is_placeholder: p.isPlaceholder ?? true,
    }),
  );

  // Blog categories (excluding synthetic "All" filter)
  const blogCategoryPayloads = BLOG_CATEGORIES.filter((c) => c !== "All").map(
    (name, idx) => ({
      slug: slugify(name),
      name,
      description: `${name} articles and editorial insights.`,
      display_order: idx + 1,
      is_visible: true,
    }),
  );

  // Blogs (all placeholder articles stay `draft` + `is_placeholder: true`)
  const blogPayloads = blogArticlesContent.map((a) =>
    blogSchema.parse({
      category_slug: slugify(a.category),
      slug: a.slug,
      title: a.title,
      excerpt: a.excerpt,
      content_blocks: a.content,
      reading_time_minutes: a.readingTimeMinutes,
      cover_image_src: a.image.src,
      hero_image_src: a.heroImage?.src ?? null,
      seo_title: `${a.title} | ${siteConfig.name}`,
      seo_description: a.excerpt,
      is_featured: a.featured,
      is_placeholder: a.isPlaceholder,
      status: "draft" as const,
      published_at: `${a.publishedAt}T00:00:00.000Z`,
    }),
  );

  // Reviews (all placeholders — MUST remain `draft`, `is_verified: false`, `is_placeholder: true`)
  const reviewPayloads = googleReviewsContent.reviews.map((r, idx) =>
    reviewSchema.parse({
      reviewer_name: r.reviewerName,
      quote: r.quote,
      rating: null,
      source_label: r.sourceLabel,
      source_url: null,
      display_order: idx + 1,
      is_verified: false,
      is_placeholder: r.isPlaceholder,
      is_visible: true,
      status: "draft" as const,
    }),
  );

  // FAQs across home, businesses, and contact
  const faqPayloads = [
    ...faqSectionContent.items.map((item, idx) => ({
      scope: "home" as const,
      page_slug: "home",
      business_slug: null,
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    })),
    ...solarPlantPageContent.faq.items.map((item, idx) => ({
      scope: "solar-plant" as const,
      page_slug: "solar-plant",
      business_slug: "solar-plant",
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    })),
    ...windMillPageContent.faq.items.map((item, idx) => ({
      scope: "wind-mill" as const,
      page_slug: "wind-mill",
      business_slug: "wind-mill",
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    })),
    ...powerSalesPageContent.faq.items.map((item, idx) => ({
      scope: "power-sales" as const,
      page_slug: "power-sales",
      business_slug: "power-sales",
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    })),
    ...contactPageContent.faq.items.map((item, idx) => ({
      scope: "contact" as const,
      page_slug: "contact",
      business_slug: null,
      question: item.question,
      answer: item.answer,
      display_order: idx + 1,
      is_visible: true,
      status: "draft" as const,
      is_placeholder: true,
    })),
  ].map((f) => faqSchema.parse(f));

  // 3. Apply (or dry-run) insert-only migration in FK dependency order
  const stats: TableStats[] = [];

  // 3a. site_settings (singleton id = 1)
  {
    const { data: existing } = await supabase
      .from("site_settings")
      .select("id")
      .eq("id", 1)
      .maybeSingle();

    const s: TableStats = {
      table: "site_settings",
      planned: 1,
      inserted: 0,
      skipped: 0,
    };
    if (existing) {
      s.skipped = 1;
    } else if (mode === "apply") {
      const { error } = await supabase.from("site_settings").insert({
        ...siteSettingsPayload,
        logo_media_id: getMediaId("/logos/Vijayan D G.png"),
        logo_dark_media_id: getMediaId("/logos/Vijayan D B.png"),
        default_og_media_id: getMediaId("/images/hero-solar-wind-plant.jpg"),
      });
      if (error) throw new Error(`site_settings insert: ${error.message}`);
      s.inserted = 1;
    } else {
      s.inserted = 1;
    }
    stats.push(s);
  }

  // 3b. social_links
  {
    const { data: existingRows, error } = await supabase
      .from("social_links")
      .select("platform");
    if (error) throw new Error(`social_links read: ${error.message}`);
    const existingSet = new Set((existingRows ?? []).map((r) => r.platform));
    const s: TableStats = {
      table: "social_links",
      planned: socialLinksPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const item of socialLinksPayloads) {
      if (existingSet.has(item.platform)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { error: iErr } = await supabase
          .from("social_links")
          .insert(item);
        if (iErr) throw new Error(`social_links insert: ${iErr.message}`);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3c. navigation_items (parent-child hierarchy)
  {
    const { data: existingRows, error } = await supabase
      .from("navigation_items")
      .select("id, location, href, parent_id");
    if (error) throw new Error(`navigation_items read: ${error.message}`);
    const keyOf = (loc: string, href: string, parentId: string | null) =>
      `${loc}|${parentId ?? "root"}|${href}`;
    const existingMap = new Map<string, string>();
    for (const r of existingRows ?? []) {
      existingMap.set(keyOf(r.location, r.href, r.parent_id), r.id);
    }

    const totalNav = primaryNavigation.reduce(
      (sum, item) => sum + 1 + (item.children?.length ?? 0),
      0,
    );
    const s: TableStats = {
      table: "navigation_items",
      planned: totalNav,
      inserted: 0,
      skipped: 0,
    };

    for (let i = 0; i < primaryNavigation.length; i += 1) {
      const item = primaryNavigation[i];
      const topKey = keyOf("header", item.href, null);
      let parentId = existingMap.get(topKey) ?? null;

      if (parentId) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { data: ins, error: iErr } = await supabase
          .from("navigation_items")
          .insert({
            location: "header",
            parent_id: null,
            label: item.label,
            href: item.href,
            description: item.description ?? null,
            icon_name: item.icon ?? null,
            is_external: false,
            is_pending_route: Boolean(item.isPendingRoute),
            is_visible: true,
            display_order: i + 1,
          })
          .select("id")
          .single();
        if (iErr) throw new Error(`navigation_items insert: ${iErr.message}`);
        parentId = ins.id;
        existingMap.set(topKey, ins.id);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }

      for (let j = 0; j < (item.children?.length ?? 0); j += 1) {
        const child = item.children![j];
        const childKey = parentId
          ? keyOf("header", child.href, parentId)
          : null;
        if (childKey && existingMap.has(childKey)) {
          s.skipped += 1;
        } else if (mode === "apply") {
          const { error: cErr } = await supabase
            .from("navigation_items")
            .insert({
              location: "header",
              parent_id: parentId,
              label: child.label,
              href: child.href,
              description: child.description ?? null,
              icon_name: child.icon ?? null,
              is_external: false,
              is_pending_route: Boolean(child.isPendingRoute),
              is_visible: true,
              display_order: j + 1,
            });
          if (cErr)
            throw new Error(`navigation_items child insert: ${cErr.message}`);
          s.inserted += 1;
        } else {
          s.inserted += 1;
        }
      }
    }
    stats.push(s);
  }

  // 3d. pages
  const pageIdBySlug = new Map<string, string>();
  {
    const { data: existingRows, error } = await supabase
      .from("pages")
      .select("id, slug");
    if (error) throw new Error(`pages read: ${error.message}`);
    for (const r of existingRows ?? []) {
      pageIdBySlug.set(r.slug, r.id);
    }

    const s: TableStats = {
      table: "pages",
      planned: pagePayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const p of pagePayloads) {
      if (pageIdBySlug.has(p.slug)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { data: ins, error: iErr } = await supabase
          .from("pages")
          .insert({
            slug: p.slug,
            route_path: p.route_path,
            title: p.title,
            hero_eyebrow: p.hero_eyebrow,
            hero_heading: p.hero_heading,
            hero_heading_accent: p.hero_heading_accent,
            hero_description: p.hero_description,
            hero_image_id: getMediaId(p.hero_image_src),
            breadcrumbs: p.breadcrumbs,
            seo_title: p.seo_title,
            seo_description: p.seo_description,
            canonical_path: p.canonical_path,
            no_index: p.no_index,
            status: p.status,
            is_placeholder: p.is_placeholder,
          })
          .select("id")
          .single();
        if (iErr) throw new Error(`pages insert (${p.slug}): ${iErr.message}`);
        pageIdBySlug.set(p.slug, ins.id);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3e. page_sections
  {
    const { data: existingRows, error } = await supabase
      .from("page_sections")
      .select("page_id, section_key");
    if (error) throw new Error(`page_sections read: ${error.message}`);
    const existingSet = new Set(
      (existingRows ?? []).map((r) => `${r.page_id}|${r.section_key}`),
    );
    const s: TableStats = {
      table: "page_sections",
      planned: sectionPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const sec of sectionPayloads) {
      const pageId = pageIdBySlug.get(sec.page_slug);
      if (pageId && existingSet.has(`${pageId}|${sec.section_key}`)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        if (!pageId) {
          throw new Error(
            `Missing page_id for section ${sec.page_slug}.${sec.section_key}`,
          );
        }
        const { error: iErr } = await supabase.from("page_sections").insert({
          page_id: pageId,
          section_key: sec.section_key,
          eyebrow: sec.eyebrow,
          heading: sec.heading,
          heading_accent: sec.heading_accent,
          description: sec.description,
          content: sec.content as NonNullable<Json>,
          cta_label: sec.cta_label,
          cta_href: sec.cta_href,
          secondary_cta_label: sec.secondary_cta_label,
          secondary_cta_href: sec.secondary_cta_href,
          image_id: getMediaId(sec.image_src),
          is_visible: true,
          display_order: sec.display_order,
          status: "draft",
          is_placeholder: true,
        });
        if (iErr) {
          throw new Error(
            `page_sections insert (${sec.page_slug}.${sec.section_key}): ${iErr.message}`,
          );
        }
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3f. businesses
  const businessIdBySlug = new Map<string, string>();
  {
    const { data: existingRows, error } = await supabase
      .from("businesses")
      .select("id, slug");
    if (error) throw new Error(`businesses read: ${error.message}`);
    for (const r of existingRows ?? []) {
      businessIdBySlug.set(r.slug, r.id);
    }
    const s: TableStats = {
      table: "businesses",
      planned: businessPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const b of businessPayloads) {
      if (businessIdBySlug.has(b.slug)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { data: ins, error: iErr } = await supabase
          .from("businesses")
          .insert({
            slug: b.slug,
            page_slug: b.page_slug,
            title: b.title,
            short_title: b.short_title,
            category_label: b.category_label,
            summary: b.summary,
            description: b.description,
            icon_name: b.icon_name,
            image_id: getMediaId(b.image_src),
            cta_label: b.cta_label,
            cta_href: b.cta_href,
            display_order: b.display_order,
            is_visible: b.is_visible,
            status: b.status,
            is_placeholder: b.is_placeholder,
          })
          .select("id")
          .single();
        if (iErr)
          throw new Error(`businesses insert (${b.slug}): ${iErr.message}`);
        businessIdBySlug.set(b.slug, ins.id);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3g. business_features
  {
    const { data: existingRows, error } = await supabase
      .from("business_features")
      .select("business_id, feature_group, title");
    if (error) throw new Error(`business_features read: ${error.message}`);
    const existingSet = new Set(
      (existingRows ?? []).map(
        (r) => `${r.business_id}|${r.feature_group}|${r.title}`,
      ),
    );
    const s: TableStats = {
      table: "business_features",
      planned: featurePayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const f of featurePayloads) {
      const bizId = businessIdBySlug.get(f.business_slug);
      if (bizId && existingSet.has(`${bizId}|${f.feature_group}|${f.title}`)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        if (!bizId) {
          throw new Error(
            `Missing business_id for feature ${f.business_slug}/${f.title}`,
          );
        }
        const { error: iErr } = await supabase
          .from("business_features")
          .insert({
            business_id: bizId,
            feature_group: f.feature_group,
            item_number: f.item_number,
            tag: f.tag,
            label: f.label,
            title: f.title,
            subtitle: f.subtitle,
            description: f.description,
            highlights: f.highlights,
            icon_name: f.icon_name,
            image_id: getMediaId(f.image_src),
            display_order: f.display_order,
            is_visible: true,
            status: "draft",
          });
        if (iErr) {
          throw new Error(
            `business_features insert (${f.title}): ${iErr.message}`,
          );
        }
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3h. projects & project_images
  const projectIdBySlug = new Map<string, string>();
  {
    const { data: existingRows, error } = await supabase
      .from("projects")
      .select("id, slug");
    if (error) throw new Error(`projects read: ${error.message}`);
    for (const r of existingRows ?? []) {
      projectIdBySlug.set(r.slug, r.id);
    }
    const s: TableStats = {
      table: "projects",
      planned: projectPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const p of projectPayloads) {
      if (projectIdBySlug.has(p.slug)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const bizId = businessIdBySlug.get(p.business_slug);
        if (!bizId) {
          throw new Error(`Missing business_id for project ${p.slug}`);
        }
        const { data: ins, error: iErr } = await supabase
          .from("projects")
          .insert({
            business_id: bizId,
            slug: p.slug,
            title: p.title,
            category_label: p.category_label,
            project_status: p.project_status,
            location: p.location,
            capacity_type: p.capacity_type,
            capacity_value: p.capacity_value,
            capacity_unit: p.capacity_unit,
            summary: p.summary,
            href: p.href,
            icon_name: p.icon_name,
            cover_image_id: getMediaId(p.cover_image_src),
            is_featured: p.is_featured,
            display_order: p.display_order,
            status: p.status,
            is_placeholder: p.is_placeholder,
          })
          .select("id")
          .single();
        if (iErr)
          throw new Error(`projects insert (${p.slug}): ${iErr.message}`);
        projectIdBySlug.set(p.slug, ins.id);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  {
    const { data: existingRows, error } = await supabase
      .from("project_images")
      .select("project_id, media_asset_id");
    if (error) throw new Error(`project_images read: ${error.message}`);
    const existingSet = new Set(
      (existingRows ?? []).map((r) => `${r.project_id}|${r.media_asset_id}`),
    );
    const s: TableStats = {
      table: "project_images",
      planned: projectPayloads.filter((p) => p.cover_image_src).length,
      inserted: 0,
      skipped: 0,
    };
    for (const p of projectPayloads) {
      if (!p.cover_image_src) continue;
      const projectId = projectIdBySlug.get(p.slug);
      const mediaId = getMediaId(p.cover_image_src);
      if (projectId && mediaId && existingSet.has(`${projectId}|${mediaId}`)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        if (!projectId || !mediaId) {
          throw new Error(
            `Missing projectId or mediaId for project_images (${p.slug})`,
          );
        }
        const { error: iErr } = await supabase.from("project_images").insert({
          project_id: projectId,
          media_asset_id: mediaId,
          alt_text_override: p.cover_image_alt,
          caption: null,
          is_cover: true,
          display_order: 1,
        });
        if (iErr)
          throw new Error(`project_images insert (${p.slug}): ${iErr.message}`);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3i. blog_categories
  const categoryIdBySlug = new Map<string, string>();
  {
    const { data: existingRows, error } = await supabase
      .from("blog_categories")
      .select("id, slug");
    if (error) throw new Error(`blog_categories read: ${error.message}`);
    for (const r of existingRows ?? []) {
      categoryIdBySlug.set(r.slug, r.id);
    }
    const s: TableStats = {
      table: "blog_categories",
      planned: blogCategoryPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const c of blogCategoryPayloads) {
      if (categoryIdBySlug.has(c.slug)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { data: ins, error: iErr } = await supabase
          .from("blog_categories")
          .insert(c)
          .select("id")
          .single();
        if (iErr)
          throw new Error(
            `blog_categories insert (${c.slug}): ${iErr.message}`,
          );
        categoryIdBySlug.set(c.slug, ins.id);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3j. blogs
  {
    const { data: existingRows, error } = await supabase
      .from("blogs")
      .select("slug");
    if (error) throw new Error(`blogs read: ${error.message}`);
    const existingSet = new Set((existingRows ?? []).map((r) => r.slug));
    const s: TableStats = {
      table: "blogs",
      planned: blogPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const b of blogPayloads) {
      if (existingSet.has(b.slug)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const catId = categoryIdBySlug.get(b.category_slug);
        if (!catId) {
          throw new Error(`Missing category_id for blog ${b.slug}`);
        }
        const { error: iErr } = await supabase.from("blogs").insert({
          category_id: catId,
          slug: b.slug,
          title: b.title,
          excerpt: b.excerpt,
          content_blocks: b.content_blocks as NonNullable<Json>,
          reading_time_minutes: b.reading_time_minutes,
          cover_image_id: getMediaId(b.cover_image_src),
          hero_image_id: getMediaId(b.hero_image_src),
          seo_title: b.seo_title,
          seo_description: b.seo_description,
          is_featured: b.is_featured,
          is_placeholder: b.is_placeholder,
          status: b.status,
          published_at: b.published_at,
        });
        if (iErr) throw new Error(`blogs insert (${b.slug}): ${iErr.message}`);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3k. reviews
  {
    const { data: existingRows, error } = await supabase
      .from("reviews")
      .select("reviewer_name, quote");
    if (error) throw new Error(`reviews read: ${error.message}`);
    const existingSet = new Set(
      (existingRows ?? []).map((r) => `${r.reviewer_name}|${r.quote}`),
    );
    const s: TableStats = {
      table: "reviews",
      planned: reviewPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const r of reviewPayloads) {
      if (existingSet.has(`${r.reviewer_name}|${r.quote}`)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { error: iErr } = await supabase.from("reviews").insert(r);
        if (iErr) throw new Error(`reviews insert: ${iErr.message}`);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  // 3l. faqs
  {
    const { data: existingRows, error } = await supabase
      .from("faqs")
      .select("scope, question");
    if (error) throw new Error(`faqs read: ${error.message}`);
    const existingSet = new Set(
      (existingRows ?? []).map((r) => `${r.scope}|${r.question}`),
    );
    const s: TableStats = {
      table: "faqs",
      planned: faqPayloads.length,
      inserted: 0,
      skipped: 0,
    };
    for (const f of faqPayloads) {
      if (existingSet.has(`${f.scope}|${f.question}`)) {
        s.skipped += 1;
      } else if (mode === "apply") {
        const { error: iErr } = await supabase.from("faqs").insert({
          scope: f.scope,
          page_id: f.page_slug ? (pageIdBySlug.get(f.page_slug) ?? null) : null,
          business_id: f.business_slug
            ? (businessIdBySlug.get(f.business_slug) ?? null)
            : null,
          question: f.question,
          answer: f.answer,
          display_order: f.display_order,
          is_visible: f.is_visible,
          status: f.status,
          is_placeholder: f.is_placeholder,
        });
        if (iErr) throw new Error(`faqs insert (${f.scope}): ${iErr.message}`);
        s.inserted += 1;
      } else {
        s.inserted += 1;
      }
    }
    stats.push(s);
  }

  console.log(
    `\n[Database Seed — ${mode === "apply" ? "APPLIED" : "DRY RUN"}]`,
  );
  console.log("  Table               Planned  Insert  Skip");
  for (const s of stats) {
    console.log(
      `  ${s.table.padEnd(20)} ${String(s.planned).padStart(7)} ${String(s.inserted).padStart(7)} ${String(s.skipped).padStart(5)}`,
    );
  }

  if (mode === "apply") {
    await verifyMigration(url, supabase);
  }
}

main().catch((err) => {
  console.error(
    "\nMigration failed:",
    err instanceof Error ? err.message : err,
  );
  process.exit(1);
});
