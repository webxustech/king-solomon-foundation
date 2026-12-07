import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Award, MapPin } from "lucide-react";
import { getPublicCampaigns } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { SafeImage } from "@/components/public/SafeImage";
import { JsonLd } from "@/components/public/JsonLd";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "Completed Impact Projects in Ijumu LGA",
  description:
    "Review verified King Solomon Foundation milestones: ₦1M Iyara Anglican Nursing School grant, annual Dec 11 widows outreach, and youth empowerment.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "Completed Impact Projects | King Solomon Foundation (KSF)",
    description:
      "Real, verified grassroots milestones delivered by Hon. Olowonawu Solomon and KSF across Iyara, Ogidi, Ayere, and Ekinrin-Adde.",
    url: absoluteUrl("/projects"),
    images: [{ url: absoluteUrl("/images/hero/hero-welfare.jpg") }],
  },
};

export default async function ProjectsPage() {
  const allCampaigns = await getPublicCampaigns();
  const completed = allCampaigns.filter((c) => c.status === "COMPLETED");
  const active = allCampaigns.filter((c) => c.status === "ACTIVE");
  const displayList = completed.length > 0 ? completed : allCampaigns;

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
        ])}
      />
      <PageHero
        badge="Verified Community Impact"
        title="Completed Projects & Impact Gallery"
        subtitle="Documenting King Solomon Foundation's real-world investments in schools, healthcare institutions, widows' welfare, and youth empowerment across Ijumu LGA."
        breadcrumbs={[{ label: "Projects" }]}
        backgroundImage="/images/hero/hero-welfare.webp"
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {displayList.map((project) => (
              <article key={project.id} className="e-card flex flex-col">
                <div className="e-card-img-wrap h-64 bg-[#004540] relative">
                  <SafeImage
                    src={
                      project.coverImage ||
                      "/images/programs/healthcare-program.svg"
                    }
                    alt={`${project.title} completed project in ${project.location}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                  {project.impactLabel && (
                    <span
                      className="absolute bottom-4 left-4 z-10 px-3.5 py-1.5 rounded-full text-xs font-bold"
                      style={{
                        backgroundColor: "rgba(0,69,64,0.9)",
                        color: "#FFE175",
                      }}
                    >
                      {project.impactLabel}
                    </span>
                  )}
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-bold uppercase text-[#85BF18] mb-2">
                      <MapPin size={14} />
                      {project.location}
                    </div>
                    <h3 className="text-xl mb-2.5 leading-snug">
                      <Link
                        href={`/projects/${project.slug}`}
                        className="hover:text-[#004540]"
                      >
                        {project.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#868681] leading-relaxed mb-5">
                      {project.summary}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-black/8 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#004540]">
                      <Award size={14} className="text-[#85BF18]" />
                      {project.year || "Completed"}
                    </span>
                    <Link
                      href={`/projects/${project.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                    >
                      Read Report <ArrowUpRight size={15} />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {active.length > 0 && (
            <div className="mt-16 pt-14 border-t border-black/10">
              <div className="mb-8">
                <span className="e-subtitle">Currently Active</span>
                <h2>Ongoing Grassroots Campaigns</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
                {active.map((camp) => (
                  <article key={camp.id} className="e-card p-6 flex flex-col justify-between">
                    <div>
                      <span className="inline-block text-xs font-bold uppercase text-[#85BF18] mb-2">
                        {camp.impactLabel || "Ongoing Outreach"}
                      </span>
                      <h3 className="text-lg mb-2">
                        <Link
                          href={`/campaigns/${camp.slug}`}
                          className="hover:text-[#004540]"
                        >
                          {camp.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#868681] line-clamp-3">
                        {camp.summary}
                      </p>
                    </div>
                    <div className="pt-4 mt-4 border-t border-black/8">
                      <Link
                        href={`/campaigns/${camp.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                      >
                        View Initiative <ArrowUpRight size={15} />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
