"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowRight, Dices, Shuffle } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { GeneratorFiltersControl } from "@/components/generator/generator-filters";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { trackEvent } from "@/lib/analytics";
import { scrollElementToResults } from "@/lib/scroll";
import {
  fetchDrawingBatch,
  fetchDrawingDetail,
  getCachedDrawingDetail,
  preloadDrawingImage,
  seedDrawingCache,
} from "@/lib/drawing-client-cache";
import {
  EMPTY_GENERATOR_FILTERS,
  cloneFilters,
  countActiveFilters,
  createInitialGeneratorState,
  filterGeneratorDrawings,
  getAvailableFilterOptions,
  getFilterKey,
  rollNextDrawing,
  rollSurpriseDrawing,
  stepBackHistory,
  type GeneratorFilters,
} from "@/lib/generator";
import type {
  CatalogIndexEntry,
  Category,
  DrawingImage,
  PublicDrawingDetail,
} from "@/types/content";
import { DrawingResultCard } from "./drawing-result-card";
import { HeroIntroduction } from "./hero-introduction";

export interface HomeHeroProps {
  title: string;
  description: string;
  catalogIndex: readonly CatalogIndexEntry[];
  initialDrawing: PublicDrawingDetail | null;
  categoryThumbnails: Readonly<Record<string, DrawingImage>>;
  categories: readonly Category[];
  defaultDrawingId: string;
  requireVerifiedTime?: boolean;
  promptGeneratorHref?: string | null;
}

/**
 * Image-first homepage hero with integrated Roll a Drawing generator backed by
 * the compact `catalogIndex` and on-demand cached detail fetching. Keeps old
 * content visible while the next drawing loads, aborts stale requests, offers
 * retry on failure, and preserves focus on the Roll button.
 */
export function HomeHero({
  title,
  description,
  catalogIndex,
  initialDrawing,
  categoryThumbnails,
  categories,
  defaultDrawingId,
  requireVerifiedTime = false,
  promptGeneratorHref = null,
}: HomeHeroProps) {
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
    if (catalogIndex.length === 0) return;
    const idsToWarm = catalogIndex.slice(0, 40).map((d) => d.id);
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      fetchDrawingBatch(idsToWarm, controller.signal)
        .then((items) => {
          if (controller.signal.aborted) return;
          for (const item of items.slice(0, 12)) {
            if (item.image?.src) preloadDrawingImage(item.image.src);
          }
        })
        .catch(() => {});
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [catalogIndex]);
  useEffect(() => {
    if (discoveryTrackedRef.current) return;
    discoveryTrackedRef.current = true;
    trackEvent("discovery_view", {
      surface: "home-hero",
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
  const matchingEntries = useMemo(
    () =>
      filterGeneratorDrawings(catalogIndex, filters, { requireVerifiedTime }),
    [catalogIndex, filters, requireVerifiedTime],
  );

  const isInventoryEmpty = catalogIndex.length === 0;
  const activeCount = countActiveFilters(filters);
  const hasFilterEmptyState =
    !isInventoryEmpty && matchingEntries.length === 0 && !state.isSurprise;

  const announce = (message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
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
          { dedupeKey: `roll_result:hero:${rollMeta.seq}` },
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
            { dedupeKey: `roll_result:hero:${rollMeta.seq}` },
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
      { surface: "hero", hasFilters: activeCount > 0 },
      { dedupeKey: `roll_request:hero:${rollSeq}` },
    );
    const next = rollNextDrawing(state, catalogIndex, filters, Math.random, {
      requireVerifiedTime,
    });
    setState(next);
    setDiceSpinKey((k) => k + 1);
    if (matchingEntries.length > 0 && indexById.has(next.currentId)) {
      loadDrawing(next.currentId, "New drawing", {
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
      { surface: "hero", hasFilters: activeCount > 0, isSurprise: true },
      { dedupeKey: `roll_request:hero:${rollSeq}` },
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
      surface: "hero",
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

  const isSingleMatch = !state.isSurprise && matchingEntries.length === 1;
  const visibleDrawing = hasFilterEmptyState ? null : displayedDrawing;

  return (
    <section
      id="generator"
      aria-labelledby="hero-heading"
      className="relative overflow-x-clip border-b border-border bg-mint/35 py-6 sm:py-10 lg:py-14"
    >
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
          <div className="order-1 lg:col-start-1 lg:row-start-1 lg:self-end">
            <HeroIntroduction
              id="hero-heading"
              title={title}
              description={description}
            />
          </div>

          <div
            ref={resultCardRef}
            className="order-2 lg:col-start-2 lg:row-span-2 lg:row-start-1"
          >
            <DrawingResultCard
              drawing={visibleDrawing}
              categoryName={
                visibleDrawing
                  ? categoryNames[visibleDrawing.category]
                  : undefined
              }
              isSurpriseOutsideFilters={state.surpriseOutsideFilters}
              isSingleMatch={isSingleMatch}
              isInventoryEmpty={isInventoryEmpty}
              isLoading={isLoading}
              loadError={loadError}
              onRetry={
                pendingRetryId
                  ? () => loadDrawing(pendingRetryId, "New drawing")
                  : undefined
              }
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

          <div className="order-3 flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:self-start">
            {!isInventoryEmpty && (
              <>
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
                  pool={catalogIndex}
                  options={filterOptions}
                  categories={categories}
                  thumbnailByDrawingId={categoryThumbnails}
                  requireVerifiedTime={requireVerifiedTime}
                  onChange={handleFiltersChange}
                  onReset={handleResetFilters}
                />
              </>
            )}

            <div className="flex flex-col gap-2">
              <a
                href="#explore"
                className="inline-flex min-h-10 w-fit items-center gap-1.5 rounded-button-sm text-sm font-extrabold text-teal underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-teal-hover"
              >
                <span>Browse Ideas</span>
                <ArrowDown className="size-4" aria-hidden="true" />
              </a>

              <div className="flex flex-col gap-1 text-sm text-ink-secondary sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-1.5">
                <p className="inline-flex flex-wrap items-center gap-x-1.5">
                  <span>Want shapes to follow?</span>
                  <Link
                    href="/random-things-to-draw"
                    className="inline-flex min-h-10 items-center gap-1 rounded-button-sm font-extrabold text-teal underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-teal-hover"
                  >
                    <span>Random drawing generator</span>
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </p>

                {promptGeneratorHref && (
                  <p className="inline-flex flex-wrap items-center gap-x-1.5">
                    <span>Want to invent a scene?</span>
                    <Link
                      href={promptGeneratorHref}
                      className="inline-flex min-h-10 items-center gap-1 rounded-button-sm font-extrabold text-ink-secondary underline underline-offset-4 transition-colors [@media(hover:hover)]:hover:text-ink"
                    >
                      <span>Drawing prompt generator</span>
                      <ArrowRight className="size-3.5" aria-hidden="true" />
                    </Link>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
