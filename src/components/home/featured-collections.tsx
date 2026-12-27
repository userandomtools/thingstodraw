"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingGrid } from "@/components/drawings/drawing-grid";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { cn } from "@/lib/cn";
import { scrollElementToResults } from "@/lib/scroll";
import { dedupeById, SUBJECT_PAGE_SIZE } from "@/lib/homepage-shelves";
import type { Collection, PublicDrawingCard } from "@/types/content";

export interface FeaturedCollectionItem {
  collection: Collection;
  coverDrawings: PublicDrawingCard[];
  drawings: PublicDrawingCard[];
}

export interface FeaturedCollectionsProps {
  items: readonly FeaturedCollectionItem[];
  categoryNames: Readonly<Record<string, string>>;
  /** Map of collectionId -> path derived from the shared route registry. */
  collectionRoutes?: Readonly<Record<string, string>>;
}

const COLLECTION_SURFACES: Record<string, string> = {
  "cute-things-to-draw": "bg-coral/40",
  "cool-things-to-draw": "bg-lavender/80",
  "things-to-draw-when-bored": "bg-mint/70",
  "fun-things-to-draw": "bg-yellow/55",
};

const COLLAGE_ROTATIONS = [
  "-rotate-3 sm:-rotate-6",
  "z-10 scale-105 rotate-0",
  "rotate-3 sm:rotate-6",
] as const;

/**
 * Editorial featured collection cards (Cute, Cool, Bored, Fun) composed from
 * distinct approved illustrations where inventory allows. Expands matching
 * curated drawings inline in groups of 12 and links only to approved routes.
 */
export function FeaturedCollections({
  items,
  categoryNames,
  collectionRoutes = {},
}: FeaturedCollectionsProps) {
  const { openDrawing } = useDrawingDialog();
  const [activeCollectionId, setActiveCollectionId] = useState<string | null>(
    null,
  );
  const [visibleCount, setVisibleCount] = useState(SUBJECT_PAGE_SIZE);
  const triggerRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!activeCollectionId) return;
    requestAnimationFrame(() => {
      scrollElementToResults(previewRef.current, { onlyIfOutsideViewport: true });
    });
  }, [activeCollectionId]);

  const activeItem = useMemo(
    () =>
      activeCollectionId
        ? items.find((item) => item.collection.id === activeCollectionId) ??
          null
        : null,
    [activeCollectionId, items],
  );

  const uniqueActiveDrawings = useMemo(
    () => (activeItem ? dedupeById(activeItem.drawings) : []),
    [activeItem],
  );

  const displayedActiveDrawings = useMemo(
    () => uniqueActiveDrawings.slice(0, visibleCount),
    [uniqueActiveDrawings, visibleCount],
  );
  const remainingCount = Math.max(
    0,
    uniqueActiveDrawings.length - displayedActiveDrawings.length,
  );

  const handleClosePreview = () => {
    const lastId = activeCollectionId;
    setActiveCollectionId(null);
    setVisibleCount(SUBJECT_PAGE_SIZE);
    if (lastId) {
      requestAnimationFrame(() => {
        triggerRefs.current.get(lastId)?.focus();
      });
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <section
      id="collections"
      aria-labelledby="collections-heading"
      className="py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <SectionHeading
          level={2}
          id="collections-heading"
          eyebrow={<Badge variant="neutral">Featured Collections</Badge>}
          title="Find Your Next Drawing Idea"
          description="Pick a mood or theme to browse a curated set of sketches."
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
          {items.map((item) => {
            const { collection, coverDrawings } = item;
            const uniqueCovers = dedupeById(coverDrawings).slice(0, 3);
            const isSelected = activeCollectionId === collection.id;
            const surfaceClass =
              COLLECTION_SURFACES[collection.id] ?? "bg-paper-muted";

            return (
              <article
                key={collection.id}
                className={cn(
                  "flex h-full min-w-0 flex-col justify-between gap-5 rounded-card-lg border p-5 shadow-subtle transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] sm:p-6",
                  surfaceClass,
                  isSelected
                    ? "border-2 border-teal shadow-card"
                    : "border border-ink/10 [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card",
                )}
              >
                {uniqueCovers.length > 0 && (
                  <div className="flex items-center justify-center py-2">
                    <div className="flex items-center justify-center -space-x-3 sm:-space-x-4">
                      {uniqueCovers.map((drawing, idx) => (
                        <div
                          key={drawing.id}
                          className={cn(
                            "w-24 overflow-hidden rounded-card border border-ink/12 bg-surface shadow-card sm:w-28",
                            COLLAGE_ROTATIONS[idx] ?? "",
                          )}
                        >
                          <DrawingImage
                            image={drawing.image}
                            variant="category-preview"
                            className="rounded-none p-2"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1">
                    <h3 className="font-display text-xl leading-6 font-extrabold text-ink sm:text-2xl sm:leading-7">
                      {collection.title}
                    </h3>
                    <p className="text-sm leading-5 font-medium text-ink/85 sm:text-base sm:leading-6">
                      {collection.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {collectionRoutes[collection.id] && (
                      <Link
                        href={collectionRoutes[collection.id]}
                        className="inline-flex min-h-10 items-center gap-1.5 rounded-button-sm border-[1.5px] border-teal bg-surface px-4 text-sm font-bold text-teal shadow-subtle transition-colors [@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink"
                      >
                        <span>Explore {collection.title}</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    )}
                    <Button
                      ref={(node) => {
                        if (node) triggerRefs.current.set(collection.id, node);
                        else triggerRefs.current.delete(collection.id);
                      }}
                      variant="ghost"
                      size="sm"
                      aria-expanded={isSelected}
                      onClick={() => {
                        setActiveCollectionId((prev) =>
                          prev === collection.id ? null : collection.id,
                        );
                        setVisibleCount(SUBJECT_PAGE_SIZE);
                      }}
                    >
                      {isSelected ? "Hide preview" : "Quick preview"}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {activeItem && (
          <div
            ref={previewRef}
            className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-4 shadow-subtle motion-safe:animate-[fade-in_180ms_var(--ease-out)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-extrabold text-ink">
                  {activeItem.collection.title}
                </h3>
                <p className="text-sm font-medium text-ink-secondary">
                  {uniqueActiveDrawings.length}{" "}
                  {uniqueActiveDrawings.length === 1 ? "drawing" : "drawings"}{" "}
                  in this collection
                  {remainingCount > 0 &&
                    ` · Showing ${displayedActiveDrawings.length}`}
                </p>
              </div>
              <Button variant="outline" size="sm" onClick={handleClosePreview}>
                Close
              </Button>
            </div>

            {displayedActiveDrawings.length > 0 ? (
              <>
                <DrawingGrid
                  drawings={displayedActiveDrawings}
                  categoryNames={categoryNames}
                  onOpenDrawing={openDrawing}
                  renderSaveSlot={(drawing) => (
                    <SaveDrawingButton
                      drawingId={drawing.id}
                      drawingTitle={drawing.title}
                    />
                  )}
                />

                {remainingCount > 0 && (
                  <div className="flex justify-center pt-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setVisibleCount((prev) => prev + SUBJECT_PAGE_SIZE)
                      }
                    >
                      Show more{" "}
                      {Math.min(SUBJECT_PAGE_SIZE, remainingCount)}{" "}
                      {Math.min(SUBJECT_PAGE_SIZE, remainingCount) === 1
                        ? "drawing"
                        : "drawings"}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <p className="text-sm text-ink-secondary">
                No approved drawings are available in this collection yet.
              </p>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
