import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface HeroIntroductionProps {
  id?: string;
  title: string;
  description: string;
  actions?: ReactNode;
  filters?: ReactNode;
  className?: string;
}

/**
 * Left-column hero introduction component (H1 + short supporting line).
 * Actions and filters are passed as slots so the hero stays clean and reusable.
 */
export function HeroIntroduction({
  id,
  title,
  description,
  actions,
  filters,
  className,
}: HeroIntroductionProps) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-4", className)}>
      <div className="flex flex-col gap-2">
        <h1 id={id} className="font-display font-extrabold text-ink">
          {title}
        </h1>
        <p className="max-w-[34ch] text-base leading-6 font-medium text-ink-secondary sm:text-lg sm:leading-7">
          {description}
        </p>
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-3">{actions}</div>
      )}
      {filters && <div className="pt-1">{filters}</div>}
    </div>
  );
}
