"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, X } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { CategoryIdeasList } from "@/components/drawings/category-ideas-list";
import { DrawingGrid } from "@/components/drawings/drawing-grid";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { trackEvent } from "@/lib/analytics";
import { scrollElementToResults } from "@/lib/scroll";
import { dedupeById, SUBJECT_PAGE_SIZE } from "@/lib/homepage-shelves";
import type { SketchIdea } from "@/schemas/sketch-idea.schema";
import type { Category, CategoryId, PublicDrawingCard } from "@/types/content";
import { CategoryCard } from "./category-card";

export interface CategoryExplorerProps {
  categories: readonly Category[];
  drawings: readonly PublicDrawingCard[];
  /** Optional map of categoryId -> text-guided step-by-step sketch ideas. */
  ideasByCategory?: Readonly<Record<string, readonly SketchIdea[]>>;
  /** Optional map of categoryId -> approved subject hub route when ready. */
  categoryRoutes?: Readonly<Record<string, string>>;
  /** Hide categories that currently have zero eligible drawings (partial releases). */
  hideEmptyCategories?: boolean;
}

/**
 * Illustrated category explorer directly beneath the hero. Selecting a subject
 * expands up to 12 distinct matching drawings inline with Show more paging
 * in groups of 12, full-scope counts, guided step-by-step ideas, and focus
 * restoration on close.
 */
