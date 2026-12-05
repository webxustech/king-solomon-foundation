import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

const ALLOWED_MIME_TYPES: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/svg+xml": ".svg",
};

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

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

export async function saveUploadedImage(
  file: File,
  folder = "general"
): Promise<{ url: string; filename: string }> {
  const ext = ALLOWED_MIME_TYPES[file.type];
  if (!ext) {
    throw new Error(
      "Unsupported file format. Please upload JPG, PNG, WebP, GIF, or SVG."
    );
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("File is too large. Maximum allowed size is 5 MB.");
  }

  const safeFolder = folder.replace(/[^a-zA-Z0-9_-]/g, "") || "general";
  const filename = `${Date.now()}-${randomUUID().slice(0, 8)}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  // Use Supabase Storage whenever configured (required on Vercel Serverless)
  const supabase = getSupabaseStorageConfig();
  if (supabase.enabled) {
    const publicUrl = await uploadBufferToSupabase(
      buffer,
      file.type,
      `${safeFolder}/${filename}`
    );
    return { url: publicUrl, filename };
  }

  // Fallback to local disk for offline local development
  const uploadRoot = getUploadRootDir();
  const targetDir = path.join(uploadRoot, safeFolder);
  await mkdir(targetDir, { recursive: true });
  const filePath = path.join(targetDir, filename);
  await writeFile(filePath, buffer);

  return {
    url: `/api/uploads/${safeFolder}/${filename}`,
    filename,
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
