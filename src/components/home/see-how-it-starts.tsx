"use client";

import { useRef, useState } from "react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import {
  PLANET_STAGES,
  RingedPlanetDiagram,
} from "@/components/guides/ringed-planet-step-diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { trackEvent } from "@/lib/analytics";
import { cn } from "@/lib/cn";
import { scrollElementToResults } from "@/lib/scroll";
import type { PublicDrawingCard } from "@/types/content";

export interface SeeHowItStartsProps {
  drawing: PublicDrawingCard;
}

/**
 * Compact construction breakdown demonstrating how Ringed Planet evolves from
 * temporary guide shapes into the finished sketchbook illustration.
 */
export function SeeHowItStarts({ drawing }: SeeHowItStartsProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const previewRef = useRef<HTMLDivElement>(null);
  const currentStage = PLANET_STAGES[stageIndex];
  const isFinal = currentStage.id === "final";

  const selectStage = (index: number) => {
    const nextStage = PLANET_STAGES[index];
    setStageIndex(index);
    setAnnouncement("");
    requestAnimationFrame(() => {
      setAnnouncement(
        `Showing step ${index + 1} of ${PLANET_STAGES.length}: ${nextStage.label}`,
      );
      scrollElementToResults(previewRef.current, {
        onlyIfOutsideViewport: true,
      });
    });
    trackEvent("step_reveal", {
      drawingId: drawing.id,
      step: index + 1,
    });
  };

  return (
    <section
      id="how-it-starts"
      aria-labelledby="how-it-starts-heading"
      className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            level={2}
            id="how-it-starts-heading"
            title="See How It Starts"
            description="Follow how starting shapes, sketch outlines, and details become a finished Ringed Planet."
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={!isFinal ? "primary" : "outline"}
              size="sm"
              aria-pressed={!isFinal}
              onClick={() => selectStage(0)}
            >
              Starting Shapes
            </Button>
            <Button
              variant={isFinal ? "primary" : "outline"}
              size="sm"
              aria-pressed={isFinal}
              onClick={() => selectStage(PLANET_STAGES.length - 1)}
            >
              Finished Drawing
            </Button>
          </div>
        </div>

        <div
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>

        <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-surface p-4 shadow-card md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:p-6">
          <div ref={previewRef} className="flex flex-col items-center gap-2.5">
            <Badge
              variant={isFinal ? "mint" : "neutral"}
              size="sm"
              className="w-fit"
            >
              Step {stageIndex + 1} of {PLANET_STAGES.length} ·{" "}
              {currentStage.label}
            </Badge>
            <div
              key={currentStage.id}
              className="mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center rounded-card border border-border/70 bg-surface p-4 motion-safe:animate-[fade-in_180ms_var(--ease-out)]"
            >
              {currentStage.id === "final" ? (
                <DrawingImage
                  image={drawing.image}
                  variant="generator-reference"
                  className="rounded-none p-0"
                />
              ) : (
                <RingedPlanetDiagram stage={currentStage.id} />
              )}
            </div>
            {currentStage.temporaryNote && (
              <p className="max-w-[340px] text-center text-xs leading-4 font-semibold text-ink-secondary">
                {currentStage.temporaryNote}
              </p>
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <ol className="flex flex-col gap-2">
              {PLANET_STAGES.map((stage, index) => {
                const selected = index === stageIndex;
                return (
                  <li key={stage.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => selectStage(index)}
                      className={cn(
                        "flex w-full items-start gap-3 rounded-button border px-3.5 py-2.5 text-left transition-colors",
                        selected
                          ? "border-teal bg-mint/60 text-ink"
                          : "border-border bg-surface text-ink-secondary [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-pill text-xs font-extrabold",
                          selected
                            ? "bg-teal text-on-teal"
                            : "bg-paper-muted text-ink",
                        )}
                      >
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="font-display text-sm leading-5 font-extrabold text-ink">
                          {stage.label}
                        </p>
                        <p className="text-sm leading-5 text-ink-secondary">
                          {stage.caption}
                        </p>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ol>

            <noscript>
              <div className="rounded-button border border-border bg-paper p-3 text-xs leading-5 text-ink-secondary">
                <p className="font-bold text-ink">
                  Finished Ringed Planet example (dashed guides erased):
                </p>
                <div className="mt-2 max-w-[160px]">
                  <DrawingImage
                    image={drawing.image}
                    variant="category-preview"
                    className="rounded-card-sm border border-border bg-surface p-2"
                  />
                </div>
              </div>
            </noscript>
          </div>
        </div>
      </Container>
    </section>
  );
}
