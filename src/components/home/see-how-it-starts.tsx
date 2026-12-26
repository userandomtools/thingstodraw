"use client";

import { useState } from "react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import type { PublicDrawingCard } from "@/types/content";

export interface SeeHowItStartsProps {
  drawing: PublicDrawingCard;
}

interface Stage {
  id: string;
  label: string;
  caption: string;
}

const STAGES: readonly Stage[] = [
  {
    id: "circle",
    label: "Starting circle",
    caption: "Sketch one light circle in the center to place the planet.",
  },
  {
    id: "oval",
    label: "Tilted oval",
    caption: "Draw a narrow oval tilted diagonally across the middle.",
  },
  {
    id: "hidden",
    label: "Hidden contour",
    caption: "Erase the back arc tucked behind the sphere so the ring wraps around.",
  },
  {
    id: "ring",
    label: "Finished ring",
    caption: "Add a second thin band for the ring, curved stripes, and three small stars.",
  },
  {
    id: "final",
    label: "Finished drawing",
    caption: "Finish with thick indigo outlines and soft colored-pencil shading.",
  },
];

function RingedPlanetDiagram({ stage }: { stage: string }) {
  const showCircleGuides = stage === "circle";
  const showFullOval = stage === "oval";
  const showDashedHidden = stage === "hidden";
  const showRingBands = stage === "ring";

  return (
    <svg
      role="img"
      aria-label={`Ringed Planet construction stage: ${stage}`}
      viewBox="0 0 320 320"
      fill="none"
      className="mx-auto aspect-square w-full max-w-[280px]"
    >
      {/* Subtle sketchbook crosshair construction guides for Stage 1 */}
      {showCircleGuides && (
        <g stroke="#6E788E" strokeWidth="1.75" strokeDasharray="5 6" opacity="0.55">
          <line x1="160" y1="54" x2="160" y2="266" />
          <line x1="54" y1="160" x2="266" y2="160" />
        </g>
      )}

      {/* Back half of ring */}
      {(showDashedHidden || showRingBands) && (
        <g transform="translate(160 160) rotate(-18)">
          {showDashedHidden && (
            <path
              d="M -132 0 A 132 34 0 0 1 132 0"
              stroke="#6E788E"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 8"
            />
          )}
          {showRingBands && (
            <path
              d="M -132 0 A 132 34 0 0 1 132 0"
              stroke="#222849"
              strokeWidth="4.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Main planet sphere */}
      <circle
        cx="160"
        cy="160"
        r="78"
        fill={showRingBands ? "#FFF3DB" : "#FFFFFF"}
        stroke="#222849"
        strokeWidth={showRingBands ? "5" : "4"}
      />

      {/* Curved stripes for finished ring stage */}
      {showRingBands && (
        <g>
          <path
            d="M 103 111 Q 160 92 217 111"
            stroke="#899DEC"
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 86 150 Q 160 128 234 150"
            stroke="#FFB266"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.7"
          />
          <path
            d="M 102 206 Q 160 186 218 206"
            stroke="#899DEC"
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.7"
          />
          <circle
            cx="160"
            cy="160"
            r="78"
            fill="none"
            stroke="#222849"
            strokeWidth="5"
          />
        </g>
      )}

      {/* Full tilted guide oval (Stage 2) */}
      {showFullOval && (
        <g transform="translate(160 160) rotate(-18)">
          <ellipse
            cx="0"
            cy="0"
            rx="132"
            ry="34"
            stroke="#14645D"
            strokeWidth="4"
          />
          <ellipse
            cx="0"
            cy="0"
            rx="114"
            ry="22"
            stroke="#FFCB59"
            strokeWidth="3"
            strokeDasharray="6 6"
          />
        </g>
      )}

      {/* Front half of ring (Stages 3 & 4) */}
      {(showDashedHidden || showRingBands) && (
        <g transform="translate(160 160) rotate(-18)">
          {showRingBands && (
            <path
              d="M -132 0 A 132 34 0 0 0 132 0"
              stroke="#FFCB59"
              strokeWidth="16"
              strokeLinecap="round"
            />
          )}
          <path
            d="M -132 0 A 132 34 0 0 0 132 0"
            stroke="#222849"
            strokeWidth={showRingBands ? "5" : "4"}
            strokeLinecap="round"
          />
          {showRingBands && (
            <path
              d="M -112 0 A 112 21 0 0 0 112 0"
              stroke="#222849"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          )}
        </g>
      )}

      {/* Three stars (Stage 4) */}
      {showRingBands && (
        <g fill="#FFCB59" stroke="#222849" strokeWidth="2.8" strokeLinejoin="round">
          <path d="M72 86L76 98L88 102L76 106L72 118L68 106L56 102L68 98Z" />
          <path d="M238 66L242 78L254 82L242 86L238 98L234 86L222 82L234 78Z" />
          <path d="M92 232L95 241L104 244L95 247L92 256L89 247L80 244L89 241Z" />
        </g>
      )}
    </svg>
  );
}

/**
 * Compact construction breakdown demonstrating how Ringed Planet evolves from
 * a circle and tilted oval into the finished sketchbook illustration.
 */
export function SeeHowItStarts({ drawing }: SeeHowItStartsProps) {
  const [stageIndex, setStageIndex] = useState(0);
  const currentStage = STAGES[stageIndex];
  const isFinal = currentStage.id === "final";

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
            description="Follow how simple guide shapes become Ringed Planet."
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={!isFinal ? "primary" : "outline"}
              size="sm"
              aria-pressed={!isFinal}
              onClick={() => setStageIndex(0)}
            >
              Starting Shapes
            </Button>
            <Button
              variant={isFinal ? "primary" : "outline"}
              size="sm"
              aria-pressed={isFinal}
              onClick={() => setStageIndex(STAGES.length - 1)}
            >
              Finished Drawing
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-border bg-surface p-4 shadow-card md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:p-6">
          <div className="mx-auto flex aspect-square w-full max-w-[340px] items-center justify-center rounded-card border border-border/70 bg-surface p-4">
            {isFinal ? (
              <DrawingImage
                image={drawing.image}
                variant="generator-reference"
                className="rounded-none p-0"
              />
            ) : (
              <RingedPlanetDiagram stage={currentStage.id} />
            )}
          </div>

          <div className="flex min-w-0 flex-col gap-4">
            <ol className="flex flex-col gap-2">
              {STAGES.map((stage, index) => {
                const selected = index === stageIndex;
                return (
                  <li key={stage.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setStageIndex(index)}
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
          </div>
        </div>
      </Container>
    </section>
  );
}
