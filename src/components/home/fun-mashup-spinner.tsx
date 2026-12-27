"use client";

import { useRef, useState } from "react";
import { Plus, Shuffle } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Button } from "@/components/ui/button";
import { scrollElementToResults } from "@/lib/scroll";
import type { PublicDrawingCard } from "@/types/content";

export interface MashupIdea {
  firstId: string;
  secondId: string;
  prompt: string;
  tip: string;
}

const MASHUPS: readonly MashupIdea[] = [
  {
    firstId: "pocket-dragon",
    secondId: "daisy-teacup",
    prompt: "A pocket dragon peeking out of a daisy teacup.",
    tip: "Keep the cup large and let just the dragon's head, tiny horns, and one paw rest on the rim.",
  },
  {
    firstId: "happy-ghost",
    secondId: "smiling-strawberry",
    prompt: "A friendly ghost wearing a giant strawberry hat.",
    tip: "Tilt the leafy strawberry cap slightly to one side so the ghost feels playful.",
  },
  {
    firstId: "sleepy-tabby-cat",
    secondId: "ringed-planet",
    prompt: "A sleepy tabby cat napping on a ringed planet.",
    tip: "Curve the cat's back along the top arc of the planet so both share one smooth shape.",
  },
  {
    firstId: "spotted-mushroom",
    secondId: "paper-airplane",
    prompt: "A spotted mushroom launch pad for a tiny paper airplane.",
    tip: "Add a short curved dashed line looping right over the mushroom cap.",
  },
  {
    firstId: "short-yellow-pencil",
    secondId: "happy-ghost",
    prompt: "A tiny ghost riding a flying yellow pencil.",
    tip: "Draw the diagonal pencil first, then drape the wavy sheet ghost right over the middle.",
  },
];

export interface FunMashupSpinnerProps {
  drawings: readonly PublicDrawingCard[];
}

/**
 * Authored two-object combination generator built from approved database
 * illustrations — zero nonsensical random mashups.
 */
export function FunMashupSpinner({ drawings }: FunMashupSpinnerProps) {
  const { openDrawing } = useDrawingDialog();
  const [index, setIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);
  const byId = new Map(drawings.map((d) => [d.id, d]));
  const availableMashups = MASHUPS.filter(
    (item) => byId.has(item.firstId) && byId.has(item.secondId),
  );

  if (availableMashups.length === 0) return null;

  const current = availableMashups[index % availableMashups.length];
  const first = byId.get(current.firstId);
  const second = byId.get(current.secondId);

  if (!first || !second) return null;

  return (
    <div
      ref={cardRef}
      className="flex flex-col gap-5 rounded-card-lg border border-ink/10 bg-yellow/35 p-5 shadow-card sm:p-6 md:flex-row md:items-center md:justify-between md:gap-8"
    >
      <div className="flex items-center justify-center gap-2 sm:gap-3">
        <button
          type="button"
          onClick={() => openDrawing(first.id)}
          aria-label={`View reference for ${first.title}`}
          className="w-28 overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle transition-transform [@media(hover:hover)]:hover:-translate-y-0.5 sm:w-32"
        >
          <DrawingImage
            image={first.image}
            variant="category-preview"
            className="rounded-none p-2 sm:p-2.5"
          />
        </button>

        <span
          aria-hidden="true"
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-pill bg-surface text-teal shadow-subtle"
        >
          <Plus className="size-4" />
        </span>

        <button
          type="button"
          onClick={() => openDrawing(second.id)}
          aria-label={`View reference for ${second.title}`}
          className="w-28 overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle transition-transform [@media(hover:hover)]:hover:-translate-y-0.5 sm:w-32"
        >
          <DrawingImage
            image={second.image}
            variant="category-preview"
            className="rounded-none p-2 sm:p-2.5"
          />
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-2.5">
        <p className="font-display text-xl leading-7 font-extrabold text-ink sm:text-2xl sm:leading-8">
          {current.prompt}
        </p>
        <p className="max-w-[52ch] text-sm leading-6 text-ink-secondary sm:text-base">
          {current.tip}
        </p>
        <div className="pt-1">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Shuffle className="size-4" />}
            onClick={() => {
              setIndex((prev) => (prev + 1) % availableMashups.length);
              requestAnimationFrame(() =>
                scrollElementToResults(cardRef.current, {
                  onlyIfOutsideViewport: true,
                }),
              );
            }}
          >
            Spin Another Combo
          </Button>
        </div>
      </div>
    </div>
  );
}
