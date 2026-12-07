"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

export function AosInit() {
  const pathname = usePathname();

  useEffect(() => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-aos]"));
    if (!nodes.length) return;

    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      nodes.forEach((el) => el.classList.add("ksf-aos-visible"));
      return;
    }

    document.documentElement.classList.add("ksf-aos-ready");

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const el = entry.target as HTMLElement;
            const delay = Number(el.dataset.aosDelay || "0");
            if (delay > 0) {
              el.style.transitionDelay = `${Math.min(delay, 320)}ms`;
            }
            el.classList.add("ksf-aos-visible");
            observer.unobserve(el);
          }
        }
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0.05 }
    );

    const vh = window.innerHeight || 800;
    for (const el of nodes) {
      const rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.95) {
        el.classList.add("ksf-aos-visible");
      } else {
        observer.observe(el);
      }
    }

    return () => observer.disconnect();
  }, [pathname]);

  return null;
}
