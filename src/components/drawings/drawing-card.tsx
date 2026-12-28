"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import {
  prefetchDrawingDetail,
  preloadDrawingImage,
} from "@/lib/drawing-client-cache";
import type { PublicDrawingCard } from "@/types/content";
import { DifficultyBadge } from "./difficulty-badge";
import { DrawingImage } from "./drawing-image";

export interface DrawingCardProps {
  drawing: PublicDrawingCard;
  categoryName?: string;
  guideHref?: string | null;
  onOpen?: (drawingId: string) => void;
  saveSlot?: ReactNode;
  eager?: boolean;
  className?: string;
}

function formatCategoryLabel(category: string): string {
  return category.charAt(0).toUpperCase() + category.slice(1);
}

/**
 * Image-first drawing card used across galleries, category views, search, and
 * saved collections. Keeps `saveSlot` as a sibling element outside the main
 * interactive `<button>`/`<Link>` so interactive controls are never nested.
 */
export function DrawingCard({
  drawing,
  categoryName,
  guideHref = null,
  onOpen,
  saveSlot,
  eager = false,
  className,
}: DrawingCardProps) {
  const categoryLabel = categoryName ?? formatCategoryLabel(drawing.category);

  const cardSurfaceClasses = cn(
    "group flex h-full w-full min-w-0 flex-col overflow-hidden rounded-card border border-border bg-surface text-left shadow-subtle",
    "transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)]",
    (onOpen || guideHref) &&
      cn(
        "cursor-pointer",
        "[@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card",
        "active:translate-y-px active:shadow-subtle",
      ),
    className,
  );

  const body = (
    <>
      <div className="w-full min-w-0 border-b border-border/70 bg-surface">
        <DrawingImage
          image={drawing.image}
          variant="gallery-thumbnail"
          eager={eager}
          className="rounded-none"
        />
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-4">
        <h3 className="font-display text-base leading-5 font-extrabold text-ink sm:text-[17px] sm:leading-6">
          {drawing.title}
        </h3>

        <div className="flex flex-wrap items-center justify-between gap-1.5">
          <DifficultyBadge difficulty={drawing.difficulty} size="sm" />
          <span className="text-xs leading-4 font-semibold text-ink-secondary">
            {categoryLabel}
          </span>
        </div>
      </div>
    </>
  );

  const handlePrefetch = () => {
    if (onOpen) prefetchDrawingDetail(drawing.id, drawing.image.src);
    else if (guideHref) preloadDrawingImage(drawing.image.src);
  };

  const primary = guideHref ? (
    <Link
      href={guideHref}
      onPointerEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className={cardSurfaceClasses}
      aria-label={`${drawing.title} — ${drawing.difficulty} ${categoryLabel} drawing guide`}
    >
      {body}
    </Link>
  ) : onOpen ? (
    <button
      type="button"
      onClick={() => onOpen(drawing.id)}
      onPointerEnter={handlePrefetch}
      onFocus={handlePrefetch}
      className={cardSurfaceClasses}
      aria-label={`View drawing reference for ${drawing.title}`}
    >
      {body}
    </button>
  ) : (
    <article className={cardSurfaceClasses}>{body}</article>
  );

  if (!saveSlot) return primary;

  return (
    <div className="relative h-full w-full min-w-0">
      {primary}
      <div className="absolute top-2.5 right-2.5 z-10">{saveSlot}</div>
    </div>
  );
}
