"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, Dices, RotateCcw, Shuffle, Sparkles } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { GeneratorFiltersControl } from "@/components/generator/generator-filters";
import { DrawingResultCard } from "@/components/home/drawing-result-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";
import { scrollElementToResults } from "@/lib/scroll";
import {
  fetchDrawingDetail,
  getCachedDrawingDetail,
  seedDrawingCache,
} from "@/lib/drawing-client-cache";
import {
  EMPTY_GENERATOR_FILTERS,
  cloneFilters,
  countActiveFilters,
  createInitialGeneratorState,
  filterGeneratorDrawings,
  getAvailableFilterOptions,
  getAvailableGeneratorPresets,
  getFilterKey,
  parsePresetFragment,
  rollNextDrawing,
  rollSurpriseDrawing,
  stepBackHistory,
  type GeneratorFilters,
  type GeneratorPreset,
} from "@/lib/generator";
import type {
  CatalogIndexEntry,
  Category,
  DrawingImage,
  PublicDrawingDetail,
} from "@/types/content";

export interface ExpandedGeneratorProps {
  catalogIndex: readonly CatalogIndexEntry[];
  initialDrawing: PublicDrawingDetail | null;
  categoryThumbnails: Readonly<Record<string, DrawingImage>>;
  categories: readonly Category[];
  defaultDrawingId: string;
  requireVerifiedTime?: boolean;
}

function formatShape(shape: string): string {
  return shape
    .split("-")
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
}

/**
 * Full-page generator view reusing the shared `src/lib/generator.ts` engine
 * over the compact `catalogIndex` with on-demand cached detail loading.
 */
