"use client";

import { useEffect, useId, useRef, useState } from "react";
import { RotateCcw, SlidersHorizontal, X } from "lucide-react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  EMPTY_GENERATOR_FILTERS,
  countActiveFilters,
  filterGeneratorDrawings,
  type AvailableFilterOptions,
  type FilterableDrawing,
  type GeneratorFilters,
} from "@/lib/generator";
import type {
  Category,
  CategoryId,
  Difficulty,
  DrawingImage as DrawingImageData,
  DrawingMood,
  DrawingStyle,
} from "@/types/content";

export interface GeneratorFiltersProps {
  filters: GeneratorFilters;
  pool: readonly FilterableDrawing[];
  options: AvailableFilterOptions;
  categories: readonly Category[];
  thumbnailByDrawingId: Readonly<Record<string, DrawingImageData>>;
  defaultExpanded?: boolean;
  requireVerifiedTime?: boolean;
  onChange: (next: GeneratorFilters) => void;
  onReset: () => void;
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
    "inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-xs font-bold whitespace-nowrap transition-colors",
    "[@media(pointer:coarse)]:min-h-10",
    selected
      ? "border-teal bg-teal text-on-teal"
      : "border-border bg-surface text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted",
  );
}

interface FilterGroupsContentProps {
  draft: GeneratorFilters;
  options: AvailableFilterOptions;
  categories: readonly Category[];
  thumbnailByDrawingId: Readonly<Record<string, DrawingImageData>>;
  onUpdate: (patch: Partial<GeneratorFilters>) => void;
}

