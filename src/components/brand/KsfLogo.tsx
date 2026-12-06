import React from "react";

interface KsfLogoProps {
  variant?: "light" | "dark";
  logoPath?: string | null;
  siteName?: string;
  compact?: boolean;
  size?: "navbar" | "footer" | "sidebar";
}

export function KsfLogo({
  variant = "light",
  logoPath,
  siteName = "King Solomon Foundation",
  compact = false,
  size,
}: KsfLogoProps) {
  if (logoPath) {
    const resolvedSize = size || (compact ? "sidebar" : "footer");
    const sizeClass =
      resolvedSize === "navbar"
        ? "ksf-logo-img ksf-logo-img-navbar"
        : resolvedSize === "sidebar"
          ? "ksf-logo-img ksf-logo-img-sidebar"
          : "ksf-logo-img ksf-logo-img-footer";

    return (
      <span
        className="ksf-logo-wrap"
        style={{ display: "inline-flex", alignItems: "center", gap: "12px" }}
      >
        <img
          src={logoPath}
          alt={siteName}
          width={resolvedSize === "footer" ? 76 : resolvedSize === "navbar" ? 68 : 58}
          height={resolvedSize === "footer" ? 76 : resolvedSize === "navbar" ? 68 : 58}
          loading={resolvedSize === "navbar" ? "eager" : "lazy"}
          fetchPriority={resolvedSize === "navbar" ? "high" : undefined}
          decoding="async"
          className={sizeClass}
          style={{
            width: "auto",
            objectFit: "contain",
            display: "block",
            filter:
              variant === "light"
                ? "drop-shadow(0 2px 6px rgba(0, 0, 0, 0.25))"
                : undefined,
          }}
        />
      </span>
    );
  }

  const textColor = variant === "light" ? "#FFFFFF" : "#004540";
  const subColor = variant === "light" ? "#FFE175" : "#85BF18";
  const shieldFill = variant === "light" ? "#FFE175" : "#004540";
  const crownFill = variant === "light" ? "#004540" : "#FFE175";

  return (
    <span
      className="ksf-logo-wrap"
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: "12px",
        textDecoration: "none",
      }}
    >
      <svg
        width={compact ? 44 : 52}
        height={compact ? 44 : 52}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect x="2" y="2" width="60" height="60" rx="18" fill={shieldFill} />
        <rect
          x="5"
          y="5"
          width="54"
          height="54"
          rx="15"
          stroke="#85BF18"
          strokeWidth="2"
          strokeOpacity="0.85"
        />
        <path
          d="M17 37L21 21L28.5 29L32 19L35.5 29L43 21L47 37H17Z"
          fill={crownFill}
        />
        <rect x="17" y="40" width="30" height="4.5" rx="2.25" fill="#85BF18" />
        <path
          d="M20 48.5C24 51.5 40 51.5 44 48.5"
          stroke={crownFill}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>
      <span style={{ display: "flex", flexDirection: "column", lineHeight: 1.08 }}>
        <span
          style={{
            fontFamily: "var(--outfit-font, 'Outfit', sans-serif)",
            fontWeight: 800,
            fontSize: compact ? "17px" : "20px",
            letterSpacing: "-0.02em",
            color: textColor,
          }}
        >
          King Solomon
        </span>
        <span
          style={{
            fontFamily: "var(--albert-sans-font, 'Albert Sans', sans-serif)",
            fontWeight: 700,
            fontSize: compact ? "10px" : "11px",
            letterSpacing: "0.18em",
            textTransform: "uppercase",
            color: subColor,
            marginTop: "2px",
          }}
        >
          Foundation • KSF
        </span>
      </span>
    </span>
  );
}
