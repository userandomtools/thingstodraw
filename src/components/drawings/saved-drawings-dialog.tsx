"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Heart, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchDrawingBatch } from "@/lib/drawing-client-cache";
import type { PublicDrawingCard } from "@/types/content";
import { DrawingCard } from "./drawing-card";
import { SaveDrawingButton } from "./save-drawing-button";
import { useSavedDrawings } from "./saved-drawings-provider";

export interface SavedDrawingsDialogProps {
  open: boolean;
  categoryNames: Readonly<Record<string, string>>;
  onOpenDrawing: (drawingId: string) => void;
  onClose: () => void;
}

/**
 * Accessible dialog listing saved drawings stored locally on the device.
 * Hydrates card details on demand across page boundaries via the cached batch
 * endpoint when opened.
 */
export function SavedDrawingsDialog({
  open,
  categoryNames,
  onOpenDrawing,
  onClose,
}: SavedDrawingsDialogProps) {
  const { savedIds, storageAvailable, clearSaved } = useSavedDrawings();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [hydratedCards, setHydratedCards] = useState<PublicDrawingCard[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  const savedKey = savedIds.join(",");

  useEffect(() => {
    if (!open) return;
    if (savedIds.length === 0) {
      setHydratedCards([]);
      setIsLoading(false);
      setLoadError(null);
      return;
    }

    const controller = new AbortController();
    setIsLoading(true);
    setLoadError(null);

    fetchDrawingBatch(savedIds, controller.signal)
      .then((items) => {
        if (controller.signal.aborted) return;
        setHydratedCards(items);
        setIsLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setIsLoading(false);
        setLoadError("Could not load saved drawing previews right now.");
      });

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, savedKey, retryToken]);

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
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden border-0 bg-paper p-0 text-ink shadow-card focus:outline-none backdrop:bg-ink/50 sm:m-auto sm:h-auto sm:max-h-[min(86dvh,48rem)] sm:w-[min(calc(100%-2rem),48rem)] sm:rounded-card-lg sm:border sm:border-border"
    >
      <div className="flex h-full flex-col overflow-y-auto sm:max-h-[min(86dvh,48rem)]">
        <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-paper px-4 py-3 sm:px-6 sm:py-4">
          <div className="min-w-0">
            <h2
              id={titleId}
              className="font-display text-xl leading-6 font-extrabold text-ink"
            >
              Saved Drawings ({savedIds.length})
            </h2>
            <p className="text-xs font-medium text-ink-secondary">
              Saved on this device only. No account needed.
            </p>
          </div>

          <button
            type="button"
            aria-label="Close saved drawings"
            onClick={onClose}
            className="inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink [@media(hover:hover)]:hover:bg-paper-muted sm:size-11"
          >
            <X className="size-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
          {!storageAvailable && (
            <p className="rounded-button border border-border bg-yellow/35 px-3.5 py-2.5 text-sm text-ink">
              Browser storage is unavailable right now, so saved drawings will
              only last for this session.
            </p>
          )}

          {loadError && (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-2 rounded-button border border-border bg-yellow/35 px-3.5 py-2.5 text-sm text-ink"
            >
              <span>{loadError}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRetryToken((t) => t + 1)}
              >
                Retry
              </Button>
            </div>
          )}

          {savedIds.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-card-lg border border-dashed border-border-strong/50 bg-surface px-6 py-12 text-center">
              <Heart
                className="size-8 text-ink-secondary/60"
                aria-hidden="true"
              />
              <p className="font-display text-lg font-extrabold text-ink">
                No saved drawings yet
              </p>
              <p className="max-w-[34ch] text-sm text-ink-secondary">
                Tap the heart on any drawing card or reference view to keep it
                handy on this device.
              </p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 className="size-4" />}
                  onClick={clearSaved}
                >
                  Clear saved
                </Button>
              </div>

              {isLoading && hydratedCards.length === 0 ? (
                <p
                  role="status"
                  className="py-8 text-center text-sm font-medium text-ink-secondary"
                >
                  Loading saved drawings…
                </p>
              ) : (
                <ul
                  role="list"
                  className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-4"
                >
                  {hydratedCards.map((drawing) => (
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
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
