import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, User } from "lucide-react";
import { getPostBySlug, getSiteConfig } from "@/lib/site-data";
import {
  absoluteUrl,
  buildBreadcrumbJsonLd,
  buildPostJsonLd,
  clampText,
} from "@/lib/seo";
import { PageHero } from "@/components/public/PageHero";
import { SafeImage } from "@/components/public/SafeImage";
import { RichTextRenderer } from "@/components/public/RichTextRenderer";
import { JsonLd } from "@/components/public/JsonLd";

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };

  const desc = clampText(post.excerpt, 155);
  const img = absoluteUrl(post.coverImage || "/images/hero/hero-education.jpg");
  return {
    title: post.title,
    description: desc,
    alternates: { canonical: `/news/${post.slug}` },
    openGraph: {
      type: post.postType === "NEWS" ? "article" : "website",
      title: post.title,
      description: desc,
      url: absoluteUrl(`/news/${post.slug}`),
      publishedTime: post.publishedAt
        ? new Date(post.publishedAt).toISOString()
        : undefined,
      images: [{ url: img, alt: post.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: desc,
      images: [img],
    },
  };
}

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, site] = await Promise.all([getPostBySlug(slug), getSiteConfig()]);
  if (!post) notFound();

  return (
    <>
      <JsonLd
        data={buildBreadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "News & Events", path: "/news" },
          { name: post.title, path: `/news/${post.slug}` },
        ])}
      />
      <JsonLd data={buildPostJsonLd(post, site)} />
      <PageHero
        badge={post.postType === "EVENT" ? "Community Event" : post.category}
        title={post.title}
        subtitle={post.excerpt}
        breadcrumbs={[
          { label: "News & Events", href: "/news" },
          { label: post.title },
        ]}
        backgroundImage={post.coverImage || "/images/hero/hero-education.webp"}
      />

      <section className="e-section bg-white">
        <div className="e-container max-w-4xl">
          <div className="flex flex-wrap items-center gap-5 text-sm font-semibold text-[#004540] mb-6 pb-6 border-b border-black/10">
            <span className="inline-flex items-center gap-2">
              <User size={16} className="text-[#85BF18]" />
              {post.authorName}
            </span>
            <span className="inline-flex items-center gap-2">
              <Calendar size={16} className="text-[#85BF18]" />
              {post.postType === "EVENT" && post.eventDate
                ? new Date(post.eventDate).toLocaleDateString("en-NG", {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    year: "numeric",
                  })
                : post.publishedAt
                  ? new Date(post.publishedAt).toLocaleDateString("en-NG", {
                      month: "long",
                      day: "numeric",
                      year: "numeric",
                    })
                  : "Published"}
            </span>
            {post.eventVenue && (
              <span className="inline-flex items-center gap-2">
                <MapPin size={16} className="text-[#85BF18]" />
                {post.eventVenue}
              </span>
            )}
          </div>

          <div className="rounded-3xl overflow-hidden mb-9 shadow-lg relative h-[320px] sm:h-[460px]">
            <SafeImage
              src={post.coverImage || "/images/hero/hero-education.webp"}
              alt={`${post.title} - King Solomon Foundation`}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover"
            />
          </div>

          <RichTextRenderer content={post.content} />

          <div className="mt-12 pt-8 border-t border-black/10">
            <Link
              href="/news"
              className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] hover:text-[#85BF18]"
            >
              <ArrowLeft size={16} /> Back to News &amp; Events
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
