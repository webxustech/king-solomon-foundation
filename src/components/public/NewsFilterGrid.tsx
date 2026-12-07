"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { SafeImage } from "@/components/public/SafeImage";
import { ArrowUpRight, Calendar, MapPin } from "lucide-react";

export interface NewsCardPost {
  id: string;
  title: string;
  slug: string;
  postType: "NEWS" | "EVENT";
  category: string;
  excerpt: string;
  coverImage: string | null;
  authorName: string;
  eventDate?: string | Date | null;
  eventVenue?: string | null;
  publishedAt?: string | Date | null;
}

type FilterValue = "ALL" | "NEWS" | "EVENT";

export function NewsFilterGrid({ posts }: { posts: NewsCardPost[] }) {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("ALL");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = params.get("type");
    if (t === "NEWS" || t === "EVENT") {
      setActiveFilter(t);
    }
  }, []);

  function handleSelect(val: FilterValue) {
    setActiveFilter(val);
    const nextUrl = val === "ALL" ? "/news" : `/news?type=${val}`;
    window.history.replaceState(null, "", nextUrl);
  }

  const visiblePosts =
    activeFilter === "ALL"
      ? posts
      : posts.filter((post) => post.postType === activeFilter);

  return (
    <>
      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-3 mb-10">
        {(
          [
            { label: "All Updates", value: "ALL" },
            { label: "News & Press", value: "NEWS" },
            { label: "Community Events", value: "EVENT" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => handleSelect(tab.value)}
            className="px-5 py-2.5 rounded-full text-sm font-bold transition-colors cursor-pointer"
            style={{
              fontFamily: "var(--albert-sans-font)",
              backgroundColor:
                activeFilter === tab.value ? "#004540" : "#F8F7F0",
              color: activeFilter === tab.value ? "#FFE175" : "#004540",
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
        {visiblePosts.map((post) => {
          const imgSrc = post.coverImage || "/images/hero/hero-education.webp";
          return (
            <article key={post.id} className="e-card flex flex-col">
              <div className="e-card-img-wrap h-56 bg-[#004540] relative">
                <SafeImage
                  src={imgSrc}
                  alt={`${post.title} - King Solomon Foundation ${post.postType.toLowerCase()}`}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className="object-cover"
                />
                <span
                  className="absolute top-4 left-4 z-10 px-3 py-1 rounded-full text-xs font-bold"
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
          );
        })}
      </div>
    </>
  );
}
