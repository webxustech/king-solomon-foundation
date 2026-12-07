"use client";

import Link from "next/link";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import { ArrowLeft, ArrowRight, MapPin, Users, Award } from "lucide-react";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { SafeImage } from "@/components/public/SafeImage";

export interface CampaignCardItem {
  id: string;
  title: string;
  slug: string;
  summary: string;
  coverImage: string | null;
  impactLabel: string | null;
  beneficiaries: string | null;
  location: string;
  year: string | null;
  program?: { title: string; category: string } | null;
}

export function ActiveCampaignsSlider({
  campaigns,
}: {
  campaigns: CampaignCardItem[];
}) {
  if (!campaigns.length) return null;

  return (
    <section
      className="e-section relative overflow-x-clip"
      style={{ backgroundColor: "#F8F7F0" }}
    >
      <div className="e-container">
        <div
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12"
          data-aos="fade-up"
        >
          <div>
            <span className="e-subtitle">Active Community Initiatives</span>
            <h2>
              Ongoing Campaigns Across{" "}
              <span style={{ color: "#004540" }}>Ijumu Land</span>
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous initiative"
              className="ksf-camp-prev w-12 h-12 rounded-full border border-[#004540]/20 bg-white text-[#004540] hover:bg-[#004540] hover:text-[#FFE175] transition-colors flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              aria-label="Next initiative"
              className="ksf-camp-next w-12 h-12 rounded-full bg-[#004540] text-[#FFE175] hover:bg-[#85BF18] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <Swiper
          modules={[Autoplay, Navigation]}
          spaceBetween={28}
          slidesPerView={1}
          autoplay={{ delay: 5500, disableOnInteraction: false }}
          navigation={{
            prevEl: ".ksf-camp-prev",
            nextEl: ".ksf-camp-next",
          }}
          breakpoints={{
            768: { slidesPerView: 2 },
            1100: { slidesPerView: 3 },
          }}
        >
          {campaigns.map((item) => (
            <SwiperSlide key={item.id} className="h-auto">
              <article className="e-card h-full flex flex-col">
                <div className="e-card-img-wrap h-60 bg-[#004540] relative">
                  <SafeImage
                    src={item.coverImage || "/images/programs/education-program.webp"}
                    alt={`${item.title} community initiative in ${item.location}`}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1100px) 50vw, 33vw"
                    className="object-cover"
                  />
                  <span
                    className="absolute top-4 left-4 z-10 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wide"
                    style={{
                      backgroundColor: "#FFE175",
                      color: "#004540",
                      fontFamily: "var(--albert-sans-font)",
                    }}
                  >
                    {item.program?.category || "KSF Outreach"}
                  </span>
                  {item.year && (
                    <span
                      className="absolute top-4 right-4 px-3 py-1 rounded-full text-xs font-semibold text-white"
                      style={{
                        backgroundColor: "rgba(0, 69, 64, 0.85)",
                        backdropFilter: "blur(6px)",
                      }}
                    >
                      {item.year}
                    </span>
                  )}
                </div>

                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Impact Highlight Strip (replaces EcoNest donation progress bar cleanly) */}
                    <div
                      className="rounded-xl px-4 py-3 mb-4 flex items-center gap-3"
                      style={{
                        backgroundColor: "#F8F7F0",
                        border: "1px solid rgba(133, 191, 24, 0.25)",
                      }}
                    >
                      <span className="w-9 h-9 rounded-full bg-[#004540] text-[#FFE175] flex items-center justify-center shrink-0">
                        <Award size={18} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#868681]">
                          Impact Highlight
                        </div>
                        <div
                          className="text-sm font-bold text-[#004540] truncate"
                          style={{ fontFamily: "var(--outfit-font)" }}
                        >
                          {item.impactLabel || "Grassroots Community Support"}
                        </div>
                      </div>
                    </div>

                    <h3 className="mb-2.5 text-xl leading-snug">
                      <Link
                        href={`/campaigns/${item.slug}`}
                        className="hover:text-[#004540] transition-colors"
                      >
                        {item.title}
                      </Link>
                    </h3>
                    <p className="text-sm leading-relaxed text-[#868681] mb-5 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-[#383838] pb-4 mb-4 border-b border-black/8">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} className="text-[#85BF18]" />
                        {item.location}
                      </span>
                      {item.beneficiaries && (
                        <span className="inline-flex items-center gap-1.5">
                          <Users size={14} className="text-[#85BF18]" />
                          {item.beneficiaries}
                        </span>
                      )}
                    </div>

                    <PrimaryButton href={`/campaigns/${item.slug}`} variant="dark">
                      View Initiative
                    </PrimaryButton>
                  </div>
                </div>
              </article>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
