"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Calendar,
  Mail,
  MapPin,
  PhoneCall,
  X,
  ArrowUpRight,
} from "lucide-react";
import { KsfLogo } from "@/components/brand/KsfLogo";
import { PrimaryButton } from "./PrimaryButton";
import type { SiteConfigData } from "@/lib/defaults";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Programs", href: "/programs" },
  { label: "Projects", href: "/projects" },
  { label: "News & Events", href: "/news" },
  { label: "Contact", href: "/contact" },
];

export function Header({ site }: { site: SiteConfigData }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSidebarOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
        setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const socials = [
    { label: "Facebook", href: site.facebookUrl },
    { label: "Instagram", href: site.instagramUrl },
    { label: "X", href: site.twitterUrl },
    { label: "YouTube", href: site.youtubeUrl },
  ].filter((s) => Boolean(s.href));

  return (
    <>
      <header
        className={`header-section-1 ${scrolled ? "is-scrolled" : "is-transparent"}`}
      >
        {/* EcoNest Top Announcement Bar */}
        <div className="top-bar">
          <div className="top-bar-content">
            <div className="text-wrap">
              <Calendar size={15} className="text-[#FFE175]" />
              <span>
                King Solomon Foundation Outreach • Iyara &amp; Ijumu LGA, Kogi
                State, Annual Dec 11 Widows Palliative &amp; 2026 JAMB Support
              </span>
            </div>
            <Link href="/news?type=EVENT" className="top-btn">
              View Events
            </Link>
          </div>
        </div>

        {/* EcoNest 3-Panel Curved Frosted-Transparent Navbar */}
        <div className="header-bottom-layout-2">
          {/* Panel 1: Left Curved Logo Glass Island (border-radius: 0 0 16px 0) */}
          <div className="header-left">
            <div className="logo-wrap-2">
              <Link href="/" aria-label={site.siteName}>
                <KsfLogo
                  variant="light"
                  logoPath={site.logoPath}
                  siteName={site.siteName}
                  compact
                  size="navbar"
                />
              </Link>
            </div>
          </div>

          {/* Panel 2: Center Curved Transparent Glass Island (border-radius: 0 0 16px 16px) */}
          <div className="header-middle-wrap">
            <div className="header-middle">
              <nav className="main-menu-2" aria-label="Primary Navigation">
                <ul>
                  {NAV_LINKS.map((item) => (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={isActive(item.href) ? "is-active" : ""}
                      >
                        {item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="header-info-wrap">
                <div className="header-info-3">
                  <div className="header-info-icon" aria-hidden="true">
                    <PhoneCall size={19} />
                  </div>
                  <div className="header-info-content">
                    <span>Contact Us!</span>
                    <a href={`tel:${site.contactPhone.replace(/\s+/g, "")}`}>
                      {site.contactPhone}
                    </a>
                  </div>
                </div>

                <div className="header-btn-wrap">
                  <PrimaryButton href="/programs" variant="hover-white">
                    Explore More
                  </PrimaryButton>
                </div>
              </div>
            </div>
          </div>

          {/* Panel 3: Right Curved Trigger Glass Island (border-radius: 0 0 0 16px) */}
          <div className="header-right">
            {/* Desktop Off-Canvas Foundation Info Trigger */}
            <button
              type="button"
              onClick={() => setSidebarOpen((v) => !v)}
              aria-label="Toggle foundation quick info sidebar"
              className={`header-bar-3 is-desktop-trigger ${sidebarOpen ? "active" : ""}`}
            >
              <span className="bar bar-1" />
              <span className="bar bar-2" />
              <span className="bar bar-3" />
            </button>

            {/* Mobile / Tablet Navigation Drawer Trigger */}
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile navigation menu"
              className={`header-bar-3 is-mobile-trigger ${mobileOpen ? "active" : ""}`}
            >
              <span className="bar bar-1" />
              <span className="bar bar-2" />
              <span className="bar bar-3" />
            </button>
          </div>
        </div>
      </header>

      {/* Desktop Off-Canvas Foundation Info Sidebar (EcoNest style) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-[120] hidden lg:block"
          style={{
            background: "rgba(0, 22, 20, 0.62)",
            backdropFilter: "blur(5px)",
          }}
          onClick={() => setSidebarOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="ml-auto h-full w-full max-w-[400px] bg-white text-[#15161C] shadow-2xl overflow-y-auto p-7 flex flex-col justify-between"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between pb-5 border-b border-slate-200">
                <KsfLogo
                  variant="dark"
                  logoPath={site.logoPath}
                  siteName={site.siteName}
                  compact
                />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Close sidebar"
                  className="w-10 h-10 rounded-full bg-[#F8F7F0] text-[#004540] hover:bg-[#004540] hover:text-[#FFE175] transition-colors flex items-center justify-center cursor-pointer"
                >
                  <X size={19} />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden h-44 bg-[#004540]">
                <img
                  src="/images/hero/hero-welfare.jpg"
                  alt="King Solomon Foundation Community Outreach in Iyara, Kogi State"
                  width={400}
                  height={220}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>

              <div>
                <h4
                  className="text-lg font-bold text-[#15161C] mb-2"
                  style={{ fontFamily: "var(--outfit-font)" }}
                >
                  About {site.siteName}
                </h4>
                <p className="text-sm text-[#868681] leading-relaxed">
                  {site.founderProfile.missionStatement}
                </p>
              </div>

              <div className="space-y-4 pt-2">
                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <MapPin size={18} />
                  </span>
                  <div className="text-sm">
                    <div className="font-bold text-[#15161C]">Office</div>
                    <div className="text-[#868681]">{site.officeAddress}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <PhoneCall size={18} />
                  </span>
                  <div className="text-sm">
                    <div className="font-bold text-[#15161C]">Phone</div>
                    <a
                      href={`tel:${site.contactPhone.replace(/\s+/g, "")}`}
                      className="text-[#868681] hover:text-[#004540]"
                    >
                      {site.contactPhone}
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-3.5">
                  <span className="w-11 h-11 rounded-full bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <Mail size={18} />
                  </span>
                  <div className="text-sm">
                    <div className="font-bold text-[#15161C]">Email</div>
                    <a
                      href={`mailto:${site.contactEmail}`}
                      className="text-[#868681] hover:text-[#004540] break-all"
                    >
                      {site.contactEmail}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-slate-200 space-y-4">
              {socials.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {socials.map((s) => (
                    <a
                      key={s.label}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-bold bg-[#004540] text-white hover:bg-[#FFE175] hover:text-[#004540] transition-colors"
                    >
                      {s.label}
                      <ArrowUpRight size={12} />
                    </a>
                  ))}
                </div>
              )}
              <PrimaryButton href="/contact" variant="dark">
                Send an Inquiry
              </PrimaryButton>
            </div>
          </aside>
        </div>
      )}

      {/* Mobile / Tablet Off-Canvas Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-[120] lg:hidden"
          style={{
            background: "rgba(0, 26, 24, 0.72)",
            backdropFilter: "blur(6px)",
          }}
          onClick={() => setMobileOpen(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="ml-auto h-full w-full max-w-xs flex flex-col justify-between p-7 overflow-y-auto"
            style={{ backgroundColor: "#004540", color: "#ffffff" }}
          >
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/15">
                <KsfLogo
                  variant="light"
                  logoPath={site.logoPath}
                  siteName={site.siteName}
                  compact
                />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Close navigation menu"
                  className="w-10 h-10 rounded-full bg-white/10 text-white flex items-center justify-center cursor-pointer"
                >
                  <X size={20} />
                </button>
              </div>

              <ul className="mt-7 flex flex-col gap-3">
                {NAV_LINKS.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="block px-4 py-2.5 rounded-full text-base font-semibold transition-colors"
                      style={{
                        fontFamily: "var(--outfit-font)",
                        color: isActive(item.href) ? "#FFE175" : "#ffffff",
                        backgroundColor: isActive(item.href)
                          ? "rgba(217, 217, 217, 0.16)"
                          : "transparent",
                      }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>

              <div className="mt-8">
                <PrimaryButton href="/programs" variant="hover-white">
                  Explore More
                </PrimaryButton>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/15 text-sm text-white/75 space-y-1.5">
              <p className="font-semibold text-[#FFE175]">{site.officeAddress}</p>
              <p>{site.contactPhone}</p>
              <p>{site.contactEmail}</p>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
