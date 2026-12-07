import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, MapPin, Users } from "lucide-react";
import { getPublicCampaigns, getPublicPrograms } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { SafeImage } from "@/components/public/SafeImage";
import { DynamicIcon } from "@/components/public/DynamicIcon";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { JsonLd } from "@/components/public/JsonLd";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "KSF Programs & Initiatives in Ijumu LGA",
  description:
    "Explore King Solomon Foundation's 4 pillars: 500 free JAMB forms, annual WAEC sponsorship, widow palliatives, youth ICT training, and healthcare grants.",
  alternates: { canonical: "/programs" },
  openGraph: {
    title: "Programs & Active Initiatives | King Solomon Foundation (KSF)",
    description:
      "See how KSF uplifts Iyara, Ogidi, Ayere, and Ekinrin-Adde through education, widow welfare, youth skills, and medical grants.",
    url: absoluteUrl("/programs"),
    images: [{ url: absoluteUrl("/images/programs/education-program.jpg") }],
  },
};

export default async function ProgramsPage() {
  const [programs, activeCampaigns] = await Promise.all([
    getPublicPrograms(),
    getPublicCampaigns("ACTIVE"),
  ]);

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Programs & Initiatives", path: "/programs" },
        ])}
      />
      <PageHero
        badge="Our Core Pillars"
        title="Programs & Active Community Initiatives"
        subtitle="Structured, high-impact interventions across Education, Women & Widow Welfare, Youth Empowerment, and Healthcare Institutions in Iyara and Ijumu LGA."
        breadcrumbs={[{ label: "Programs & Initiatives" }]}
        backgroundImage="/images/programs/education-program.webp"
      />

      {/* Core Programs */}
      <section className="e-section bg-white">
        <div className="e-container">
          <div className="max-w-2xl mb-12" data-aos="fade-up">
            <span className="e-subtitle">Four Strategic Pillars</span>
            <h2>
              Core Humanitarian{" "}
              <span style={{ color: "#004540" }}>Programs</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {programs.map((prog, idx) => (
              <article
                key={prog.id}
                data-aos="fade-up"
                data-aos-delay={String((idx % 2) * 150)}
                className="e-card grid grid-cols-1 sm:grid-cols-12 overflow-hidden"
              >
                <div className="sm:col-span-5 e-card-img-wrap min-h-[240px] bg-[#004540] relative">
                  <SafeImage
                    src={prog.coverImage || "/images/programs/education-program.webp"}
                    alt={`${prog.title} in ${prog.location} by King Solomon Foundation`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 768px) 42vw, 22vw"
                    className="object-cover"
                  />
                </div>
                <div className="sm:col-span-7 p-6 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-3">
                      <span className="w-10 h-10 rounded-xl bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                        <DynamicIcon name={prog.iconName} size={20} />
                      </span>
                      <span className="text-xs font-bold uppercase tracking-wider text-[#85BF18]">
                        {prog.category}
                      </span>
                    </div>
                    <h3 className="text-xl mb-2.5 leading-snug">
                      <Link
                        href={`/programs/${prog.slug}`}
                        className="hover:text-[#004540] transition-colors"
                      >
                        {prog.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#868681] leading-relaxed mb-4">
                      {prog.shortDesc}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#004540] inline-flex items-center gap-1">
                      <MapPin size={13} className="text-[#85BF18]" />
                      {prog.location}
                    </span>
                    <Link
                      href={`/programs/${prog.slug}`}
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

      {/* Active Campaigns Grid */}
      <section className="e-section" style={{ backgroundColor: "#F8F7F0" }}>
        <div className="e-container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <span className="e-subtitle">Active Campaigns</span>
              <h2>Ongoing Flagship Outreaches</h2>
            </div>
            <PrimaryButton href="/projects" variant="dark">
              See Completed Projects
            </PrimaryButton>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {activeCampaigns.map((item) => (
              <article key={item.id} className="e-card flex flex-col">
                <div className="e-card-img-wrap h-56 bg-[#004540] relative">
                  <SafeImage
                    src={item.coverImage || "/images/hero/hero-education.webp"}
                    alt={`${item.title} community campaign in ${item.location}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  {item.year && (
                    <span
                      className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full text-xs font-bold"
                      style={{ backgroundColor: "#FFE175", color: "#004540" }}
                    >
                      {item.year}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="rounded-xl px-3.5 py-2.5 mb-4 flex items-center gap-2.5 bg-[#F8F7F0]">
                      <Award size={17} className="text-[#004540] shrink-0" />
                      <span className="text-xs font-bold text-[#004540]">
                        {item.impactLabel || "Active KSF Outreach"}
                      </span>
                    </div>
                    <h3 className="text-xl mb-2.5 leading-snug">
                      <Link
                        href={`/campaigns/${item.slug}`}
                        className="hover:text-[#004540]"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#868681] leading-relaxed mb-5">
                      {item.summary}
                    </p>
                  </div>
                  <div className="pt-4 border-t border-black/8 flex items-center justify-between gap-2 text-xs font-semibold text-[#383838]">
                    <span className="inline-flex items-center gap-1.5">
                      <Users size={14} className="text-[#85BF18]" />
                      {item.beneficiaries || item.location}
                    </span>
                    <Link
                      href={`/campaigns/${item.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                    >
                      View <ArrowUpRight size={15} />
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
