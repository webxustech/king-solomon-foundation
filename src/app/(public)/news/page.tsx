import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";
import { getPublicPosts } from "@/lib/site-data";
import { absoluteUrl, buildBreadcrumbJsonLd } from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { JsonLd } from "@/components/public/JsonLd";

export const dynamic = "force-dynamic";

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

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<{ type?: string }>;
}) {
  const { type } = await searchParams;
  const activeFilter =
    type === "NEWS" || type === "EVENT" ? type : "ALL";

  const posts = await getPublicPosts(
    activeFilter === "ALL" ? undefined : activeFilter
  );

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
        backgroundImage="/images/programs/youth-program.jpg"
      />

      <section className="e-section bg-white">
        <div className="e-container">
          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-3 mb-10">
            {[
              { label: "All Updates", value: "ALL", href: "/news" },
              { label: "News & Press", value: "NEWS", href: "/news?type=NEWS" },
              { label: "Community Events", value: "EVENT", href: "/news?type=EVENT" },
            ].map((tab) => (
              <Link
                key={tab.value}
                href={tab.href}
                className="px-5 py-2.5 rounded-full text-sm font-bold transition-colors"
                style={{
                  fontFamily: "var(--albert-sans-font)",
                  backgroundColor:
                    activeFilter === tab.value ? "#004540" : "#F8F7F0",
                  color: activeFilter === tab.value ? "#FFE175" : "#004540",
                }}
              >
                {tab.label}
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {posts.map((post) => (
              <article key={post.id} className="e-card flex flex-col">
                <div className="e-card-img-wrap h-56 bg-[#004540]">
                  <img
                    src={post.coverImage || "/images/hero/hero-education.jpg"}
                    alt={`${post.title} - King Solomon Foundation ${post.postType.toLowerCase()}`}
                    width={640}
                    height={420}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                  <span
                    className="absolute top-4 left-4 px-3 py-1 rounded-full text-xs font-bold"
                    style={{
                      backgroundColor:
                        post.postType === "EVENT" ? "#85BF18" : "#FFE175",
                      color: post.postType === "EVENT" ? "#ffffff" : "#004540",
                    }}
                  >
                    {post.postType === "EVENT" ? "Event" : post.category}
                  </span>
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[#868681] font-semibold mb-2.5">
                      {post.postType === "EVENT" && post.eventDate ? (
                        <span className="inline-flex items-center gap-1 text-[#004540]">
                          <Calendar size={13} className="text-[#85BF18]" />
                          {new Date(post.eventDate).toLocaleDateString("en-NG", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                      ) : (
                        <span>
                          {post.publishedAt
                            ? new Date(post.publishedAt).toLocaleDateString(
                                "en-NG",
                                {
                                  month: "short",
                                  day: "numeric",
                                  year: "numeric",
                                }
                              )
                            : "Recent"}
                        </span>
                      )}
                      <span>•</span>
                      <span>{post.authorName}</span>
                    </div>

                    <h3 className="text-xl mb-2.5 leading-snug">
                      <Link
                        href={`/news/${post.slug}`}
                        className="hover:text-[#004540]"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#868681] leading-relaxed line-clamp-3">
                      {post.excerpt}
                    </p>
                  </div>

                  <div className="pt-5 mt-5 border-t border-black/8 flex items-center justify-between gap-2">
                    {post.eventVenue ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[#383838] truncate">
                        <MapPin size={13} className="text-[#85BF18] shrink-0" />
                        <span className="truncate">{post.eventVenue}</span>
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-[#85BF18]">
                        {post.category}
                      </span>
                    )}
                    <Link
                      href={`/news/${post.slug}`}
                      className="inline-flex items-center gap-1 text-sm font-bold text-[#004540] hover:text-[#85BF18] shrink-0"
                    >
                      Read <ArrowUpRight size={15} />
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
