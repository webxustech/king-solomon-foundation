import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { campaignSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function GET() {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const campaigns = await prisma.campaign.findMany({
    orderBy: [{ displayOrder: "asc" }, { createdAt: "desc" }],
    include: { program: { select: { id: true, title: true, category: true } } },
  });
  return NextResponse.json({ campaigns });
}

export async function POST(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  try {
    const body = await req.json();
    const parsed = campaignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid campaign data." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const baseSlug = slugify(d.slug || d.title);
    const existing = await prisma.campaign.findUnique({ where: { slug: baseSlug } });
    const finalSlug = existing ? `${baseSlug}-${Date.now().toString(36)}` : baseSlug;

    const created = await prisma.campaign.create({
      data: {
        title: d.title,
        slug: finalSlug,
        programId: d.programId || null,
        summary: d.summary,
        content: d.content,
        coverImage: d.coverImage || null,
        galleryJson: JSON.stringify(d.gallery || (d.coverImage ? [d.coverImage] : [])),
        impactLabel: d.impactLabel || null,
        beneficiaries: d.beneficiaries || null,
        location: d.location,
        year: d.year || null,
        status: d.status,
        isFeatured: d.isFeatured,
        displayOrder: d.displayOrder,
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "CAMPAIGN_CREATED",
      details: `Created campaign (${created.status}): ${created.title}`,
    });

    revalidatePublicContent("campaigns", [
      `/campaigns/${created.slug}`,
      `/projects/${created.slug}`,
    ]);

    return NextResponse.json({ campaign: created }, { status: 201 });
  } catch (err) {
    console.error("Create campaign error:", err);
    return NextResponse.json(
      { error: "Failed to create campaign." },
      { status: 500 }
    );
  }
}
