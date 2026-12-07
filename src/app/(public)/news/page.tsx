import type { Metadata } from "next";
import { getPublicPosts } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { JsonLd } from "@/components/public/JsonLd";
import { NewsFilterGrid } from "@/components/public/NewsFilterGrid";

export const revalidate = 300;

export const metadata: Metadata = {
  title: "KSF News, Press Releases & Community Events",
  description:
    "Read King Solomon Foundation news from Iyara and Ijumu LGA: 500 free JAMB forms, healthcare grants, Dec 11 widows outreach, and Iyara Day updates.",
  alternates: { canonical: "/news" },
  openGraph: {
    title: "News, Press Updates & Community Events | King Solomon Foundation",
    description:
      "Follow KSF scholarships, community outreaches, and annual cultural events across Ijumu LGA, Kogi State.",
    url: absoluteUrl("/news"),
    images: [{ url: absoluteUrl("/images/programs/youth-program.jpg") }],
  },
};

export default async function NewsPage() {
  const posts = await getPublicPosts();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "News & Events", path: "/news" },
        ])}
      />
      <PageHero
        badge="KSF Media & Community Calendar"
        title="News, Press Updates & Events"
        subtitle="Stay informed about King Solomon Foundation's scholarships, medical grants, widow palliatives, and annual Iyara community milestones."
        breadcrumbs={[{ label: "News & Events" }]}
        backgroundImage="/images/programs/youth-program.webp"
      />

      <section className="e-section bg-white">
        <div className="e-container">
          <NewsFilterGrid posts={posts} />
        </div>
      </section>
    </>
  );
}
