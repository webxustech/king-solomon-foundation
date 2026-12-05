"use client";

import { useEffect } from "react";
import { X } from "lucide-react";

interface LightboxModalProps {
  src: string | null;
  caption?: string;
  onClose: () => void;
}

export function LightboxModal({ src, caption, onClose }: LightboxModalProps) {
  useEffect(() => {
    if (!src) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [src, onClose]);

  if (!src) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 10000,
        background: "rgba(10, 22, 20, 0.9)",
        backdropFilter: "blur(8px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px",
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          maxWidth: "960px",
          width: "100%",
          background: "#0b2421",
          borderRadius: "16px",
          overflow: "hidden",
          border: "1px solid rgba(255,225,117,0.28)",
          boxShadow: "0 25px 60px rgba(0,0,0,0.5)",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close preview"
          style={{
            position: "absolute",
            top: "14px",
            right: "14px",
            width: "40px",
            height: "40px",
            borderRadius: "999px",
            background: "#FFE175",
            color: "#004540",
            border: "none",
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            zIndex: 5,
          }}
        >
          <X size={20} />
        </button>
        <img
          src={src}
          alt={caption || "King Solomon Foundation media"}
          style={{
            width: "100%",
            maxHeight: "76vh",
            objectFit: "contain",
            display: "block",
            backgroundColor: "#001f1c",
          }}
        />
        {caption && (
          <div
            style={{
              padding: "16px 22px",
              color: "#ffffff",
              fontFamily: "var(--outfit-font)",
              fontSize: "16px",
              fontWeight: 600,
            }}
          >
            {caption}
          </div>
        )}
      </div>
    </div>
  );
}
