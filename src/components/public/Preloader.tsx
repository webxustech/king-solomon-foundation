"use client";

import { useEffect, useState } from "react";

export function Preloader() {
  const [visible, setVisible] = useState(true);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setFading(true), 360);
    const hideTimer = setTimeout(() => setVisible(false), 740);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  if (!visible) return null;

  return (
    <div
      aria-hidden="true"
      className="ksf-preloader-overlay"
      style={{
        opacity: fading ? 0 : 1,
        pointerEvents: fading ? "none" : "auto",
        transition: "opacity 0.34s ease",
      }}
    >
      <div className="ksf-preloader-ring" />
      <span
        style={{
          fontFamily: "var(--outfit-font)",
          fontSize: "15px",
          fontWeight: 700,
          letterSpacing: "0.2em",
          textTransform: "uppercase",
          color: "#FFE175",
        }}
      >
        King Solomon Foundation
      </span>
    </div>
  );
}
