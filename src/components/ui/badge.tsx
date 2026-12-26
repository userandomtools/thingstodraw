import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeVariant =
  | "neutral"
  | "mint"
  | "yellow"
  | "lavender"
  | "coral"
  | "teal";

export type BadgeSize = "sm" | "md";

export interface BadgeProps extends ComponentPropsWithoutRef<"span"> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  icon?: ReactNode;
}

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  neutral: "bg-surface text-ink-secondary border-border",
  mint: "bg-mint text-teal border-transparent",
  yellow: "bg-yellow text-ink border-transparent",
  lavender: "bg-lavender text-ink border-transparent",
  coral: "bg-coral text-ink border-transparent",
  teal: "bg-teal text-on-teal border-transparent",
};

const SIZE_CLASSES: Record<BadgeSize, string> = {
  sm: "px-2.5 py-0.5 text-xs leading-4",
  md: "px-3 py-1 text-sm leading-5",
};

/**
 * Fully rounded pill label using verified high-contrast brand tint pairings.
 */
export function Badge({
  variant = "neutral",
  size = "sm",
  icon,
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-pill border font-bold whitespace-nowrap",
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        className,
      )}
      {...rest}
    >
      {icon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}
