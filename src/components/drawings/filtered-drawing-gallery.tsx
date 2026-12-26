"use client";

import { useMemo, useState } from "react";
import { ChevronDown, RotateCcw, SlidersHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  EMPTY_GENERATOR_FILTERS,
  countActiveFilters,
  filterGeneratorDrawings,
  getAvailableFilterOptions,
  type GeneratorFilters,
} from "@/lib/generator";
import type {
  Category,
  CategoryId,
  Difficulty,
  DrawingMood,
  DrawingStyle,
  PublicDrawingCard,
} from "@/types/content";
import { useDrawingDialog } from "./drawing-dialog-provider";
import { DrawingGrid } from "./drawing-grid";
import { SaveDrawingButton } from "./save-drawing-button";

export interface FilteredDrawingGalleryProps {
  drawings: readonly PublicDrawingCard[];
  categories: readonly Category[];
  /**
   * Optional locked filter scope for collection landing pages (for example,
   * `{ difficulty: "easy" }`). Retained even when visitors clear user filters.
   */
  fixedScope?: Partial<GeneratorFilters>;
  pageSize?: number;
  showSave?: boolean;
  requireVerifiedTime?: boolean;
  className?: string;
}

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const STYLE_LABELS: Record<DrawingStyle, string> = {
  doodle: "Doodle",
  "line-art": "Line Art",
  "colored-pencil": "Colored Pencil",
  sketch: "Sketch",
  shaded: "Shaded",
};

const MOOD_LABELS: Record<DrawingMood, string> = {
  calm: "Calm",
  playful: "Playful",
  cozy: "Cozy",
  curious: "Curious",
  adventurous: "Adventurous",
};

function chipClasses(selected: boolean): string {
  return cn(
    "inline-flex min-h-9 items-center rounded-pill border px-3 text-xs font-bold whitespace-nowrap transition-colors [@media(pointer:coarse)]:min-h-10",
    selected
      ? "border-teal bg-teal text-on-teal"
      : "border-border bg-surface text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted",
  );
}

/**
 * Reusable filterable drawing gallery supporting subject, difficulty, style,
 * mood, and maximum time filters, optional fixed scope, mobile progressive
 * disclosure, and accessible Show More pagination.
 */
