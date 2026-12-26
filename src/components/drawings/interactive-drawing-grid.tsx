"use client";

import { useDrawingDialog } from "./drawing-dialog-provider";
import { DrawingGrid } from "./drawing-grid";
import { SaveDrawingButton } from "./save-drawing-button";
import type { PublicDrawingCard } from "@/types/content";

export interface InteractiveDrawingGridProps {
  drawings: readonly PublicDrawingCard[];
  categoryNames: Readonly<Record<string, string>>;
  className?: string;
}

/**
 * Thin client wrapper connecting server-rendered landing page sections to the
 * shared DrawingDetailDialog and SaveDrawingButton controls.
 */
export function InteractiveDrawingGrid({
  drawings,
  categoryNames,
  className,
}: InteractiveDrawingGridProps) {
  const { openDrawing } = useDrawingDialog();

  return (
    <DrawingGrid
      drawings={drawings}
      categoryNames={categoryNames}
      onOpenDrawing={openDrawing}
      className={className}
      renderSaveSlot={(drawing) => (
        <SaveDrawingButton
          drawingId={drawing.id}
          drawingTitle={drawing.title}
        />
      )}
    />
  );
}
