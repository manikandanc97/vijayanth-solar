import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database";

const BUCKET_ID = "public-media";
const MAX_PUBLIC_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB bucket limit
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export interface LocalMediaSpec {
  localSrc: string;
  storagePath: string;
  altText: string;
  caption?: string;
  isIllustrative: boolean;
}

export interface PreparedMediaAsset extends LocalMediaSpec {
  absolutePath: string;
  fileName: string;
  mimeType: string;
  byteSize: number;
  width: number | null;
  height: number | null;
  sha256: string;
  duplicateOfStoragePath: string | null;
}

export interface MediaMigrationReport {
  discovered: number;
  uniqueAssets: number;
  duplicatesDetected: Array<{ localSrc: string; reuses: string }>;
  plannedUploads: string[];
  uploaded: string[];
  skippedStorage: string[];
  insertedRows: string[];
  skippedRows: string[];
  validationErrors: string[];
  idByLocalSrc: Map<string, string>;
}

/**
 * Approved public content images to migrate from `public/`.
 * Excludes Next.js starter SVGs (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`, `window.svg`).
 * Local files are preserved untouched until dynamic website integration is verified.
 */
export const PUBLIC_MEDIA_MANIFEST: LocalMediaSpec[] = [
  {
    localSrc: "/images/hero-solar-wind-plant.jpg",
    storagePath: "images/hero-solar-wind-plant.jpg",
    altText:
      "Utility-scale solar photovoltaic plant and wind turbines across a sunlit landscape",
    caption: "Illustrative renewable energy hero photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/about-engineers-planning.jpg",
    storagePath: "images/about-engineers-planning.jpg",
    altText: "Renewable energy engineers reviewing solar plant plans on site",
    caption: "Illustrative solar planning photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/about-engineers-inspecting.jpg",
    storagePath: "images/about-engineers-inspecting.jpg",
    altText: "Engineers inspecting utility-scale photovoltaic solar panels",
    caption: "Illustrative solar inspection photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/about-wind-transmission.jpg",
    storagePath: "images/about-wind-transmission.jpg",
    altText: "Utility-scale wind turbines and clean power transmission lines",
    caption: "Illustrative wind transmission photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/business-solar-plant.jpg",
    storagePath: "images/business-solar-plant.jpg",
    altText:
      "Aerial view of a large-scale utility photovoltaic solar power plant in an Indian landscape",
    caption: "Illustrative solar plant photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/business-wind-mill.jpg",
    storagePath: "images/business-wind-mill.jpg",
    altText:
      "Wind turbines across open sunlit plains and hills inspired by the Coimbatore region of Tamil Nadu",
    caption: "Illustrative wind energy photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/business-power-sales.jpg",
    storagePath: "images/business-power-sales.jpg",
    altText:
      "High-voltage electrical substation and power transmission infrastructure at golden hour",
    caption: "Illustrative power sales and grid photography",
    isIllustrative: true,
  },
  {
    localSrc: "/images/why-choose-us-engineers.jpg",
    storagePath: "images/why-choose-us-engineers.jpg",
    altText:
      "Renewable energy engineers inspecting a large-scale photovoltaic solar power plant in natural morning sunlight",
    caption: "Illustrative engineering inspection photography",
    isIllustrative: true,
  },
  {
    localSrc: "/logos/Vijayan D G.png",
    storagePath: "logos/vijayan-d-g.png",
    altText: "Vidhyan Cosmic Powers brand logo for light backgrounds",
    caption: "Primary light-background logo",
    isIllustrative: false,
  },
  {
    localSrc: "/logos/Vijayan D B.png",
    storagePath: "logos/vijayan-d-b.png",
    altText: "Vidhyan Cosmic Powers brand logo for dark backgrounds",
    caption: "Dark-background footer logo",
    isIllustrative: false,
  },
];

function detectMimeType(buffer: Buffer): string | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "image/jpeg";
  }
  if (
    buffer.length >= 8 &&
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return "image/png";
  }
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }
  return null;
}

