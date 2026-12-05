import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, MapPin, User } from "lucide-react";
import { getPostBySlug } from "@/lib/site-data";
import { PageHero } from "@/components/public/PageHero";
import { RichTextRenderer } from "@/components/public/RichTextRenderer";

export const dynamic = "force-dynamic";

export default async function NewsDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();

  return (
    <>
      <PageHero
        badge={post.postType === "EVENT" ? "Community Event" : post.category}
        title={post.title}
        subtitle={post.excerpt}
        breadcrumbs={[
          { label: "News & Events", href: "/news" },
          { label: post.title },
        ]}
        backgroundImage={post.coverImage || "/images/hero/hero-education.jpg"}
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

          <div className="rounded-3xl overflow-hidden mb-9 shadow-lg">
            <img
              src={post.coverImage || "/images/hero/hero-education.jpg"}
              alt={post.title}
              className="w-full max-h-[480px] object-cover"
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
