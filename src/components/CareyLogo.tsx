"use client";

import { BRAND } from "@/config/brand";

export type LogoVariant = "primary" | "reversed" | "mark" | "compact";

interface CareyLogoProps {
  variant?: LogoVariant;
  size?: "sm" | "md" | "lg";
  decorative?: boolean;
  className?: string;
}

export function CareyLogo({
  variant = "primary",
  size = "md",
  decorative = false,
  className = "",
}: CareyLogoProps) {
  if (variant === "compact") {
    const markSize = size === "sm" ? "h-8" : size === "lg" ? "h-11" : "h-9";
    const wordSize = size === "sm" ? "h-5" : size === "lg" ? "h-7" : "h-6";
    return (
      <span className={`inline-flex items-center gap-2 shrink-0 ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BRAND.assets.mark}
          alt=""
          aria-hidden="true"
          decoding="async"
          className={`${markSize} w-auto object-contain shrink-0`}
        />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={BRAND.assets.wordmark}
          alt={decorative ? "" : BRAND.name}
          aria-hidden={decorative ? "true" : undefined}
          decoding="async"
          className={`${wordSize} w-auto object-contain shrink-0`}
        />
      </span>
    );
  }

  if (variant === "mark") {
    const heightClass =
      size === "sm" ? "h-8" : size === "lg" ? "h-12" : "h-10";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={BRAND.assets.mark}
        alt={decorative ? "" : BRAND.name}
        aria-hidden={decorative ? "true" : undefined}
        decoding="async"
        className={`${heightClass} w-auto object-contain shrink-0 ${className}`}
      />
    );
  }

  if (variant === "reversed") {
    const heightClass =
      size === "sm" ? "h-11" : size === "lg" ? "h-16" : "h-14";
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={BRAND.assets.reversedLogo}
        alt={decorative ? "" : `${BRAND.name} — ${BRAND.tagline}`}
        aria-hidden={decorative ? "true" : undefined}
        decoding="async"
        className={`${heightClass} w-auto object-contain shrink-0 ${className}`}
      />
    );
  }

  const heightClass =
    size === "sm" ? "h-12" : size === "lg" ? "h-[72px]" : "h-14";
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={BRAND.assets.primaryLogo}
      alt={decorative ? "" : `${BRAND.name} — ${BRAND.tagline}`}
      aria-hidden={decorative ? "true" : undefined}
      decoding="async"
      className={`${heightClass} w-auto object-contain shrink-0 ${className}`}
    />
  );
}
