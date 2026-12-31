import crypto from "node:crypto";

export const PUBLIC_MEDIA_BUCKET = "public-media";
export const MAX_PUBLIC_MEDIA_BYTES = 10 * 1024 * 1024; // 10 MB

export const APPROVED_RASTER_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;

export type ApprovedRasterMimeType =
  (typeof APPROVED_RASTER_MIME_TYPES)[number];

const MIME_SET = new Set<string>(APPROVED_RASTER_MIME_TYPES);

const MIME_TO_EXT: Record<ApprovedRasterMimeType, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
};

const EXT_TO_MIME: Record<string, ApprovedRasterMimeType> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  avif: "image/avif",
};

export interface ValidatedRasterImage {
  buffer: Buffer;
  fileName: string;
  sanitizedBaseName: string;
  extension: string;
  mimeType: ApprovedRasterMimeType;
  byteSize: number;
  width: number | null;
  height: number | null;
  sha256: string;
}

export interface MediaValidationFailure {
  ok: false;
  message: string;
}

export interface MediaValidationSuccess {
  ok: true;
  image: ValidatedRasterImage;
}

export type MediaValidationResult =
  MediaValidationSuccess | MediaValidationFailure;

/**
 * Checks leading bytes for executable, script, archive, or markup signatures
 * that must never be stored in the public-media bucket.
 */
function hasDisallowedSignature(buffer: Buffer): boolean {
  if (buffer.length >= 2) {
    // PE/MZ executable (Windows .exe/.dll)
    if (buffer[0] === 0x4d && buffer[1] === 0x5a) return true;
    // Shebang script (#!)
    if (buffer[0] === 0x23 && buffer[1] === 0x21) return true;
  }

  if (buffer.length >= 4) {
    // ELF binary
    if (
      buffer[0] === 0x7f &&
      buffer[1] === 0x45 &&
      buffer[2] === 0x4c &&
      buffer[3] === 0x46
    ) {
      return true;
    }
    // PDF document
    if (buffer.subarray(0, 4).toString("ascii") === "%PDF") return true;
    // ZIP / Office / JAR
    if (
      buffer[0] === 0x50 &&
      buffer[1] === 0x4b &&
      (buffer[2] === 0x03 || buffer[2] === 0x05)
    ) {
      return true;
    }
  }

  // Inspect first 512 bytes for SVG / XML / HTML text payloads
  const head = buffer
    .subarray(0, Math.min(512, buffer.length))
    .toString("utf8")
    .trimStart()
    .toLowerCase();

  if (
    head.startsWith("<svg") ||
    head.startsWith("<?xml") ||
    head.startsWith("<!doctype html") ||
    head.startsWith("<html") ||
    head.startsWith("<script") ||
    head.includes("<svg ") ||
    head.includes("<script>")
  ) {
    return true;
  }

  return false;
}

/**
 * Detects approved raster image MIME type solely from binary magic bytes.
 */
export function detectRasterMimeType(
  buffer: Buffer,
): ApprovedRasterMimeType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return "image/png";
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  // AVIF: ISO BMFF box with `ftyp` and compatible brand `avif` or `avis`
  if (buffer.subarray(4, 8).toString("ascii") === "ftyp") {
    const boxSize = Math.min(buffer.readUInt32BE(0), buffer.length, 64);
    const brands = buffer.subarray(8, boxSize).toString("ascii").toLowerCase();
    if (brands.includes("avif") || brands.includes("avis")) {
      return "image/avif";
    }
  }

  return null;
}

function readPngDimensions(
  buffer: Buffer,
): { width: number; height: number } | null {
  if (buffer.length < 24) return null;
  const width = buffer.readUInt32BE(16);
  const height = buffer.readUInt32BE(20);
  return width > 0 && height > 0 ? { width, height } : null;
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
    if (offset + 2 > buffer.length) return null;
    const segmentLength = buffer.readUInt16BE(offset);
    if (segmentLength < 2 || offset + segmentLength > buffer.length) {
      return null;
    }
    if (
      marker >= 0xc0 &&
      marker <= 0xcf &&
      marker !== 0xc4 &&
      marker !== 0xc8 &&
      marker !== 0xcc
    ) {
      const height = buffer.readUInt16BE(offset + 3);
      const width = buffer.readUInt16BE(offset + 5);
      return width > 0 && height > 0 ? { width, height } : null;
    }
    offset += segmentLength;
  }
  return null;
}

