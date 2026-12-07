import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Award, Calendar, MapPin, Users } from "lucide-react";
import { getCampaignBySlug } from "@/lib/site-data";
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
  const campaign = await getCampaignBySlug(slug);
  if (!campaign) return { title: "Initiative Not Found" };

  const desc = clampText(campaign.summary, 155);
  const img = absoluteUrl(campaign.coverImage || "/images/hero/hero-education.jpg");
  return {
    title: campaign.title,
    description: desc,
    alternates: { canonical: `/campaigns/${campaign.slug}` },
    openGraph: {
      title: `${campaign.title} | King Solomon Foundation`,
      description: desc,
      url: absoluteUrl(`/campaigns/${campaign.slug}`),
      images: [{ url: img, alt: campaign.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${campaign.title} | KSF`,
      description: desc,
      images: [img],
    },
  };
}

export default async function CampaignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const campaign = await getCampaignBySlug(slug);
  if (!campaign) notFound();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Programs & Initiatives", path: "/programs" },
          { name: campaign.title, path: `/campaigns/${campaign.slug}` },
        ])}
      />
      <PageHero
        badge={campaign.program?.category || "KSF Initiative"}
        title={campaign.title}
        subtitle={campaign.summary}
        breadcrumbs={[
          { label: "Programs & Initiatives", href: "/programs" },
          { label: campaign.title },
        ]}
        backgroundImage={
          campaign.coverImage || "/images/hero/hero-education.webp"
        }
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
            <div className="lg:col-span-8">
              <div className="rounded-3xl overflow-hidden mb-8 shadow-lg relative h-[320px] sm:h-[440px]">
                <SafeImage
                  src={campaign.coverImage || "/images/hero/hero-education.webp"}
                  alt={`${campaign.title} outreach in ${campaign.location}`}
                  fill
                  sizes="(max-width: 1024px) 100vw, 66vw"
                  className="object-cover"
                />
              </div>

              <RichTextRenderer content={campaign.content} />

              <div className="mt-10 pt-8 border-t border-black/10">
                <Link
                  href="/programs"
                  className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
                >
                  <ArrowLeft size={16} /> Back to Programs &amp; Initiatives
                </Link>
              </div>
            </div>

            <aside className="lg:col-span-4 space-y-6">
              <div
                className="rounded-2xl p-6 space-y-4"
                style={{ backgroundColor: "#004540", color: "#ffffff" }}
              >
                <h4 style={{ color: "#FFE175" }}>Initiative Details</h4>

                {campaign.impactLabel && (
                  <div className="flex items-start gap-3 text-sm">
                    <Award size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Impact Highlight
                      </div>
                      <div>{campaign.impactLabel}</div>
                    </div>
                  </div>
                )}

                {campaign.beneficiaries && (
                  <div className="flex items-start gap-3 text-sm">
                    <Users size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Beneficiaries
                      </div>
                      <div>{campaign.beneficiaries}</div>
                    </div>
                  </div>
                )}

                <div className="flex items-start gap-3 text-sm">
                  <MapPin size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                  <div>
                    <div className="text-xs uppercase text-[#99EF68] font-bold">
                      Location
                    </div>
                    <div>{campaign.location}</div>
                  </div>
                </div>

                {campaign.year && (
                  <div className="flex items-start gap-3 text-sm">
                    <Calendar size={18} className="text-[#FFE175] shrink-0 mt-0.5" />
                    <div>
                      <div className="text-xs uppercase text-[#99EF68] font-bold">
                        Cycle / Year
                      </div>
                      <div>{campaign.year}</div>
                    </div>
                  </div>
                )}

                <div className="pt-3">
                  <PrimaryButton href="/contact" variant="hover-white">
                    Contact Secretariat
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
