"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingGrid } from "@/components/drawings/drawing-grid";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { PublicDrawingCard } from "@/types/content";

export interface EasyDrawingsSectionProps {
  initialDrawings: readonly PublicDrawingCard[];
  allEasyDrawings: readonly PublicDrawingCard[];
  categoryNames: Readonly<Record<string, string>>;
}

/**
 * Curated beginner-friendly drawing section using deterministic editorial
 * ordering. Expands in-place until a dedicated Easy Things to Draw landing
 * page is published.
 */
export function EasyDrawingsSection({
  initialDrawings,
  categoryNames,
}: EasyDrawingsSectionProps) {
  const { openDrawing } = useDrawingDialog();

  return (
    <section
      id="easy-drawings"
      aria-labelledby="easy-drawings-heading"
      className="border-y border-border bg-paper-muted/45 py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading
            level={2}
            id="easy-drawings-heading"
            title="Easy Things to Draw"
            description="Start with simple shapes and a few easy lines."
          />

          <Link
            href="/easy-things-to-draw"
            className="inline-flex min-h-11 self-start items-center gap-2 rounded-button border-[1.5px] border-teal bg-surface px-5 text-sm font-bold whitespace-nowrap text-teal shadow-subtle transition-colors sm:self-auto [@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink"
          >
            <span>Explore More Easy Drawings</span>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        <DrawingGrid
          drawings={initialDrawings}
          categoryNames={categoryNames}
          onOpenDrawing={openDrawing}
          renderSaveSlot={(drawing) => (
            <SaveDrawingButton
              drawingId={drawing.id}
              drawingTitle={drawing.title}
            />
          )}
        />
      </Container>
    </section>
  );
}
