import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { SafeImage } from "@/components/public/SafeImage";

interface PageHeroProps {
  badge: string;
  title: string;
  subtitle: string;
  breadcrumbs: { label: string; href?: string }[];
  backgroundImage?: string | null;
}

export function PageHero({
  badge,
  title,
  subtitle,
  breadcrumbs,
  backgroundImage,
}: PageHeroProps) {
  const bgUrl = backgroundImage || "/images/hero/hero-education.webp";

  return (
    <section className="e-page-hero">
      <SafeImage
        src={bgUrl}
        alt=""
        aria-hidden="true"
        fill
        priority
        fetchPriority="high"
        sizes="100vw"
        className="object-cover object-center z-0"
      />
      <div className="e-page-hero-overlay" aria-hidden="true" />
      <div className="e-container relative z-10">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm text-white/80 mb-5"
          style={{ fontFamily: "var(--albert-sans-font)" }}
        >
          <Link href="/" className="hover:text-[#FFE175] transition-colors">
            Home
          </Link>
          {breadcrumbs.map((crumb, idx) => (
            <span key={idx} className="inline-flex items-center gap-2">
              <ChevronRight size={14} className="text-[#FFE175]" />
              {crumb.href ? (
                <Link
                  href={crumb.href}
                  className="hover:text-[#FFE175] transition-colors"
                >
                  {crumb.label}
                </Link>
              ) : (
                <span className="text-[#FFE175] font-semibold">
                  {crumb.label}
                </span>
              )}
            </span>
          ))}
        </nav>

        <span className="e-subtitle is-light">{badge}</span>
        <h1
          className="max-w-3xl mb-4"
          style={{ color: "#ffffff", fontFamily: "var(--outfit-font)" }}
        >
          {title}
        </h1>
        <p className="text-white/85 text-lg max-w-2xl leading-relaxed">
          {subtitle}
        </p>
      </div>
    </section>
  );
}
