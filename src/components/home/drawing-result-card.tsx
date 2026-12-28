"use client";

import { useState } from "react";
import { BookOpen, Lightbulb, RotateCcw, Shuffle } from "lucide-react";
import { DifficultyBadge } from "@/components/drawings/difficulty-badge";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/cn";
import type { PublicDrawingDetail } from "@/types/content";

export interface DrawingResultCardProps {
  drawing: PublicDrawingDetail | null;
  categoryName?: string;
  isSurpriseOutsideFilters?: boolean;
  isSingleMatch?: boolean;
  isInventoryEmpty?: boolean;
  isLoading?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
  matchingCount?: number;
  hasActiveFilters?: boolean;
  onShowMeHow?: (drawingId: string) => void;
  onResetFilters?: () => void;
  onSurpriseMe?: () => void;
  onRemoveLastFilter?: () => void;
  lastFilterLabel?: string | null;
  className?: string;
}

/**
 * Elevated sketchbook paper card displaying the active hero/generator
 * drawing reference with minimal supporting text and a clear empty state.
 */
export function DrawingResultCard({
  drawing,
  categoryName,
  isSurpriseOutsideFilters = false,
  isSingleMatch = false,
  isInventoryEmpty = false,
  isLoading = false,
  loadError = null,
  onRetry,
  hasActiveFilters = false,
  onShowMeHow,
  onResetFilters,
  onSurpriseMe,
  onRemoveLastFilter,
  lastFilterLabel,
  className,
}: DrawingResultCardProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!drawing) {
    if (isInventoryEmpty) {
      return (
        <div
          className={cn(
            "flex min-h-[20rem] w-full min-w-0 flex-col items-center justify-center gap-3 rounded-card-lg border border-border bg-surface p-6 text-center shadow-card sm:min-h-[26rem] sm:p-8",
            className,
          )}
        >
          <p className="font-display text-xl font-extrabold text-ink">
            No published drawings are available right now.
          </p>
          <p className="max-w-[36ch] text-sm leading-5 text-ink-secondary">
            New illustrated sketchbook prompts are currently being reviewed.
            Check back soon for fresh ideas.
          </p>
        </div>
      );
    }

    return (
      <div
        className={cn(
          "flex min-h-[20rem] w-full min-w-0 flex-col items-center justify-center gap-4 rounded-card-lg border border-border bg-surface p-6 text-center shadow-card sm:min-h-[26rem] sm:p-8",
          className,
        )}
      >
        <p className="font-display text-xl font-extrabold text-ink">
          No drawings match those choices yet.
        </p>
        <p className="max-w-[34ch] text-sm leading-5 text-ink-secondary">
          Try removing one filter, resetting everything, or jumping to a
          surprise sketch.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
          {lastFilterLabel && onRemoveLastFilter && (
            <Button variant="outline" size="sm" onClick={onRemoveLastFilter}>
              Remove {lastFilterLabel}
            </Button>
          )}
          {hasActiveFilters && onResetFilters && (
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<RotateCcw className="size-4" />}
              onClick={onResetFilters}
            >
              Clear Filters
            </Button>
          )}
          {onSurpriseMe && (
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Shuffle className="size-4" />}
              onClick={onSurpriseMe}
            >
              Surprise Me
            </Button>
          )}
        </div>
      </div>
    );
  }

  const imageFailed = failedSrc === drawing.image.src;

  return (
    <article
      aria-busy={isLoading}
      className={cn(
        "flex w-full min-w-0 flex-col overflow-hidden rounded-card-lg border border-ink/12 bg-surface shadow-card",
        "transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)]",
        isLoading && "opacity-90",
        className,
      )}
    >
      {loadError && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-yellow/35 px-4 py-2 text-xs font-semibold text-ink"
        >
          <span>{loadError}</span>
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="font-extrabold text-teal underline underline-offset-2"
            >
              Retry
            </button>
          )}
        </div>
      )}
      <div
        key={drawing.id}
        className="relative flex w-full items-center justify-center border-b border-border/70 bg-surface motion-safe:animate-[fade-in_180ms_var(--ease-out)]"
      >
        {imageFailed ? (
          <div className="flex aspect-square w-full flex-col items-center justify-center gap-2 p-6 text-center">
            <p className="font-display text-base font-extrabold text-ink">
              Illustration preview unavailable
            </p>
            <p className="max-w-[28ch] text-sm text-ink-secondary">
              You can still follow the starting tip and guide for{" "}
              {drawing.title}.
            </p>
            <button
              type="button"
              onClick={() => setFailedSrc(null)}
              className="mt-1 text-sm font-bold text-teal underline underline-offset-2"
            >
              Retry preview
            </button>
          </div>
        ) : (
          <DrawingImage
            image={drawing.image}
            variant="generator-reference"
            preload
            fetchPriority="high"
            className="max-h-[24rem] rounded-none sm:max-h-[26rem]"
          />
        )}
      </div>

      <div className="flex flex-col gap-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-xl leading-6 font-extrabold text-ink sm:text-2xl sm:leading-7">
                {drawing.title}
              </h2>
              <DifficultyBadge difficulty={drawing.difficulty} size="sm" />
            </div>
            {categoryName && (
              <span className="text-xs font-bold tracking-[0.02em] text-ink-secondary">
                {categoryName}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <SaveDrawingButton
              drawingId={drawing.id}
              drawingTitle={drawing.title}
              variant="pill"
            />
            {onShowMeHow && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<BookOpen className="size-4" />}
                onClick={() => onShowMeHow(drawing.id)}
              >
                Show Me How
              </Button>
            )}
          </div>
        </div>

        <p className="flex items-start gap-2 text-sm leading-5 text-ink-secondary">
          <Lightbulb
            className="mt-0.5 size-4 shrink-0 text-teal"
            aria-hidden="true"
          />
          <span>{drawing.startingTip}</span>
        </p>

        {isSurpriseOutsideFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <Badge variant="yellow" size="sm">
              Surprise outside your filters
            </Badge>
            <span className="text-xs font-medium text-ink-secondary">
              Your filter selections are saved.
            </span>
          </div>
        )}

        {isSingleMatch && (
          <p className="rounded-button border border-border bg-paper px-3 py-2 text-xs leading-5 text-ink-secondary">
            <span className="font-bold text-ink">Only matching drawing:</span>{" "}
            {drawing.variations.length > 0
              ? `try this twist — ${drawing.variations[0]}`
              : "clear or loosen a filter to roll more ideas."}
          </p>
        )}

        {/* Complete reference available immediately when JavaScript is disabled */}
        {drawing.instructions.length > 0 && (
          <noscript>
            <div className="mt-2 flex flex-col gap-2 border-t border-border pt-3 text-sm text-ink-secondary">
              <p className="font-bold text-ink">
                How to start {drawing.title}
              </p>
              <ol className="flex list-decimal flex-col gap-1 pl-5">
                {drawing.instructions.map((step) => (
                  <li key={step.step}>
                    <span className="font-semibold text-ink">{step.title}:</span>{" "}
                    {step.description}
                  </li>
                ))}
              </ol>
            </div>
          </noscript>
        )}
      </div>
    </article>
  );
}
