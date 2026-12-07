import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { saveUploadedImage } from "@/lib/uploads";

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "general");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    const result = await saveUploadedImage(file, folder);
    return NextResponse.json(
      {
        ok: true,
        url: result.url,
        filename: result.filename,
        optimization: result.optimization,
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 400 }
    );
  }
}