export function ExpandedGenerator({
  catalogIndex,
  initialDrawing,
  categoryThumbnails,
  categories,
  defaultDrawingId,
  requireVerifiedTime = false,
}: ExpandedGeneratorProps) {
  if (initialDrawing) seedDrawingCache([initialDrawing]);

  const { openDrawing } = useDrawingDialog();
  const [filters, setFilters] = useState<GeneratorFilters>(
    EMPTY_GENERATOR_FILTERS,
  );
  const [state, setState] = useState(() =>
    createInitialGeneratorState(defaultDrawingId),
  );
  const [displayedDrawing, setDisplayedDrawing] =
    useState<PublicDrawingDetail | null>(initialDrawing);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pendingRetryId, setPendingRetryId] = useState<string | null>(null);
  const [announcement, setAnnouncement] = useState("");
  const [diceSpinKey, setDiceSpinKey] = useState(0);
  const rollButtonRef = useRef<HTMLButtonElement>(null);
  const resultCardRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);
  const rollSeqRef = useRef(0);
  const discoveryTrackedRef = useRef(false);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => {
    if (discoveryTrackedRef.current) return;
    discoveryTrackedRef.current = true;
    trackEvent("discovery_view", {
      surface: "random-page",
      itemCount: catalogIndex.length,
    });
  }, [catalogIndex.length]);

  const indexById = useMemo(
    () => new Map(catalogIndex.map((d) => [d.id, d])),
    [catalogIndex],
  );
  const categoryNames = useMemo(
    () =>
      Object.fromEntries(categories.map((c) => [c.id, c.name])) as Record<
        string,
        string
      >,
    [categories],
  );
  const filterOptions = useMemo(
    () => getAvailableFilterOptions(catalogIndex, { requireVerifiedTime }),
    [catalogIndex, requireVerifiedTime],
  );
  const presets = useMemo(
    () => getAvailableGeneratorPresets(filterOptions),
    [filterOptions],
  );
  const matchingEntries = useMemo(
    () =>
      filterGeneratorDrawings(catalogIndex, filters, { requireVerifiedTime }),
    [catalogIndex, filters, requireVerifiedTime],
  );

  // Hydrate validated preset fragments (e.g. #preset=objects) after mount
  // without breaking deterministic SSR or creating indexable result URLs.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const preset = parsePresetFragment(window.location.hash, filterOptions);
    if (!preset) return;
    const presetKey = getFilterKey(preset.filters);
    const nextMatching = filterGeneratorDrawings(catalogIndex, preset.filters, {
      requireVerifiedTime,
    });
    if (nextMatching.length === 0) return;
    setFilters(preset.filters);
    setState((prev) => ({
      ...prev,
      filters: preset.filters,
      bagIds: [],
      bagFilterKey: presetKey,
      currentId: nextMatching[0].id,
      isSurprise: false,
      surpriseOutsideFilters: false,
    }));
    const cached = getCachedDrawingDetail(nextMatching[0].id);
    if (cached) {
      setDisplayedDrawing(cached);
    } else {
      fetchDrawingDetail(nextMatching[0].id)
        .then((detail) => setDisplayedDrawing(detail))
        .catch(() => {});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isInventoryEmpty = catalogIndex.length === 0;
  const activeCount = countActiveFilters(filters);
  const hasFilterEmptyState =
    !isInventoryEmpty && matchingEntries.length === 0 && !state.isSurprise;

  const announce = (msg: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(msg));
  };

  const loadDrawing = (
    id: string,
    announcePrefix?: string,
    rollMeta?: { seq: number; outsideFilters?: boolean },
  ) => {
    abortRef.current?.abort();
    const seq = ++reqSeqRef.current;
    const cached = getCachedDrawingDetail(id);

    if (cached) {
      setDisplayedDrawing(cached);
      setIsLoading(false);
      setLoadError(null);
      setPendingRetryId(null);
      if (rollMeta) {
        trackEvent(
          "roll_result",
          {
            drawingId: cached.id,
            category: cached.category,
            outsideFilters: rollMeta.outsideFilters,
          },
          { dedupeKey: `roll_result:random-page:${rollMeta.seq}` },
        );
      }
      if (announcePrefix) {
        announce(`${announcePrefix}: ${cached.title}, ${cached.difficulty}.`);
      }
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setIsLoading(true);
    setLoadError(null);
    setPendingRetryId(id);

    fetchDrawingDetail(id, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted || reqSeqRef.current !== seq) return;
        setDisplayedDrawing(detail);
        setIsLoading(false);
        setPendingRetryId(null);
        if (rollMeta) {
          trackEvent(
            "roll_result",
            {
              drawingId: detail.id,
              category: detail.category,
              outsideFilters: rollMeta.outsideFilters,
            },
            { dedupeKey: `roll_result:random-page:${rollMeta.seq}` },
          );
        }
        if (announcePrefix) {
          announce(`${announcePrefix}: ${detail.title}, ${detail.difficulty}.`);
        }
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err?.name === "AbortError" ||
          reqSeqRef.current !== seq
        ) {
          return;
        }
        setIsLoading(false);
        setLoadError(
          "Could not load the next drawing right now. Keeping the previous sketch visible.",
        );
      });
  };

  const handleRoll = () => {
    const rollSeq = ++rollSeqRef.current;
    trackEvent(
      "roll_request",
      { surface: "random-page", hasFilters: activeCount > 0 },
      { dedupeKey: `roll_request:random-page:${rollSeq}` },
    );
    const next = rollNextDrawing(state, catalogIndex, filters, Math.random, {
      requireVerifiedTime,
    });
    setState(next);
    setDiceSpinKey((k) => k + 1);
    if (matchingEntries.length > 0 && indexById.has(next.currentId)) {
      loadDrawing(next.currentId, "New drawing prompt", {
        seq: rollSeq,
        outsideFilters: false,
      });
    } else {
      trackEvent("zero_results", {
        surface: "generator",
        activeFilterCount: activeCount,
      });
      announce("No drawings match those choices yet.");
    }
    rollButtonRef.current?.focus();
    scrollElementToResults(resultCardRef.current, {
      onlyIfOutsideViewport: true,
    });
  };

  const handleSurprise = () => {
    const rollSeq = ++rollSeqRef.current;
    trackEvent(
      "roll_request",
      { surface: "random-page", hasFilters: activeCount > 0, isSurprise: true },
      { dedupeKey: `roll_request:random-page:${rollSeq}` },
    );
    const next = rollSurpriseDrawing(
      state,
      catalogIndex,
      filters,
      Math.random,
      { requireVerifiedTime },
    );
    setState(next);
    setDiceSpinKey((k) => k + 1);
    if (indexById.has(next.currentId)) {
      loadDrawing(
        next.currentId,
        next.surpriseOutsideFilters
          ? "Surprise drawing outside your filters"
          : "Surprise drawing",
        { seq: rollSeq, outsideFilters: next.surpriseOutsideFilters },
      );
    }
    rollButtonRef.current?.focus();
    scrollElementToResults(resultCardRef.current, {
      onlyIfOutsideViewport: true,
    });
  };

  const handlePrevious = () => {
    const next = stepBackHistory(state);
    setState(next);
    setFilters(next.filters);
    if (indexById.has(next.currentId)) {
      loadDrawing(next.currentId, "Back to");
    }
  };

  const handleFiltersChange = (nextFilters: GeneratorFilters) => {
    const committed = cloneFilters(nextFilters);
    const nextKey = getFilterKey(committed);
    setFilters(committed);
    const nextMatching = filterGeneratorDrawings(catalogIndex, committed, {
      requireVerifiedTime,
    });
    const nextActiveCount = countActiveFilters(committed);
    trackEvent("filter_apply", {
      surface: "random-page",
      filterKey: nextKey,
      activeCount: nextActiveCount,
    });
    if (nextMatching.length === 0 && nextActiveCount > 0) {
      trackEvent("zero_results", {
        surface: "generator",
        activeFilterCount: nextActiveCount,
      });
    }
    if (
      nextMatching.length > 0 &&
      !nextMatching.some((d) => d.id === state.currentId)
    ) {
      setState((prev) => ({
        ...prev,
        filters: committed,
        bagIds: prev.bagFilterKey === nextKey ? prev.bagIds : [],
        bagFilterKey: nextKey,
        currentId: nextMatching[0].id,
        isSurprise: false,
        surpriseOutsideFilters: false,
      }));
      loadDrawing(nextMatching[0].id);
    } else if (nextMatching.length === 0) {
      abortRef.current?.abort();
      setIsLoading(false);
      setLoadError(null);
      setState((prev) => ({
        ...prev,
        filters: committed,
        bagIds: [],
        bagFilterKey: nextKey,
        isSurprise: false,
        surpriseOutsideFilters: false,
      }));
    } else {
      setState((prev) => ({
        ...prev,
        filters: committed,
        bagIds: prev.bagFilterKey === nextKey ? prev.bagIds : [],
        bagFilterKey: nextKey,
      }));
    }
  };

  const handleApplyPreset = (preset: GeneratorPreset) => {
    const committed = cloneFilters(preset.filters);
    const next = rollNextDrawing(state, catalogIndex, committed, Math.random, {
      requireVerifiedTime,
    });
    setFilters(committed);
    setState(next);
    setDiceSpinKey((k) => k + 1);
    if (indexById.has(next.currentId)) {
      loadDrawing(next.currentId, `Preset ${preset.label}`);
    }
    try {
      window.history.replaceState(null, "", preset.fragment);
    } catch {
      // Ignore restricted history APIs safely.
    }
  };

  const handleReset = () => {
    handleFiltersChange(EMPTY_GENERATOR_FILTERS);
    try {
      window.history.replaceState(null, "", window.location.pathname);
    } catch {
      // Ignore restricted history APIs safely.
    }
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

  if (isInventoryEmpty) {
    return <DrawingResultCard drawing={null} isInventoryEmpty />;
  }

  const visibleDrawing = hasFilterEmptyState ? null : displayedDrawing;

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
            pool={catalogIndex}
            options={filterOptions}
            categories={categories}
            thumbnailByDrawingId={categoryThumbnails}
            defaultExpanded
            requireVerifiedTime={requireVerifiedTime}
            onChange={handleFiltersChange}
            onReset={handleReset}
          />

          {presets.length > 0 && (
            <div className="flex flex-wrap items-center gap-2" aria-label="Quick presets">
              <span className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
                Presets
              </span>
              {presets.map((preset) => {
                const isActive =
                  getFilterKey(filters) === getFilterKey(preset.filters);
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => handleApplyPreset(preset)}
                    className={
                      isActive
                        ? "inline-flex min-h-9 items-center rounded-pill border-[1.5px] border-teal bg-mint px-3.5 text-xs font-extrabold text-ink transition-colors"
                        : "inline-flex min-h-9 items-center rounded-pill border border-border bg-surface px-3.5 text-xs font-bold text-ink-secondary transition-colors [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:text-ink"
                    }
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div ref={resultCardRef} className="flex min-w-0 flex-col gap-4">
          <DrawingResultCard
            drawing={visibleDrawing}
            categoryName={
              visibleDrawing
                ? categoryNames[visibleDrawing.category]
                : undefined
            }
            isSurpriseOutsideFilters={state.surpriseOutsideFilters}
            isSingleMatch={!state.isSurprise && matchingEntries.length === 1}
            isLoading={isLoading}
            loadError={loadError}
            onRetry={
              pendingRetryId
                ? () => loadDrawing(pendingRetryId, "New drawing prompt")
                : undefined
            }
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