function readWebpDimensions(
  buffer: Buffer,
): { width: number; height: number } | null {
  if (buffer.length < 30) return null;
  const chunkHeader = buffer.subarray(12, 16).toString("ascii");

  if (chunkHeader === "VP8X" && buffer.length >= 30) {
    const width = 1 + buffer.readUIntLE(24, 3);
    const height = 1 + buffer.readUIntLE(27, 3);
    return width > 0 && height > 0 ? { width, height } : null;
  }

  if (chunkHeader === "VP8L" && buffer.length >= 25 && buffer[20] === 0x2f) {
    const bits = buffer.readUInt32LE(21);
    const width = (bits & 0x3fff) + 1;
    const height = ((bits >> 14) & 0x3fff) + 1;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  if (chunkHeader === "VP8 " && buffer.length >= 30) {
    const startCode =
      buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a;
    if (!startCode) return null;
    const width = buffer.readUInt16LE(26) & 0x3fff;
    const height = buffer.readUInt16LE(28) & 0x3fff;
    return width > 0 && height > 0 ? { width, height } : null;
  }

  return null;
}

export function readImageDimensions(
  buffer: Buffer,
  mimeType: ApprovedRasterMimeType,
): { width: number | null; height: number | null } {
  if (mimeType === "image/png") {
    return readPngDimensions(buffer) ?? { width: null, height: null };
  }
  if (mimeType === "image/jpeg") {
    return readJpegDimensions(buffer) ?? { width: null, height: null };
  }
  if (mimeType === "image/webp") {
    return readWebpDimensions(buffer) ?? { width: null, height: null };
  }
  return { width: null, height: null };
}

export function sanitizeBaseFileName(rawFileName: string): string {
  const withoutPath = rawFileName.replaceAll("\\", "/").split("/").pop() ?? "";
  const withoutExt = withoutPath.replace(/\.[^.]+$/, "");
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);

  return slug || "image";
}

export function buildUniqueStoragePath(
  sanitizedBaseName: string,
  extension: string,
): string {
  const now = new Date();
  const year = String(now.getUTCFullYear());
  const month = String(now.getUTCMonth() + 1).padStart(2, "0");
  const token = crypto.randomBytes(6).toString("hex");
  return `uploads/${year}/${month}/${sanitizedBaseName}-${token}.${extension}`;
}

export function computeBufferSha256(buffer: Buffer): string {
  return crypto.createHash("sha256").update(buffer).digest("hex");
}

/**
 * Validates an uploaded File object: size limit, disallowed signatures,
 * binary magic bytes, declared MIME agreement, dimensions, and SHA-256 hash.
 */
export async function validateRasterUpload(
  file: File,
): Promise<MediaValidationResult> {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, message: "No valid image file was provided." };
  }

  if (file.size <= 0) {
    return { ok: false, message: "The uploaded file is empty." };
  }

  if (file.size > MAX_PUBLIC_MEDIA_BYTES) {
    return {
      ok: false,
      message: "File exceeds the 10 MB maximum upload limit.",
    };
  }

  const rawName = (file.name || "image").trim();
  const lowerExt = rawName.includes(".")
    ? (rawName.split(".").pop()?.toLowerCase() ?? "")
    : "";

  if (lowerExt === "svg" || lowerExt === "svgz") {
    return {
      ok: false,
      message:
        "SVG uploads are not allowed for security reasons. Please upload JPEG, PNG, WebP, or AVIF.",
    };
  }

  const declaredMime = (file.type || "").toLowerCase().trim();
  if (declaredMime === "image/svg+xml") {
    return {
      ok: false,
      message:
        "SVG uploads are not allowed for security reasons. Please upload JPEG, PNG, WebP, or AVIF.",
    };
  }

  const buffer = Buffer.from(await file.arrayBuffer());

  if (buffer.byteLength <= 0 || buffer.byteLength > MAX_PUBLIC_MEDIA_BYTES) {
    return {
      ok: false,
      message: "File exceeds the 10 MB maximum upload limit.",
    };
  }

  if (hasDisallowedSignature(buffer)) {
    return {
      ok: false,
      message:
        "Unsupported or unsafe file content detected. Only JPEG, PNG, WebP, and AVIF images are allowed.",
    };
  }

  const detectedMime = detectRasterMimeType(buffer);
  if (!detectedMime || !MIME_SET.has(detectedMime)) {
    return {
      ok: false,
      message:
        "Invalid image signature. Only genuine JPEG, PNG, WebP, and AVIF raster images are allowed.",
    };
  }

  if (
    declaredMime &&
    declaredMime !== "application/octet-stream" &&
    declaredMime !== detectedMime
  ) {
    return {
      ok: false,
      message: `Declared file type (${declaredMime}) does not match the actual image content (${detectedMime}).`,
    };
  }

  if (
    lowerExt &&
    EXT_TO_MIME[lowerExt] &&
    EXT_TO_MIME[lowerExt] !== detectedMime
  ) {
    return {
      ok: false,
      message: `File extension (.${lowerExt}) does not match the actual image format.`,
    };
  }

  const extension = MIME_TO_EXT[detectedMime];
  const sanitizedBaseName = sanitizeBaseFileName(rawName);
  const { width, height } = readImageDimensions(buffer, detectedMime);
  const sha256 = computeBufferSha256(buffer);

  return {
    ok: true,
    image: {
      buffer,
      fileName: `${sanitizedBaseName}.${extension}`,
      sanitizedBaseName,
      extension,
      mimeType: detectedMime,
      byteSize: buffer.byteLength,
      width,
      height,
      sha256,
    },
  };
}
