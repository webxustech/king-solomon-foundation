"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, MapPin, ArrowUpRight } from "lucide-react";
import { LightboxModal } from "@/components/public/LightboxModal";
import { PrimaryButton } from "@/components/public/PrimaryButton";
import { SafeImage } from "@/components/public/SafeImage";
import type { CampaignCardItem } from "./ActiveCampaignsSlider";

export function CompletedProjectsShowcase({
  projects,
}: {
  projects: CampaignCardItem[];
}) {
  const [preview, setPreview] = useState<{ src: string; caption: string } | null>(
    null
  );

  if (!projects.length) return null;

  return (
    <section className="completed-project-section pb-12">
      {/* EcoNest Signature Deep Teal Top Header Band */}
      <div className="completed-project-top">
        <div
          aria-hidden="true"
          style={{
            position: "absolute",
            right: "-100px",
            top: "-100px",
            width: "420px",
            height: "420px",
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(133,191,24,0.22) 0%, transparent 70%)",
          }}
        />
        <div className="e-container relative z-10">
          <div
            className="flex flex-col md:flex-row md:items-end justify-between gap-6"
            data-aos="fade-up"
          >
            <div>
              <span className="e-subtitle is-light">Completed Milestones</span>
              <h2 style={{ color: "#ffffff" }}>
                Verified Projects Transforming{" "}
                <span style={{ color: "#FFE175" }}>Iyara &amp; Ijumu</span>
              </h2>
            </div>
            <PrimaryButton href="/projects" variant="hover-white">
              View All Projects
            </PrimaryButton>
          </div>
        </div>
      </div>

      {/* Overlapping Project Cards */}
      <div className="completed-project-cards">
        <div className="e-container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {projects.slice(0, 3).map((proj, idx) => {
              const imgSrc =
                proj.coverImage || "/images/programs/healthcare-program.svg";
              return (
                <article
                  key={proj.id}
                  data-aos="fade-up"
                  data-aos-delay={String((idx + 1) * 150)}
                  className="e-card group flex flex-col"
                >
                  <div className="e-card-img-wrap h-64 bg-[#004540] relative">
                    <SafeImage
                      src={imgSrc}
                      alt={`${proj.title} completed milestone in ${proj.location}`}
                      fill
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setPreview({ src: imgSrc, caption: proj.title })
                      }
                      aria-label={`Preview ${proj.title}`}
                      className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-[#FFE175] text-[#004540] flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
                    >
                      <Eye size={18} />
                    </button>
                    {proj.impactLabel && (
                      <span
                        className="absolute bottom-4 left-4 z-10 px-3.5 py-1.5 rounded-full text-xs font-bold"
                        style={{
                          backgroundColor: "rgba(0, 69, 64, 0.9)",
                          color: "#FFE175",
                        }}
                      >
                        {proj.impactLabel}
                      </span>
                    )}
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 text-xs font-semibold text-[#85BF18] uppercase tracking-wide mb-2">
                        <MapPin size={14} />
                        {proj.location}
                      </div>
                      <h3 className="text-xl mb-2.5 leading-snug">
                        <Link
                          href={`/projects/${proj.slug}`}
                          className="hover:text-[#004540] transition-colors"
                        >
                          {proj.title}
                        </Link>
                      </h3>
                      <p className="text-sm text-[#868681] leading-relaxed line-clamp-3">
                        {proj.summary}
                      </p>
                    </div>

                    <div className="pt-5 mt-5 border-t border-black/8">
                      <Link
                        href={`/projects/${proj.slug}`}
                        className="inline-flex items-center gap-2 text-sm font-bold text-[#004540] hover:text-[#85BF18] transition-colors"
                        style={{ fontFamily: "var(--albert-sans-font)" }}
                      >
                        Read Project Report
                        <ArrowUpRight size={16} />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>

      <LightboxModal
        src={preview?.src || null}
        caption={preview?.caption}
        onClose={() => setPreview(null)}
      />
    </section>
  );
}