export function FilteredDrawingGallery({
  drawings,
  categories,
  fixedScope,
  pageSize = 8,
  showSave = true,
  requireVerifiedTime = false,
  className,
}: FilteredDrawingGalleryProps) {
  const { openDrawing } = useDrawingDialog();
  const [userFilters, setUserFilters] = useState<GeneratorFilters>(
    EMPTY_GENERATOR_FILTERS,
  );
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const scopedPool = useMemo(() => {
    const scopeFilters: GeneratorFilters = {
      ...EMPTY_GENERATOR_FILTERS,
      ...fixedScope,
    };
    return filterGeneratorDrawings(drawings, scopeFilters, {
      requireVerifiedTime,
    });
  }, [drawings, fixedScope, requireVerifiedTime]);

  const effectiveFilters: GeneratorFilters = useMemo(
    () => ({
      ...userFilters,
      ...(fixedScope?.category !== undefined
        ? { category: fixedScope.category }
        : {}),
      ...(fixedScope?.difficulty !== undefined
        ? { difficulty: fixedScope.difficulty }
        : {}),
      ...(fixedScope?.style !== undefined ? { style: fixedScope.style } : {}),
      ...(fixedScope?.mood !== undefined ? { mood: fixedScope.mood } : {}),
      ...(fixedScope?.maxMinutes !== undefined
        ? { maxMinutes: fixedScope.maxMinutes }
        : {}),
    }),
    [fixedScope, userFilters],
  );

  const filtered = useMemo(
    () =>
      filterGeneratorDrawings(drawings, effectiveFilters, {
        requireVerifiedTime,
      }),
    [drawings, effectiveFilters, requireVerifiedTime],
  );

  const options = useMemo(
    () => getAvailableFilterOptions(scopedPool, { requireVerifiedTime }),
    [requireVerifiedTime, scopedPool],
  );
  const categoryNames = useMemo(
    () =>
      Object.fromEntries(categories.map((c) => [c.id, c.name])) as Record<
        string,
        string
      >,
    [categories],
  );

  const activeUserFilterCount = countActiveFilters(userFilters);
  const visibleDrawings = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - visibleDrawings.length);

  const updateFilter = (patch: Partial<GeneratorFilters>) => {
    setUserFilters((prev) => ({ ...prev, ...patch }));
    setVisibleCount(pageSize);
  };

  const clearFilters = () => {
    setUserFilters(EMPTY_GENERATOR_FILTERS);
    setVisibleCount(pageSize);
  };

  const categoryList = categories.filter((c) =>
    options.categories.includes(c.id),
  );

  return (
    <div className={cn("flex min-w-0 flex-col gap-5", className)}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            aria-expanded={mobileFiltersOpen}
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
            className="inline-flex min-h-10 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-sm font-bold text-ink shadow-subtle md:hidden"
          >
            <SlidersHorizontal className="size-4 text-teal" aria-hidden="true" />
            <span>Filter Gallery</span>
            {activeUserFilterCount > 0 && (
              <span className="inline-flex size-5 items-center justify-center rounded-pill bg-teal text-[11px] font-extrabold text-on-teal">
                {activeUserFilterCount}
              </span>
            )}
          </button>

          <p
            role="status"
            aria-live="polite"
            className="text-sm font-semibold text-ink-secondary"
          >
            Showing {visibleDrawings.length} of {filtered.length}{" "}
            {filtered.length === 1 ? "drawing" : "drawings"}
          </p>
        </div>

        {activeUserFilterCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="size-4" />}
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        )}
      </div>

      {/* Filter bar: always visible on md+, toggled via progressive disclosure on mobile */}
      <div
        className={cn(
          "flex-col gap-3 rounded-card-lg border border-border bg-surface p-4 shadow-subtle md:flex",
          mobileFiltersOpen ? "flex" : "hidden",
        )}
      >
        {!fixedScope?.category && categoryList.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
              Subject
            </legend>
            <button
              type="button"
              aria-pressed={userFilters.category === null}
              onClick={() => updateFilter({ category: null })}
              className={chipClasses(userFilters.category === null)}
            >
              Any
            </button>
            {categoryList.map((category) => (
              <button
                key={category.id}
                type="button"
                aria-pressed={userFilters.category === category.id}
                onClick={() =>
                  updateFilter({
                    category:
                      userFilters.category === category.id
                        ? null
                        : (category.id as CategoryId),
                  })
                }
                className={chipClasses(userFilters.category === category.id)}
              >
                {category.name}
              </button>
            ))}
          </fieldset>
        )}

        {!fixedScope?.difficulty && options.difficulties.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
              Difficulty
            </legend>
            <button
              type="button"
              aria-pressed={userFilters.difficulty === null}
              onClick={() => updateFilter({ difficulty: null })}
              className={chipClasses(userFilters.difficulty === null)}
            >
              Any
            </button>
            {options.difficulties.map((difficulty) => (
              <button
                key={difficulty}
                type="button"
                aria-pressed={userFilters.difficulty === difficulty}
                onClick={() =>
                  updateFilter({
                    difficulty:
                      userFilters.difficulty === difficulty ? null : difficulty,
                  })
                }
                className={chipClasses(userFilters.difficulty === difficulty)}
              >
                {DIFFICULTY_LABELS[difficulty]}
              </button>
            ))}
          </fieldset>
        )}

        {!fixedScope?.style && options.styles.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
              Style
            </legend>
            <button
              type="button"
              aria-pressed={userFilters.style === null}
              onClick={() => updateFilter({ style: null })}
              className={chipClasses(userFilters.style === null)}
            >
              Any
            </button>
            {options.styles.map((style) => (
              <button
                key={style}
                type="button"
                aria-pressed={userFilters.style === style}
                onClick={() =>
                  updateFilter({
                    style: userFilters.style === style ? null : style,
                  })
                }
                className={chipClasses(userFilters.style === style)}
              >
                {STYLE_LABELS[style]}
              </button>
            ))}
          </fieldset>
        )}

        {!fixedScope?.mood && options.moods.length > 1 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
              Mood
            </legend>
            <button
              type="button"
              aria-pressed={userFilters.mood === null}
              onClick={() => updateFilter({ mood: null })}
              className={chipClasses(userFilters.mood === null)}
            >
              Any
            </button>
            {options.moods.map((mood) => (
              <button
                key={mood}
                type="button"
                aria-pressed={userFilters.mood === mood}
                onClick={() =>
                  updateFilter({
                    mood: userFilters.mood === mood ? null : mood,
                  })
                }
                className={chipClasses(userFilters.mood === mood)}
              >
                {MOOD_LABELS[mood]}
              </button>
            ))}
          </fieldset>
        )}

        {!fixedScope?.maxMinutes && options.timeOptions.length > 0 && (
          <fieldset className="flex flex-wrap items-center gap-2">
            <legend className="mr-2 text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
              Time
            </legend>
            <button
              type="button"
              aria-pressed={userFilters.maxMinutes === null}
              onClick={() => updateFilter({ maxMinutes: null })}
              className={chipClasses(userFilters.maxMinutes === null)}
            >
              Any
            </button>
            {options.timeOptions.map((minutes) => (
              <button
                key={minutes}
                type="button"
                aria-pressed={userFilters.maxMinutes === minutes}
                onClick={() =>
                  updateFilter({
                    maxMinutes:
                      userFilters.maxMinutes === minutes ? null : minutes,
                  })
                }
                className={chipClasses(userFilters.maxMinutes === minutes)}
              >
                ≤ {minutes} min
              </button>
            ))}
          </fieldset>
        )}
      </div>

      {scopedPool.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-2 rounded-card-lg border border-border bg-surface px-6 py-10 text-center">
          <p className="font-display text-lg font-extrabold text-ink">
            No published drawings are available here yet.
          </p>
          <p className="max-w-[38ch] text-sm text-ink-secondary">
            New illustrated examples are currently being reviewed before
            publication.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 rounded-card-lg border border-border bg-surface px-6 py-10 text-center">
          <p className="font-display text-lg font-extrabold text-ink">
            No drawings match those choices yet.
          </p>
          <p className="max-w-[36ch] text-sm text-ink-secondary">
            Clear your selected filters to browse the full collection.
          </p>
          <Button
            variant="secondary"
            size="sm"
            leftIcon={<RotateCcw className="size-4" />}
            onClick={clearFilters}
          >
            Clear filters
          </Button>
        </div>
      ) : (
        <>
          <DrawingGrid
            drawings={visibleDrawings}
            categoryNames={categoryNames}
            onOpenDrawing={openDrawing}
            renderSaveSlot={
              showSave
                ? (drawing) => (
                    <SaveDrawingButton
                      drawingId={drawing.id}
                      drawingTitle={drawing.title}
                    />
                  )
                : undefined
            }
          />

          {remaining > 0 && (
            <div className="flex justify-center pt-1">
              <Button
                variant="outline"
                size="md"
                rightIcon={<ChevronDown className="size-4" />}
                onClick={() => setVisibleCount((prev) => prev + pageSize)}
              >
                Show More ({remaining} left)
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
