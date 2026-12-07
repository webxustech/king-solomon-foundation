import { isIP } from "net";
import { cookies, headers } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";
import {
  generateSessionToken,
  hashSessionToken,
  verifyPassword,
} from "./crypto";

export const ADMIN_SESSION_COOKIE = "ksf_admin_session";
export const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12-hour absolute TTL
const MAX_FAILED_ATTEMPTS = 5;
const LOCKOUT_MINUTES = 15;
const IP_LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_FAILED_LOGINS_PER_IP = 15;

// Pre-formatted 64-byte dummy scrypt hash to equalize response timing on unknown/locked accounts
const DUMMY_PASSWORD_HASH =
  "00000000000000000000000000000000:00000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000000";

export interface AuthenticatedAdmin {
  id: string;
  name: string;
  email: string;
  role: string;
  sessionId: string;
}

function parseValidIp(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const candidate = raw.trim().replace(/^\[|\]$/g, "");
  return isIP(candidate) ? candidate : null;
}

export async function getClientIp(): Promise<string> {
  const hdrs = await headers();

  // 1. Prefer platform-injected headers that clients cannot spoof on Vercel/Cloudflare
  const vercelIp = parseValidIp(
    hdrs.get("x-vercel-forwarded-for")?.split(",")[0]
  );
  if (vercelIp) return vercelIp;

  const realIp = parseValidIp(hdrs.get("x-real-ip"));
  if (realIp) return realIp;

  // 2. Fallback: rightmost valid hop appended by the immediate reverse proxy
  const forwarded = hdrs.get("x-forwarded-for");
  if (forwarded) {
    const parts = forwarded
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      const valid = parseValidIp(parts[i]);
      if (valid) return valid;
    }
  }

  return "0.0.0.0";
}

export async function verifySameOriginRequest(): Promise<boolean> {
  const hdrs = await headers();

  const fetchSite = hdrs.get("sec-fetch-site");
  if (fetchSite && fetchSite !== "same-origin" && fetchSite !== "none") {
    return false;
  }

  const origin = hdrs.get("origin");
  const host = hdrs.get("x-forwarded-host") || hdrs.get("host");
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      if (originHost !== host) return false;
    } catch {
      return false;
    }
  }

  return true;
}

export function buildAdminSessionCookieOptions(expires: Date) {
  return {
    httpOnly: true,
    sameSite: "strict" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires,
  };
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
  | {
      ok: true;
      token: string;
      expiresAt: Date;
      admin: { id: string; name: string; email: string; role: string };
    }
  | { ok: false; status: number; error: string }
> {
  const normalizedEmail = email.trim().toLowerCase();
  const ipAddress = await getClientIp();
  const hdrs = await headers();
  const userAgent = (hdrs.get("user-agent") || "").slice(0, 500);
  const now = new Date();

  // 1. Sliding-window IP rate limit to prevent spraying and audit-log flooding
  const ipWindowStart = new Date(now.getTime() - IP_LOGIN_WINDOW_MS);
  const recentIpFailures = await prisma.adminAuditLog.count({
    where: {
      ipAddress,
      action: { in: ["LOGIN_FAILED", "ACCOUNT_LOCKED"] },
      createdAt: { gte: ipWindowStart },
    },
  });
  if (recentIpFailures >= MAX_FAILED_LOGINS_PER_IP) {
    return {
      ok: false,
      status: 429,
      error:
        "Too many sign-in attempts from this network. Please try again later.",
    };
  }

  const user = await prisma.adminUser.findUnique({
    where: { email: normalizedEmail },
  });

  if (!user) {
    // Run constant-cost dummy scrypt to prevent timing-based email enumeration
    verifyPassword(password, DUMMY_PASSWORD_HASH);
    await recordAuditLog({
      action: "LOGIN_FAILED",
      details: "Authentication failed for unrecognized account.",
      ipAddress,
    });
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  if (user.lockedUntil && user.lockedUntil > now) {
    // Equalize timing and avoid confirming account existence to unauthenticated callers
    verifyPassword(password, DUMMY_PASSWORD_HASH);
    await recordAuditLog({
      adminUserId: user.id,
      action: "LOGIN_FAILED",
      details: "Sign-in attempted during active account lockout.",
      ipAddress,
    });
    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  const valid = verifyPassword(password, user.passwordHash);
  if (!valid) {
    // Reset attempt counter if a previous lockout window already expired
    const baseAttempts =
      user.lockedUntil && user.lockedUntil <= now
        ? 0
        : user.failedLoginAttempts;
    const attempts = baseAttempts + 1;
    const lockedUntil =
      attempts >= MAX_FAILED_ATTEMPTS
        ? new Date(now.getTime() + LOCKOUT_MINUTES * 60 * 1000)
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

    return { ok: false, status: 401, error: "Invalid email or password." };
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.adminSession.deleteMany({
      where: { adminUserId: user.id, expiresAt: { lte: now } },
    }),
    prisma.adminUser.update({
      where: { id: user.id },
      data: {
        failedLoginAttempts: 0,
        lockedUntil: null,
        lastLoginAt: now,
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

export async function rotateAllAdminSessions(adminUserId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const ipAddress = await getClientIp();
  const hdrs = await headers();
  const userAgent = (hdrs.get("user-agent") || "").slice(0, 500);
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.$transaction([
    prisma.adminSession.deleteMany({ where: { adminUserId } }),
    prisma.adminSession.create({
      data: {
        tokenHash,
        adminUserId,
        ipAddress,
        userAgent,
        expiresAt,
      },
    }),
  ]);

  return { token: rawToken, expiresAt };
}

export async function getCurrentAdmin(): Promise<AuthenticatedAdmin | null> {
  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    if (!rawToken || rawToken.length !== 64) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.adminSession.findUnique({
      where: { tokenHash },
      include: { adminUser: true },
    });

    if (!session) return null;
    if (session.expiresAt <= new Date()) {
      await prisma.adminSession
        .delete({ where: { id: session.id } })
        .catch(() => {});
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

export async function requireAdminApi(options?: {
  allowedRoles?: string[];
  requireCsrfCheck?: boolean;
}): Promise<{ admin: AuthenticatedAdmin } | { response: NextResponse }> {
  if (options?.requireCsrfCheck !== false) {
    const sameOrigin = await verifySameOriginRequest();
    if (!sameOrigin) {
      return {
        response: NextResponse.json(
          { error: "Cross-site request blocked." },
          { status: 403 }
        ),
      };
    }
  }

  const admin = await getCurrentAdmin();
  if (!admin) {
    return {
      response: NextResponse.json(
        { error: "Unauthorized. Please sign in to the Admin Panel." },
        { status: 401 }
      ),
    };
  }

  if (options?.allowedRoles && !options.allowedRoles.includes(admin.role)) {
    return {
      response: NextResponse.json(
        { error: "Forbidden. Insufficient privileges." },
        { status: 403 }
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
      await prisma.adminSession
        .delete({ where: { id: session.id } })
        .catch(() => {});
      await recordAuditLog({
        adminUserId: session.adminUserId,
        action: "LOGOUT",
        details: "Admin signed out.",
      });
    }
  }
}
