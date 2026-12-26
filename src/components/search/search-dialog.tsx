"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { Search, X } from "lucide-react";
import { DrawingCard } from "@/components/drawings/drawing-card";
import { SaveDrawingButton } from "@/components/drawings/save-drawing-button";
import { searchDrawings } from "@/lib/search";
import type { Category, PublicDrawingDetail } from "@/types/content";

export interface SearchDialogProps {
  open: boolean;
  drawings: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  onOpenDrawing: (drawingId: string) => void;
  onClose: () => void;
}

/**
 * Accessible header-triggered search dialog powered strictly by the local
 * drawing database. Does not create indexable search URLs.
 */
export function SearchDialog({
  open,
  drawings,
  categories,
  onOpenDrawing,
  onClose,
}: SearchDialogProps) {
  const [query, setQuery] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const titleId = useId();
  const inputId = useId();

  const categoryNames = useMemo(
    () =>
      Object.fromEntries(categories.map((c) => [c.id, c.name])) as Record<
        string,
        string
      >,
    [categories],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
      requestAnimationFrame(() => inputRef.current?.focus());
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const trimmed = query.trim();
  const results = useMemo(
    () => searchDrawings(drawings, categories, query),
    [categories, drawings, query],
  );

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden border-0 bg-paper p-0 text-ink shadow-card focus:outline-none backdrop:bg-ink/50 sm:m-auto sm:h-auto sm:max-h-[min(86dvh,48rem)] sm:w-[min(calc(100%-2rem),52rem)] sm:rounded-card-lg sm:border sm:border-border"
    >
      <div className="flex h-full flex-col overflow-y-auto sm:max-h-[min(86dvh,48rem)]">
        <div className="sticky top-0 z-10 flex flex-col gap-3 border-b border-border bg-paper px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center justify-between gap-3">
            <h2
              id={titleId}
              className="font-display text-lg leading-6 font-extrabold text-ink"
            >
              Search Drawings
            </h2>
            <button
              type="button"
              aria-label="Close search"
              onClick={onClose}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink [@media(hover:hover)]:hover:bg-paper-muted sm:size-11"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>

          <div className="relative flex items-center">
            <label htmlFor={inputId} className="sr-only">
              Search drawing ideas by title, alias, category, tag, or style
            </label>
            <Search
              className="pointer-events-none absolute left-3.5 size-4 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              id={inputId}
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Try cat, strawberry, doodle, or space…"
              autoComplete="off"
              className="min-h-11 w-full rounded-button border border-border-strong/60 bg-surface py-2 pr-11 pl-10 text-base text-ink placeholder:text-ink-secondary/75 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus"
            />
            {query.length > 0 && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                className="absolute right-1.5 inline-flex size-8 items-center justify-center rounded-button-sm text-ink-secondary [@media(hover:hover)]:hover:bg-paper-muted [@media(hover:hover)]:hover:text-ink"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <p
            role="status"
            aria-live="polite"
            aria-atomic="true"
            className="text-xs font-semibold text-ink-secondary"
          >
            {trimmed.length === 0
              ? "Search by title, alias, category, tag, or style."
              : `${results.length} ${results.length === 1 ? "drawing matches" : "drawings match"} “${trimmed}”`}
          </p>
        </div>

        <div className="flex flex-1 flex-col gap-5 p-4 sm:p-6">
          {trimmed.length === 0 || results.length === 0 ? (
            <div className="flex flex-col gap-4">
              {trimmed.length > 0 && (
                <p className="rounded-card border border-border bg-surface px-4 py-4 text-sm text-ink-secondary">
                  No drawings matched{" "}
                  <span className="font-bold text-ink">“{trimmed}”</span>. Try a
                  simpler word or pick a subject below.
                </p>
              )}

              <div className="flex flex-col gap-2.5">
                <h3 className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
                  Suggested categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map((category) => (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => {
                        setQuery(category.name);
                        inputRef.current?.focus();
                      }}
                      className="inline-flex min-h-10 items-center rounded-pill border border-border bg-surface px-4 text-sm font-bold text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-mint/50"
                    >
                      {category.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <ul
              role="list"
              className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-4"
            >
              {results.map((drawing) => (
                <li key={drawing.id} className="min-w-0">
                  <DrawingCard
                    drawing={drawing}
                    categoryName={categoryNames[drawing.category]}
                    onOpen={(id) => {
                      onClose();
                      onOpenDrawing(id);
                    }}
                    saveSlot={
                      <SaveDrawingButton
                        drawingId={drawing.id}
                        drawingTitle={drawing.title}
                      />
                    }
                  />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </dialog>
  );
}
