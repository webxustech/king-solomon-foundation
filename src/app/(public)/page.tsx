import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  MapPin,
  Mail,
  Phone,
  Quote,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  getPublicCampaigns,
  getPublicPosts,
  getPublicPrograms,
  getSiteConfig,
} from "@/lib/site-data";
import { HeroSlider } from "@/components/home/HeroSlider";
import { AnimatedCounter } from "@/components/public/AnimatedCounter";
import { DynamicIcon } from "@/components/public/DynamicIcon";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { SafeImage } from "@/components/public/SafeImage";

const ActiveCampaignsSlider = dynamic(() =>
  import("@/components/home/ActiveCampaignsSlider").then(
    (m) => m.ActiveCampaignsSlider
  )
);
const CompletedProjectsShowcase = dynamic(() =>
  import("@/components/home/CompletedProjectsShowcase").then(
    (m) => m.CompletedProjectsShowcase
  )
);
const TestimonialsSlider = dynamic(() =>
  import("@/components/home/TestimonialsSlider").then(
    (m) => m.TestimonialsSlider
  )
);
const ContactInquiryForm = dynamic(() =>
  import("@/components/public/ContactInquiryForm").then(
    (m) => m.ContactInquiryForm
  )
);

export const revalidate = 300;

export default async function HomePage() {
  const [site, programs, activeCampaigns, completedProjects, newsPosts, eventPosts] =
    await Promise.all([
      getSiteConfig(),
      getPublicPrograms(),
      getPublicCampaigns("ACTIVE"),
      getPublicCampaigns("COMPLETED"),
      getPublicPosts("NEWS"),
      getPublicPosts("EVENT"),
    ]);

  const founder = site.founderProfile;

  return (
    <>
      {/* 1. Hero Slider (hero-slider-active-1) */}
      <HeroSlider slides={site.heroSlides} />

      {/* 2. About Us + Founder's Message Section (about-us-section) */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Editorial Collage */}
            <div className="lg:col-span-6 relative" data-aos="fade-up">
              <div className="grid grid-cols-12 gap-4 items-end">
                <div className="col-span-7">
                  <div className="rounded-2xl overflow-hidden shadow-xl border border-black/5 relative h-[430px]">
                    <SafeImage
                      src={founder.portraitImage}
                      alt={`${founder.fullName}, Founder of King Solomon Foundation in Iyara, Kogi State`}
                      fill
                      sizes="(max-width: 1024px) 58vw, 28vw"
                      className="object-cover"
                    />
                  </div>
                </div>
                <div className="col-span-5 space-y-4">
                  <div className="rounded-2xl overflow-hidden shadow-lg border border-black/5 relative h-48">
                    <SafeImage
                      src="/images/hero/hero-welfare.webp"
                      alt="King Solomon Foundation annual widows and community palliative outreach in Iyara"
                      fill
                      sizes="(max-width: 1024px) 42vw, 20vw"
                      className="object-cover"
                    />
                  </div>
                  <div
                    className="rounded-2xl p-5"
                    style={{
                      backgroundColor: "#004540",
                      color: "#ffffff",
                    }}
                  >
                    <div
                      className="text-3xl font-extrabold"
                      style={{ fontFamily: "var(--outfit-font)", color: "#FFE175" }}
                    >
                      Iyara &amp; Ijumu
                    </div>
                    <p className="text-xs text-white/80 mt-1.5 leading-relaxed">
                      Grassroots philanthropy rooted in Kogi State, direct,
                      transparent, and community focused.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Story & Founder's Message */}
            <div className="lg:col-span-6" data-aos="fade-up" data-aos-delay="200">
              <span className="e-subtitle">About King Solomon Foundation</span>
              <h2 className="mb-5">
                Rooted in Iyara, Uplifting{" "}
                <span style={{ color: "#004540" }}>Every Generation</span>
              </h2>
              <p className="text-[#868681] leading-relaxed mb-5">
                {founder.shortBio}
              </p>

              {/* Founder's Message Card */}
              <div
                className="rounded-2xl p-6 mb-6 relative"
                style={{
                  backgroundColor: "#F8F7F0",
                  borderLeft: "4px solid #85BF18",
                }}
              >
                <Quote
                  size={28}
                  className="text-[#004540]/20 absolute top-4 right-5"
                />
                <p className="text-[#15161C] font-medium italic leading-relaxed mb-3">
                  &ldquo;{founder.quote}&rdquo;
                </p>
                <div className="text-sm font-bold text-[#004540]">
                  {founder.fullName} ({founder.popularName})
                </div>
                <div className="text-xs text-[#868681] mt-0.5">
                  {founder.publicTitle}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
                {[
                  "500 Free JAMB Forms (2026 Rollout)",
                  "20+ Annual WAEC & GCE Scholars",
                  "Annual Dec 11 Widows Palliatives",
                  "₦1M Iyara Anglican Nursing School Grant",
                ].map((bullet) => (
                  <div
                    key={bullet}
                    className="flex items-center gap-2.5 text-sm font-semibold text-[#15161C]"
                  >
                    <CheckCircle2
                      size={18}
                      className="text-[#85BF18] shrink-0"
                    />
                    <span>{bullet}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <PrimaryButton href="/about" variant="dark">
                  Founder Biography &amp; Vision
                </PrimaryButton>
                <PrimaryButton href="/contact" variant="gold">
                  Contact Foundation
                </PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Achievements / Impact Counters Section (company-achievements-section) */}
      <section className="pb-12 bg-white">
        <div className="e-container">
          <div
            className="rounded-3xl p-8 sm:p-12"
            style={{
              backgroundColor: "#004540",
              backgroundImage:
                "radial-gradient(circle at 90% 15%, rgba(133,191,24,0.22) 0%, transparent 45%)",
            }}
            data-aos="fade-up"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {site.impactStats.map((stat, idx) => (
                <div
                  key={idx}
                  className="flex flex-col gap-3 border-b sm:border-b-0 sm:border-r border-white/12 last:border-0 pb-6 sm:pb-0 sm:pr-6"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#FFE175]/15 text-[#FFE175] flex items-center justify-center">
                    <DynamicIcon name={stat.iconName} size={24} />
                  </div>
                  <div
                    className="text-4xl sm:text-5xl font-extrabold"
                    style={{
                      fontFamily: "var(--outfit-font)",
                      color: "#FFE175",
                    }}
                  >
                    <AnimatedCounter
                      value={stat.value}
                      prefix={stat.prefix}
                      suffix={stat.suffix}
                    />
                  </div>
                  <div
                    className="text-base font-bold text-white"
                    style={{ fontFamily: "var(--outfit-font)" }}
                  >
                    {stat.label}
                  </div>
                  <p className="text-xs text-white/75 leading-relaxed">
                    {stat.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 4. What We Do / Core Pillars Section (what-we-do-section) */}
      <section
        className="e-section relative"
        style={{ backgroundColor: "#F8F7F0" }}
      >
        <div className="e-container">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
            data-aos="fade-up"
          >
            <div className="max-w-2xl">
              <span className="e-subtitle">What We Do</span>
              <h2>
                Four Core Pillars Driving{" "}
                <span style={{ color: "#004540" }}>Grassroots Impact</span>
              </h2>
            </div>
            <PrimaryButton href="/programs" variant="dark">
              Explore All Programs
            </PrimaryButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {programs.slice(0, 4).map((prog, idx) => (
              <article
                key={prog.id}
                data-aos="fade-up"
                data-aos-delay={String((idx + 1) * 150)}
                className="e-card p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <span
                      className="w-14 h-14 rounded-2xl flex items-center justify-center"
                      style={{
                        backgroundColor: "#004540",
                        color: "#FFE175",
                      }}
                    >
                      <DynamicIcon name={prog.iconName} size={26} />
                    </span>
                    <span
                      className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{
                        backgroundColor: "rgba(133,191,24,0.14)",
                        color: "#004540",
                      }}
                    >
                      0{idx + 1}
                    </span>
                  </div>

                  <div className="text-xs font-bold uppercase tracking-wider text-[#85BF18] mb-2">
                    {prog.category}
                  </div>
                  <h3 className="text-xl mb-3 leading-snug">
                    <Link
                      href={`/programs/${prog.slug}`}
                      className="hover:text-[#004540] transition-colors"
                    >
                      {prog.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-[#868681] leading-relaxed mb-5">
                    {prog.shortDesc}
                  </p>
                </div>

                <div>
                  {prog.impactMetric && (
                    <div className="text-xs font-semibold text-[#004540] bg-[#F8F7F0] rounded-lg px-3 py-2 mb-4">
                      {prog.impactMetric}
                    </div>
                  )}
                  <Link
                    href={`/programs/${prog.slug}`}
                    className="inline-flex items-center gap-1.5 text-sm font-bold text-[#004540] hover:text-[#85BF18] transition-colors"
                    style={{ fontFamily: "var(--albert-sans-font)" }}
                  >
                    Learn More
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Why Us / Mission & Geographic Reach Section (why-us-section) */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6" data-aos="fade-up">
              <span className="e-subtitle">Why King Solomon Foundation</span>
              <h2 className="mb-5">
                Direct Grassroots Stewardship Across{" "}
                <span style={{ color: "#004540" }}>Ijumu LGA</span>
              </h2>
              <p className="text-[#868681] leading-relaxed mb-6">
                {founder.missionStatement}
              </p>

              <div className="space-y-4 mb-8">
                {[
                  {
                    title: "Community-Verified Outreach",
                    desc: "Working hand-in-hand with school principals, ward elders, and community groups across Iyara, Ogidi, Ayere, and Ekinrin-Adde.",
                  },
                  {
                    title: "Consistent Annual Commitments",
                    desc: "From the December 11 widows outreach to yearly JAMB/WAEC sponsorships and Primary 1–3 writing material drives, KSF delivers year after year.",
                  },
                  {
                    title: "Preserving Heritage & Institutions",
                    desc: "Investing in institutions like the Iyara Anglican Church Nursing School while celebrating cultural unity through Iyara Day.",
                  },
                ].map((row) => (
                  <div
                    key={row.title}
                    className="flex items-start gap-4 p-4 rounded-2xl"
                    style={{ backgroundColor: "#F8F7F0" }}
                  >
                    <span className="w-10 h-10 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0 mt-0.5">
                      <ShieldCheck size={20} />
                    </span>
                    <div>
                      <h4 className="text-base font-bold mb-1">{row.title}</h4>
                      <p className="text-sm text-[#868681] leading-relaxed">
                        {row.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <PrimaryButton href="/about" variant="dark">
                Our Story &amp; Leadership
              </PrimaryButton>
            </div>

            <div className="lg:col-span-6" data-aos="fade-up" data-aos-delay="200">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl h-[500px]">
                <SafeImage
                  src="/images/hero/hero-education.webp"
                  alt="Students supported by King Solomon Foundation JAMB and writing materials drive in Ijumu LGA"
                  fill
                  sizes="(max-width: 1024px) 100vw, 48vw"
                  className="object-cover"
                />
                <div
                  className="absolute bottom-6 left-6 right-6 rounded-2xl p-6"
                  style={{
                    backgroundColor: "rgba(0, 69, 64, 0.9)",
                    backdropFilter: "blur(10px)",
                    border: "1px solid rgba(255,225,117,0.3)",
                  }}
                >
                  <div className="flex items-center gap-2 text-[#FFE175] text-xs font-bold uppercase tracking-wider mb-1.5">
                    <Sparkles size={14} />
                    Our Vision for Kogi State
                  </div>
                  <p className="text-white/90 text-sm leading-relaxed">
                    {founder.visionStatement}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Active Campaigns / Initiatives Carousel (our-camping-section — zero donations) */}
      <ActiveCampaignsSlider campaigns={activeCampaigns} />

      {/* 7. Founder & Leadership Coordinators (volunteer-section — zero volunteer signup forms) */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="text-center max-w-2xl mx-auto mb-14" data-aos="fade-up">
            <span className="e-subtitle">Leadership &amp; Stewardship</span>
            <h2>
              Guided by Grassroots{" "}
              <span style={{ color: "#004540" }}>Commitment</span>
            </h2>
            <p className="mt-3 text-[#868681]">
              Dedicated community coordinators ensuring every KSF initiative
              reaches families across Iyara and Ijumu Local Government Area.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {site.leadership.map((member, idx) => (
              <article
                key={idx}
                data-aos="fade-up"
                data-aos-delay={String((idx + 1) * 120)}
                className="e-card flex flex-col"
              >
                <div className="e-card-img-wrap h-64 bg-[#004540] relative">
                  <SafeImage
                    src={member.image}
                    alt={`${member.name} - ${member.role} at King Solomon Foundation`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wide text-[#85BF18] mb-1">
                      {member.role}
                    </div>
                    <h4 className="text-lg font-bold mb-2">{member.name}</h4>
                    <p className="text-sm text-[#868681] leading-relaxed">
                      {member.bio}
                    </p>
                  </div>
                  <div className="mt-4 pt-3 border-t border-black/8 flex items-center gap-1.5 text-xs font-semibold text-[#004540]">
                    <MapPin size={13} className="text-[#85BF18]" />
                    {member.location}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Completed Projects Showcase (completed-project-section) */}
      <CompletedProjectsShowcase projects={completedProjects} />

      {/* 9. Testimonials Slider (testimonial) */}
      <TestimonialsSlider testimonials={site.testimonials} />

      {/* 10. Community Institutions & Partners Marquee (major-partners) */}
      <section
        className="py-16 overflow-hidden border-y border-[#004540]/8"
        style={{ backgroundColor: "#F8F7F0" }}
      >
        <div className="e-container mb-8 text-center">
          <span className="text-xs font-bold uppercase tracking-widest text-[#004540]">
            Community Institutions, Schools &amp; Cultural Partners
          </span>
        </div>
        <div className="overflow-hidden">
          <div className="partner-marquee-track gap-6">
            {[...site.partners, ...site.partners].map((partner, idx) => (
              <div
                key={idx}
                className="px-7 py-4 rounded-full bg-white border border-[#004540]/10 shadow-xs flex items-center gap-3 shrink-0"
              >
                <span className="w-2.5 h-2.5 rounded-full bg-[#85BF18]" />
                <span
                  className="font-bold text-[#004540] text-sm whitespace-nowrap"
                  style={{ fontFamily: "var(--outfit-font)" }}
                >
                  {partner.name}
                </span>
                <span className="text-xs text-[#868681] whitespace-nowrap">
                  • {partner.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Quick Contact Inquiry Section (contact-us) */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div
            className="rounded-3xl p-7 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start"
            style={{
              backgroundColor: "#F8F7F0",
              border: "1px solid rgba(0, 69, 64, 0.08)",
            }}
            data-aos="fade-up"
          >
            <div className="lg:col-span-5 space-y-6">
              <span className="e-subtitle">Get In Touch</span>
              <h2>
                Reach the{" "}
                <span style={{ color: "#004540" }}>KSF Secretariat</span>
              </h2>
              <p className="text-[#868681] leading-relaxed">
                Have questions about our education support, community welfare
                outreaches, school partnerships, or media inquiries in Iyara and
                Ijumu LGA? Send us a message directly.
              </p>

              <div className="space-y-4 pt-2">
                <div className="flex items-start gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <MapPin size={19} />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase text-[#868681]">
                      Office Address
                    </div>
                    <div className="font-semibold text-[#15161C] text-sm">
                      {site.officeAddress}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <Phone size={19} />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase text-[#868681]">
                      Phone
                    </div>
                    <div className="font-semibold text-[#15161C] text-sm">
                      {site.contactPhone}
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3.5">
                  <span className="w-11 h-11 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                    <Mail size={19} />
                  </span>
                  <div>
                    <div className="text-xs font-bold uppercase text-[#868681]">
                      Official Email
                    </div>
                    <div className="font-semibold text-[#15161C] text-sm">
                      {site.contactEmail}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#004540]/8">
              <ContactInquiryForm compact />
            </div>
          </div>
        </div>
      </section>

      {/* 12. Upcoming Community Events Section (our-events-section) */}
      {eventPosts.length > 0 && (
        <section className="e-section bg-white pt-0">
          <div className="e-container">
            <div
              className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
              data-aos="fade-up"
            >
              <div>
                <span className="e-subtitle">Community Calendar</span>
                <h2>
                  Annual Outreaches &amp;{" "}
                  <span style={{ color: "#004540" }}>Cultural Events</span>
                </h2>
              </div>
              <PrimaryButton href="/news?type=EVENT" variant="dark">
                All Events
              </PrimaryButton>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
              {eventPosts.slice(0, 2).map((evt, idx) => (
                <article
                  key={evt.id}
                  data-aos="fade-up"
                  data-aos-delay={String((idx + 1) * 150)}
                  className="e-card grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
                >
                  <div className="sm:col-span-5 e-card-img-wrap min-h-[220px] bg-[#004540] relative">
                    <SafeImage
                      src={evt.coverImage || "/images/hero/hero-community.webp"}
                      alt={`${evt.title} community event in Iyara, Ijumu LGA`}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 42vw, 22vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-[#004540] mb-3">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFE175]">
                          <Calendar size={13} />
                          {evt.eventDate
                            ? new Date(evt.eventDate).toLocaleDateString("en-NG", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })
                            : "Annual Event"}
                        </span>
                        <span className="text-[#85BF18] uppercase">
                          {evt.category}
                        </span>
                      </div>
                      <h3 className="text-xl mb-2.5 leading-snug">
                        <Link
                          href={`/news/${evt.slug}`}
                          className="hover:text-[#004540] transition-colors"
                        >
                          {evt.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#868681] leading-relaxed mb-4 line-clamp-3">
                        {evt.excerpt}
                      </p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-black/8">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#383838]">
                        <MapPin size={14} className="text-[#85BF18]" />
                        {evt.eventVenue || "Iyara, Ijumu LGA"}
                      </span>
                      <Link
                        href={`/news/${evt.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                      >
                        Details <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 13. Latest News & Press Updates Section (latest-blog-section) */}
      <section
        className="e-section"
        style={{ backgroundColor: "#F8F7F0" }}
      >
        <div className="e-container">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
            data-aos="fade-up"
          >
            <div>
              <span className="e-subtitle">News &amp; Press Releases</span>
              <h2>
                Latest Updates From{" "}
                <span style={{ color: "#004540" }}>King Solomon Foundation</span>
              </h2>
            </div>
            <PrimaryButton href="/news" variant="dark">
              View All News
            </PrimaryButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {newsPosts.slice(0, 3).map((post, idx) => (
              <article
                key={post.id}
                data-aos="fade-up"
                data-aos-delay={String((idx + 1) * 150)}
                className="e-card flex flex-col"
              >
                <div className="e-card-img-wrap h-56 bg-[#004540] relative">
                  <SafeImage
                    src={post.coverImage || "/images/hero/hero-education.webp"}
                    alt={`${post.title} - King Solomon Foundation update`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span
                    className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold"
                    style={{ backgroundColor: "#FFE175", color: "#004540" }}
                  >
                    {post.category}
                  </span>
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 text-xs text-[#868681] font-medium mb-2.5">
                      <span>{post.authorName}</span>
                      <span>•</span>
                      <span>
                        {post.publishedAt
                          ? new Date(post.publishedAt).toLocaleDateString("en-NG", {
                              month: "short",
                              day: "numeric",
                              year: "numeric",
                            })
                          : "Recent"}
                      </span>
                    </div>
                    <h3 className="text-xl mb-2.5 leading-snug">
                      <Link
                        href={`/news/${post.slug}`}
                        className="hover:text-[#004540] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#868681] leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>
                  <div className="pt-5 mt-5 border-t border-black/8">
                    <Link
                      href={`/news/${post.slug}`}
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#004540] hover:text-[#85BF18] transition-colors"
                    >
                      Read Full Story
                      <ArrowUpRight size={16} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
