import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ADMIN_SESSION_COOKIE,
  buildAdminSessionCookieOptions,
  recordAuditLog,
  requireAdminApi,
  rotateAllAdminSessions,
} from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { passwordChangeSchema } from "@/lib/validators";

export async function GET() {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  const [adminUser, sessions, auditLogs] = await Promise.all([
    prisma.adminUser.findUnique({
      where: { id: auth.admin.id },
      select: { id: true, name: true, email: true, role: true, lastLoginAt: true },
    }),
    prisma.adminSession.findMany({
      where: { adminUserId: auth.admin.id, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        ipAddress: true,
        userAgent: true,
        createdAt: true,
        expiresAt: true,
      },
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 25,
      include: { adminUser: { select: { name: true, email: true } } },
    }),
  ]);

  return NextResponse.json({
    adminUser,
    currentSessionId: auth.admin.sessionId,
    sessions,
    auditLogs,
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

    const parsed = passwordChangeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid security payload." },
        { status: 400 }
      );
    }

    const user = await prisma.adminUser.findUnique({
      where: { id: auth.admin.id },
    });
    if (!user) {
      return NextResponse.json({ error: "Admin not found." }, { status: 404 });
    }

    if (!verifyPassword(parsed.data.currentPassword, user.passwordHash)) {
      await recordAuditLog({
        adminUserId: user.id,
        action: "PASSWORD_CHANGE_FAILED",
        details: "Current password did not match.",
      });
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    await prisma.adminUser.update({
      where: { id: user.id },
      data: {
        passwordHash: hashPassword(parsed.data.newPassword),
        ...(parsed.data.newEmail
          ? { email: parsed.data.newEmail.toLowerCase() }
          : {}),
        ...(parsed.data.newName ? { name: parsed.data.newName } : {}),
      },
    });

    // Revoke ALL prior sessions and rotate the active session token
    const rotated = await rotateAllAdminSessions(user.id);

    await recordAuditLog({
      adminUserId: user.id,
      action: "PASSWORD_CHANGED",
      details: "Admin password updated, all prior sessions revoked, and current session rotated.",
    });

    const res = NextResponse.json({
      ok: true,
      message:
        "Security credentials updated. All other sessions were signed out and your current session was rotated.",
    });
    res.cookies.set(
      ADMIN_SESSION_COOKIE,
      rotated.token,
      buildAdminSessionCookieOptions(rotated.expiresAt)
    );
    return res;
  } catch (err) {
    console.error("Security update error:", err);
    return NextResponse.json(
      { error: "Unable to update credentials." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAdminApi({ allowedRoles: ["SUPER_ADMIN"] });
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(req.url);
  const sessionId = searchParams.get("sessionId");
  if (!sessionId || sessionId.length > 64) {
    return NextResponse.json({ error: "Valid sessionId required." }, { status: 400 });
  }

  await prisma.adminSession.deleteMany({
    where: { id: sessionId, adminUserId: auth.admin.id },
  });

  await recordAuditLog({
    adminUserId: auth.admin.id,
    action: "SESSION_REVOKED",
    details: `Revoked session ${sessionId}`,
  });

  return NextResponse.json({ ok: true });
}
