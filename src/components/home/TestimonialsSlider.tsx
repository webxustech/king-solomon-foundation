"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import { Quote, Star } from "lucide-react";
import type { TestimonialItem } from "@/lib/defaults";
import { SafeImage } from "@/components/public/SafeImage";

export function TestimonialsSlider({
  testimonials,
}: {
  testimonials: TestimonialItem[];
}) {
  if (!testimonials.length) return null;

  return (
    <section className="e-section bg-white">
      <div className="e-container">
        <div className="text-center max-w-2xl mx-auto mb-14" data-aos="fade-up">
          <span className="e-subtitle">Community Voices</span>
          <h2 className="flex flex-wrap items-center justify-center gap-3">
            <span>Stories From</span>
            <span
              className="inline-flex items-center justify-center w-11 h-11 rounded-full"
              style={{ backgroundColor: "#004540", color: "#FFE175" }}
            >
              <Quote size={20} />
            </span>
            <span>Our Beneficiaries</span>
          </h2>
          <p className="mt-3 text-[#868681]">
            Hear directly from students, widows, school leaders, and youths whose
            lives have been touched by King Solomon Foundation across Ijumu LGA.
          </p>
        </div>

        <Swiper
          modules={[Autoplay, Pagination]}
          spaceBetween={26}
          slidesPerView={1}
          autoplay={{ delay: 6000, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          breakpoints={{
            768: { slidesPerView: 2 },
            1100: { slidesPerView: 3 },
          }}
          className="!pb-14"
        >
          {testimonials.map((item, idx) => (
            <SwiperSlide key={idx} className="h-auto">
              <div
                className="h-full rounded-2xl p-7 flex flex-col justify-between transition-all hover:-translate-y-1"
                style={{
                  backgroundColor: "#F8F7F0",
                  border: "1px solid rgba(0, 69, 64, 0.08)",
                }}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div className="flex items-center gap-1 text-[#FFB539]">
                      {[...Array(5)].map((_, s) => (
                        <Star key={s} size={15} fill="#FFB539" />
                      ))}
                    </div>
                    <span className="w-10 h-10 rounded-full bg-[#004540] text-[#FFE175] flex items-center justify-center">
                      <Quote size={17} />
                    </span>
                  </div>

                  <p className="text-[#383838] text-[15.5px] leading-relaxed italic mb-6">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>

                <div className="flex items-center gap-3.5 pt-5 border-t border-[#004540]/10">
                  <SafeImage
                    src={item.avatar || "/images/programs/education-program.webp"}
                    alt={`${item.name}, ${item.role} in ${item.community}`}
                    width={48}
                    height={48}
                    sizes="48px"
                    className="w-12 h-12 rounded-full object-cover border-2 border-[#FFE175]"
                  />
                  <div>
                    <div
                      className="font-bold text-[#15161C] text-base"
                      style={{ fontFamily: "var(--outfit-font)" }}
                    >
                      {item.name}
                    </div>
                    <div className="text-xs font-semibold text-[#004540]">
                      {item.role} • {item.community}
                    </div>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}
