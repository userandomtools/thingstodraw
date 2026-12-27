"use client";

import Link from "next/link";
import { ArrowRight, BookOpen, ChevronDown } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { trackEvent } from "@/lib/analytics";
import type { MiniGuide, PublicDrawingCard } from "@/types/content";

export interface DrawingGuideItem {
  guide: MiniGuide;
  illustration: PublicDrawingCard;
  fullGuideHref?: string | null;
}

export interface DrawingGuidesSectionProps {
  items: readonly DrawingGuideItem[];
}

/**
 * Three concise inline mini lessons backed by approved illustrations.
 * Uses native `<details>`/`<summary>` so lessons remain accessible and
 * readable in server-rendered HTML without JavaScript.
 */
export function DrawingGuidesSection({ items }: DrawingGuidesSectionProps) {
  const { openDrawing } = useDrawingDialog();

  return (
    <section
      id="guides"
      aria-labelledby="guides-heading"
      className="border-t border-border bg-paper-muted/45 py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <SectionHeading
          level={2}
          id="guides-heading"
          title="Learn a Drawing Trick"
          description="Practical tips for simple things to sketch."
        />

        <div className="grid grid-cols-1 items-start gap-4 md:grid-cols-3 md:gap-6">
          {items.map(({ guide, illustration, fullGuideHref }) => (
            <article
              key={guide.id}
              className="flex min-w-0 flex-col gap-4 rounded-card-lg border border-border bg-surface p-4 shadow-subtle sm:p-5"
            >
              <div className="mx-auto w-full max-w-[160px] overflow-hidden rounded-card border border-border/70 bg-surface">
                <DrawingImage
                  image={illustration.image}
                  variant="category-preview"
                  className="rounded-none p-2"
                />
              </div>

              <div className="flex flex-col gap-1.5 md:min-h-[6.5rem]">
                <h3 className="font-display text-lg leading-6 font-extrabold text-ink">
                  {guide.title}
                </h3>
                <p className="text-sm leading-5 text-ink-secondary">
                  {guide.summary}
                </p>
              </div>

              <details className="group rounded-card border border-border bg-paper/70">
                <summary
                  onClick={() =>
                    trackEvent("guide_open", {
                      guideId: guide.id,
                      source: "home-mini-guide",
                    })
                  }
                  className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-3.5 py-2.5 text-sm font-bold text-teal marker:content-none [&::-webkit-details-marker]:hidden"
                >
                  <span>Read quick tips</span>
                  <ChevronDown
                    className="size-4 shrink-0 transition-transform duration-[var(--duration-fast)] group-open:rotate-180"
                    aria-hidden="true"
                  />
                </summary>

                <div className="flex flex-col gap-3 border-t border-border px-3.5 py-3">
                  <ol className="flex flex-col gap-2.5">
                    {guide.tips.map((tip, idx) => (
                      <li key={tip.heading} className="text-sm leading-5">
                        <p className="font-bold text-ink">
                          {idx + 1}. {tip.heading}
                        </p>
                        <p className="text-ink-secondary">{tip.body}</p>
                      </li>
                    ))}
                  </ol>

                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<BookOpen className="size-4" />}
                      onClick={() => openDrawing(guide.tryDrawingId)}
                    >
                      {guide.tryLabel}
                    </Button>
                    {fullGuideHref && (
                      <Link
                        href={fullGuideHref}
                        onClick={() =>
                          trackEvent("guide_open", {
                            guideId: guide.id,
                            source: "home-full-guide-link",
                          })
                        }
                        className="inline-flex min-h-9 items-center gap-1 text-xs font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-ink"
                      >
                        <span>Read {guide.title}</span>
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                </div>
              </details>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
