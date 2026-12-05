import Link from "next/link";
import { Mail, MapPin, Phone, Clock, ArrowUpRight } from "lucide-react";
import { KsfLogo } from "@/components/brand/KsfLogo";
import type { SiteConfigData } from "@/lib/defaults";

export function Footer({ site }: { site: SiteConfigData }) {
  const currentYear = new Date().getFullYear();

  const socials = [
    { label: "Facebook", href: site.facebookUrl },
    { label: "Instagram", href: site.instagramUrl },
    { label: "X / Twitter", href: site.twitterUrl },
    { label: "YouTube", href: site.youtubeUrl },
  ].filter((s) => Boolean(s.href));

  return (
    <footer className="footer-section-2">
      {/* Subtle decorative radial glows matching EcoNest organic texture */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          top: "-120px",
          right: "-80px",
          width: "360px",
          height: "360px",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(133,191,24,0.18) 0%, transparent 70%)",
          pointerEvents: "none",
        }}
      />

      <div className="e-container relative z-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <Link href="/" aria-label={site.siteName}>
              <KsfLogo
                variant="light"
                logoPath={site.logoPath}
                siteName={site.siteName}
              />
            </Link>
            <p className="text-white/80 text-[15.5px] leading-relaxed max-w-sm">
              {site.tagline}. Founded by {site.founderProfile.fullName} to champion
              education, widow and elderly welfare, youth vocational empowerment,
              healthcare institutions, and local cultural heritage across Iyara and
              Ijumu LGA, Kogi State.
            </p>
            {socials.length > 0 && (
              <div className="flex flex-wrap gap-2.5 pt-2">
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-white bg-white/10 hover:bg-[#FFE175] hover:text-[#004540] transition-colors"
                    style={{ fontFamily: "var(--albert-sans-font)" }}
                  >
                    {s.label}
                    <ArrowUpRight size={13} />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2">
            <h4
              className="text-white text-lg font-bold mb-5 flex items-center gap-2"
              style={{ color: "#ffffff", fontFamily: "var(--outfit-font)" }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#85BF18] inline-block" />
              Foundation
            </h4>
            <ul className="space-y-3 text-[15px]">
              {[
                { label: "Home", href: "/" },
                { label: "About & Founder", href: "/about" },
                { label: "Core Programs", href: "/programs" },
                { label: "Impact Projects", href: "/projects" },
                { label: "News & Events", href: "/news" },
                { label: "Contact Us", href: "/contact" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-white/78 hover:text-[#FFE175] transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Core Pillars */}
          <div className="lg:col-span-3">
            <h4
              className="text-white text-lg font-bold mb-5 flex items-center gap-2"
              style={{ color: "#ffffff", fontFamily: "var(--outfit-font)" }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#FFE175] inline-block" />
              Core Pillars
            </h4>
            <ul className="space-y-3 text-[15px]">
              <li>
                <Link
                  href="/programs/education-student-support"
                  className="text-white/78 hover:text-[#FFE175] transition-colors"
                >
                  Education & JAMB/WAEC Support
                </Link>
              </li>
              <li>
                <Link
                  href="/programs/women-widow-welfare"
                  className="text-white/78 hover:text-[#FFE175] transition-colors"
                >
                  Women & Widow Welfare
                </Link>
              </li>
              <li>
                <Link
                  href="/programs/youth-skills-economic-empowerment"
                  className="text-white/78 hover:text-[#FFE175] transition-colors"
                >
                  Youth Skills & Empowerment
                </Link>
              </li>
              <li>
                <Link
                  href="/programs/healthcare-institutions-culture"
                  className="text-white/78 hover:text-[#FFE175] transition-colors"
                >
                  Healthcare & Cultural Heritage
                </Link>
              </li>
            </ul>
          </div>

          {/* Office & Community Reach (clean replacement for newsletter signup) */}
          <div className="lg:col-span-3">
            <h4
              className="text-white text-lg font-bold mb-5 flex items-center gap-2"
              style={{ color: "#ffffff", fontFamily: "var(--outfit-font)" }}
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#85BF18] inline-block" />
              Grassroots Office
            </h4>
            <ul className="space-y-3.5 text-[15px] text-white/80">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                <span>{site.officeAddress}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-[#FFE175] shrink-0" />
                <a
                  href={`tel:${site.contactPhone.replace(/\s+/g, "")}`}
                  className="hover:text-[#FFE175] transition-colors"
                >
                  {site.contactPhone}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-[#FFE175] shrink-0" />
                <a
                  href={`mailto:${site.contactEmail}`}
                  className="hover:text-[#FFE175] transition-colors break-all"
                >
                  {site.contactEmail}
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Clock size={18} className="text-[#FFE175] shrink-0" />
                <span>{site.officeHours}</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Signature EcoNest Warm Gold Rounded Footer Bottom Bar */}
      <div className="footer-bottom relative z-10">
        <div className="e-container flex flex-col sm:flex-row items-center justify-between gap-3 text-sm font-semibold">
          <p style={{ fontFamily: "var(--albert-sans-font)", color: "#004540" }}>
            © {currentYear} {site.siteName}. All Rights Reserved.
          </p>
          <p style={{ fontFamily: "var(--albert-sans-font)", color: "#004540" }}>
            Serving Iyara, Ogidi, Ayere, Ekinrin-Adde & Ijumu LGA, Kogi State, Nigeria.
          </p>
        </div>
      </div>
    </footer>
  );
}
