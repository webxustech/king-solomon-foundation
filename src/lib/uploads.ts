import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";
import sharp from "sharp";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const OPTIMIZABLE_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);
const SKIP_OPTIMIZATION_FOLDERS = new Set(["brand"]);

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB (matches Supabase bucket & Vercel limit)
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
    throw new Error(`Supabase Storage upload failed (${res.status}): ${errText}`);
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
 * adaptive quality targeting <= 450 KB). Skips Brand logos, SVGs, GIFs, and files <= 500 KB.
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
      const candidate = await sharp(inputBuffer)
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
      const tighter = await sharp(inputBuffer)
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
  if (!ALLOWED_MIME_TYPES[file.type]) {
    throw new Error(
      "Unsupported file format. Please upload JPG, PNG, WebP, GIF, or SVG."
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum allowed upload size is 5 MB.");
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const rawBuffer = Buffer.from(await file.arrayBuffer());

  const {
    buffer: finalBuffer,
    mimeType: finalMime,
    ext: finalExt,
    optimization,
  } = await optimizeUploadedImageBuffer(rawBuffer, file.type, safeFolder);

  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${finalExt}`;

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
    case ".svg":
      return "image/svg+xml";
    default:
      return "application/octet-stream";
  }
}
