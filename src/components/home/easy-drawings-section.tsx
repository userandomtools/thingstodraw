"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingGrid } from "@/components/drawings/drawing-grid";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import {
  dedupeById,
  EASY_FIRST_ROW_SIZE,
  EASY_SHELF_LIMIT,
} from "@/lib/homepage-shelves";
import type { PublicDrawingCard } from "@/types/content";

export interface EasyDrawingsSectionProps {
  initialDrawings: readonly PublicDrawingCard[];
  allEasyDrawings: readonly PublicDrawingCard[];
  categoryNames: Readonly<Record<string, string>>;
  exploreHref?: string | null;
}

/**
 * Curated beginner-friendly drawing shelf (up to 12 unique items in three
 * four-card desktop rows). On small screens, shows the first row of four with
 * a compact Show More toggle while keeping all 12 items server-rendered.
 */
export function EasyDrawingsSection({
  initialDrawings,
  allEasyDrawings,
  categoryNames,
  exploreHref = null,
}: EasyDrawingsSectionProps) {
  const { openDrawing } = useDrawingDialog();
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const shelfDrawings = useMemo(() => {
    const base =
      initialDrawings.length > 0 ? initialDrawings : allEasyDrawings;
    return dedupeById(base).slice(0, EASY_SHELF_LIMIT);
  }, [initialDrawings, allEasyDrawings]);

  const hiddenOnMobileCount = Math.max(
    0,
    shelfDrawings.length - EASY_FIRST_ROW_SIZE,
  );

  if (shelfDrawings.length === 0) {
    return null;
  }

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
            description="Try these easy drawing ideas with circles, curves and straight lines."
          />

          {exploreHref && (
            <Link
              href={exploreHref}
              className="inline-flex min-h-11 self-start items-center gap-2 rounded-button border-[1.5px] border-teal bg-surface px-5 text-sm font-bold whitespace-nowrap text-teal shadow-subtle transition-colors sm:self-auto [@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink"
            >
              <span>Explore More Easy Drawings</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          )}
        </div>

        <DrawingGrid
          drawings={shelfDrawings}
          categoryNames={categoryNames}
          onOpenDrawing={openDrawing}
          itemClassName={
            !mobileExpanded
              ? (index) =>
                  index >= EASY_FIRST_ROW_SIZE ? "max-sm:hidden" : undefined
              : undefined
          }
          renderSaveSlot={(drawing) => (
            <SaveDrawingButton
              drawingId={drawing.id}
              drawingTitle={drawing.title}
            />
          )}
        />

        {hiddenOnMobileCount > 0 && (
          <div className="flex justify-center sm:hidden">
            <Button
              variant="outline"
              size="sm"
              aria-expanded={mobileExpanded}
              onClick={() => setMobileExpanded((prev) => !prev)}
            >
              {mobileExpanded
                ? "Show fewer easy drawings"
                : `Show ${hiddenOnMobileCount} more easy ${hiddenOnMobileCount === 1 ? "drawing" : "drawings"}`}
            </Button>
          </div>
        )}
      </Container>
    </section>
  );
}
