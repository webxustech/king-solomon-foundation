import { NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_SESSION_COOKIE,
  authenticateAdminCredentials,
  buildAdminSessionCookieOptions,
  verifySameOriginRequest,
} from "@/lib/auth";

const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  try {
    if (!(await verifySameOriginRequest())) {
      return NextResponse.json(
        { error: "Cross-site request blocked." },
        { status: 403 }
      );
    }

    let body: unknown;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Please enter a valid email and password." },
        { status: 400 }
      );
    }

    const result = await authenticateAdminCredentials(
      parsed.data.email,
      parsed.data.password
    );

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error },
        { status: result.status }
      );
    }

    const res = NextResponse.json({ ok: true, admin: result.admin });
    res.cookies.set(
      ADMIN_SESSION_COOKIE,
      result.token,
      buildAdminSessionCookieOptions(result.expiresAt)
    );
    return res;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Unable to process sign-in right now." },
      { status: 500 }
    );
  }
}
