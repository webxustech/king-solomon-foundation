"use client";

import { useState } from "react";
import { Upload, X } from "lucide-react";

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder?: string;
}

export function ImageUploaderField({
  label,
  value,
  onChange,
  folder = "general",
}: ImageUploaderFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed.");
      } else {
        onChange(data.url);
      }
    } catch {
      setError("Network error while uploading image.");
    } finally {
      setUploading(false);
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
          {uploading ? "Uploading..." : "Upload File"}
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
            onClick={() => onChange("")}
            className="p-2 rounded-lg border border-slate-200 text-slate-500 hover:text-red-600"
            title="Clear image"
          >
            <X size={15} />
          </button>
        )}
      </div>
      {error && <p className="text-xs text-red-600">{error}</p>}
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
