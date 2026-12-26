"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, Dices, Shuffle } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { GeneratorFiltersControl } from "@/components/generator/generator-filters";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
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
import { DrawingResultCard } from "./drawing-result-card";
import { HeroIntroduction } from "./hero-introduction";

export interface HomeHeroProps {
  title: string;
  description: string;
  drawings: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  defaultDrawingId: string;
}

/**
 * Image-first homepage hero with integrated Roll a Drawing generator.
 * Server-renders the default drawing immediately so useful content works even
 * without JavaScript. Mobile orders H1 -> supporting copy -> illustration ->
 * primary roll button -> filters -> Browse Ideas link.
 */
export function HomeHero({
  title,
  description,
  drawings,
  categories,
  defaultDrawingId,
}: HomeHeroProps) {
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

  const announce = (message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  };

  const handleRoll = () => {
    const next = rollNextDrawing(state, drawings, filters);
    setState(next);
    setDiceSpinKey((k) => k + 1);
    const picked = byId.get(next.currentId);
    if (picked && matchingDrawings.length > 0) {
      announce(`New drawing: ${picked.title}, ${picked.difficulty}.`);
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
    if (picked) {
      announce(`Back to ${picked.title}.`);
    }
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

  const handleResetFilters = () => {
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

  const isSingleMatch = !state.isSurprise && matchingDrawings.length === 1;

  return (
    <section
      id="generator"
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip border-b border-border bg-mint/35 py-6 sm:py-10 lg:py-14"
    >
      {/* Subtle decorative sketchbook marks kept well away from artwork and copy */}
      <svg
        aria-hidden="true"
        viewBox="0 0 80 80"
        fill="none"
        className="pointer-events-none absolute top-4 left-3 hidden size-16 text-yellow/80 lg:block"
      >
        <path
          d="M40 12L44 30L62 34L44 38L40 56L36 38L18 34L36 30L40 12Z"
          fill="currentColor"
        />
      </svg>
      <svg
        aria-hidden="true"
        viewBox="0 0 90 40"
        fill="none"
        className="pointer-events-none absolute right-5 bottom-4 hidden h-8 w-20 text-teal/25 lg:block"
      >
        <path
          d="M4 28C22 10 46 34 86 12"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>

      <Container className="relative">
        <div
          className="sr-only"
          role="status"
          aria-live="polite"
          aria-atomic="true"
        >
          {announcement}
        </div>

        <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-[minmax(0,44fr)_minmax(0,56fr)] lg:gap-10">
          {/* Mobile top: H1 + supporting copy (desktop left column top) */}
          <div className="order-1 lg:col-start-1 lg:row-start-1 lg:self-end">
            <HeroIntroduction
              id="hero-heading"
              title={title}
              description={description}
            />
          </div>

          {/* Mobile middle: prominent illustration card (desktop right column spanning both rows) */}
          <div className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <DrawingResultCard
              drawing={visibleDrawing}
              categoryName={
                visibleDrawing
                  ? categoryNames[visibleDrawing.category]
                  : undefined
              }
              isSurpriseOutsideFilters={state.surpriseOutsideFilters}
              isSingleMatch={isSingleMatch}
              hasActiveFilters={activeCount > 0}
              onShowMeHow={openDrawing}
              onResetFilters={handleResetFilters}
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
          </div>

          {/* Mobile bottom: Roll button -> filters -> Browse Ideas link (desktop left column bottom) */}
          <div className="order-3 flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:self-start">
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

              <Button
                variant="secondary"
                size="md"
                onClick={handleSurprise}
                leftIcon={<Shuffle className="size-4" />}
              >
                Surprise Me
              </Button>
            </div>

            <GeneratorFiltersControl
              filters={filters}
              pool={drawings}
              options={filterOptions}
              categories={categories}
              thumbnailByDrawingId={thumbnailByDrawingId}
              onChange={handleFiltersChange}
              onReset={handleResetFilters}
            />

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <a
                href="#explore"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-button-sm text-sm font-extrabold text-teal underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-teal-hover"
              >
                <span>Browse Ideas</span>
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>

              <Link
                href="/random-things-to-draw"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-button-sm text-sm font-extrabold text-ink-secondary underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-ink"
              >
                <span>Full Generator</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
