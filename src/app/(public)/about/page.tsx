import type { Metadata } from "next";
import {
  Briefcase,
  GraduationCap,
  Landmark,
  MapPin,
  Quote,
  Target,
  Eye,
} from "lucide-react";
import { getSiteConfig } from "@/lib/site-data";
import {
  KSF_FAQS,
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
} from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { AnimatedCounter } from "@/components/public/AnimatedCounter";
import { DynamicIcon } from "@/components/public/DynamicIcon";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { JsonLd } from "@/components/public/JsonLd";
import { FaqAccordion } from "@/components/public/FaqAccordion";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Hon. Olowonawu Solomon & KSF",
  description:
    "Meet Hon. Olowonawu Solomon, SA on Grassroots Sensitization in Kogi State, and discover King Solomon Foundation's mission across Iyara and Ijumu LGA.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About King Solomon Foundation & Founder Hon. Olowonawu Solomon",
    description:
      "Read the story of Hon. Olowonawu Solomon (King Solomon), his Iyara roots, SkyFree Travels leadership, and KSF's lasting impact across Ijumu LGA.",
    url: absoluteUrl("/about"),
    images: [{ url: absoluteUrl("/images/founder/founder-portrait.png") }],
  },
  twitter: {
    card: "summary_large_image",
    title: "About Hon. Olowonawu Solomon & King Solomon Foundation (KSF)",
    description:
      "From Iyara roots to grassroots philanthropy: learn the vision behind King Solomon Foundation in Kogi State.",
    images: [absoluteUrl("/images/founder/founder-portrait.png")],
  },
};

