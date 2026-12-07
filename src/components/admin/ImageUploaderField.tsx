"use client";

import { useState } from "react";
import { Upload, X, Sparkles } from "lucide-react";

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

const CLIENT_PRESHRINK_THRESHOLD = 3.5 * 1024 * 1024; // 3.5 MB safety net for Vercel 4.5 MB cap
const CLIENT_MAX_RAW_BYTES = 20 * 1024 * 1024; // Accept up to 20 MB camera photos before pre-shrink
const RASTER_MIMES = new Set(["image/jpeg", "image/png", "image/webp"]);

function formatBytes(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

async function preShrinkOversizedImage(file: File): Promise<File> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxEdge = 1920;
      let { width, height } = img;
      if (width > maxEdge || height > maxEdge) {
        const ratio = Math.min(maxEdge / width, maxEdge / height);
        width = Math.round(width * ratio);
        height = Math.round(height * ratio);
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      const targetMime =
        file.type === "image/png" ? "image/webp" : "image/jpeg";
      canvas.toBlob(
        (blob) => {
          if (!blob || blob.size >= file.size) {
            resolve(file);
            return;
          }
          const ext = targetMime === "image/webp" ? ".webp" : ".jpg";
          const nextName = file.name.replace(/\.[^.]+$/, "") + ext;
          resolve(new File([blob], nextName, { type: targetMime }));
        },
        targetMime,
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Could not read image file for resizing."));
    };
    img.src = objectUrl;
  });
}

export function ImageUploaderField({
  label,
  value,
  onChange,
  folder = "general",
}: ImageUploaderFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [statusLabel, setStatusLabel] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const rawFile = e.target.files?.[0];
    if (!rawFile) return;

    setError(null);
    setSummary(null);

    if (rawFile.size > CLIENT_MAX_RAW_BYTES) {
      setError("Image exceeds 20 MB maximum size. Please pick a smaller photo.");
      e.target.value = "";
      return;
    }

    setUploading(true);
    try {
      const originalBytes = rawFile.size;
      let fileToUpload = rawFile;
      let clientShrunk = false;

      // Browser pre-resize safety net for large camera/phone photos (> 3.5 MB)
      if (
        folder !== "brand" &&
        RASTER_MIMES.has(rawFile.type) &&
        rawFile.size > CLIENT_PRESHRINK_THRESHOLD
      ) {
        setStatusLabel("Resizing large photo...");
        fileToUpload = await preShrinkOversizedImage(rawFile);
        clientShrunk = fileToUpload.size < rawFile.size;
      }

      setStatusLabel(
        fileToUpload.size > 500 * 1024 && folder !== "brand"
          ? "Optimizing & Uploading..."
          : "Uploading..."
      );

      const fd = new FormData();
      fd.append("file", fileToUpload);
      fd.append("folder", folder);

      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        onChange(data.url);
        const opt = data.optimization as
          | {
              optimized: boolean;
              originalBytes: number;
              finalBytes: number;
              savedPercent: number;
              format: string;
            }
          | undefined;

        if (opt) {
          const finalBytes = opt.finalBytes;
          const totalSaved = Math.round(
            ((originalBytes - finalBytes) / originalBytes) * 100
          );
          if ((opt.optimized || clientShrunk) && totalSaved > 0) {
            setSummary(
              `Optimized: ${formatBytes(originalBytes)} -> ${formatBytes(
                finalBytes
              )} ${opt.format.toUpperCase()} (${totalSaved}% smaller)`
            );
          } else {
            setSummary(
              `Uploaded (${formatBytes(finalBytes)} ${opt.format.toUpperCase()})`
            );
          }
        }
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Network error while uploading image."
      );
    } finally {
      setUploading(false);
      setStatusLabel(null);
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-bold uppercase tracking-wider text-slate-600">
        {label}
      </label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/... or upload a local file"
          className="flex-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:border-[#004540] focus:outline-none"
        />
        <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#004540] text-[#FFE175] text-xs font-bold cursor-pointer hover:opacity-90 shrink-0">
          <Upload size={14} />
          {uploading ? statusLabel || "Uploading..." : "Upload File"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml"
            onChange={handleFile}
            disabled={uploading}
            className="hidden"
          />
        </label>
        {value && (
          <button
            type="button"
            onClick={() => {
              onChange("");
              setSummary(null);
            }}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600 cursor-pointer"
            title="Clear image"
          >
            <X size={15} />
          </button>
        )}
      </div>

      {summary && (
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-800">
          <Sparkles size={13} className="text-[#85BF18]" />
          <span>{summary}</span>
        </div>
      )}

      {error && <p className="text-xs font-semibold text-red-600">{error}</p>}

      {value && (
        <div className="mt-2 rounded-xl overflow-hidden border border-slate-200 w-44 h-28 bg-slate-100">
          <img
            src={value}
            alt="Preview"
            className="w-full h-full object-cover"
          />
        </div>
      )}
    </div>
  );
}
