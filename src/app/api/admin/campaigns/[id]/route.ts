import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { campaignSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = campaignSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid campaign update." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.campaign.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.programId !== undefined ? { programId: d.programId || null } : {}),
        ...(d.summary !== undefined ? { summary: d.summary } : {}),
        ...(d.content !== undefined ? { content: d.content } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage || null } : {}),
        ...(d.gallery !== undefined ? { galleryJson: JSON.stringify(d.gallery) } : {}),
        ...(d.impactLabel !== undefined ? { impactLabel: d.impactLabel || null } : {}),
        ...(d.beneficiaries !== undefined ? { beneficiaries: d.beneficiaries || null } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.year !== undefined ? { year: d.year || null } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
        ...(d.isFeatured !== undefined ? { isFeatured: d.isFeatured } : {}),
        ...(d.displayOrder !== undefined ? { displayOrder: d.displayOrder } : {}),
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "CAMPAIGN_UPDATED",
      details: `Updated campaign: ${updated.title}`,
    });

    revalidatePublicContent("campaigns", [
      `/campaigns/${updated.slug}`,
      `/projects/${updated.slug}`,
    ]);

    return NextResponse.json({ campaign: updated });
  } catch (err) {
    console.error("Update campaign error:", err);
    return NextResponse.json(
      { error: "Failed to update campaign." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  try {
    const deleted = await prisma.campaign.delete({ where: { id } });
    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "CAMPAIGN_DELETED",
      details: `Deleted campaign: ${deleted.title}`,
    });
    revalidatePublicContent("campaigns", [
      `/campaigns/${deleted.slug}`,
      `/projects/${deleted.slug}`,
    ]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Campaign not found." }, { status: 404 });
  }
}