export default async function AboutPage() {
  const site = await getSiteConfig();
  const founder = site.founderProfile;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "About & Founder", path: "/about" },
        ])}
      />
      <JsonLd data={buildFaqJsonLd(KSF_FAQS)} />
      <PageHero
        badge="About King Solomon Foundation"
        title="Grassroots Philanthropy Built on Compassion & Integrity"
        subtitle={`Serving Iyara and Ijumu Local Government Area of Kogi State, Nigeria, led by ${founder.fullName}.`}
        breadcrumbs={[{ label: "About & Founder" }]}
        backgroundImage="/images/hero/hero-community.jpg"
      />

      {/* Founder Full Biography & Profile Section */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-6" data-aos="fade-up">
              <div className="rounded-3xl overflow-hidden shadow-xl border border-[#004540]/10">
                <img
                  src={founder.portraitImage}
                  alt={`${founder.fullName}, Founder of King Solomon Foundation in Iyara, Kogi State`}
                  width={720}
                  height={900}
                  loading="eager"
                  fetchPriority="high"
                  className="w-full h-[520px] object-cover"
                />
              </div>

              <div
                className="rounded-2xl p-6 space-y-4"
                style={{ backgroundColor: "#004540", color: "#ffffff" }}
              >
                <div className="flex items-start gap-3">
                  <Landmark size={19} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#99EF68] font-bold">
                      Public Service
                    </div>
                    <div className="text-sm text-white/90 font-medium">
                      {founder.publicTitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Briefcase size={19} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#99EF68] font-bold">
                      Corporate Leadership
                    </div>
                    <div className="text-sm text-white/90 font-medium">
                      {founder.businessTitle}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin size={19} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase tracking-wider text-[#99EF68] font-bold">
                      Hometown &amp; Roots
                    </div>
                    <div className="text-sm text-white/90 font-medium">
                      {founder.origin}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7" data-aos="fade-up" data-aos-delay="150">
              <span className="e-subtitle">Meet Our Founder</span>
              <h2 className="mb-2">{founder.fullName}</h2>
              <p className="text-base font-semibold text-[#004540] mb-6">
                {founder.foundationRole} • Popularly Known as &ldquo;{founder.popularName}&rdquo;
              </p>

              <div
                className="rounded-2xl p-6 mb-7 relative"
                style={{
                  backgroundColor: "#F8F7F0",
                  borderLeft: "4px solid #85BF18",
                }}
              >
                <Quote
                  size={28}
                  className="text-[#004540]/15 absolute top-4 right-5"
                />
                <p className="text-[#15161C] text-lg font-medium italic leading-relaxed">
                  &ldquo;{founder.quote}&rdquo;
                </p>
              </div>

              <div className="space-y-4 text-[#383838] leading-relaxed mb-8">
                {founder.fullBiography.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>

              {/* Educational Roots */}
              <div
                className="rounded-2xl p-6 mb-8"
                style={{
                  backgroundColor: "#F8F7F0",
                  border: "1px solid rgba(0,69,64,0.08)",
                }}
              >
                <div className="flex items-center gap-2.5 font-bold text-[#004540] mb-4">
                  <GraduationCap size={20} className="text-[#85BF18]" />
                  <span style={{ fontFamily: "var(--outfit-font)" }}>
                    Educational Background
                  </span>
                </div>
                <ul className="space-y-2.5">
                  {founder.education.map((school) => (
                    <li
                      key={school}
                      className="flex items-center gap-3 text-sm font-medium text-[#15161C]"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#85BF18]" />
                      <span>{school}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap gap-4">
                <PrimaryButton href="/programs" variant="dark">
                  Explore KSF Programs
                </PrimaryButton>
                <PrimaryButton href="/projects" variant="gold">
                  View Completed Projects
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision Band */}
      <section className="e-section" style={{ backgroundColor: "#F8F7F0" }}>
        <div className="e-container">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="e-card p-8" data-aos="fade-up">
              <span className="w-14 h-14 rounded-2xl bg-[#004540] text-[#FFE175] flex items-center justify-center mb-5">
                <Target size={26} />
              </span>
              <h3 className="mb-3">Our Mission</h3>
              <p className="text-[#383838] leading-relaxed">
                {founder.missionStatement}
              </p>
            </div>
            <div className="e-card p-8" data-aos="fade-up" data-aos-delay="150">
              <span className="w-14 h-14 rounded-2xl bg-[#85BF18] text-white flex items-center justify-center mb-5">
                <Eye size={26} />
              </span>
              <h3 className="mb-3">Our Vision</h3>
              <p className="text-[#383838] leading-relaxed">
                {founder.visionStatement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Stats Band */}
      <section className="e-section-sm" style={{ backgroundColor: "#004540" }}>
        <div className="e-container">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {site.impactStats.map((stat, idx) => (
              <div key={idx} className="space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#FFE175]/15 text-[#FFE175] flex items-center justify-center mb-3">
                  <DynamicIcon name={stat.iconName} size={23} />
                </div>
                <div
                  className="text-4xl font-extrabold"
                  style={{ fontFamily: "var(--outfit-font)", color: "#FFE175" }}
                >
                  <AnimatedCounter
                    value={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </div>
                <div className="text-white font-bold text-base">{stat.label}</div>
                <p className="text-white/75 text-xs leading-relaxed">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="text-center max-w-2xl mx-auto mb-12" data-aos="fade-up">
            <span className="e-subtitle">Foundation Stewardship</span>
            <h2>Leadership &amp; Grassroots Coordinators</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {site.leadership.map((member, idx) => (
              <article key={idx} className="e-card flex flex-col">
                <div className="e-card-img-wrap h-60 bg-[#004540]">
                  <img
                    src={member.image}
                    alt={`${member.name} - ${member.role} at King Solomon Foundation`}
                    width={480}
                    height={360}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex-1">
                  <div className="text-xs font-bold uppercase text-[#85BF18] mb-1">
                    {member.role}
                  </div>
                  <h4 className="text-lg font-bold mb-2">{member.name}</h4>
                  <p className="text-sm text-[#868681] leading-relaxed">
                    {member.bio}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Frequently Asked Questions (SEO & AEO Answer Engine Section) */}
      <section className="e-section" style={{ backgroundColor: "#F8F7F0" }}>
        <div className="e-container max-w-4xl">
          <div className="text-center max-w-2xl mx-auto mb-12" data-aos="fade-up">
            <span className="e-subtitle">Frequently Asked Questions</span>
            <h2>
              Key Facts About{" "}
              <span style={{ color: "#004540" }}>King Solomon Foundation</span>
            </h2>
            <p className="mt-3 text-[#868681]">
              Direct answers about Hon. Olowonawu Solomon, KSF scholarships,
              widow palliatives, healthcare support, and our outreach across
              Ijumu LGA.
            </p>
          </div>
          <FaqAccordion items={KSF_FAQS} />
        </div>
      </section>
    </>
  );
}
