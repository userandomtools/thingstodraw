"use client";

import { useMemo, useState } from "react";
import { X } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingGrid } from "@/components/drawings/drawing-grid";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import type { Category, CategoryId, PublicDrawingCard } from "@/types/content";
import { CategoryCard } from "./category-card";

export interface CategoryExplorerProps {
  categories: readonly Category[];
  drawings: readonly PublicDrawingCard[];
}

/**
 * Illustrated category explorer directly beneath the hero. Selecting a subject
 * expands its matching drawings inline without full-page reloads or extra URLs.
 */
export function CategoryExplorer({
  categories,
  drawings,
}: CategoryExplorerProps) {
  const { openDrawing } = useDrawingDialog();
  const [selectedCategoryId, setSelectedCategoryId] =
    useState<CategoryId | null>(null);

  const byId = useMemo(
    () => new Map(drawings.map((d) => [d.id, d])),
    [drawings],
  );
  const categoryNames = useMemo(
    () =>
      Object.fromEntries(categories.map((c) => [c.id, c.name])) as Record<
        string,
        string
      >,
    [categories],
  );

  const countsByCategory = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const drawing of drawings) {
      counts[drawing.category] = (counts[drawing.category] ?? 0) + 1;
    }
    return counts;
  }, [drawings]);

  const selectedCategory = selectedCategoryId
    ? categories.find((c) => c.id === selectedCategoryId) ?? null
    : null;

  const matchingDrawings = useMemo(
    () =>
      selectedCategoryId
        ? drawings.filter((d) => d.category === selectedCategoryId)
        : [],
    [drawings, selectedCategoryId],
  );

  const handleToggleCategory = (categoryId: CategoryId) => {
    setSelectedCategoryId((prev) => (prev === categoryId ? null : categoryId));
  };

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
          description="Pick something you feel like drawing."
        />

        <ul
          role="list"
          className="grid grid-cols-2 gap-3 min-[360px]:grid-cols-3 lg:grid-cols-6 lg:gap-4"
        >
          {categories.map((category) => (
            <li key={category.id} className="min-w-0">
              <CategoryCard
                category={category}
                thumbnail={byId.get(category.thumbnailDrawingId) ?? null}
                count={countsByCategory[category.id] ?? 0}
                selected={selectedCategoryId === category.id}
                onSelect={handleToggleCategory}
              />
            </li>
          ))}
        </ul>

        {selectedCategory && (
          <div className="flex flex-col gap-4 rounded-card-lg border border-border bg-surface p-4 shadow-subtle motion-safe:animate-[fade-in_180ms_var(--ease-out)] sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3">
              <div className="min-w-0">
                <h3 className="font-display text-xl font-extrabold text-ink">
                  {selectedCategory.name}
                </h3>
                <p className="text-sm font-medium text-ink-secondary">
                  {matchingDrawings.length}{" "}
                  {matchingDrawings.length === 1 ? "drawing" : "drawings"} to
                  explore
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setSelectedCategoryId(null)}
                >
                  Clear selection
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<X className="size-4" />}
                  onClick={() => setSelectedCategoryId(null)}
                >
                  Close gallery
                </Button>
              </div>
            </div>

            {matchingDrawings.length > 0 ? (
              <DrawingGrid
                drawings={matchingDrawings}
                categoryNames={categoryNames}
                onOpenDrawing={openDrawing}
                renderSaveSlot={(drawing) => (
                  <SaveDrawingButton
                    drawingId={drawing.id}
                    drawingTitle={drawing.title}
                  />
                )}
              />
            ) : (
              <p className="text-sm text-ink-secondary">
                No approved drawings are available in this category yet.
              </p>
            )}
          </div>
        )}
      </Container>
    </section>
  );
}
