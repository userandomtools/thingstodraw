import type { ComponentPropsWithRef, ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "outline" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps extends ComponentPropsWithRef<"button"> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  loadingText?: string;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: cn(
    "bg-teal text-on-teal border-transparent shadow-[var(--shadow-button-primary)]",
    "[@media(hover:hover)]:hover:bg-teal-hover [@media(hover:hover)]:hover:shadow-button-hover [@media(hover:hover)]:hover:-translate-y-px",
    "active:bg-teal-active active:translate-y-px active:shadow-none",
  ),
  secondary: cn(
    "bg-yellow text-ink border-transparent shadow-[var(--shadow-button-secondary)]",
    "[@media(hover:hover)]:hover:bg-yellow-hover [@media(hover:hover)]:hover:shadow-button-hover [@media(hover:hover)]:hover:-translate-y-px",
    "active:bg-yellow-active active:translate-y-px active:shadow-none",
  ),
  outline: cn(
    "bg-surface text-teal border-teal shadow-subtle",
    "[@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:border-teal-hover",
    "active:bg-mint active:translate-y-px active:shadow-none",
  ),
  ghost: cn(
    "bg-transparent text-ink border-transparent",
    "[@media(hover:hover)]:hover:bg-paper-muted",
    "active:bg-paper-active active:translate-y-px",
  ),
};

const LOADING_VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: "bg-teal-hover text-on-teal border-transparent shadow-none",
  secondary: "bg-yellow-hover text-ink border-transparent shadow-none",
  outline: "bg-mint text-ink border-teal shadow-none",
  ghost: "bg-paper-muted text-ink border-transparent shadow-none",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-10 [@media(pointer:coarse)]:min-h-11 px-4 text-sm leading-5 rounded-button-sm",
  md: "min-h-11 px-5 text-base leading-6 rounded-button",
  lg: "min-h-13 px-6 text-base leading-6 rounded-button-lg",
};

/**
 * Foundational accessible button supporting primary, secondary, outline, ghost,
 * disabled, and loading states using shared design tokens.
 */
export function Button({
  variant = "primary",
  size = "md",
  loading = false,
  loadingText,
  disabled = false,
  leftIcon,
  rightIcon,
  type = "button",
  className,
  children,
  ...rest
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const stateClasses = loading
    ? cn("cursor-wait", LOADING_VARIANT_CLASSES[variant])
    : disabled
      ? "bg-disabled-bg text-disabled-ink border-border shadow-none cursor-not-allowed"
      : VARIANT_CLASSES[variant];

  return (
    <button
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-state={loading ? "loading" : disabled ? "disabled" : "ready"}
      className={cn(
        "inline-flex max-w-full shrink-0 items-center justify-center gap-2 border-[1.5px] font-bold whitespace-nowrap select-none",
        "transition-[background-color,color,border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]",
        "focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-focus",
        SIZE_CLASSES[size],
        stateClasses,
        className,
      )}
      {...rest}
    >
      {loading ? (
        <Loader2
          className="size-4 shrink-0 motion-safe:animate-spin"
          aria-hidden="true"
        />
      ) : (
        leftIcon && (
          <span className="inline-flex shrink-0" aria-hidden="true">
            {leftIcon}
          </span>
        )
      )}
      <span>{loading && loadingText ? loadingText : children}</span>
      {!loading && rightIcon && (
        <span className="inline-flex shrink-0" aria-hidden="true">
          {rightIcon}
        </span>
      )}
    </button>
  );
}
