import type { TypedSupabaseClient } from "@/lib/api";
import type { AdminListResult } from "@/services/admin-service.types";
import type { Tables } from "@/types/database";

export type MediaAssetRow = Tables<"media_assets">;

export interface MediaUsageReference {
  entity:
    | "site_settings"
    | "pages"
    | "page_sections"
    | "businesses"
    | "business_features"
    | "projects"
    | "project_images"
    | "blogs";
  field: string;
  recordId: string;
  label: string;
  source: "relational" | "jsonb";
}

export interface MediaAssetWithUsage extends MediaAssetRow {
  usageCount: number;
  usages: MediaUsageReference[];
}

export interface MediaListSummary {
  total: number;
  used: number;
  unused: number;
  illustrative: number;
  totalBytes: number;
}

export interface MediaListResult extends AdminListResult<MediaAssetWithUsage> {
  summary: MediaListSummary;
}

export const MEDIA_SELECT =
  "id, bucket_id, storage_path, public_url, file_name, alt_text, caption, mime_type, byte_size, width, height, is_public, is_illustrative, uploaded_by, created_at, updated_at";

export const APPROVED_MIME_FILTER = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
];

function collectJsonStrings(value: unknown, out: string[]): void {
  if (typeof value === "string") {
    out.push(value);
    return;
  }
  if (Array.isArray(value)) {
    for (const item of value) {
      collectJsonStrings(item, out);
    }
    return;
  }
  if (value && typeof value === "object") {
    for (const entry of Object.values(value)) {
      collectJsonStrings(entry, out);
    }
  }
}

