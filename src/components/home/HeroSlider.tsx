"use client";

import { useEffect, useState } from "react";
import { Sparkles, MapPin } from "lucide-react";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { SafeImage } from "@/components/public/SafeImage";
import type { HeroSlide } from "@/lib/defaults";

export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (slides.length <= 1 || paused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length, paused]);

  if (!slides.length) return null;

  return (
    <section
      className="hero-slider-active-1"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="relative min-h-[94vh] w-full">
        {slides.map((slide, idx) => {
          const isActive = idx === activeIndex;
          const shouldRenderImage = idx === 0 || hydrated;

          return (
            <div
              key={idx}
              aria-hidden={!isActive}
              className="hero-slide-inner transition-opacity duration-700 ease-in-out"
              style={{
                position: idx === 0 ? "relative" : "absolute",
                inset: idx === 0 ? undefined : 0,
                opacity: isActive ? 1 : 0,
                pointerEvents: isActive ? "auto" : "none",
                zIndex: isActive ? 2 : 1,
              }}
            >
              {shouldRenderImage && (
                <SafeImage
                  src={slide.backgroundImage}
                  alt=""
                  aria-hidden="true"
                  fill
                  priority={idx === 0}
                  fetchPriority={idx === 0 ? "high" : "low"}
                  loading={idx === 0 ? "eager" : "lazy"}
                  sizes="100vw"
                  className="object-cover object-center z-0"
                />
              )}
              <div className="hero-slide-overlay" />
              <div className="e-container relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  <div className="lg:col-span-8">
                    <span className="e-subtitle is-light">
                      <Sparkles size={15} />
                      {slide.badge}
                    </span>
                    {idx === 0 ? (
                      <h1
                        className="mb-6"
                        style={{
                          color: "#ffffff",
                          fontFamily: "var(--outfit-font)",
                        }}
                      >
                        {slide.titleLine1}{" "}
                        <span style={{ color: "#FFE175" }}>
                          {slide.titleHighlight}
                        </span>
                      </h1>
                    ) : (
                      <h2
                        className="mb-6"
                        style={{
                          color: "#ffffff",
                          fontFamily: "var(--outfit-font)",
                          fontSize: "clamp(36px, 5vw, 64px)",
                          lineHeight: 1.12,
                        }}
                      >
                        {slide.titleLine1}{" "}
                        <span style={{ color: "#FFE175" }}>
                          {slide.titleHighlight}
                        </span>
                      </h2>
                    )}
                    <p className="text-white/86 text-lg sm:text-xl max-w-2xl leading-relaxed mb-9">
                      {slide.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4">
                      <PrimaryButton
                        href={slide.primaryCtaHref}
                        variant="hover-white"
                      >
                        {slide.primaryCtaLabel}
                      </PrimaryButton>
                      <PrimaryButton
                        href={slide.secondaryCtaHref}
                        variant="outline-light"
                      >
                        {slide.secondaryCtaLabel}
                      </PrimaryButton>
                    </div>
                  </div>

                  {/* EcoNest-style floating highlight badge */}
                  <div className="lg:col-span-4 flex lg:justify-end">
                    <div
                      className="rounded-2xl p-6 max-w-xs w-full"
                      style={{
                        background: "rgba(0, 69, 64, 0.72)",
                        border: "1.5px solid rgba(255, 225, 117, 0.36)",
                        backdropFilter: "blur(12px)",
                      }}
                    >
                      <div className="flex items-center gap-2 text-[#99EF68] text-xs font-bold uppercase tracking-widest mb-2">
                        <MapPin size={14} />
                        Iyara &amp; Ijumu LGA, Kogi State
                      </div>
                      <div
                        className="text-4xl font-extrabold mb-1"
                        style={{
                          fontFamily: "var(--outfit-font)",
                          color: "#FFE175",
                        }}
                      >
                        {slide.statValue}
                      </div>
                      <div className="text-white/90 text-sm font-medium">
                        {slide.statLabel}
                      </div>
                      <div className="mt-4 pt-4 border-t border-white/15 text-xs text-white/75 leading-relaxed">
                        Founded by{" "}
                        <strong className="text-white">
                          Hon. Olowonawu Solomon
                        </strong>
                        , SA on Grassroots Sensitization to the Executive
                        Governor of Kogi State.
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* EcoNest Signature Glassmorphic Pill Pagination */}
      {slides.length > 1 && (
        <div
          className="hero-pagination-pill"
          role="tablist"
          aria-label="Hero slides"
        >
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={activeIndex === idx}
              aria-label={`Slide ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`hero-pagination-dot ${activeIndex === idx ? "is-active" : ""}`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