export function CategoryExplorer({
  categories,
  drawings,
  ideasByCategory = {},
  categoryRoutes = {},
  hideEmptyCategories = true,
}: CategoryExplorerProps) {
  const { openDrawing } = useDrawingDialog();
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<CategoryId | null>(null);
  const [visibleCount, setVisibleCount] = useState(SUBJECT_PAGE_SIZE);
  const triggerRefs = useRef<Map<CategoryId, HTMLButtonElement>>(new Map());
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!selectedCategoryId) return;
    requestAnimationFrame(() => {
      scrollElementToResults(resultsRef.current, { onlyIfOutsideViewport: true });
    });
  }, [selectedCategoryId]);

  const uniqueDrawings = useMemo(() => dedupeById(drawings), [drawings]);

  const byId = useMemo(
    () => new Map(uniqueDrawings.map((d) => [d.id, d])),
    [uniqueDrawings],
  );
  const categoryNames = useMemo(
    () =>
      Object.fromEntries(categories.map((c) => [c.id, c.name])) as Record<
        string,
        string
      >,
    [categories],
  );

  const firstByCategory = useMemo(() => {
    const map = new Map<CategoryId, PublicDrawingCard>();
    for (const drawing of uniqueDrawings) {
      if (!map.has(drawing.category)) {
        map.set(drawing.category, drawing);
      }
    }
    return map;
  }, [uniqueDrawings]);

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const drawing of uniqueDrawings) {
      counts[drawing.category] = (counts[drawing.category] ?? 0) + 1;
    }
    return counts;
  }, [uniqueDrawings]);

  const visibleCategories = useMemo(
    () =>
      hideEmptyCategories
        ? categories.filter((c) => (countsByCategory[c.id] ?? 0) > 0)
        : categories,
    [categories, countsByCategory, hideEmptyCategories],
  );

  const selectedCategory = selectedCategoryId
    ? visibleCategories.find((c) => c.id === selectedCategoryId) ?? null
    : null;

  const selectedIdeas = useMemo(
    () => (selectedCategoryId ? ideasByCategory[selectedCategoryId] ?? [] : []),
    [ideasByCategory, selectedCategoryId],
  );

  const matchingDrawings = useMemo(
    () =>
      selectedCategoryId
        ? uniqueDrawings.filter((d) => d.category === selectedCategoryId)
        : [],
    [uniqueDrawings, selectedCategoryId],
  );

  const displayedDrawings = useMemo(
    () => matchingDrawings.slice(0, visibleCount),
    [matchingDrawings, visibleCount],
  );
  const remainingCount = Math.max(
    0,
    matchingDrawings.length - displayedDrawings.length,
  );

  const handleToggleCategory = (categoryId: CategoryId) => {
    setSelectedCategoryId((prev) => {
      const next = prev === categoryId ? null : categoryId;
      if (next !== null) {
        trackEvent("category_select", {
          categoryId: next,
          resultCount: countsByCategory[next] ?? 0,
        });
      }
      return next;
    });
    setVisibleCount(SUBJECT_PAGE_SIZE);
  };

  const handleClose = () => {
    const lastId = selectedCategoryId;
    setSelectedCategoryId(null);
    setVisibleCount(SUBJECT_PAGE_SIZE);
    if (lastId) {
      requestAnimationFrame(() => {
        triggerRefs.current.get(lastId)?.focus();
      });
    }
  };

  if (uniqueDrawings.length === 0 || visibleCategories.length === 0) {
    return null;
  }

  const subjectHubHref = selectedCategory
    ? categoryRoutes[selectedCategory.id] ?? null
    : null;

  return (
    <section
      id="explore"
      aria-labelledby="explore-heading"
      className="py-[var(--section-space)]"
    >
      <Container className="flex flex-col gap-6">
        <SectionHeading
          level={2}
          id="explore-heading"
          title="Explore by Subject"
          description="Find something to draw, from tiny animals to outer space."
        />

        <ul
          role="list"
          className="grid grid-cols-2 gap-3 min-[360px]:grid-cols-3 lg:grid-cols-6 lg:gap-4"
        >
          {visibleCategories.map((category) => {
            const tileHubHref = categoryRoutes[category.id] ?? null;
            return (
              <li
                key={category.id}
                className="flex min-w-0 flex-col items-center gap-1.5"
              >
                <div className="w-full flex-1">
                  <CategoryCard
                    category={category}
                    thumbnail={
                      byId.get(category.thumbnailDrawingId) ??
                      firstByCategory.get(category.id) ??
                      null
                    }
                    count={
                      (countsByCategory[category.id] ?? 0) +
                      (ideasByCategory[category.id]?.length ?? 0)
                    }
                    illustratedCount={countsByCategory[category.id] ?? 0}
                    guidedCount={ideasByCategory[category.id]?.length ?? 0}
                    selected={selectedCategoryId === category.id}
                    onSelect={handleToggleCategory}
                    buttonRef={(node) => {
                      if (node) triggerRefs.current.set(category.id, node);
                      else triggerRefs.current.delete(category.id);
                    }}
                  />
                </div>
                {tileHubHref && (
                  <Link
                    href={tileHubHref}
                    className="inline-flex min-h-9 max-w-full items-center justify-center rounded-button-sm px-1.5 py-1 text-center text-[11px] leading-4 font-bold text-teal underline-offset-4 transition-colors sm:text-xs [@media(hover:hover)]:hover:text-ink [@media(hover:hover)]:hover:underline"
                  >
                    All {category.name} drawings
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        {selectedCategory && (
          <div
            ref={resultsRef}
            className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-4 shadow-subtle motion-safe:animate-[fade-in_180ms_var(--ease-out)] sm:p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-extrabold text-ink">
                  {selectedCategory.name}
                </h3>
                <p className="text-sm font-medium text-ink-secondary">
                  {matchingDrawings.length}{" "}
                  {matchingDrawings.length === 1
                    ? "illustrated drawing"
                    : "illustrated drawings"}
                  {selectedIdeas.length > 0 &&
                    ` · ${selectedIdeas.length} guided step-by-step ideas`}
                  {remainingCount > 0 &&
                    ` · Showing ${displayedDrawings.length} drawn`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {subjectHubHref && (
                  <Link
                    href={subjectHubHref}
                    className="inline-flex min-h-9 items-center gap-1.5 rounded-button-sm border-[1.5px] border-teal bg-surface px-3.5 text-sm font-bold text-teal transition-colors [@media(hover:hover)]:hover:bg-mint [@media(hover:hover)]:hover:text-ink"
                  >
                    <span>Browse {selectedCategory.name}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
                <Button variant="ghost" size="sm" onClick={handleClose}>
                  Clear selection
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<X className="size-4" />}
                  onClick={handleClose}
                >
                  Close gallery
                </Button>
              </div>
            </div>

            {displayedDrawings.length > 0 ? (
              <>
                <DrawingGrid
                  drawings={displayedDrawings}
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
                No approved drawings are available in this category yet.
              </p>
            )}

            {selectedIdeas.length > 0 && (
              <CategoryIdeasList
                key={selectedCategory.id}
                categoryName={selectedCategory.name}
                ideas={selectedIdeas}
              />
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
