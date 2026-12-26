"use client";

import { useMemo, useState } from "react";
import { BookOpen, Dices } from "lucide-react";
import { useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import {
  EMPTY_GENERATOR_FILTERS,
  createInitialGeneratorState,
  filterGeneratorDrawings,
  rollNextDrawing,
  type GeneratorFilters,
} from "@/lib/generator";
import type { PublicDrawingDetail } from "@/types/content";

const PACE_OPTIONS = [
  { id: "any", label: "Any pace", maxMinutes: null },
  { id: "quick", label: "Quick sketch (≤5m suggested)", maxMinutes: 5 },
  { id: "relaxed", label: "Relaxed session (≤10m suggested)", maxMinutes: 10 },
] as const;

export interface BoredQuickPickerProps {
  drawings: readonly PublicDrawingDetail[];
  defaultDrawingId: string;
}

/**
 * Action-oriented "Give Me Something to Draw" picker reusing the shared
 * `src/lib/generator.ts` engine with suggested pace presets.
 */
export function BoredQuickPicker({
  drawings,
  defaultDrawingId,
}: BoredQuickPickerProps) {
  const { openDrawing } = useDrawingDialog();
  const [paceId, setPaceId] = useState<string>("any");
  const [state, setState] = useState(() =>
    createInitialGeneratorState(defaultDrawingId),
  );

  const selectedPace =
    PACE_OPTIONS.find((p) => p.id === paceId) ?? PACE_OPTIONS[0];

  const filters: GeneratorFilters = useMemo(
    () => ({
      ...EMPTY_GENERATOR_FILTERS,
      maxMinutes: selectedPace.maxMinutes,
    }),
    [selectedPace.maxMinutes],
  );

  const byId = useMemo(
    () => new Map(drawings.map((d) => [d.id, d])),
    [drawings],
  );
  const matching = useMemo(
    () => filterGeneratorDrawings(drawings, filters),
    [drawings, filters],
  );
  const activeDrawing =
    matching.find((d) => d.id === state.currentId) ??
    matching[0] ??
    byId.get(defaultDrawingId) ??
    null;

  const handleRoll = () => {
    setState((prev) => rollNextDrawing(prev, drawings, filters));
  };

  return (
    <div className="flex flex-col gap-5 rounded-card-lg border border-ink/10 bg-mint/45 p-5 shadow-card sm:p-6 md:grid md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:items-center md:gap-8">
      {activeDrawing && (
        <div className="mx-auto w-full max-w-[260px] overflow-hidden rounded-card border border-ink/10 bg-surface shadow-subtle">
          <DrawingImage
            image={activeDrawing.image}
            variant="generator-reference"
            eager
            className="rounded-none p-3"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Suggested drawing pace">
          {PACE_OPTIONS.map((option) => (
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

        {activeDrawing && (
          <div className="flex flex-col gap-1">
            <h2 className="font-display text-2xl font-extrabold text-ink">
              {activeDrawing.title}
            </h2>
            <p className="text-sm leading-6 text-ink-secondary sm:text-base">
              {activeDrawing.startingTip}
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
          {activeDrawing && (
            <>
              <SaveDrawingButton
                drawingId={activeDrawing.id}
                drawingTitle={activeDrawing.title}
                variant="pill"
              />
              <Button
                variant="outline"
                size="sm"
                leftIcon={<BookOpen className="size-4" />}
                onClick={() => openDrawing(activeDrawing.id)}
              >
                Show Me How
              </Button>
            </>
          )}
        </div>
        <p className="text-xs font-medium text-ink-secondary">
          Pace filters use proposed editorial estimates while records remain in draft review.
        </p>
      </div>
    </div>
  );
}
