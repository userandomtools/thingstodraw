"use client";

import { useMemo, useState } from "react";
import { ChevronDown, Lightbulb, Sparkles } from "lucide-react";
import { DifficultyBadge } from "@/components/drawings/difficulty-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import type { SketchIdea } from "@/schemas/sketch-idea.schema";
import type { Difficulty } from "@/types/content";

export interface CategoryIdeasListProps {
  categoryName: string;
  ideas: readonly SketchIdea[];
  /** Number of ideas displayed before clicking "Show all". */
  initialLimit?: number;
  /** Optional heading override. */
  heading?: string;
  /** Optional heading level for WCAG hierarchy (default 4 inside CategoryExplorer). */
  headingLevel?: 2 | 3 | 4;
  /** Omit top border when rendered as its own standalone section. */
  hideBorderTop?: boolean;
  /** Optional helper description override. */
  description?: string;
}

const DIFFICULTY_OPTIONS: readonly { value: "all" | Difficulty; label: string }[] = [
  { value: "all", label: "All" },
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

/**
 * Interactive, accessible step-by-step sketch idea library for any category.
 * Uses native `<details>` accordions inside an `items-start` grid so expanding
 * one idea never leaves blank stretching inside sibling cards.
 */
export function CategoryIdeasList({
  categoryName,
  ideas,
  initialLimit = 12,
  heading,
  headingLevel = 4,
  hideBorderTop = false,
  description,
}: CategoryIdeasListProps) {
  const [difficulty, setDifficulty] = useState<"all" | Difficulty>("all");
  const [showAll, setShowAll] = useState(false);

  const counts = useMemo(() => {
    const out = { all: ideas.length, easy: 0, medium: 0, hard: 0 };
    for (const idea of ideas) out[idea.difficulty] += 1;
    return out;
  }, [ideas]);

  const filtered = useMemo(
    () =>
      difficulty === "all"
        ? ideas
        : ideas.filter((idea) => idea.difficulty === difficulty),
    [ideas, difficulty],
  );

  const displayed = showAll ? filtered : filtered.slice(0, initialLimit);
  const remaining = Math.max(0, filtered.length - displayed.length);

  if (ideas.length === 0) return null;

  const HeadingTag = `h${headingLevel}` as const;

  return (
    <div
      className={cn(
        "flex flex-col gap-4",
        !hideBorderTop && "border-t border-border pt-5",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2">
            <HeadingTag
              className={cn(
                "font-display font-extrabold text-ink",
                headingLevel === 2
                  ? "text-2xl leading-tight sm:text-3xl"
                  : headingLevel === 3
                    ? "text-xl leading-snug"
                    : "text-lg",
              )}
            >
              {heading ?? `Step-by-Step ${categoryName} Ideas`}
            </HeadingTag>
            <Badge variant="neutral" size="sm">
              {ideas.length} guided ideas
            </Badge>
          </div>
          <p className="text-sm text-ink-secondary">
            {description ??
              "Tap any idea for starting shapes, a first tip, and numbered drawing steps."}
          </p>
        </div>

        <div
          role="group"
          aria-label={`Filter ${categoryName} ideas by difficulty`}
          className="flex flex-wrap gap-1.5"
        >
          {DIFFICULTY_OPTIONS.map((opt) => {
            const active = difficulty === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setDifficulty(opt.value);
                  setShowAll(false);
                }}
                className={cn(
                  "inline-flex min-h-9 items-center gap-1 rounded-full border px-3 text-xs font-bold whitespace-nowrap transition-colors",
                  active
                    ? "border-teal bg-teal text-on-teal"
                    : "border-border bg-surface text-ink-secondary [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:text-ink",
                )}
              >
                <span>{opt.label}</span>
                <span className="opacity-80">({counts[opt.value]})</span>
              </button>
            );
          })}
        </div>
      </div>

      <ul
        role="list"
        className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 lg:grid-cols-3"
      >
        {displayed.map((idea) => (
          <li key={idea.id} className="min-w-0">
            <details className="group overflow-hidden rounded-card border border-border bg-paper/75 shadow-subtle transition-colors open:border-teal/60 open:bg-surface">
              <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-4 py-3.5 marker:content-none [&::-webkit-details-marker]:hidden [@media(hover:hover)]:hover:bg-surface">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-display text-base leading-5 font-extrabold text-ink">
                      {idea.title}
                    </span>
                    <DifficultyBadge difficulty={idea.difficulty} />
                  </div>
                  <span className="text-xs leading-5 text-ink-secondary">
                    {idea.description}
                  </span>
                </div>
                <ChevronDown
                  className="mt-1 size-4 shrink-0 text-teal transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>

              <div className="flex flex-col gap-3 border-t border-border px-4 py-3.5 text-sm leading-5">
                <div className="flex flex-wrap gap-1.5">
                  {idea.startingShapes.map((shape) => (
                    <Badge key={shape} variant="yellow" size="sm">
                      {shape}
                    </Badge>
                  ))}
                </div>

                <p className="flex items-start gap-2 rounded-card-sm bg-mint/35 px-3 py-2 text-xs leading-5 font-semibold text-ink">
                  <Lightbulb
                    className="mt-0.5 size-3.5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>{idea.startingTip}</span>
                </p>

                <ol className="flex flex-col gap-1.5 pl-4 text-xs leading-5 text-ink-secondary list-decimal">
                  {idea.steps.map((step, i) => (
                    <li key={i}>
                      <span className="text-ink">{step}</span>
                    </li>
                  ))}
                </ol>

                <p className="flex items-start gap-1.5 text-xs leading-5 font-medium text-ink-secondary">
                  <Sparkles
                    className="mt-0.5 size-3.5 shrink-0 text-teal"
                    aria-hidden="true"
                  />
                  <span>
                    <strong className="font-bold text-ink">Try a twist:</strong>{" "}
                    {idea.variation}
                  </span>
                </p>
              </div>
            </details>
          </li>
        ))}
      </ul>

      {remaining > 0 && (
        <div className="flex justify-center pt-1">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowAll(true)}
          >
            Show all {filtered.length} {categoryName.toLowerCase()} ideas ({remaining} more)
          </Button>
        </div>
      )}

      {showAll && filtered.length > initialLimit && (
        <div className="flex justify-center pt-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAll(false)}
          >
            Show fewer
          </Button>
        </div>
      )}
    </div>
  );
}
