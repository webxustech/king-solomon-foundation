import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Award, Calendar, MapPin, Users } from "lucide-react";
import { getCampaignBySlug } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd, clampText } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { RichTextRenderer } from "@/components/public/RichTextRenderer";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { JsonLd } from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getCampaignBySlug(slug);
  if (!project) return { title: "Project Not Found" };

  const desc = clampText(project.summary, 155);
  const img = absoluteUrl(project.coverImage || "/images/hero/hero-welfare.jpg");
  return {
    title: project.title,
    description: desc,
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      title: `${project.title} | KSF Project Report`,
      description: desc,
      url: absoluteUrl(`/projects/${project.slug}`),
      images: [{ url: img, alt: project.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | KSF`,
      description: desc,
      images: [img],
    },
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getCampaignBySlug(slug);
  if (!project) notFound();

  let gallery: string[] = [];
  if (project.galleryJson) {
    try {
      const parsed = JSON.parse(project.galleryJson);
      if (Array.isArray(parsed)) {
        gallery = parsed.filter((u): u is string => typeof u === "string" && Boolean(u));
      }
    } catch {
      gallery = [];
    }
  }

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${project.slug}` },
        ])}
      />
      <PageHero
        badge="Project Impact Report"
        title={project.title}
        subtitle={project.summary}
        breadcrumbs={[
          { label: "Projects", href: "/projects" },
          { label: project.title },
        ]}
        backgroundImage={
          project.coverImage || "/images/hero/hero-welfare.jpg"
        }
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8">
              <div className="rounded-3xl overflow-hidden mb-8 shadow-lg">
                <img
                  src={
                    project.coverImage ||
                    "/images/programs/healthcare-program.svg"
                  }
                  alt={`${project.title} - King Solomon Foundation impact report`}
                  width={960}
                  height={640}
                  loading="eager"
                  fetchPriority="high"
                  className="w-full max-h-[460px] object-cover"
                />
              </div>

              <RichTextRenderer content={project.content} />

              {gallery.length > 1 && (
                <div className="mt-10">
                  <h3 className="mb-4">Project Photo Highlights</h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                    {gallery.map((img, i) => (
                      <div key={i} className="rounded-2xl overflow-hidden h-44 bg-[#004540]">
                        <img
                          src={img}
                          alt={`${project.title} photo ${i + 1}`}
                          width={480}
                          height={320}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="mt-10 pt-8 border-t border-black/10">
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                >
                  <ArrowLeft size={16} /> Back to All Projects
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div
                className="rounded-2xl p-6 space-y-4"
                style={{ backgroundColor: "#004540", color: "#ffffff" }}
              >
                <h4 style={{ color: "#FFE175" }}>Project Summary</h4>
                {project.impactLabel && (
                  <div className="flex items-start gap-3 text-sm">
                    <Award size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Impact Delivered
                      </div>
                      <div>{project.impactLabel}</div>
                    </div>
                  </div>
                )}
                {project.beneficiaries && (
                  <div className="flex items-start gap-3 text-sm">
                    <Users size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Beneficiaries
                      </div>
                      <div>{project.beneficiaries}</div>
                    </div>
                  </div>
                )}
                <div className="flex items-start gap-3 text-sm">
                  <MapPin size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase text-[#99EF68] font-bold">
                      Location
                    </div>
                    <div>{project.location}</div>
                  </div>
                </div>
                {project.year && (
                  <div className="flex items-start gap-3 text-sm">
                    <Calendar size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Timeline
                      </div>
                      <div>{project.year}</div>
                    </div>
                  </div>
                )}
                <div className="pt-3">
                  <PrimaryButton href="/contact" variant="hover-white">
                    Contact Foundation
                  </PrimaryButton>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
