import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { sendAdminReplyEmail } from "@/lib/smtp";

const replySchema = z.object({
  replyBody: z.string().trim().min(5, "Reply message is too short.").max(5000),
});

export async function POST(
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

  const parsed = replySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid reply." },
      { status: 400 }
    );
  }

  const message = await prisma.contactMessage.findUnique({ where: { id } });
  if (!message) {
    return NextResponse.json({ error: "Message not found." }, { status: 404 });
  }

  const mailRes = await sendAdminReplyEmail({
    to: message.email,
    recipientName: message.name,
    subject: message.subject,
    replyBody: parsed.data.replyBody,
  });

  if (!mailRes.sent) {
    return NextResponse.json(
      {
        error:
          mailRes.reason ||
          "SMTP is not configured. Configure SMTP under Settings → SMTP first.",
      },
      { status: 400 }
    );
  }

  const updated = await prisma.contactMessage.update({
    where: { id },
    data: {
      status: "REPLIED",
      repliedAt: new Date(),
      replyNotes: parsed.data.replyBody,
    },
  });

  await recordAuditLog({
    adminUserId: auth.admin.id,
    action: "MESSAGE_REPLIED",
    details: `Replied via SMTP to ${message.email}`,
  });

  return NextResponse.json({ ok: true, message: updated });
}
