import React from "react";

export type BadgeVariant =
  | "neutral"
  | "brand"
  | "sponsored"
  | "success"
  | "warning"
  | "error";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface-soft text-muted border-border",
  brand: "bg-[#EBF2FE] text-brand-deep border-[#C5DBFC]",
  sponsored: "bg-[#FEF3C7] text-[#92400E] border-[#FDE68A]",
  success: "bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]",
  warning: "bg-[#FFEDD5] text-[#9A3412] border-[#FED7AA]",
  error: "bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]",
};

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

export function Badge({
  variant = "neutral",
  children,
  className = "",
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium tracking-wide ${BADGE_CLASSES[variant]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}
