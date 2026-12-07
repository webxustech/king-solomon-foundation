import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const ALLOWED_UPLOAD_FOLDERS = new Set([
  "programs",
  "campaigns",
  "news",
  "founder",
  "hero",
  "brand",
  "general",
]);

const OPTIMIZABLE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SKIP_OPTIMIZATION_FOLDERS = new Set(["brand"]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase bucket & Vercel limit)
const MAX_INPUT_PIXELS = 25_000_000; // 25 MP cap prevents decompression bombs
export const OPTIMIZE_THRESHOLD_BYTES = 500 * 1024; // 500 KB trigger
const TARGET_MAX_BYTES = 450 * 1024; // Target under 450 KB after WebP compression
const MAX_DIMENSION_PX = 1600;

export interface ImageOptimizationStats {
  optimized: boolean;
  originalBytes: number;
  finalBytes: number;
  savedPercent: number;
  format: string;
}

export function detectRasterMimeFromMagicBytes(buf: Buffer): string | null {
  if (buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return "image/png";
  }

  // GIF: GIF87a / GIF89a
  const gifSig = buf.subarray(0, 6).toString("ascii");
  if (gifSig === "GIF87a" || gifSig === "GIF89a") {
    return "image/gif";
  }

  // WebP: RIFF....WEBP
  if (
    buf.subarray(0, 4).toString("ascii") === "RIFF" &&
    buf.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return "image/webp";
  }

  return null;
}

export function getSupabaseStorageConfig() {
  const url = (process.env.SUPABASE_URL || "").replace(/\/+$/, "");
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "ksf-media";
  return {
    enabled: Boolean(url && serviceKey),
    url,
    serviceKey,
    bucket,
  };
}

export function getSupabasePublicUrl(objectPath: string): string | null {
  const { url, bucket } = getSupabaseStorageConfig();
  if (!url) return null;
  const clean = objectPath.replace(/^\/+/, "");
  return `${url}/storage/v1/object/public/${bucket}/${clean}`;
}

