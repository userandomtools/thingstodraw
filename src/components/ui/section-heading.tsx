import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface SectionHeadingProps {
  level?: 1 | 2 | 3;
  id?: string;
  eyebrow?: ReactNode;
  title: string;
  description?: string;
  align?: "left" | "center";
  accentUnderline?: boolean;
  className?: string;
}

/**
 * Semantic heading block with optional eyebrow label, supporting text, and
 * restrained hand-drawn underline accent.
 */
export function SectionHeading({
  level = 2,
  id,
  eyebrow,
  title,
  description,
  align = "left",
  accentUnderline = false,
  className,
}: SectionHeadingProps) {
  const HeadingTag = (`h${level}` as const);
  const isCentered = align === "center";

  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-3",
        isCentered ? "items-center text-center" : "items-start text-left",
        className,
      )}
    >
      {eyebrow && <div className="min-w-0">{eyebrow}</div>}

      <div className={cn("min-w-0", isCentered && "flex flex-col items-center")}>
        <HeadingTag id={id} className="font-display font-extrabold text-ink">
          {title}
        </HeadingTag>

        {accentUnderline && (
          <svg
            aria-hidden="true"
            viewBox="0 0 180 12"
            fill="none"
            className="mt-2 h-3 w-36 max-w-full text-yellow"
          >
            <path
              d="M3 8.5C44 3 118 2.5 177 7.5"
              stroke="currentColor"
              strokeWidth="5"
              strokeLinecap="round"
            />
          </svg>
        )}
      </div>

      {description && (
        <p
          className={cn(
            "max-w-[60ch] text-base leading-6 font-normal text-ink-secondary",
            isCentered && "mx-auto",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
