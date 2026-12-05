import { NextResponse } from "next/server";
import { readFile, stat } from "fs/promises";
import {
  getMimeFromExtension,
  getSupabasePublicUrl,
  resolveSafeUploadPath,
} from "@/lib/uploads";

export async function GET(
  _req: Request,
  context: { params: Promise<{ path: string[] }> }
) {
  const { path: segments } = await context.params;
  const resolved = resolveSafeUploadPath(segments);
  if (!resolved) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  // Try serving from local disk if present
  try {
    const fileStat = await stat(resolved);
    if (fileStat.isFile()) {
      const buffer = await readFile(resolved);
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": getMimeFromExtension(resolved),
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    }
  } catch {
    // Not present on local disk; fall through to Supabase Storage redirect
  }

  const supabaseUrl = getSupabasePublicUrl(segments.join("/"));
  if (supabaseUrl) {
    return NextResponse.redirect(supabaseUrl, 302);
  }

  return NextResponse.json({ error: "Not found" }, { status: 404 });
}