export async function uploadBufferToSupabase(
  buffer: Buffer,
  contentType: string,
  objectPath: string
): Promise<string> {
  const { enabled, url, serviceKey, bucket } = getSupabaseStorageConfig();
  if (!enabled) {
    throw new Error("Supabase Storage is not configured.");
  }

  const cleanPath = objectPath.replace(/^\/+/, "");
  const endpoint = `${url}/storage/v1/object/${bucket}/${cleanPath}`;

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${serviceKey}`,
      apikey: serviceKey,
      "Content-Type": contentType,
      "x-upsert": "true",
      "cache-control": "31536000",
    },
    body: new Uint8Array(buffer),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    console.error(`Supabase Storage upload failed (${res.status}):`, errText);
    throw new Error("Unable to store uploaded image right now.");
  }

  return `${url}/storage/v1/object/public/${bucket}/${cleanPath}`;
}

export function getUploadRootDir(): string {
  const configured = process.env.UPLOAD_DIR || "./storage/uploads";
  return path.isAbsolute(configured)
    ? configured
    : path.resolve(process.cwd(), configured);
}

/**
 * Automatically optimizes raster images above 500 KB into WebP (max 1600px, EXIF stripped,
 * adaptive quality targeting <= 450 KB). Skips Brand logos, GIFs, and files <= 500 KB.
 */
export async function optimizeUploadedImageBuffer(
  inputBuffer: Buffer,
  mimeType: string,
  folder: string
): Promise<{
  buffer: Buffer;
  mimeType: string;
  ext: string;
  optimization: ImageOptimizationStats;
}> {
  const originalBytes = inputBuffer.length;
  const originalExt = ALLOWED_MIME_TYPES[mimeType] || ".bin";
  const originalFormat = originalExt.replace(".", "");

  const shouldOptimize =
    !SKIP_OPTIMIZATION_FOLDERS.has(folder) &&
    OPTIMIZABLE_MIMES.has(mimeType) &&
    originalBytes > OPTIMIZE_THRESHOLD_BYTES;

  if (!shouldOptimize) {
    return {
      buffer: inputBuffer,
      mimeType,
      ext: originalExt,
      optimization: {
        optimized: false,
        originalBytes,
        finalBytes: originalBytes,
        savedPercent: 0,
        format: originalFormat,
      },
    };
  }

  try {
    const qualities = [82, 74, 66, 58, 50];
    let bestBuffer: Buffer | null = null;

    for (const quality of qualities) {
      const candidate = await sharp(inputBuffer, {
        limitInputPixels: MAX_INPUT_PIXELS,
      })
        .rotate() // auto-orient from EXIF & strip metadata by default
        .resize({
          width: MAX_DIMENSION_PX,
          height: MAX_DIMENSION_PX,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality, effort: 4 })
        .toBuffer();

      bestBuffer = candidate;
      if (candidate.length <= TARGET_MAX_BYTES) {
        break;
      }
    }

    // Final resize pass if an ultra-dense image is still above target
    if (bestBuffer && bestBuffer.length > TARGET_MAX_BYTES) {
      const tighter = await sharp(inputBuffer, {
        limitInputPixels: MAX_INPUT_PIXELS,
      })
        .rotate()
        .resize({
          width: 1280,
          height: 1280,
          fit: "inside",
          withoutEnlargement: true,
        })
        .webp({ quality: 68, effort: 4 })
        .toBuffer();

      if (tighter.length < bestBuffer.length) {
        bestBuffer = tighter;
      }
    }

    if (bestBuffer && bestBuffer.length < originalBytes) {
      const savedPercent = Math.round(
        ((originalBytes - bestBuffer.length) / originalBytes) * 100
      );
      return {
        buffer: bestBuffer,
        mimeType: "image/webp",
        ext: ".webp",
        optimization: {
          optimized: true,
          originalBytes,
          finalBytes: bestBuffer.length,
          savedPercent,
          format: "webp",
        },
      };
    }
  } catch (err) {
    console.warn("Sharp optimization skipped due to processing error:", err);
  }

  return {
    buffer: inputBuffer,
    mimeType,
    ext: originalExt,
    optimization: {
      optimized: false,
      originalBytes,
      finalBytes: originalBytes,
      savedPercent: 0,
      format: originalFormat,
    },
  };
}

export async function saveUploadedImage(
  file: File,
  folder = "general"
): Promise<{
  url: string;
  filename: string;
  optimization: ImageOptimizationStats;
}> {
  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File must be between 1 byte and 5 MB.");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  if (rawBuffer.length === 0 || rawBuffer.length > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum allowed upload size is 5 MB.");
  }

  // Validate actual magic bytes instead of trusting client-supplied Content-Type
  const detectedMime = detectRasterMimeFromMagicBytes(rawBuffer);
  if (!detectedMime || !ALLOWED_MIME_TYPES[detectedMime]) {
    throw new Error(
      "Unsupported or invalid image file. Please upload a valid JPG, PNG, WebP, or GIF image."
    );
  }

  // Decode metadata with pixel cap to reject malformed images & decompression bombs
  try {
    const meta = await sharp(rawBuffer, {
      limitInputPixels: MAX_INPUT_PIXELS,
    }).metadata();
    if (!meta.width || !meta.height) {
      throw new Error("Invalid image dimensions.");
    }
  } catch {
    throw new Error("Uploaded file failed image integrity validation.");
  }

  const normalizedFolder = folder.trim().toLowerCase();
  const safeFolder = ALLOWED_UPLOAD_FOLDERS.has(normalizedFolder)
    ? normalizedFolder
    : "general";

  const {
    buffer: finalBuffer,
    mimeType: finalMime,
    ext: finalExt,
    optimization,
  } = await optimizeUploadedImageBuffer(rawBuffer, detectedMime, safeFolder);

  const filename = `${Date.now()}-${randomUUID().slice(0, 12)}${finalExt}`;

  // Use Supabase Storage whenever configured (required on Vercel Serverless)
  const supabase = getSupabaseStorageConfig();
  if (supabase.enabled) {
    const publicUrl = await uploadBufferToSupabase(
      finalBuffer,
      finalMime,
      `${safeFolder}/${filename}`
    );
    return { url: publicUrl, filename, optimization };
  }

  // Fallback to local disk for offline local development
  const uploadRoot = getUploadRootDir();
  const targetDir = path.join(uploadRoot, safeFolder);
  await mkdir(targetDir, { recursive: true });
  const filePath = path.join(targetDir, filename);
  await writeFile(filePath, finalBuffer);

  return {
    url: `/api/uploads/${safeFolder}/${filename}`,
    filename,
    optimization,
  };
}

export function resolveSafeUploadPath(segments: string[]): string | null {
  if (!segments.length) return null;
  const uploadRoot = getUploadRootDir();
  const candidate = path.resolve(uploadRoot, ...segments);
  const relative = path.relative(uploadRoot, candidate);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    return null;
  }
  return candidate;
}

export function getMimeFromExtension(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return "image/jpeg";
    case ".png":
      return "image/png";
    case ".webp":
      return "image/webp";
    case ".gif":
      return "image/gif";
    default:
      return "application/octet-stream";
  }
}