function readPngDimensions(
  buffer: Buffer,
): { width: number; height: number } | null {
  if (buffer.length < 24) return null;
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  if (width > 0 && height > 0) return { width, height };
  return null;
}

function readJpegDimensions(
  buffer: Buffer,
): { width: number; height: number } | null {
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    offset += 2;
    if (marker === 0xd8 || marker === 0xd9) continue;
    const segmentLength = buffer.readUInt16BE(offset);
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      const height = buffer.readUInt16BE(offset + 3);
      const width = buffer.readUInt16BE(offset + 5);
      if (width > 0 && height > 0) return { width, height };
      return null;
    }
    offset += segmentLength;
  }
  return null;
}

function getDimensions(
  buffer: Buffer,
  mimeType: string,
): { width: number | null; height: number | null } {
  if (mimeType === "image/png") {
    return readPngDimensions(buffer) ?? { width: null, height: null };
  }
  if (mimeType === "image/jpeg") {
    return readJpegDimensions(buffer) ?? { width: null, height: null };
  }
  return { width: null, height: null };
}

export function prepareLocalMedia(repoRoot: string): {
  assets: PreparedMediaAsset[];
  errors: string[];
} {
  const assets: PreparedMediaAsset[] = [];
  const errors: string[] = [];
  const firstByHash = new Map<string, string>();

  for (const spec of PUBLIC_MEDIA_MANIFEST) {
    const relativePath = spec.localSrc.replace(/^\/+/, "");
    const absolutePath = path.join(repoRoot, "public", relativePath);

    if (!fs.existsSync(absolutePath)) {
      errors.push(`Missing local media file: ${spec.localSrc}`);
      continue;
    }

    const buffer = fs.readFileSync(absolutePath);
    const byteSize = buffer.byteLength;
    if (byteSize === 0 || byteSize > MAX_PUBLIC_MEDIA_BYTES) {
      errors.push(
        `Invalid size for ${spec.localSrc}: ${byteSize} bytes (max ${MAX_PUBLIC_MEDIA_BYTES})`,
      );
      continue;
    }

    const mimeType = detectMimeType(buffer);
    if (!mimeType || !ALLOWED_MIME_TYPES.has(mimeType)) {
      errors.push(
        `Unsupported MIME type for ${spec.localSrc}: ${mimeType ?? "unknown"}`,
      );
      continue;
    }

    const sha256 = crypto.createHash("sha256").update(buffer).digest("hex");
    const duplicateOf = firstByHash.get(sha256) ?? null;
    if (!duplicateOf) {
      firstByHash.set(sha256, spec.storagePath);
    }

    const { width, height } = getDimensions(buffer, mimeType);
    assets.push({
      ...spec,
      absolutePath,
      fileName: path.basename(spec.storagePath),
      mimeType,
      byteSize,
      width,
      height,
      sha256,
      duplicateOfStoragePath: duplicateOf,
    });
  }

  return { assets, errors };
}

async function listBucketPaths(
  supabase: SupabaseClient<Database>,
  prefix: string,
): Promise<Set<string>> {
  const paths = new Set<string>();
  const { data, error } = await supabase.storage
    .from(BUCKET_ID)
    .list(prefix, { limit: 200 });

  if (error) {
    throw new Error(
      `Failed to list storage prefix "${prefix}": ${error.message}`,
    );
  }

  for (const item of data ?? []) {
    if (!item.name) continue;
    paths.add(prefix ? `${prefix}/${item.name}` : item.name);
  }
  return paths;
}

