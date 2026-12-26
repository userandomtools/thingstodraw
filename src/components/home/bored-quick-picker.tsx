"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, Dices } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  fetchDrawingDetail,
  getCachedDrawingDetail,
  seedDrawingCache,
} from "@/lib/drawing-client-cache";
import {
  EMPTY_GENERATOR_FILTERS,
  createInitialGeneratorState,
  filterGeneratorDrawings,
  rollNextDrawing,
  type GeneratorFilters,
} from "@/lib/generator";
import type { CatalogIndexEntry, PublicDrawingDetail } from "@/types/content";

const PACE_OPTIONS = [
  { id: "any", label: "Untimed / Any pace", maxMinutes: null },
  { id: "quick", label: "5 min or less", maxMinutes: 5 },
  { id: "relaxed", label: "10 min or less", maxMinutes: 10 },
] as const;

export interface BoredQuickPickerProps {
  catalogIndex: readonly CatalogIndexEntry[];
  initialDrawing: PublicDrawingDetail | null;
  defaultDrawingId: string;
  requireVerifiedTime?: boolean;
}

/**
 * Action-oriented "Give Me Something to Draw" picker reusing the shared
 * generator engine over the compact `catalogIndex` with on-demand detail
 * fetching and retry support.
 */
export function BoredQuickPicker({
  catalogIndex,
  initialDrawing,
  defaultDrawingId,
  requireVerifiedTime = false,
}: BoredQuickPickerProps) {
  if (initialDrawing) seedDrawingCache([initialDrawing]);

  const { openDrawing } = useDrawingDialog();
  const [paceId, setPaceId] = useState<string>("any");
  const [state, setState] = useState(() =>
    createInitialGeneratorState(defaultDrawingId),
  );
  const [displayed, setDisplayed] = useState<PublicDrawingDetail | null>(
    initialDrawing,
  );
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pendingRetryId, setPendingRetryId] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const reqSeqRef = useRef(0);

  useEffect(() => () => abortRef.current?.abort(), []);

  const selectedPace =
    PACE_OPTIONS.find((p) => p.id === paceId) ?? PACE_OPTIONS[0];

  const filters: GeneratorFilters = useMemo(
    () => ({
      ...EMPTY_GENERATOR_FILTERS,
      maxMinutes: selectedPace.maxMinutes,
    }),
    [selectedPace.maxMinutes],
  );

  const availablePaceOptions = useMemo(
    () =>
      PACE_OPTIONS.filter(
        (opt) =>
          opt.maxMinutes === null ||
          filterGeneratorDrawings(
            catalogIndex,
            { ...EMPTY_GENERATOR_FILTERS, maxMinutes: opt.maxMinutes },
            { requireVerifiedTime },
          ).length > 0,
      ),
    [catalogIndex, requireVerifiedTime],
  );

  const loadDrawing = (id: string) => {
    abortRef.current?.abort();
    const seq = ++reqSeqRef.current;
    const cached = getCachedDrawingDetail(id);
    if (cached) {
      setDisplayed(cached);
      setLoadError(null);
      setPendingRetryId(null);
      return;
    }

    const controller = new AbortController();
    abortRef.current = controller;
    setLoadError(null);
    setPendingRetryId(id);

    fetchDrawingDetail(id, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted || reqSeqRef.current !== seq) return;
        setDisplayed(detail);
        setPendingRetryId(null);
      })
      .catch((err) => {
        if (
          controller.signal.aborted ||
          err?.name === "AbortError" ||
          reqSeqRef.current !== seq
        ) {
          return;
        }
        setLoadError("Could not load the next prompt right now.");
      });
  };

  const handleRoll = () => {
    const next = rollNextDrawing(state, catalogIndex, filters, Math.random, {
      requireVerifiedTime,
    });
    setState(next);
    if (next.currentId) loadDrawing(next.currentId);
  };

  if (catalogIndex.length === 0) {
    return (
      <div className="rounded-card-lg border border-border bg-surface p-6 text-center shadow-subtle sm:p-8">
        <p className="font-display text-lg font-extrabold text-ink">
          No published drawings are available right now.
        </p>
        <p className="mx-auto mt-1 max-w-[40ch] text-sm text-ink-secondary">
          Quick drawing prompts are currently in editorial review. Try one of
          the screen-free sketching activities below in the meantime.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 rounded-card-lg border border-ink/10 bg-mint/45 p-5 shadow-card sm:p-6 md:grid md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-center md:gap-8">
      {displayed && (
        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle">
          <DrawingImage
            image={displayed.image}
            variant="generator-reference"
            eager
            className="rounded-none p-3"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-4">
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Suggested drawing pace"
        >
          {availablePaceOptions.map((option) => (
            <button
              key={option.id}
              type="button"
              aria-pressed={paceId === option.id}
              onClick={() => setPaceId(option.id)}
              className={cn(
                "inline-flex min-h-9 items-center rounded-pill border px-3 text-xs font-bold whitespace-nowrap transition-colors",
                paceId === option.id
                  ? "border-teal bg-teal text-on-teal"
                  : "border-border bg-surface text-ink [@media(hover:hover)]:hover:border-border-strong",
              )}
            >
              {option.label}
            </button>
          ))}
        </div>

        {loadError && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-2 rounded-button border border-border bg-yellow/35 px-3 py-2 text-xs font-semibold text-ink"
          >
            <span>{loadError}</span>
            {pendingRetryId && (
              <button
                type="button"
                onClick={() => loadDrawing(pendingRetryId)}
                className="font-extrabold text-teal underline underline-offset-2"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {displayed && (
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-extrabold text-ink">
              {displayed.title}
            </h2>
            <p className="text-sm leading-6 text-ink-secondary sm:text-base">
              {displayed.startingTip}
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="primary"
            size="md"
            leftIcon={<Dices className="size-4" />}
            onClick={handleRoll}
          >
            {state.hasRolled ? "Give Me Another" : "Give Me Something to Draw"}
          </Button>
          {displayed && (
            <>
              <SaveDrawingButton
                drawingId={displayed.id}
                drawingTitle={displayed.title}
                variant="pill"
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<BookOpen className="size-4" />}
                onClick={() => openDrawing(displayed.id)}
              >
                Show Me How
              </Button>
            </>
          )}
        </div>
        <p className="text-xs font-medium text-ink-secondary">
          {requireVerifiedTime && availablePaceOptions.length === 1
            ? "Time buckets appear here once drawing times are verified."
            : "Pick Untimed to roll freely across the full available pool."}
        </p>
      </div>
    </div>
  );
}
