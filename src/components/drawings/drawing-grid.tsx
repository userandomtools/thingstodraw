import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { PublicDrawingCard } from "@/types/content";
import { DrawingCard } from "./drawing-card";

export interface DrawingGridProps {
  drawings: readonly PublicDrawingCard[];
  categoryNames?: Readonly<Record<string, string>>;
  onOpenDrawing?: (drawingId: string) => void;
  renderSaveSlot?: (drawing: PublicDrawingCard) => ReactNode;
  eagerCount?: number;
  className?: string;
  itemClassName?: (index: number) => string | undefined;
}

/**
 * Balanced responsive grid for image-first drawing cards:
 * 1 col (<360px), 2 cols (mobile), 3 cols (tablet), 4 cols (desktop).
 */
export function DrawingGrid({
  drawings,
  categoryNames,
  onOpenDrawing,
  renderSaveSlot,
  eagerCount = 0,
  className,
  itemClassName,
}: DrawingGridProps) {
  return (
    <ul
      role="list"
      className={cn(
        "grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4",
        className,
      )}
    >
      {drawings.map((drawing, index) => (
        <li key={drawing.id} className={cn("min-w-0", itemClassName?.(index))}>
          <DrawingCard
            drawing={drawing}
            categoryName={categoryNames?.[drawing.category]}
            onOpen={onOpenDrawing}
            saveSlot={renderSaveSlot ? renderSaveSlot(drawing) : undefined}
            eager={index < eagerCount}
          />
        </li>
      ))}
    </ul>
  );
}
