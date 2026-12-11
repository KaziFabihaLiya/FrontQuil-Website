import React from "react";
import Image from "next/image";

interface BrandLogoProps {
  variant?: "default" | "light";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<BrandLogoProps["size"]>, string> = {
  sm: "h-10 w-10",
  md: "h-12 w-12",
  lg: "h-16 w-16",
};

/**
 * Renders the supplied FrontQuil logo asset without redrawing, distorting,
 * recolouring, cropping, or adding effects.
 */
export function BrandLogo({
  variant = "default",
  size = "md",
  className = "",
}: BrandLogoProps) {
  const src = variant === "light" ? "/blackBGLogo.jpeg" : "/Logo.jpeg";

  return (
    <span className={`inline-flex items-center select-none ${className}`.trim()}>
      <Image
        src={src}
        alt="FrontQuil"
        width={128}
        height={138}
        priority
        className={`${SIZE_CLASSES[size]} h-auto max-h-14 w-auto object-contain`}
      />
    </span>
  );
}
