"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { trackEvent } from "@/lib/analytics";
import type { ContentMode } from "@/lib/content-mode";
import {
  fetchDrawingBatch,
  fetchDrawingDetail,
  getCachedDrawingDetail,
  seedDrawingCache,
} from "@/lib/drawing-client-cache";
import { selectRelatedDrawingIds } from "@/lib/related-drawings";
import type { CatalogIndexEntry, PublicDrawingDetail } from "@/types/content";
import { DrawingDetailDialog } from "./drawing-detail-dialog";

interface DrawingDialogContextValue {
  openDrawing: (drawingId: string) => void;
}

const DrawingDialogContext = createContext<DrawingDialogContextValue | null>(
  null,
);

export function useDrawingDialog(): DrawingDialogContextValue {
  const ctx = useContext(DrawingDialogContext);
  if (!ctx) {
    throw new Error("useDrawingDialog must be used inside DrawingDialogProvider");
  }
  return ctx;
}

export interface DrawingDialogProviderProps {
  catalogIndex: readonly CatalogIndexEntry[];
  initialDetails: readonly PublicDrawingDetail[];
  categoryNames: Readonly<Record<string, string>>;
  contentMode?: ContentMode;
  children: ReactNode;
}

const HISTORY_MARKER = "__ttdDrawingDialog";

/**
 * Shared native modal `<dialog>` provider backed by the compact catalog index
 * and on-demand cached detail fetching. Keeps old content visible while a new
 * drawing loads, aborts stale requests, offers retry on failure, and restores
 * focus to the triggering element on close.
 */
export function DrawingDialogProvider({
  catalogIndex,
  initialDetails,
  categoryNames,
  contentMode = "public",
  children,
}: DrawingDialogProviderProps) {
  seedDrawingCache(initialDetails);

  const [stack, setStack] = useState<string[]>([]);
  const [activeDetail, setActiveDetail] = useState<PublicDrawingDetail | null>(
    null,
  );
  const [relatedDrawings, setRelatedDrawings] = useState<PublicDrawingDetail[]>(
    [],
  );
  const [isLoading, setIsLoading] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pendingTitle, setPendingTitle] = useState<string | null>(null);
  const [retryToken, setRetryToken] = useState(0);

  const triggerRef = useRef<HTMLElement | null>(null);
  const scrollYRef = useRef<number | null>(null);
  const pushedHistoryRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const indexById = useMemo(
    () => new Map(catalogIndex.map((entry) => [entry.id, entry])),
    [catalogIndex],
  );

  const restoreFocus = useCallback(() => {
    const el = triggerRef.current;
    const savedY = scrollYRef.current;
    triggerRef.current = null;
    scrollYRef.current = null;
    requestAnimationFrame(() => {
      if (el && document.contains(el)) {
        el.focus({ preventScroll: true });
      }
      if (savedY !== null && typeof window !== "undefined") {
        window.scrollTo({ top: savedY });
      }
    });
  }, []);

  const openDrawing = useCallback(
    (drawingId: string) => {
      if (!indexById.has(drawingId) && !getCachedDrawingDetail(drawingId)) {
        return;
      }
      setStack((prev) => {
        if (prev.length === 0) {
          trackEvent("drawing_open", {
            drawingId,
            source: "reference-dialog",
          });
          triggerRef.current =
            document.activeElement instanceof HTMLElement
              ? document.activeElement
              : null;
          scrollYRef.current =
            typeof window !== "undefined" ? window.scrollY : null;
          if (typeof window !== "undefined" && !pushedHistoryRef.current) {
            window.history.pushState({ [HISTORY_MARKER]: true }, "");
            pushedHistoryRef.current = true;
          }
          return [drawingId];
        }
        if (prev[prev.length - 1] === drawingId) return prev;
        trackEvent("related_drawing_click", {
          fromDrawingId: prev[prev.length - 1],
          toDrawingId: drawingId,
        });
        return [...prev, drawingId];
      });
    },
    [indexById],
  );

  const navigateBack = useCallback(() => {
    setStack((prev) => (prev.length <= 1 ? prev : prev.slice(0, -1)));
  }, []);

  const closeDrawing = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    setStack([]);
    setActiveDetail(null);
    setRelatedDrawings([]);
    setIsLoading(false);
    setLoadError(null);
    setPendingTitle(null);
    if (typeof window !== "undefined" && pushedHistoryRef.current) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    const handlePopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        abortRef.current?.abort();
        abortRef.current = null;
        setStack([]);
        setActiveDetail(null);
        setRelatedDrawings([]);
        setIsLoading(false);
        setLoadError(null);
        setPendingTitle(null);
        restoreFocus();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [restoreFocus]);

  const activeId = stack.length > 0 ? stack[stack.length - 1] : null;

  useEffect(() => {
    if (!activeId) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const cached = getCachedDrawingDetail(activeId);
    setPendingTitle(indexById.get(activeId)?.title ?? null);
    setLoadError(null);

    if (cached) {
      setActiveDetail(cached);
      setIsLoading(false);
      const relIds = selectRelatedDrawingIds(cached, catalogIndex, 3);
      if (relIds.length > 0) {
        fetchDrawingBatch(relIds, controller.signal)
          .then((items) => {
            if (!controller.signal.aborted) setRelatedDrawings(items);
          })
          .catch(() => {
            if (!controller.signal.aborted) setRelatedDrawings([]);
          });
      } else {
        setRelatedDrawings([]);
      }
      return () => controller.abort();
    }

    setIsLoading(true);
    fetchDrawingDetail(activeId, controller.signal)
      .then((detail) => {
        if (controller.signal.aborted) return;
        setActiveDetail(detail);
        setIsLoading(false);
        const relIds = selectRelatedDrawingIds(detail, catalogIndex, 3);
        if (relIds.length > 0) {
          return fetchDrawingBatch(relIds, controller.signal)
            .then((items) => {
              if (!controller.signal.aborted) setRelatedDrawings(items);
            })
            .catch(() => {
              if (!controller.signal.aborted) setRelatedDrawings([]);
            });
        }
        setRelatedDrawings([]);
      })
      .catch((err) => {
        if (controller.signal.aborted || err?.name === "AbortError") return;
        setIsLoading(false);
        setLoadError(
          "Could not load this drawing reference right now. Check your connection and try again.",
        );
      });

    return () => controller.abort();
  }, [activeId, catalogIndex, indexById, retryToken]);

  const value = useMemo(() => ({ openDrawing }), [openDrawing]);

  return (
    <DrawingDialogContext.Provider value={value}>
      {children}
      <DrawingDetailDialog
        drawing={activeDetail}
        pendingTitle={pendingTitle}
        isLoading={isLoading}
        loadError={loadError}
        onRetry={() => setRetryToken((t) => t + 1)}
        categoryName={
          activeDetail ? categoryNames[activeDetail.category] : undefined
        }
        categoryNames={categoryNames}
        relatedDrawings={relatedDrawings}
        contentMode={contentMode}
        canGoBack={stack.length > 1}
        onBack={navigateBack}
        onOpenRelated={openDrawing}
        onClose={closeDrawing}
      />
    </DrawingDialogContext.Provider>
  );
}