function FilterGroupsContent({
  draft,
  options,
  categories,
  thumbnailByDrawingId,
  onUpdate,
}: FilterGroupsContentProps) {
  const categoryList = categories.filter((c) =>
    options.categories.includes(c.id),
  );

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
          Subject
        </legend>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={draft.category === null}
            onClick={() => onUpdate({ category: null })}
            className={chipClasses(draft.category === null)}
          >
            Any
          </button>
          {categoryList.map((category) => {
            const thumb = thumbnailByDrawingId[category.thumbnailDrawingId];
            const selected = draft.category === category.id;
            return (
              <button
                key={category.id}
                type="button"
                aria-pressed={selected}
                onClick={() =>
                  onUpdate({
                    category: selected ? null : (category.id as CategoryId),
                  })
                }
                className={cn(chipClasses(selected), thumb && "pl-1.5")}
              >
                {thumb && (
                  <span className="inline-flex size-6 shrink-0 items-center justify-center overflow-hidden rounded-pill bg-surface">
                    <DrawingImage
                      image={thumb}
                      variant="category-preview"
                      eager
                      className="size-6 rounded-none p-0 sm:p-0"
                    />
                  </span>
                )}
                <span>{category.name}</span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {options.difficulties.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
            Difficulty
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={draft.difficulty === null}
              onClick={() => onUpdate({ difficulty: null })}
              className={chipClasses(draft.difficulty === null)}
            >
              Any
            </button>
            {options.difficulties.map((difficulty) => {
              const selected = draft.difficulty === difficulty;
              return (
                <button
                  key={difficulty}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onUpdate({ difficulty: selected ? null : difficulty })
                  }
                  className={chipClasses(selected)}
                >
                  {DIFFICULTY_LABELS[difficulty]}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {options.styles.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
            Style
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={draft.style === null}
              onClick={() => onUpdate({ style: null })}
              className={chipClasses(draft.style === null)}
            >
              Any
            </button>
            {options.styles.map((style) => {
              const selected = draft.style === style;
              return (
                <button
                  key={style}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onUpdate({ style: selected ? null : style })}
                  className={chipClasses(selected)}
                >
                  {STYLE_LABELS[style]}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {options.moods.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
            Mood
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={draft.mood === null}
              onClick={() => onUpdate({ mood: null })}
              className={chipClasses(draft.mood === null)}
            >
              Any
            </button>
            {options.moods.map((mood) => {
              const selected = draft.mood === mood;
              return (
                <button
                  key={mood}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onUpdate({ mood: selected ? null : mood })}
                  className={chipClasses(selected)}
                >
                  {MOOD_LABELS[mood]}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      {options.timeOptions.length > 0 && (
        <fieldset className="flex flex-col gap-2">
          <legend className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
            Time
          </legend>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={draft.maxMinutes === null}
              onClick={() => onUpdate({ maxMinutes: null })}
              className={chipClasses(draft.maxMinutes === null)}
            >
              Any
            </button>
            {options.timeOptions.map((minutes) => {
              const selected = draft.maxMinutes === minutes;
              return (
                <button
                  key={minutes}
                  type="button"
                  aria-pressed={selected}
                  onClick={() =>
                    onUpdate({ maxMinutes: selected ? null : minutes })
                  }
                  className={chipClasses(selected)}
                >
                  {minutes} min
                </button>
              );
            })}
          </div>
        </fieldset>
      )}
    </div>
  );
}

/**
 * Accessible generator filter controls: collapsible inline panel on desktop
 * and a native `<dialog>` bottom sheet on mobile that preserves active filters
 * until the user presses Apply Filters.
 */
export function GeneratorFiltersControl({
  filters,
  pool,
  options,
  categories,
  thumbnailByDrawingId,
  defaultExpanded = false,
  requireVerifiedTime = false,
  onChange,
  onReset,
}: GeneratorFiltersProps) {
  const [desktopExpanded, setDesktopExpanded] = useState(defaultExpanded);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<GeneratorFilters>(filters);
  const sheetRef = useRef<HTMLDialogElement>(null);
  const panelId = useId();
  const sheetTitleId = useId();

  const activeCount = countActiveFilters(filters);
  const matchingCount = filterGeneratorDrawings(pool, filters, {
    requireVerifiedTime,
  }).length;
  const draftMatchingCount = filterGeneratorDrawings(pool, draftFilters, {
    requireVerifiedTime,
  }).length;

  useEffect(() => {
    const dialog = sheetRef.current;
    if (!dialog) return;

    if (sheetOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [sheetOpen]);

  const handleOpenSheet = () => {
    setDraftFilters(filters);
    setSheetOpen(true);
  };

  const handleApplySheet = () => {
    onChange(draftFilters);
    setSheetOpen(false);
  };

  const handleUpdateInline = (patch: Partial<GeneratorFilters>) => {
    onChange({ ...filters, ...patch });
  };

  const handleUpdateDraft = (patch: Partial<GeneratorFilters>) => {
    setDraftFilters((prev) => ({ ...prev, ...patch }));
  };

  const activeSummary: { key: keyof GeneratorFilters; label: string }[] = [];
  if (filters.category) {
    const cat = categories.find((c) => c.id === filters.category);
    activeSummary.push({
      key: "category",
      label: cat ? cat.name : filters.category,
    });
  }
  if (filters.difficulty) {
    activeSummary.push({
      key: "difficulty",
      label: DIFFICULTY_LABELS[filters.difficulty],
    });
  }
  if (filters.style) {
    activeSummary.push({ key: "style", label: STYLE_LABELS[filters.style] });
  }
  if (filters.mood) {
    activeSummary.push({ key: "mood", label: MOOD_LABELS[filters.mood] });
  }
  if (filters.maxMinutes !== null) {
    activeSummary.push({
      key: "maxMinutes",
      label: `≤ ${filters.maxMinutes} min`,
    });
  }

  return (
    <div className="flex w-full min-w-0 flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          aria-expanded={desktopExpanded}
          aria-controls={panelId}
          onClick={() => setDesktopExpanded((prev) => !prev)}
          className="hidden min-h-10 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted md:inline-flex"
        >
          <SlidersHorizontal className="size-4 text-teal" aria-hidden="true" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-pill bg-teal text-[11px] font-extrabold text-on-teal">
              {activeCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={handleOpenSheet}
          aria-haspopup="dialog"
          aria-expanded={sheetOpen}
          className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-border bg-surface px-4 text-sm font-bold whitespace-nowrap text-ink shadow-subtle active:bg-paper-active md:hidden"
        >
          <SlidersHorizontal className="size-4 text-teal" aria-hidden="true" />
          <span>Filters</span>
          {activeCount > 0 && (
            <span className="inline-flex size-5 items-center justify-center rounded-pill bg-teal text-[11px] font-extrabold text-on-teal">
              {activeCount}
            </span>
          )}
        </button>

        <span className="text-xs font-semibold text-ink-secondary">
          {matchingCount} {matchingCount === 1 ? "drawing" : "drawings"} match
        </span>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-9 items-center gap-1 rounded-pill px-2.5 text-xs font-bold text-teal underline underline-offset-2 [@media(hover:hover)]:hover:text-teal-hover"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      {activeSummary.length > 0 && (
        <div className="flex flex-wrap gap-1.5" aria-label="Active filters">
          {activeSummary.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => onChange({ ...filters, [item.key]: null })}
              aria-label={`Remove ${item.label} filter`}
              className="inline-flex min-h-8 items-center gap-1 rounded-pill border border-teal/30 bg-mint px-2.5 text-xs font-bold text-ink [@media(hover:hover)]:hover:border-teal"
            >
              <span>{item.label}</span>
              <X className="size-3.5 text-teal" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}

      {desktopExpanded && (
        <div
          id={panelId}
          className="hidden rounded-card-lg border border-border bg-surface p-4 shadow-subtle md:block"
        >
          <FilterGroupsContent
            draft={filters}
            options={options}
            categories={categories}
            thumbnailByDrawingId={thumbnailByDrawingId}
            onUpdate={handleUpdateInline}
          />
        </div>
      )}

      <dialog
        ref={sheetRef}
        aria-labelledby={sheetTitleId}
        onClose={() => setSheetOpen(false)}
        onClick={(event) => {
          if (event.target === sheetRef.current) {
            setSheetOpen(false);
          }
        }}
        className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-card-lg border-t border-border bg-paper p-0 text-ink shadow-card backdrop:bg-ink/45 md:hidden"
      >
        <div className="flex flex-col gap-5 p-4 pb-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2
                id={sheetTitleId}
                className="font-display text-lg font-extrabold text-ink"
              >
                Filter Drawings
              </h2>
              <p className="text-xs font-semibold text-ink-secondary">
                {draftMatchingCount}{" "}
                {draftMatchingCount === 1 ? "drawing matches" : "drawings match"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close filters"
              onClick={() => setSheetOpen(false)}
              className="inline-flex size-11 items-center justify-center rounded-button-sm border border-border bg-surface text-ink"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <FilterGroupsContent
            draft={draftFilters}
            options={options}
            categories={categories}
            thumbnailByDrawingId={thumbnailByDrawingId}
            onUpdate={handleUpdateDraft}
          />

          <div className="flex items-center gap-3 border-t border-border pt-4">
            <Button
              variant="outline"
              size="md"
              onClick={() => setDraftFilters(EMPTY_GENERATOR_FILTERS)}
            >
              Reset
            </Button>
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              onClick={handleApplySheet}
            >
              Apply Filters ({draftMatchingCount})
            </Button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
