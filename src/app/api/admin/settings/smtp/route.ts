import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { recordAuditLog, requireAdminApi } from "@/lib/auth";
import { encryptSecret } from "@/lib/crypto";
import { assertSafeSmtpTarget } from "@/lib/smtp";
import { smtpUpdateSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  const row = await prisma.smtpConfig.findUnique({ where: { id: "default" } });
  return NextResponse.json({
    smtp: row
      ? {
          enabled: row.enabled,
          host: row.host,
          port: row.port,
          secure: row.secure,
          username: row.username,
          hasPassword: Boolean(row.encryptedPassword),
          fromName: row.fromName,
          fromEmail: row.fromEmail,
          notifyEmail: row.notifyEmail,
        }
      : {
          enabled: false,
          host: "",
          port: 465,
          secure: true,
          username: "",
          hasPassword: false,
          fromName: "King Solomon Foundation",
          fromEmail: "",
          notifyEmail: "",
        },
  });
}

export async function PATCH(req: Request) {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  try {
    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Malformed JSON payload." },
        { status: 400 }
      );
    }

    const parsed = smtpUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid SMTP settings." },
        { status: 400 }
      );
    }

    const d = parsed.data;

    if (d.host) {
      try {
        await assertSafeSmtpTarget(d.host, d.port);
      } catch (err) {
        return NextResponse.json(
          {
            error:
              err instanceof Error
                ? err.message
                : "SMTP host or port is not permitted.",
          },
          { status: 400 }
        );
      }
    }

    const existing = await prisma.smtpConfig.findUnique({
      where: { id: "default" },
    });

    const encryptedPassword =
      d.password && d.password.length > 0
        ? encryptSecret(d.password)
        : existing?.encryptedPassword || "";

    await prisma.smtpConfig.upsert({
      where: { id: "default" },
      update: {
        enabled: d.enabled,
        host: d.host,
        port: d.port,
        secure: d.secure,
        username: d.username,
        encryptedPassword,
        fromName: d.fromName,
        fromEmail: d.fromEmail,
        notifyEmail: d.notifyEmail,
      },
      create: {
        id: "default",
        enabled: d.enabled,
        host: d.host,
        port: d.port,
        secure: d.secure,
        username: d.username,
        encryptedPassword,
        fromName: d.fromName,
        fromEmail: d.fromEmail,
        notifyEmail: d.notifyEmail,
      },
    });

    await recordAuditLog({
      adminUserId: auth.admin.id,
      action: "SMTP_UPDATED",
      details: `Updated SMTP server (${d.host || "unset"}:${d.port}, enabled=${d.enabled})`,
    });

    return NextResponse.json({
      ok: true,
      message: "SMTP configuration saved securely with AES-256-GCM encryption.",
    });
  } catch (err) {
    console.error("SMTP save error:", err);
    return NextResponse.json(
      { error: "Failed to save SMTP settings." },
      { status: 500 }
    );
  }
}
