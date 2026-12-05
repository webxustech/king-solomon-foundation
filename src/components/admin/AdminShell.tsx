"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Megaphone,
  Newspaper,
  Mail,
  Settings,
  LogOut,
  ExternalLink,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";
import { KsfLogo } from "@/components/brand/KsfLogo";

const ADMIN_NAV = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Programs", href: "/admin/programs", icon: Layers },
  { label: "Campaigns", href: "/admin/campaigns", icon: Megaphone },
  { label: "Blogs / News", href: "/admin/news", icon: Newspaper },
  { label: "Messages", href: "/admin/messages", icon: Mail },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminShell({
  admin,
  unreadCount,
  children,
}: {
  admin: { name: string; email: string; role: string };
  unreadCount: number;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  }

  const isActive = (href: string) =>
    href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);

  const navContent = (
    <div className="flex flex-col h-full justify-between">
      <div>
        <div className="p-5 border-b border-white/10">
          <KsfLogo variant="light" compact />
          <div className="mt-3 text-[11px] font-bold uppercase tracking-widest text-[#99EF68]">
            Private Admin Backend
          </div>
        </div>

        <nav className="p-4 space-y-1.5" aria-label="Admin Navigation">
          {ADMIN_NAV.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-colors ${
                  active
                    ? "bg-[#FFE175] text-[#004540]"
                    : "text-white/80 hover:bg-white/10 hover:text-white"
                }`}
              >
                <span className="flex items-center gap-3">
                  <item.icon size={18} />
                  {item.label}
                </span>
                {item.href === "/admin/messages" && unreadCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-xs font-bold ${
                      active
                        ? "bg-[#004540] text-[#FFE175]"
                        : "bg-[#85BF18] text-white"
                    }`}
                  >
                    {unreadCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 space-y-2">
        <div className="px-3 py-2 rounded-xl bg-white/5 text-xs">
          <div className="font-bold text-white truncate">{admin.name}</div>
          <div className="text-white/65 truncate">{admin.email}</div>
        </div>
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-white/80 hover:bg-white/10 hover:text-[#FFE175]"
        >
          <ExternalLink size={15} />
          View Public Website
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold text-red-200 hover:bg-red-500/20 hover:text-white cursor-pointer"
        >
          <LogOut size={15} />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F6F2] text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside
        className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen"
        style={{ backgroundColor: "#004540" }}
      >
        {navContent}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-black/50"
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-72 h-full relative"
            style={{ backgroundColor: "#004540" }}
          >
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="absolute top-4 right-4 text-white p-1.5"
              aria-label="Close sidebar"
            >
              <X size={20} />
            </button>
            {navContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="lg:hidden sticky top-0 z-30 bg-[#004540] text-white px-4 py-3 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-lg bg-white/10"
            aria-label="Open menu"
          >
            <Menu size={20} />
          </button>
          <span className="font-bold text-sm text-[#FFE175]">KSF Admin Panel</span>
          <Link href="/" target="_blank" className="text-xs text-white/80">
            Site ↗
          </Link>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
