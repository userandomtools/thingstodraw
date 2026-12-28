"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Lightbulb,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import {
  PLANET_STAGES,
  RingedPlanetDiagram,
} from "@/components/guides/ringed-planet-step-diagram";
import {
  StrawberryStepDiagram,
  type StrawberryStep,
} from "@/components/guides/strawberry-step-diagram";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { resolveGuideLink } from "@/lib/guide-registry";
import { isHrefEnabled } from "@/lib/route-registry";
import type { ContentMode } from "@/lib/content-mode";
import type { PublicDrawingDetail } from "@/types/content";
import { DifficultyBadge } from "./difficulty-badge";
import { DrawingImage } from "./drawing-image";
import { SaveDrawingButton } from "./save-drawing-button";

export interface DrawingDetailDialogProps {
  drawing: PublicDrawingDetail | null;
  pendingTitle?: string | null;
  isLoading?: boolean;
  loadError?: string | null;
  onRetry?: () => void;
  categoryName?: string;
  categoryNames?: Readonly<Record<string, string>>;
  relatedDrawings?: readonly PublicDrawingDetail[];
  contentMode?: ContentMode;
  canGoBack?: boolean;
  onBack?: () => void;
  onOpenRelated?: (drawingId: string) => void;
  onClose: () => void;
}

