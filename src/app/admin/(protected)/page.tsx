import Link from "next/link";
import {
  Layers,
  Megaphone,
  CheckCircle2,
  Newspaper,
  Mail,
  Server,
  ArrowRight,
  Clock,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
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
      take: 5,
    }),
    prisma.adminAuditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      include: { adminUser: { select: { name: true } } },
    }),
  ]);

  const smtpConfigured = Boolean(smtp?.enabled && smtp?.host);

  const cards = [
    {
      label: "Core Programs",
      value: totalPrograms,
      href: "/admin/programs",
      icon: Layers,
      accent: "#004540",
    },
    {
      label: "Active Campaigns",
      value: activeCampaigns,
      href: "/admin/campaigns",
      icon: Megaphone,
      accent: "#85BF18",
    },
    {
      label: "Completed Projects",
      value: completedProjects,
      href: "/admin/campaigns",
      icon: CheckCircle2,
      accent: "#004540",
    },
    {
      label: "Blogs / News & Events",
      value: totalPosts,
      href: "/admin/news",
      icon: Newspaper,
      accent: "#004540",
    },
    {
      label: "Unread Messages",
      value: unreadMessages,
      sub: `${totalMessages} total inquiries`,
      href: "/admin/messages",
      icon: Mail,
      accent: unreadMessages > 0 ? "#dc2626" : "#004540",
    },
    {
      label: "SMTP Email Server",
      value: smtpConfigured ? "Active" : "Not Set",
      sub: smtpConfigured ? smtp?.host : "Configure in Settings",
      href: "/admin/settings",
      icon: Server,
      accent: smtpConfigured ? "#16a34a" : "#d97706",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold text-[#15161C]"
            style={{ fontFamily: "var(--outfit-font)" }}
          >
            Dashboard Overview
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            King Solomon Foundation (KSF), live content, messages, and system
            health.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/campaigns"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#004540] text-[#FFE175] hover:opacity-90"
          >
            + Manage Campaigns
          </Link>
          <Link
            href="/admin/news"
            className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[#FFE175] text-[#004540] hover:opacity-90"
          >
            + Publish News / Event
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-xs hover:border-[#85BF18] transition flex items-start justify-between"
          >
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {card.label}
              </div>
              <div
                className="text-3xl font-extrabold text-[#15161C] mt-2"
                style={{ fontFamily: "var(--outfit-font)" }}
              >
                {card.value}
              </div>
              {card.sub && (
                <div className="text-xs text-slate-500 mt-1">{card.sub}</div>
              )}
            </div>
            <span
              className="w-11 h-11 rounded-xl flex items-center justify-center text-white shrink-0"
              style={{ backgroundColor: card.accent }}
            >
              <card.icon size={20} />
            </span>
          </Link>
        ))}
      </div>

      {/* Recent Inquiries & Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2
              className="text-lg font-bold text-[#15161C]"
              style={{ fontFamily: "var(--outfit-font)" }}
            >
              Recent Contact Inquiries
            </h2>
            <Link
              href="/admin/messages"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#004540] hover:text-[#85BF18]"
            >
              Open Inbox <ArrowRight size={14} />
            </Link>
          </div>

          {recentMessages.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No inquiries received yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {recentMessages.map((msg) => (
                <Link
                  key={msg.id}
                  href="/admin/messages"
                  className="py-3.5 flex items-start justify-between gap-4 hover:bg-slate-50 -mx-2 px-2 rounded-xl transition"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[#15161C] truncate">
                        {msg.name}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          msg.status === "UNREAD"
                            ? "bg-amber-100 text-amber-800"
                            : msg.status === "REPLIED"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#004540] truncate mt-0.5">
                      {msg.subject}
                    </div>
                    <div className="text-xs text-slate-500 truncate mt-0.5">
                      {msg.message}
                    </div>
                  </div>
                  <span className="text-[11px] text-slate-400 shrink-0">
                    {new Date(msg.createdAt).toLocaleDateString()}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/80 p-6">
          <div className="flex items-center justify-between mb-5">
            <h2
              className="text-lg font-bold text-[#15161C]"
              style={{ fontFamily: "var(--outfit-font)" }}
            >
              Recent Admin Activity
            </h2>
            <Link
              href="/admin/settings"
              className="inline-flex items-center gap-1 text-xs font-bold text-[#004540] hover:text-[#85BF18]"
            >
              Security Log <ArrowRight size={14} />
            </Link>
          </div>

          {recentLogs.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">
              No activity logged yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 text-xs border-b border-slate-100 pb-3 last:border-0"
                >
                  <Clock size={14} className="text-[#85BF18] shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="font-bold text-slate-800">{log.action}</div>
                    {log.details && (
                      <div className="text-slate-500 truncate">{log.details}</div>
                    )}
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {new Date(log.createdAt).toLocaleString()}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
