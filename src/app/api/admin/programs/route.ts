import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { programSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function GET() {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const programs = await prisma.program.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    include: { _count: { select: { campaigns: true } } },
  });
  return NextResponse.json({ programs });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  try {
    const body = await req.json();
    const parsed = programSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid program data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title);
    const existing = await prisma.program.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.program.create({
      data: {
        title: d.title,
        slug: finalSlug,
        category: d.category,
        shortDesc: d.shortDesc,
        content: d.content,
        iconName: d.iconName,
        coverImage: d.coverImage || null,
        impactMetric: d.impactMetric || null,
        location: d.location,
        displayOrder: d.displayOrder,
        status: d.status,
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "PROGRAM_CREATED",
      details: `Created program: ${created.title}`,
    });

    revalidatePublicContent("programs", [`/programs/${created.slug}`]);

    return NextResponse.json({ program: created }, { status: 201 });
  } catch (err) {
    console.error("Create program error:", err);
    return NextResponse.json(
      { error: "Failed to create program." },
      { status: 500 }
    );
  }
}
