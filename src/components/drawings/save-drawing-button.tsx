"use client";

import { Heart } from "lucide-react";
import { cn } from "@/lib/cn";
import { useSavedDrawings } from "./saved-drawings-provider";

export interface SaveDrawingButtonProps {
  drawingId: string;
  drawingTitle: string;
  variant?: "icon" | "pill";
  className?: string;
}

/**
 * Reusable accessible save/unsave toggle backed by SavedDrawingsProvider.
 */
export function SaveDrawingButton({
  drawingId,
  drawingTitle,
  variant = "icon",
  className,
}: SaveDrawingButtonProps) {
  const { isSaved, toggleSaved } = useSavedDrawings();
  const saved = isSaved(drawingId);
  const label = saved
    ? `Remove ${drawingTitle} from saved drawings`
    : `Save ${drawingTitle}`;

  if (variant === "pill") {
    return (
      <button
        type="button"
        aria-pressed={saved}
        aria-label={label}
        onClick={() => toggleSaved(drawingId)}
        className={cn(
          "inline-flex min-h-10 items-center gap-1.5 rounded-button-sm border px-3 text-xs font-bold whitespace-nowrap transition-colors",
          saved
            ? "border-ink/15 bg-coral/45 text-ink [@media(hover:hover)]:hover:bg-coral/60"
            : "border-border bg-surface text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted",
          className,
        )}
      >
        <Heart
          className={cn("size-4 shrink-0", saved && "fill-ink")}
          aria-hidden="true"
        />
        <span>{saved ? "Saved" : "Save"}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={label}
      onClick={() => toggleSaved(drawingId)}
      className={cn(
        "inline-flex size-9 shrink-0 items-center justify-center rounded-pill border transition-colors [@media(pointer:coarse)]:size-10",
        saved
          ? "border-ink/15 bg-coral/60 text-ink [@media(hover:hover)]:hover:bg-coral/80"
          : "border-border bg-surface/95 text-ink-secondary [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:text-ink",
        className,
      )}
    >
      <Heart
        className={cn("size-4", saved && "fill-ink text-ink")}
        aria-hidden="true"
      />
    </button>
  );
}