export async function buildMediaUsageMap(
  supabase: TypedSupabaseClient,
  assets: readonly Pick<MediaAssetRow, "id" | "storage_path" | "public_url">[],
): Promise<Map<string, MediaUsageReference[]>> {
  const usageMap = new Map<string, MediaUsageReference[]>();
  if (assets.length === 0) {
    return usageMap;
  }

  for (const asset of assets) {
    usageMap.set(asset.id, []);
  }

  const pushUsage = (
    mediaId: string | null | undefined,
    ref: MediaUsageReference,
  ) => {
    if (!mediaId) return;
    const list = usageMap.get(mediaId);
    if (!list) return;
    const exists = list.some(
      (item) =>
        item.entity === ref.entity &&
        item.recordId === ref.recordId &&
        item.field === ref.field,
    );
    if (!exists) {
      list.push(ref);
    }
  };

  const [
    settingsRes,
    pagesRes,
    sectionsRes,
    businessesRes,
    featuresRes,
    projectsRes,
    projectImagesRes,
    blogsRes,
  ] = await Promise.all([
    supabase
      .from("site_settings")
      .select("id, logo_media_id, logo_dark_media_id, default_og_media_id"),
    supabase
      .from("pages")
      .select("id, title, slug, hero_image_id, og_image_id"),
    supabase
      .from("page_sections")
      .select("id, page_id, section_key, heading, image_id, content"),
    supabase.from("businesses").select("id, title, slug, image_id"),
    supabase
      .from("business_features")
      .select("id, business_id, title, image_id"),
    supabase.from("projects").select("id, title, slug, cover_image_id"),
    supabase
      .from("project_images")
      .select("id, project_id, media_asset_id, alt_text_override"),
    supabase
      .from("blogs")
      .select("id, title, slug, cover_image_id, hero_image_id, content_blocks"),
  ]);

  if (settingsRes.data) {
    for (const row of settingsRes.data) {
      pushUsage(row.logo_media_id, {
        entity: "site_settings",
        field: "logo_media_id",
        recordId: String(row.id),
        label: "Site Settings — Light Logo",
        source: "relational",
      });
      pushUsage(row.logo_dark_media_id, {
        entity: "site_settings",
        field: "logo_dark_media_id",
        recordId: String(row.id),
        label: "Site Settings — Dark Logo",
        source: "relational",
      });
      pushUsage(row.default_og_media_id, {
        entity: "site_settings",
        field: "default_og_media_id",
        recordId: String(row.id),
        label: "Site Settings — Default OG Image",
        source: "relational",
      });
    }
  }

  if (pagesRes.data) {
    for (const row of pagesRes.data) {
      pushUsage(row.hero_image_id, {
        entity: "pages",
        field: "hero_image_id",
        recordId: row.id,
        label: `Page: ${row.title} (Hero)`,
        source: "relational",
      });
      pushUsage(row.og_image_id, {
        entity: "pages",
        field: "og_image_id",
        recordId: row.id,
        label: `Page: ${row.title} (OG Image)`,
        source: "relational",
      });
    }
  }

  if (sectionsRes.data) {
    for (const row of sectionsRes.data) {
      const sectionLabel = `Section: ${row.heading || row.section_key}`;
      pushUsage(row.image_id, {
        entity: "page_sections",
        field: "image_id",
        recordId: row.id,
        label: sectionLabel,
        source: "relational",
      });

      if (row.content) {
        const strings: string[] = [];
        collectJsonStrings(row.content, strings);
        if (strings.length > 0) {
          const joined = strings.join("\n");
          for (const asset of assets) {
            if (
              joined.includes(asset.id) ||
              (asset.storage_path && joined.includes(asset.storage_path)) ||
              (asset.public_url && joined.includes(asset.public_url))
            ) {
              pushUsage(asset.id, {
                entity: "page_sections",
                field: "content",
                recordId: row.id,
                label: `${sectionLabel} (Structured Content)`,
                source: "jsonb",
              });
            }
          }
        }
      }
    }
  }

  if (businessesRes.data) {
    for (const row of businessesRes.data) {
      pushUsage(row.image_id, {
        entity: "businesses",
        field: "image_id",
        recordId: row.id,
        label: `Business: ${row.title}`,
        source: "relational",
      });
    }
  }

  if (featuresRes.data) {
    for (const row of featuresRes.data) {
      pushUsage(row.image_id, {
        entity: "business_features",
        field: "image_id",
        recordId: row.id,
        label: `Business Feature: ${row.title}`,
        source: "relational",
      });
    }
  }

  if (projectsRes.data) {
    for (const row of projectsRes.data) {
      pushUsage(row.cover_image_id, {
        entity: "projects",
        field: "cover_image_id",
        recordId: row.id,
        label: `Project: ${row.title} (Cover)`,
        source: "relational",
      });
    }
  }

  if (projectImagesRes.data) {
    const projectTitleById = new Map(
      (projectsRes.data ?? []).map((p) => [p.id, p.title]),
    );
    for (const row of projectImagesRes.data) {
      const title = projectTitleById.get(row.project_id) ?? "Project";
      pushUsage(row.media_asset_id, {
        entity: "project_images",
        field: "media_asset_id",
        recordId: row.id,
        label: `Project Gallery: ${title}`,
        source: "relational",
      });
    }
  }

  if (blogsRes.data) {
    for (const row of blogsRes.data) {
      pushUsage(row.cover_image_id, {
        entity: "blogs",
        field: "cover_image_id",
        recordId: row.id,
        label: `Blog: ${row.title} (Cover)`,
        source: "relational",
      });
      pushUsage(row.hero_image_id, {
        entity: "blogs",
        field: "hero_image_id",
        recordId: row.id,
        label: `Blog: ${row.title} (Hero)`,
        source: "relational",
      });

      if (row.content_blocks) {
        const strings: string[] = [];
        collectJsonStrings(row.content_blocks, strings);
        if (strings.length > 0) {
          const joined = strings.join("\n");
          for (const asset of assets) {
            if (
              joined.includes(asset.id) ||
              (asset.storage_path && joined.includes(asset.storage_path)) ||
              (asset.public_url && joined.includes(asset.public_url))
            ) {
              pushUsage(asset.id, {
                entity: "blogs",
                field: "content_blocks",
                recordId: row.id,
                label: `Blog: ${row.title} (Content Block)`,
                source: "jsonb",
              });
            }
          }
        }
      }
    }
  }

  return usageMap;
}
