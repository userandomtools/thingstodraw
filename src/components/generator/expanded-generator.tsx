"use client";

import { useMemo, useRef, useState } from "react";
import { ArrowLeft, Dices, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { GeneratorFiltersControl } from "@/components/generator/generator-filters";
import { DrawingResultCard } from "@/components/home/drawing-result-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  EMPTY_GENERATOR_FILTERS,
  countActiveFilters,
  createInitialGeneratorState,
  filterGeneratorDrawings,
  getAvailableFilterOptions,
  rollNextDrawing,
  rollSurpriseDrawing,
  stepBackHistory,
  type GeneratorFilters,
} from "@/lib/generator";
import type { Category, PublicDrawingDetail } from "@/types/content";

export interface ExpandedGeneratorProps {
  drawings: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  defaultDrawingId: string;
}

function formatShape(shape: string): string {
  return shape
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

/**
 * Full-page generator view reusing the shared `src/lib/generator.ts` engine.
 * Exposes all available filters expanded immediately on desktop and surfaces
 * starting shapes and the creative challenge directly beneath the result card.
 */
export function ExpandedGenerator({
  drawings,
  categories,
  defaultDrawingId,
}: ExpandedGeneratorProps) {
  const { openDrawing } = useDrawingDialog();
  const [filters, setFilters] = useState<GeneratorFilters>(
    EMPTY_GENERATOR_FILTERS,
  );
  const [state, setState] = useState(() =>
    createInitialGeneratorState(defaultDrawingId),
  );
  const [announcement, setAnnouncement] = useState("");
  const [diceSpinKey, setDiceSpinKey] = useState(0);
  const rollButtonRef = useRef<HTMLButtonElement>(null);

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
  const thumbnailByDrawingId = useMemo(
    () => Object.fromEntries(drawings.map((d) => [d.id, d])),
    [drawings],
  );
  const filterOptions = useMemo(
    () => getAvailableFilterOptions(drawings),
    [drawings],
  );
  const matchingDrawings = useMemo(
    () => filterGeneratorDrawings(drawings, filters),
    [drawings, filters],
  );

  const activeCount = countActiveFilters(filters);
  const currentDrawing = byId.get(state.currentId) ?? null;
  const visibleDrawing =
    state.isSurprise ||
    matchingDrawings.length === 0 ||
    matchingDrawings.some((d) => d.id === state.currentId)
      ? matchingDrawings.length === 0 && !state.isSurprise
        ? null
        : currentDrawing
      : (matchingDrawings[0] ?? null);

  const announce = (msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  };

  const handleRoll = () => {
    const next = rollNextDrawing(state, drawings, filters);
    setState(next);
    setDiceSpinKey((k) => k + 1);
    const picked = byId.get(next.currentId);
    if (picked && matchingDrawings.length > 0) {
      announce(`New drawing prompt: ${picked.title}, ${picked.difficulty}.`);
    } else {
      announce("No drawings match those choices yet.");
    }
    rollButtonRef.current?.focus();
  };

  const handleSurprise = () => {
    const next = rollSurpriseDrawing(state, drawings, filters);
    setState(next);
    setDiceSpinKey((k) => k + 1);
    const picked = byId.get(next.currentId);
    if (picked) {
      announce(
        next.surpriseOutsideFilters
          ? `Surprise drawing outside your filters: ${picked.title}.`
          : `Surprise drawing: ${picked.title}.`,
      );
    }
    rollButtonRef.current?.focus();
  };

  const handlePrevious = () => {
    const next = stepBackHistory(state);
    setState(next);
    const picked = byId.get(next.currentId);
    if (picked) announce(`Back to ${picked.title}.`);
  };

  const handleFiltersChange = (nextFilters: GeneratorFilters) => {
    setFilters(nextFilters);
    const nextMatching = filterGeneratorDrawings(drawings, nextFilters);
    if (
      nextMatching.length > 0 &&
      !nextMatching.some((d) => d.id === state.currentId)
    ) {
      setState((prev) => ({
        ...prev,
        currentId: nextMatching[0].id,
        isSurprise: false,
        surpriseOutsideFilters: false,
      }));
    } else if (nextMatching.length === 0) {
      setState((prev) => ({
        ...prev,
        isSurprise: false,
        surpriseOutsideFilters: false,
      }));
    }
  };

  const handleReset = () => {
    handleFiltersChange(EMPTY_GENERATOR_FILTERS);
    announce("Filters cleared.");
  };

  const lastActiveFilter = (() => {
    if (filters.maxMinutes !== null)
      return { key: "maxMinutes" as const, label: `${filters.maxMinutes} min` };
    if (filters.mood !== null)
      return { key: "mood" as const, label: filters.mood };
    if (filters.style !== null)
      return { key: "style" as const, label: filters.style };
    if (filters.difficulty !== null)
      return { key: "difficulty" as const, label: filters.difficulty };
    if (filters.category !== null)
      return {
        key: "category" as const,
        label: categoryNames[filters.category] ?? filters.category,
      };
    return null;
  })();

  return (
    <div className="flex flex-col gap-6">
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,46fr)_minmax(0,54fr)] lg:gap-8">
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              ref={rollButtonRef}
              variant="primary"
              size="lg"
              onClick={handleRoll}
              leftIcon={
                <Dices
                  key={diceSpinKey}
                  className="size-5 motion-safe:animate-[dice-nudge_200ms_var(--ease-out)]"
                />
              }
            >
              {state.hasRolled ? "Roll Again" : "Roll a Drawing"}
            </Button>

            <Button
              variant="secondary"
              size="md"
              onClick={handleSurprise}
              leftIcon={<Shuffle className="size-4" />}
            >
              Surprise Me
            </Button>

            {state.history.length > 0 && (
              <Button
                variant="ghost"
                size="md"
                onClick={handlePrevious}
                leftIcon={<ArrowLeft className="size-4" />}
              >
                Previous
              </Button>
            )}

            {activeCount > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                leftIcon={<RotateCcw className="size-4" />}
              >
                Reset
              </Button>
            )}
          </div>

          <GeneratorFiltersControl
            filters={filters}
            pool={drawings}
            options={filterOptions}
            categories={categories}
            thumbnailByDrawingId={thumbnailByDrawingId}
            defaultExpanded
            onChange={handleFiltersChange}
            onReset={handleReset}
          />
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <DrawingResultCard
            drawing={visibleDrawing}
            categoryName={
              visibleDrawing
                ? categoryNames[visibleDrawing.category]
                : undefined
            }
            isSurpriseOutsideFilters={state.surpriseOutsideFilters}
            isSingleMatch={!state.isSurprise && matchingDrawings.length === 1}
            hasActiveFilters={activeCount > 0}
            onShowMeHow={openDrawing}
            onResetFilters={handleReset}
            onSurpriseMe={handleSurprise}
            lastFilterLabel={lastActiveFilter?.label ?? null}
            onRemoveLastFilter={
              lastActiveFilter
                ? () =>
                    handleFiltersChange({
                      ...filters,
                      [lastActiveFilter.key]: null,
                    })
                : undefined
            }
          />

          {visibleDrawing && (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {visibleDrawing.startingShapes.length > 0 && (
                <div className="flex flex-col gap-2 rounded-card border border-border bg-surface p-4 shadow-subtle">
                  <h2 className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
                    Starting Shapes
                  </h2>
                  <div className="flex flex-wrap gap-1.5">
                    {visibleDrawing.startingShapes.map((shape) => (
                      <Badge key={shape} variant="yellow" size="sm">
                        {formatShape(shape)}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {visibleDrawing.challenge && (
                <div className="flex flex-col gap-1.5 rounded-card border border-border bg-mint/60 p-4 shadow-subtle">
                  <h2 className="flex items-center gap-1.5 text-xs font-extrabold tracking-[0.04em] text-teal uppercase">
                    <Sparkles className="size-3.5" aria-hidden="true" />
                    <span>Creative Challenge</span>
                  </h2>
                  <p className="text-sm leading-5 text-ink">
                    {visibleDrawing.challenge}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
