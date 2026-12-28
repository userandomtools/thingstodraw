import type { Ref } from "react";
import { DrawingImage } from "@/components/drawings/drawing-image";
import { cn } from "@/lib/cn";
import type { Category, CategoryTheme, PublicDrawingCard } from "@/types/content";

export interface CategoryCardProps {
  category: Category;
  thumbnail: PublicDrawingCard | null;
  count: number;
  illustratedCount?: number;
  guidedCount?: number;
  selected?: boolean;
  onSelect: (categoryId: Category["id"]) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}

const THEME_BG: Record<CategoryTheme, string> = {
  mint: "bg-mint/70",
  yellow: "bg-yellow/40",
  lavender: "bg-lavender/85",
  coral: "bg-coral/40",
  teal: "bg-mint/55",
  neutral: "bg-paper-muted",
};

/**
 * Illustrated subject tile displaying a real drawing thumbnail, concise
 * category label, available count, and subtle brand tint.
 */
export function CategoryCard({
  category,
  thumbnail,
  count,
  illustratedCount,
  guidedCount,
  selected = false,
  onSelect,
  buttonRef,
}: CategoryCardProps) {
  const showBreakdown =
    typeof illustratedCount === "number" &&
    typeof guidedCount === "number" &&
    illustratedCount > 0 &&
    guidedCount > 0;

  return (
    <button
      ref={buttonRef}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelect(category.id)}
      className={cn(
        "flex h-full w-full min-w-0 flex-col items-center gap-2 rounded-card border p-2.5 text-center transition-[border-color,box-shadow,transform] duration-[var(--duration-fast)] ease-[var(--ease-out)] sm:gap-2.5 sm:p-3",
        THEME_BG[category.theme],
        selected
          ? "border-2 border-teal shadow-card"
          : "border border-border shadow-subtle [@media(hover:hover)]:hover:-translate-y-0.5 [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-card",
        "active:translate-y-px",
      )}
    >
      {thumbnail ? (
        <div className="w-full max-w-[116px] overflow-hidden rounded-card-sm border border-ink/8 bg-surface">
          <DrawingImage
            image={thumbnail.image}
            variant="category-preview"
            eager
            className="rounded-none p-1.5 sm:p-2"
          />
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="flex aspect-square w-full max-w-[116px] items-center justify-center rounded-card-sm border border-dashed border-ink/20 bg-surface/70 px-2 font-display text-xs font-extrabold text-ink-secondary"
        >
          {category.name.slice(0, 1)}
        </div>
      )}

      <div className="flex min-w-0 flex-col items-center gap-0.5">
        <span className="font-display text-sm leading-5 font-extrabold text-ink sm:text-[15px]">
          {category.name}
        </span>
        <span className="text-xs leading-4 font-bold text-ink-secondary">
          {count} {count === 1 ? "idea" : "ideas"}
        </span>
        {showBreakdown && (
          <span className="flex flex-wrap items-center justify-center gap-x-1 text-[11px] leading-3.5 font-medium text-ink-secondary/90">
            <span className="whitespace-nowrap">{illustratedCount} drawn</span>
            <span aria-hidden="true" className="hidden min-[440px]:inline sm:inline">
              ·
            </span>
            <span className="whitespace-nowrap">{guidedCount} guided</span>
          </span>
        )}
      </div>
    </button>
  );
}
