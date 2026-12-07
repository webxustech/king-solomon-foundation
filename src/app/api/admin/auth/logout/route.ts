import { NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  destroyCurrentSession,
  verifySameOriginRequest,
} from "@/lib/auth";

export async function POST() {
  if (!(await verifySameOriginRequest())) {
    return NextResponse.json(
      { error: "Cross-site request blocked." },
      { status: 403 }
    );
  }

  await destroyCurrentSession();
  const res = NextResponse.json({ ok: true });
  res.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return res;
}
