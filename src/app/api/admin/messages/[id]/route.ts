import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";

const statusSchema = z.object({
  status: z.enum(["UNREAD", "READ", "REPLIED", "ARCHIVED"]),
  replyNotes: z.string().max(4000).optional(),
});

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;
  const { id } = await context.params;

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { error: "Malformed JSON payload." },
      { status: 400 }
    );
  }

  const parsed = statusSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid message status." },
      { status: 400 }
    );
  }

  try {
    const updated = await prisma.contactMessage.update({
      where: { id },
      data: {
        status: parsed.data.status,
        ...(parsed.data.replyNotes !== undefined
          ? { replyNotes: parsed.data.replyNotes }
          : {}),
      },
    });
    return NextResponse.json({ message: updated });
  } catch {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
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
    const deleted = await prisma.contactMessage.delete({ where: { id } });
    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "MESSAGE_DELETED",
      details: `Deleted inquiry from ${deleted.email}`,
    });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }
}
