import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET(req: Request) {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");

  const validStatuses = ["UNREAD", "READ", "REPLIED", "ARCHIVED"];
  const where =
    status && validStatuses.includes(status)
      ? { status: status as "UNREAD" | "READ" | "REPLIED" | "ARCHIVED" }
      : {};

  const messages = await prisma.contactMessage.findMany({
    where,
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ messages });
}
