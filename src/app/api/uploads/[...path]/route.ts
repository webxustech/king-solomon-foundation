import { NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";
import {
  getMimeFromExtension,
  getSupabasePublicUrl,
  resolveSafeUploadPath,
} from "@/lib/uploads";

const SAFE_SEGMENT_RE = /^[a-zA-Z0-9._-]+$/;

export async function GET(
  _req: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  if (
    !segments.length ||
    segments.length > 3 ||
    segments.some((s) => !SAFE_SEGMENT_RE.test(s) || s === "." || s === "..")
  ) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  const resolved = resolveSafeUploadPath(segments);
  if (!resolved) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  // Try serving from local disk if present
  try {
    const fileStat = await stat(resolved);
    if (fileStat.isFile()) {
      const buffer = await readFile(resolved);
      const mime = getMimeFromExtension(resolved);
      const isSafeRaster =
        mime === "image/jpeg" ||
        mime === "image/png" ||
        mime === "image/webp" ||
        mime === "image/gif";

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": isSafeRaster ? mime : "application/octet-stream",
          "X-Content-Type-Options": "nosniff",
          "Content-Security-Policy": "default-src 'none'; sandbox",
          "Content-Disposition": isSafeRaster ? "inline" : "attachment",
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch {
    // Not present on local disk; fall through to Supabase Storage redirect
  }

  const encodedPath = segments.map((s) => encodeURIComponent(s)).join("/");
  const supabaseUrl = getSupabasePublicUrl(encodedPath);
  if (supabaseUrl) {
    return NextResponse.redirect(supabaseUrl, 302);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
