import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdminApi } from "@/lib/auth";

export async function GET() {
  const auth = await requireAdminApi();
  if ("response" in auth) return auth.response;

  const [
    totalPrograms,
    activeCampaigns,
    completedProjects,
    totalPosts,
    unreadMessages,
    totalMessages,
    smtp,
    recentMessages,
    recentLogs,
  ] = await Promise.all([
    prisma.program.count(),
    prisma.campaign.count({ where: { status: "ACTIVE" } }),
    prisma.campaign.count({ where: { status: "COMPLETED" } }),
    prisma.blogPost.count(),
    prisma.contactMessage.count({ where: { status: "UNREAD" } }),
    prisma.contactMessage.count(),
    prisma.smtpConfig.findUnique({ where: { id: "default" } }),
    prisma.contactMessage.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { adminUser: { select: { name: true, email: true } } },
    }),
  ]);

  return NextResponse.json({
    stats: {
      totalPrograms,
      activeCampaigns,
      completedProjects,
      totalPosts,
      unreadMessages,
      totalMessages,
      smtpEnabled: Boolean(smtp?.enabled && smtp?.host),
    },
    recentMessages,
    recentLogs,
  });
}
