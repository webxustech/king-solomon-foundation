import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { programSchema, slugify } from "@/lib/validators";
import { revalidatePublicContent } from "@/lib/cache";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;
  const program = await prisma.program.findUnique({ where: { id } });
  if (!program) {
    return NextResponse.json({ error: "Program not found." }, { status: 404 });
  }
  return NextResponse.json({ program });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  try {
    const body = await req.json();
    const parsed = programSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid update payload." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.program.update({
      where: { id },
      data: {
        ...(d.title !== undefined ? { title: d.title } : {}),
        ...(d.slug !== undefined ? { slug: slugify(d.slug) } : {}),
        ...(d.category !== undefined ? { category: d.category } : {}),
        ...(d.shortDesc !== undefined ? { shortDesc: d.shortDesc } : {}),
        ...(d.content !== undefined ? { content: d.content } : {}),
        ...(d.iconName !== undefined ? { iconName: d.iconName } : {}),
        ...(d.coverImage !== undefined ? { coverImage: d.coverImage || null } : {}),
        ...(d.impactMetric !== undefined ? { impactMetric: d.impactMetric || null } : {}),
        ...(d.location !== undefined ? { location: d.location } : {}),
        ...(d.displayOrder !== undefined ? { displayOrder: d.displayOrder } : {}),
        ...(d.status !== undefined ? { status: d.status } : {}),
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "PROGRAM_UPDATED",
      details: `Updated program: ${updated.title}`,
    });

    revalidatePublicContent("programs", [`/programs/${updated.slug}`]);

    return NextResponse.json({ program: updated });
  } catch (err) {
    console.error("Update program error:", err);
    return NextResponse.json(
      { error: "Failed to update program." },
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
    const deleted = await prisma.program.delete({ where: { id } });
    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "PROGRAM_DELETED",
      details: `Deleted program: ${deleted.title}`,
    });
    revalidatePublicContent("programs", [`/programs/${deleted.slug}`]);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Program not found or could not be deleted." },
      { status: 404 }
    );
  }
}