function formatShapeLabel(shape: string): string {
  return shape
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

/**
 * Responsive accessible drawing reference dialog.
 * Full-height sheet on mobile, spacious two-column modal on desktop.
 */
export function DrawingDetailDialog({
  drawing,
  pendingTitle = null,
  isLoading = false,
  loadError = null,
  onRetry,
  categoryName,
  categoryNames,
  relatedDrawings = [],
  contentMode = "public",
  canGoBack = false,
  onBack,
  onOpenRelated,
  onClose,
}: DrawingDetailDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const diagramRef = useRef<HTMLElement>(null);
  const titleId = useId();
  const [enlarged, setEnlarged] = useState(false);
  const [viewMode, setViewMode] = useState<"final" | "outline">("final");
  const [diagramStep, setDiagramStep] = useState<number>(1);
  const isOpen = Boolean(drawing || pendingTitle || isLoading || loadError);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      if (!dialog.open) {
        dialog.showModal();
      }
      contentRef.current?.scrollTo({ top: 0 });
    } else if (dialog.open) {
      dialog.close();
    }
  }, [isOpen, drawing?.id]);

  useEffect(() => {
    setEnlarged(false);
    setViewMode("final");
    setDiagramStep(1);
  }, [drawing?.id]);

  const activeImage =
    drawing && viewMode === "outline" && drawing.outlineImage
      ? drawing.outlineImage
      : drawing?.image;

  const resolvedGuide = drawing
    ? resolveGuideLink(drawing.guideSlug, drawing.id, contentMode)
    : null;
  const hasStrawberryDiagram = drawing?.id === "smiling-strawberry";
  const hasPlanetDiagram = drawing?.id === "ringed-planet";
  const hasDiagram = hasStrawberryDiagram || hasPlanetDiagram;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          onClose();
        }
      }}
      className="fixed inset-0 m-0 h-[100dvh] max-h-none w-full max-w-none overflow-hidden border-0 bg-paper p-0 text-ink shadow-card focus:outline-none backdrop:bg-ink/50 sm:m-auto sm:h-auto sm:max-h-[min(90dvh,56rem)] sm:w-[min(calc(100%-2rem),60rem)] sm:rounded-card-lg sm:border sm:border-border"
    >
      {isOpen && (
        <div
          ref={contentRef}
          aria-busy={isLoading}
          className="flex h-full flex-col overflow-y-auto overscroll-contain sm:max-h-[min(90dvh,56rem)]"
        >
          {loadError && !drawing && (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
              <h2
                id={titleId}
                className="font-display text-2xl font-extrabold text-ink"
              >
                {pendingTitle ?? "Drawing Reference"}
              </h2>
              <p role="alert" className="max-w-[38ch] text-sm text-ink-secondary">
                {loadError}
              </p>
              <div className="flex flex-wrap items-center justify-center gap-2">
                {onRetry && (
                  <Button variant="primary" size="sm" onClick={onRetry}>
                    Retry
                  </Button>
                )}
                <Button variant="outline" size="sm" onClick={onClose}>
                  Close
                </Button>
              </div>
            </div>
          )}

          {isLoading && !drawing && !loadError && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
              <h2
                id={titleId}
                className="font-display text-2xl font-extrabold text-ink"
              >
                {pendingTitle ?? "Loading drawing…"}
              </h2>
              <p role="status" className="text-sm font-medium text-ink-secondary">
                Loading reference details…
              </p>
            </div>
          )}

          {drawing && (
            <>
              {loadError && (
                <div
                  role="alert"
                  className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-yellow/35 px-4 py-2 text-xs font-semibold text-ink sm:px-6"
                >
                  <span>{loadError}</span>
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="font-extrabold text-teal underline underline-offset-2"
                    >
                      Retry
                    </button>
                  )}
                </div>
              )}
          {/* Sticky dialog header for easy mobile Back + Close access */}
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-paper px-4 py-3 sm:px-6 sm:py-4">
            <div className="flex min-w-0 items-center gap-2">
              {canGoBack && onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-button-sm border border-border bg-surface px-3 text-sm font-bold text-ink [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active"
                >
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  <span>Back</span>
                </button>
              )}
              <span className="truncate text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
                Drawing Reference
              </span>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <SaveDrawingButton
                drawingId={drawing.id}
                drawingTitle={drawing.title}
                variant="pill"
              />
              <button
                type="button"
                aria-label="Close drawing reference"
                onClick={onClose}
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-button-sm border border-border bg-surface text-ink [@media(hover:hover)]:hover:bg-paper-muted active:bg-paper-active sm:size-11"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="flex flex-col gap-6 p-4 sm:p-6">
            {/* Primary two-column reference layout with single accessible h2 */}
            <div className="grid grid-cols-1 gap-5 md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] md:gap-x-8 md:gap-y-4">
              {/* Single heading: row 1 on mobile (above art), right col row 1 on desktop */}
              <div className="order-1 flex flex-col gap-2.5 md:col-start-2 md:row-start-1">
                <h2
                  id={titleId}
                  className="font-display text-2xl leading-7 font-extrabold text-ink md:text-3xl md:leading-9"
                >
                  {drawing.title}
                </h2>
              </div>

              {/* Artwork + controls: row 2 on mobile, left col spanning both rows on desktop */}
              <div className="order-2 flex min-w-0 flex-col gap-3 md:col-start-1 md:row-span-2 md:row-start-1">
                {activeImage && (
                  <div
                    className={cn(
                      "overflow-auto rounded-card-lg border border-border bg-surface shadow-subtle",
                      enlarged ? "max-h-[70dvh] p-2" : "",
                    )}
                  >
                    <div
                      className={cn(
                        "mx-auto transition-[width] duration-[var(--duration-fast)] ease-[var(--ease-out)]",
                        enlarged ? "w-[165%] min-w-[26rem]" : "w-full",
                      )}
                    >
                      <DrawingImage
                        image={activeImage}
                        variant="detail-reference"
                        eager
                        fetchPriority="high"
                        className="rounded-none"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      aria-pressed={enlarged}
                      onClick={() => setEnlarged((prev) => !prev)}
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-button-sm border border-border bg-surface px-3 text-xs font-bold text-ink [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:bg-paper-muted"
                    >
                      {enlarged ? (
                        <>
                          <ZoomOut className="size-4 text-teal" aria-hidden="true" />
                          <span>Reset view</span>
                        </>
                      ) : (
                        <>
                          <ZoomIn className="size-4 text-teal" aria-hidden="true" />
                          <span>Enlarge image</span>
                        </>
                      )}
                    </button>

                    {drawing.outlineImage && (
                      <div className="inline-flex rounded-pill border border-border bg-surface p-0.5">
                        <button
                          type="button"
                          aria-pressed={viewMode === "final"}
                          onClick={() => setViewMode("final")}
                          className={cn(
                            "rounded-pill px-3 py-1 text-xs font-bold",
                            viewMode === "final"
                              ? "bg-teal text-on-teal"
                              : "text-ink-secondary",
                          )}
                        >
                          Finished
                        </button>
                        <button
                          type="button"
                          aria-pressed={viewMode === "outline"}
                          onClick={() => setViewMode("outline")}
                          className={cn(
                            "rounded-pill px-3 py-1 text-xs font-bold",
                            viewMode === "outline"
                              ? "bg-teal text-on-teal"
                              : "text-ink-secondary",
                          )}
                        >
                          Outline
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: metadata, shapes, tip, numbered instructions */}
              <div className="order-3 flex min-w-0 flex-col gap-5 md:col-start-2 md:row-start-2">
                <div className="flex flex-col gap-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <DifficultyBadge difficulty={drawing.difficulty} size="sm" />
                    {categoryName && (
                      <Badge variant="neutral" size="sm">
                        {categoryName}
                      </Badge>
                    )}
                    {drawing.verifiedMinutes !== null && (
                      <Badge
                        variant="lavender"
                        size="sm"
                        icon={<Clock className="size-3.5" aria-hidden="true" />}
                      >
                        ~{drawing.verifiedMinutes} min
                      </Badge>
                    )}
                  </div>

                  {drawing.description && (
                    <p className="text-base leading-6 text-ink-secondary">
                      {drawing.description}
                    </p>
                  )}
                </div>

                {drawing.startingShapes.length > 0 && (
                  <section aria-label="Starting shapes" className="flex flex-col gap-2">
                    <h3 className="text-xs font-extrabold tracking-[0.04em] text-ink-secondary uppercase">
                      Starting Shapes
                    </h3>
                    <div className="flex flex-wrap gap-1.5">
                      {drawing.startingShapes.map((shape) => (
                        <Badge key={shape} variant="yellow" size="sm">
                          {formatShapeLabel(shape)}
                        </Badge>
                      ))}
                    </div>
                  </section>
                )}

                {drawing.startingTip && (
                  <div className="rounded-card border border-border bg-surface p-3.5">
                    <p className="flex items-start gap-2 text-sm leading-5 text-ink">
                      <Lightbulb
                        className="mt-0.5 size-4 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                      <span>
                        <span className="font-bold">Starting tip:</span>{" "}
                        {drawing.startingTip}
                      </span>
                    </p>
                  </div>
                )}

                {drawing.instructions.length > 0 && (
                  <section aria-label="Step-by-step instructions">
                    <h3 className="mb-2.5 font-display text-lg font-extrabold text-ink">
                      How to start
                    </h3>
                    <ol className="flex flex-col gap-2.5">
                      {drawing.instructions.map((step) => (
                        <li
                          key={step.step}
                          className="flex items-start gap-3 rounded-button border border-border bg-surface px-3.5 py-2.5"
                        >
                          <span
                            aria-hidden="true"
                            className="inline-flex size-6 shrink-0 items-center justify-center rounded-pill bg-teal text-xs font-extrabold text-on-teal"
                          >
                            {step.step}
                          </span>
                          <div className="min-w-0">
                            <p className="text-sm leading-5 font-bold text-ink">
                              {step.title}
                            </p>
                            <p className="text-sm leading-5 text-ink-secondary">
                              {step.description}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </section>
                )}
              </div>
            </div>

            {/* Secondary content below the split */}
            {(drawing.variations.length > 0 || drawing.challenge) && (
              <div className="grid grid-cols-1 gap-4 border-t border-border pt-5 md:grid-cols-2">
                {drawing.variations.length > 0 && (
                  <section
                    aria-label="Creative variations"
                    className="rounded-card border border-border bg-surface p-4"
                  >
                    <h3 className="mb-2 font-display text-base font-extrabold text-ink">
                      Variations to try
                    </h3>
                    <ul className="flex list-disc flex-col gap-1 pl-5 text-sm leading-5 text-ink-secondary">
                      {drawing.variations.map((variation) => (
                        <li key={variation}>{variation}</li>
                      ))}
                    </ul>
                  </section>
                )}

                {drawing.challenge && (
                  <section
                    aria-label="Optional challenge"
                    className="flex flex-col justify-center gap-2 rounded-card border border-border bg-mint/60 p-4"
                  >
                    <h3 className="flex items-center gap-1.5 font-display text-base font-extrabold text-ink">
                      <Sparkles
                        className="size-4 shrink-0 text-teal"
                        aria-hidden="true"
                      />
                      <span>Optional challenge</span>
                    </h3>
                    <p className="text-sm leading-5 text-ink">
                      {drawing.challenge}
                    </p>
                  </section>
                )}
              </div>
            )}

            {hasDiagram && (
              <section
                ref={diagramRef}
                aria-label="Step-by-step shape diagram"
                className="flex flex-col gap-3 rounded-card border border-border bg-surface p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-base font-extrabold text-ink">
                    Step-by-step shape diagram
                  </h3>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {[1, 2, 3, 4].map((num) => (
                      <button
                        key={num}
                        type="button"
                        aria-pressed={diagramStep === num}
                        onClick={() => {
                          setDiagramStep(num);
                          requestAnimationFrame(() =>
                            diagramRef.current?.scrollIntoView({
                              block: "nearest",
                              behavior: "smooth",
                            }),
                          );
                        }}
                        className={cn(
                          "inline-flex size-8 items-center justify-center rounded-pill border text-xs font-extrabold transition-colors",
                          diagramStep === num
                            ? "border-teal bg-teal text-on-teal"
                            : "border-border bg-paper text-ink [@media(hover:hover)]:hover:border-border-strong",
                        )}
                      >
                        {num}
                      </button>
                    ))}
                  </div>
                </div>

                {hasStrawberryDiagram && (
                  <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                    <div className="mx-auto w-full max-w-[180px] rounded-card-sm border border-border/60 bg-paper/40 p-2">
                      <StrawberryStepDiagram
                        step={Math.min(4, Math.max(1, diagramStep)) as StrawberryStep}
                        label={`Smiling Strawberry step ${diagramStep}: ${
                          diagramStep === 1
                            ? "Draw rounded heart outline with temporary vertical center guide line"
                            : diagramStep === 2
                              ? "Add leafy crown and short stem on top; guide line disappears"
                              : diagramStep === 3
                                ? "Place wide happy eyes, blush cheeks, and small smile"
                                : "Fill berry coral-red and scatter warm yellow teardrop seeds"
                        }`}
                      />
                    </div>
                    <p className="text-sm leading-5 text-ink-secondary">
                      {diagramStep === 1 &&
                        "Step 1: Sketch a rounded heart around a light temporary center guide line — erase that dashed line after placing the crown."}
                      {diagramStep === 2 &&
                        "Step 2: Add the five-point leafy crown and stem overlapping the top curve. The temporary center guide is now erased."}
                      {diagramStep === 3 &&
                        "Step 3: Keep the eyes wide and slightly low, with soft coral blush marks and a gentle smile."}
                      {diagramStep === 4 &&
                        "Step 4: Shade the berry coral-red with a small highlight oval and scatter yellow teardrop seeds around the face."}
                    </p>
                  </div>
                )}

                {hasPlanetDiagram && (() => {
                  const stageInfo =
                    PLANET_STAGES[Math.min(3, Math.max(0, diagramStep - 1))];
                  return (
                    <div className="grid grid-cols-1 items-center gap-4 sm:grid-cols-[180px_minmax(0,1fr)]">
                      <div className="mx-auto w-full max-w-[180px] rounded-card-sm border border-border/60 bg-paper/40 p-2">
                        <RingedPlanetDiagram
                          stage={stageInfo.id as Exclude<typeof stageInfo.id, "final">}
                        />
                      </div>
                      <div className="flex flex-col gap-1.5 text-sm leading-5">
                        <p className="font-bold text-ink">{stageInfo.label}</p>
                        <p className="text-ink-secondary">{stageInfo.caption}</p>
                        {stageInfo.temporaryNote && (
                          <p className="text-xs font-semibold text-teal">
                            {stageInfo.temporaryNote}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })()}
              </section>
            )}

            {resolvedGuide && (
              <div className="flex items-center justify-end">
                <Link
                  href={resolvedGuide.href}
                  onClick={onClose}
                  className="inline-flex min-h-10 items-center gap-1.5 text-sm font-extrabold text-teal underline underline-offset-4 [@media(hover:hover)]:hover:text-teal-hover"
                >
                  <span>{resolvedGuide.label}</span>
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </div>
            )}

            {relatedDrawings.length > 0 && onOpenRelated && (
              <section
                aria-label="Related drawing ideas"
                className="flex flex-col gap-3 border-t border-border pt-5"
              >
                <h3 className="font-display text-lg font-extrabold text-ink">
                  Related drawing ideas
                </h3>
                <ul
                  role="list"
                  className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-3"
                >
                  {relatedDrawings.map((related) => (
                    <li key={related.id} className="min-w-0">
                      <button
                        type="button"
                        onClick={() => onOpenRelated(related.id)}
                        className="flex h-full w-full min-w-0 items-center gap-3 rounded-card border border-border bg-surface p-2.5 text-left transition-[border-color,box-shadow] [@media(hover:hover)]:hover:border-border-strong [@media(hover:hover)]:hover:shadow-subtle min-[420px]:flex-col min-[420px]:items-start min-[420px]:gap-2"
                      >
                        <div className="size-16 shrink-0 overflow-hidden rounded-card-sm border border-border/60 bg-surface min-[420px]:size-auto min-[420px]:w-full">
                          <DrawingImage
                            image={related.image}
                            variant="category-preview"
                            eager
                            className="rounded-none p-1.5"
                          />
                        </div>
                        <div className="flex min-w-0 flex-col gap-0.5">
                          <span className="font-display text-sm leading-5 font-extrabold text-ink">
                            {related.title}
                          </span>
                          <span className="text-xs font-semibold text-ink-secondary">
                            {categoryNames?.[related.category] ??
                              related.category}
                          </span>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3">
              {isHrefEnabled("/contact", contentMode) ? (
                <Link
                  href={`/contact?drawing=${encodeURIComponent(drawing.id)}`}
                  onClick={onClose}
                  className="text-xs font-bold text-ink-secondary underline underline-offset-4 [@media(hover:hover)]:hover:text-teal"
                >
                  Report an issue with this drawing
                </Link>
              ) : (
                <span />
              )}
              <Button variant="outline" size="sm" onClick={onClose}>
                Done
              </Button>
            </div>
          </div>
          </>
          )}
        </div>
      )}
    </dialog>
  );
}
