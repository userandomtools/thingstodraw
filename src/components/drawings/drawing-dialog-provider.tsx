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
import type { PublicDrawingDetail } from "@/types/content";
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
  drawings: readonly PublicDrawingDetail[];
  categoryNames: Readonly<Record<string, string>>;
  children: ReactNode;
}

const HISTORY_MARKER = "__ttdDrawingDialog";

/**
 * Shared native modal `<dialog>` provider with focus restoration, in-dialog
 * related-drawing history, and browser Back support without creating extra URLs.
 */
export function DrawingDialogProvider({
  drawings,
  categoryNames,
  children,
}: DrawingDialogProviderProps) {
  const [stack, setStack] = useState<string[]>([]);
  const triggerRef = useRef<HTMLElement | null>(null);
  const pushedHistoryRef = useRef(false);
  const closingViaPopRef = useRef(false);

  const byId = useMemo(
    () => new Map(drawings.map((drawing) => [drawing.id, drawing])),
    [drawings],
  );

  const restoreFocus = useCallback(() => {
    const el = triggerRef.current;
    triggerRef.current = null;
    if (el && document.contains(el)) {
      requestAnimationFrame(() => el.focus({ preventScroll: true }));
    }
  }, []);

  const openDrawing = useCallback((drawingId: string) => {
    if (!byId.has(drawingId)) return;

    setStack((prev) => {
      if (prev.length === 0) {
        triggerRef.current =
          document.activeElement instanceof HTMLElement
            ? document.activeElement
            : null;
        if (typeof window !== "undefined" && !pushedHistoryRef.current) {
          window.history.pushState({ [HISTORY_MARKER]: true }, "");
          pushedHistoryRef.current = true;
        }
        return [drawingId];
      }
      if (prev[prev.length - 1] === drawingId) return prev;
      return [...prev, drawingId];
    });
  }, [byId]);

  const navigateBack = useCallback(() => {
    setStack((prev) => {
      if (prev.length <= 1) return prev;
      return prev.slice(0, -1);
    });
  }, []);

  const closeDrawing = useCallback(() => {
    setStack([]);
    if (
      typeof window !== "undefined" &&
      pushedHistoryRef.current &&
      !closingViaPopRef.current
    ) {
      pushedHistoryRef.current = false;
      window.history.back();
    }
    closingViaPopRef.current = false;
    restoreFocus();
  }, [restoreFocus]);

  useEffect(() => {
    const handlePopState = () => {
      if (pushedHistoryRef.current) {
        pushedHistoryRef.current = false;
        closingViaPopRef.current = true;
        setStack([]);
        closingViaPopRef.current = false;
        restoreFocus();
      }
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [restoreFocus]);

  const activeId = stack.length > 0 ? stack[stack.length - 1] : null;
  const activeDrawing = activeId ? (byId.get(activeId) ?? null) : null;

  const relatedDrawings = useMemo(() => {
    if (!activeDrawing) return [];
    return activeDrawing.relatedDrawingIds
      .map((id) => byId.get(id))
      .filter((item): item is PublicDrawingDetail => Boolean(item))
      .slice(0, 3);
  }, [activeDrawing, byId]);

  const value = useMemo(() => ({ openDrawing }), [openDrawing]);

  return (
    <DrawingDialogContext.Provider value={value}>
      {children}
      <DrawingDetailDialog
        drawing={activeDrawing}
        categoryName={
          activeDrawing ? categoryNames[activeDrawing.category] : undefined
        }
        categoryNames={categoryNames}
        relatedDrawings={relatedDrawings}
        canGoBack={stack.length > 1}
        onBack={navigateBack}
        onOpenRelated={openDrawing}
        onClose={closeDrawing}
      />
    </DrawingDialogContext.Provider>
  );
}