export async function migratePublicMedia(
  supabase: SupabaseClient<Database>,
  repoRoot: string,
  mode: "dry-run" | "apply",
): Promise<MediaMigrationReport> {
  const { assets, errors } = prepareLocalMedia(repoRoot);
  const report: MediaMigrationReport = {
    discovered: assets.length,
    uniqueAssets: assets.filter((a) => !a.duplicateOfStoragePath).length,
    duplicatesDetected: assets
      .filter((a) => a.duplicateOfStoragePath)
      .map((a) => ({
        localSrc: a.localSrc,
        reuses: a.duplicateOfStoragePath!,
      })),
    plannedUploads: [],
    uploaded: [],
    skippedStorage: [],
    insertedRows: [],
    skippedRows: [],
    validationErrors: errors,
    idByLocalSrc: new Map(),
  };

  if (errors.length > 0) {
    return report;
  }

  const [existingImages, existingLogos, existingRowsRes] = await Promise.all([
    listBucketPaths(supabase, "images"),
    listBucketPaths(supabase, "logos"),
    supabase
      .from("media_assets")
      .select("id, bucket_id, storage_path")
      .eq("bucket_id", BUCKET_ID),
  ]);

  if (existingRowsRes.error) {
    throw new Error(
      `Failed to inspect media_assets: ${existingRowsRes.error.message}`,
    );
  }

  const existingStorage = new Set<string>([
    ...existingImages,
    ...existingLogos,
  ]);
  const existingRowIdByPath = new Map<string, string>();
  for (const row of existingRowsRes.data ?? []) {
    existingRowIdByPath.set(row.storage_path, row.id);
  }

  const canonicalIdByStoragePath = new Map<string, string>();

  for (const asset of assets) {
    if (asset.duplicateOfStoragePath) {
      continue;
    }

    const existsInStorage = existingStorage.has(asset.storagePath);
    if (existsInStorage) {
      report.skippedStorage.push(asset.storagePath);
    } else {
      report.plannedUploads.push(asset.storagePath);
      if (mode === "apply") {
        const buffer = fs.readFileSync(asset.absolutePath);
        const { error: uploadErr } = await supabase.storage
          .from(BUCKET_ID)
          .upload(asset.storagePath, buffer, {
            contentType: asset.mimeType,
            upsert: false,
            cacheControl: "31536000",
          });
        if (uploadErr) {
          throw new Error(
            `Failed to upload ${asset.storagePath}: ${uploadErr.message}`,
          );
        }
        report.uploaded.push(asset.storagePath);
      }
    }

    const existingId = existingRowIdByPath.get(asset.storagePath);
    if (existingId) {
      report.skippedRows.push(asset.storagePath);
      canonicalIdByStoragePath.set(asset.storagePath, existingId);
      report.idByLocalSrc.set(asset.localSrc, existingId);
    } else if (mode === "apply") {
      const { data: pubData } = supabase.storage
        .from(BUCKET_ID)
        .getPublicUrl(asset.storagePath);

      const { data: inserted, error: insertErr } = await supabase
        .from("media_assets")
        .insert({
          bucket_id: BUCKET_ID,
          storage_path: asset.storagePath,
          public_url: pubData.publicUrl,
          file_name: asset.fileName,
          alt_text: asset.altText,
          caption: asset.caption ?? null,
          mime_type: asset.mimeType,
          byte_size: asset.byteSize,
          width: asset.width,
          height: asset.height,
          is_public: true,
          is_illustrative: asset.isIllustrative,
        })
        .select("id")
        .single();

      if (insertErr) {
        throw new Error(
          `Failed to insert media_assets row for ${asset.storagePath}: ${insertErr.message}`,
        );
      }
      report.insertedRows.push(asset.storagePath);
      canonicalIdByStoragePath.set(asset.storagePath, inserted.id);
      report.idByLocalSrc.set(asset.localSrc, inserted.id);
    } else {
      report.insertedRows.push(asset.storagePath);
    }
  }

  for (const asset of assets) {
    if (!asset.duplicateOfStoragePath) continue;
    const canonicalId = canonicalIdByStoragePath.get(
      asset.duplicateOfStoragePath,
    );
    if (canonicalId) {
      report.idByLocalSrc.set(asset.localSrc, canonicalId);
    }
  }

  return report;
}
