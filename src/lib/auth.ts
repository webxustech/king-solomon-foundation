import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import {
  generateSessionToken,
  hashSessionToken,
  verifyPassword,
} from "./crypto";

export const ADMIN_SESSION_COOKIE = "ksf_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
  sessionId: string;
}

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  return hdrs.get("x-real-ip") || "127.0.0.1";
}

export async function recordAuditLog(params: {
  adminUserId?: string | null;
  action: string;
  details?: string;
  ipAddress?: string;
}) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminUserId: params.adminUserId ?? null,
        action: params.action,
        details: params.details,
        ipAddress: params.ipAddress ?? (await getClientIp()),
      },
    });
  } catch {
    // Do not block application flow if audit log write fails
  }
}

export async function authenticateAdminCredentials(
  email: string,
  password: string
): Promise<
  | { ok: true; token: string; expiresAt: Date; admin: { id: string; name: string; email: string; role: string } }
  | { ok: false; status: number; error: string }
> {
  const normalizedEmail = email.trim().toLowerCase();
  const ipAddress = await getClientIp();
  const hdrs = await headers();
  const userAgent = (hdrs.get("user-agent") || "").slice(0, 500);

  const user = await prisma.adminUser.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    await recordAuditLog({
      action: "LOGIN_FAILED",
      details: `Unknown email attempted: ${normalizedEmail}`,
      ipAddress,
    });
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  if (user.lockedUntil && user.lockedUntil > new Date()) {
    const minutesLeft = Math.ceil(
      (user.lockedUntil.getTime() - Date.now()) / 60000
    );
    return {
      ok: false,
      status: 429,
      error: `Account temporarily locked due to repeated failed attempts. Try again in ${minutesLeft} minute(s).`,
    };
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    const attempts = user.failedLoginAttempts + 1;
    const lockedUntil =
      attempts >= MAX_FAILED_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_MINUTES * 60 * 1000)
        : null;

    await prisma.adminUser.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: attempts,
        lockedUntil,
      },
    });

    await recordAuditLog({
      adminUserId: user.id,
      action: lockedUntil ? "ACCOUNT_LOCKED" : "LOGIN_FAILED",
      details: `Failed attempt ${attempts}/${MAX_FAILED_ATTEMPTS}`,
      ipAddress,
    });

    return {
      ok: false,
      status: lockedUntil ? 429 : 401,
      error: lockedUntil
        ? `Too many failed attempts. Account locked for ${LOCKOUT_MINUTES} minutes.`
        : "Invalid email or password.",
    };
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.adminUser.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: new Date(),
      },
    }),
    prisma.adminSession.create({
      data: {
        tokenHash,
        adminUserId: user.id,
        ipAddress,
        userAgent,
        expiresAt,
      },
    }),
  ]);

  await recordAuditLog({
    adminUserId: user.id,
    action: "LOGIN_SUCCESS",
    details: "Admin signed in successfully.",
    ipAddress,
  });

  return {
    ok: true,
    token: rawToken,
    expiresAt,
    admin: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: { adminUser: true },
    });

    if (!session) return null;
    if (session.expiresAt <= new Date()) {
      await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
      return null;
    }

    return {
      id: session.adminUser.id,
      name: session.adminUser.name,
      email: session.adminUser.email,
      role: session.adminUser.role,
      sessionId: session.id,
    };
  } catch {
    return null;
  }
}

export async function requireAdminApi(): Promise<
  { admin: AuthenticatedAdmin } | { response: NextResponse }
> {
  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      response: NextResponse.json(
        { error: "Unauthorized. Please sign in to the Admin Panel." },
        { status: 401 }
      ),
    };
  }
  return { admin };
}

export async function destroyCurrentSession() {
  const cookieStore = await cookies();
  const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  if (rawToken) {
    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
    });
    if (session) {
      await prisma.adminSession.delete({ where: { id: session.id } }).catch(() => {});
      await recordAuditLog({
        adminUserId: session.adminUserId,
        action: "LOGOUT",
        details: "Admin signed out.",
      });
    }
  }
}
