import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

interface PrimaryButtonProps {
  href?: string;
  children: React.ReactNode;
  variant?: "gold" | "dark" | "outline-light" | "hover-white";
  className?: string;
  type?: "button" | "submit";
  disabled?: boolean;
  onClick?: () => void;
}

export function PrimaryButton({
  href,
  children,
  variant = "gold",
  className = "",
  type = "button",
  disabled = false,
  onClick,
}: PrimaryButtonProps) {
  const variantClass =
    variant === "dark"
      ? "is-dark"
      : variant === "outline-light"
        ? "is-outline-light"
        : variant === "hover-white"
          ? "is-hover-white"
          : "";

  const content = (
    <>
      <span>{children}</span>
      <span className="icon-wrap" aria-hidden="true">
        <ArrowUpRight className="arrow-primary" size={18} strokeWidth={2.3} />
        <ArrowUpRight className="arrow-secondary" size={18} strokeWidth={2.3} />
      </span>
    </>
  );

  if (href) {
    return (
      <Link href={href} className={`e-primary-btn ${variantClass} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={`e-primary-btn ${variantClass} ${className}`}
      style={disabled ? { opacity: 0.65, cursor: "not-allowed" } : undefined}
    >
      {content}
    </button>
  );
}
