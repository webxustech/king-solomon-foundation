import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Award, MapPin } from "lucide-react";
import { getProgramBySlug } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd, clampText } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { SafeImage } from "@/components/public/SafeImage";
import { RichTextRenderer } from "@/components/public/RichTextRenderer";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { JsonLd } from "@/components/public/JsonLd";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) return { title: "Program Not Found" };

  const desc = clampText(program.shortDesc, 155);
  const img = absoluteUrl(
    program.coverImage || "/images/programs/education-program.jpg"
  );
  return {
    title: program.title,
    description: desc,
    alternates: { canonical: `/programs/${program.slug}` },
    openGraph: {
      title: `${program.title} | King Solomon Foundation`,
      description: desc,
      url: absoluteUrl(`/programs/${program.slug}`),
      images: [{ url: img, alt: program.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${program.title} | KSF`,
      description: desc,
      images: [img],
    },
  };
}

export default async function ProgramDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const program = await getProgramBySlug(slug);
  if (!program) notFound();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Programs", path: "/programs" },
          { name: program.title, path: `/programs/${program.slug}` },
        ])}
      />
      <PageHero
        badge={program.category}
        title={program.title}
        subtitle={program.shortDesc}
        breadcrumbs={[
          { label: "Programs", href: "/programs" },
          { label: program.title },
        ]}
        backgroundImage={
          program.coverImage || "/images/programs/education-program.webp"
        }
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8">
              <div className="rounded-3xl overflow-hidden mb-8 shadow-lg relative h-[320px] sm:h-[440px]">
                <SafeImage
                  src={program.coverImage || "/images/programs/education-program.webp"}
                  alt={`${program.title} - King Solomon Foundation program in ${program.location}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>

              <RichTextRenderer content={program.content} />

              <div className="mt-10 pt-8 border-t border-black/10">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                >
                  <ArrowLeft size={16} /> Back to All Programs
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div
                className="rounded-2xl p-6 space-y-4"
                style={{ backgroundColor: "#004540", color: "#ffffff" }}
              >
                <h4 style={{ color: "#FFE175" }}>Program Overview</h4>
                <div className="flex items-start gap-3 text-sm">
                  <Award size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase text-[#99EF68] font-bold">
                      Key Impact
                    </div>
                    <div className="text-white/90">
                      {program.impactMetric || "Sustained Community Support"}
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-3 text-sm">
                  <MapPin size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase text-[#99EF68] font-bold">
                      Coverage Area
                    </div>
                    <div className="text-white/90">{program.location}</div>
                  </div>
                </div>
                <div className="pt-3">
                  <PrimaryButton href="/contact" variant="hover-white">
                    Inquire About Program
                  </PrimaryButton>
                </div>
              </div>

              {program.campaigns && program.campaigns.length > 0 && (
                <div
                  className="rounded-2xl p-6"
                  style={{ backgroundColor: "#F8F7F0" }}
                >
                  <h4 className="mb-4 text-lg">Related Initiatives</h4>
                  <ul className="space-y-3">
                    {program.campaigns.map((camp) => (
                      <li key={camp.id}>
                        <Link
                          href={
                            camp.status === "COMPLETED"
                              ? `/projects/${camp.slug}`
                              : `/campaigns/${camp.slug}`
                          }
                          className="flex items-center justify-between gap-2 p-3 rounded-xl bg-white hover:border-[#85BF18] border border-transparent text-sm font-semibold text-[#15161C] transition"
                        >
                          <span>{camp.title}</span>
                          <ArrowUpRight size={15} className="text-[#004540] shrink-0" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  );
}
