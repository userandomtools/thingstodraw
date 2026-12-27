"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, RefreshCw, Sparkles } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { trackEvent } from "@/lib/analytics";
import { scrollElementToResults } from "@/lib/scroll";
import type { DrawingChallenge, PublicDrawingCard } from "@/types/content";

export interface FiveMinuteChallengeItem {
  challenge: DrawingChallenge;
  drawing: PublicDrawingCard;
}

export interface FiveMinuteChallengeProps {
  items: readonly FiveMinuteChallengeItem[];
  promptGeneratorHref?: string | null;
}

/**
 * Curated five-minute creative twist prompt paired with its matching drawing
 * reference. No mandatory timer, sign-in, or scoring.
 */
export function FiveMinuteChallenge({
  items,
  promptGeneratorHref = null,
}: FiveMinuteChallengeProps) {
  const { openDrawing } = useDrawingDialog();
  const [index, setIndex] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const cardRef = useRef<HTMLDivElement>(null);

  if (items.length === 0) return null;

  const active = items[index % items.length];

  const handleNext = () => {
    const nextIndex = (index + 1) % items.length;
    setIndex(nextIndex);
    trackEvent("challenge_start", {
      challengeId: items[nextIndex].challenge.id,
      drawingId: items[nextIndex].drawing.id,
    });
    setAnnouncement("");
    requestAnimationFrame(() => {
      setAnnouncement(
        `New challenge: ${items[nextIndex].challenge.prompt}`,
      );
      scrollElementToResults(cardRef.current, { onlyIfOutsideViewport: true });
    });
  };

  return (
    <section
      id="challenge"
      aria-labelledby="challenge-heading"
      className="py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <div
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>

        <SectionHeading
          level={2}
          id="challenge-heading"
          eyebrow={
            <Badge
              variant="yellow"
              icon={<Sparkles className="size-3.5" aria-hidden="true" />}
            >
              Optional Twist
            </Badge>
          }
          title="Try a Five-Minute Drawing Challenge"
          description="Quick things to sketch when you want a creative twist."
        />

        <div
          ref={cardRef}
          className="grid grid-cols-1 items-center gap-6 rounded-card-lg border border-ink/10 bg-yellow/35 p-5 shadow-subtle sm:p-6 md:grid-cols-[minmax(0,220px)_minmax(0,1fr)] md:gap-8"
        >
          <div className="mx-auto w-full max-w-[220px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-card">
            <DrawingImage
              image={active.drawing.image}
              variant="gallery-thumbnail"
              className="rounded-none p-3"
            />
          </div>

          <div className="flex min-w-0 flex-col gap-3">
            <p className="font-display text-2xl leading-7 font-extrabold text-ink sm:text-3xl sm:leading-9">
              {active.challenge.prompt}
            </p>
            <p className="max-w-[56ch] text-base leading-6 text-ink-secondary">
              {active.challenge.startingSuggestion}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Button
                variant="primary"
                size="md"
                leftIcon={<RefreshCw className="size-4" />}
                onClick={handleNext}
              >
                Try Another Challenge
              </Button>
              <Button
                variant="outline"
                size="md"
                leftIcon={<BookOpen className="size-4" />}
                onClick={() => openDrawing(active.drawing.id)}
              >
                View {active.drawing.shortTitle}
              </Button>
              {promptGeneratorHref && (
                <Link
                  href={promptGeneratorHref}
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-button px-2 text-sm font-extrabold text-teal underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-ink"
                >
                  <span>Build a full scene prompt</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
