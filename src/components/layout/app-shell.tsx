"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { DrawingDialogProvider, useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { SavedDrawingsDialog } from "@/components/drawings/saved-drawings-dialog";
import { SavedDrawingsProvider, useSavedDrawings } from "@/components/drawings/saved-drawings-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SearchDialog } from "@/components/search/search-dialog";
import type { Category, PublicDrawingDetail } from "@/types/content";

interface AppShellInnerProps {
  drawings: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  categoryNames: Readonly<Record<string, string>>;
  children: ReactNode;
}

function AppShellInner({
  drawings,
  categories,
  categoryNames,
  children,
}: AppShellInnerProps) {
  const { openDrawing } = useDrawingDialog();
  const { savedIds, isHydrated } = useSavedDrawings();
  const [searchOpen, setSearchOpen] = useState(false);
  const [savedOpen, setSavedOpen] = useState(false);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const captureTrigger = () => {
    lastTriggerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
  };

  const restoreTrigger = useCallback(() => {
    const el = lastTriggerRef.current;
    lastTriggerRef.current = null;
    if (el && document.contains(el)) {
      requestAnimationFrame(() => el.focus({ preventScroll: true }));
    }
  }, []);

  return (
    <>
      <SiteHeader
        savedCount={isHydrated ? savedIds.length : 0}
        onOpenSearch={() => {
          captureTrigger();
          setSearchOpen(true);
        }}
        onOpenSaved={() => {
          captureTrigger();
          setSavedOpen(true);
        }}
      />

      {children}

      <SearchDialog
        open={searchOpen}
        drawings={drawings}
        categories={categories}
        onOpenDrawing={openDrawing}
        onClose={() => {
          setSearchOpen(false);
          restoreTrigger();
        }}
      />

      <SavedDrawingsDialog
        open={savedOpen}
        categoryNames={categoryNames}
        onOpenDrawing={openDrawing}
        onClose={() => {
          setSavedOpen(false);
          restoreTrigger();
        }}
      />
    </>
  );
}

export interface AppShellProps {
  drawings: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  categoryNames: Readonly<Record<string, string>>;
  children: ReactNode;
}

/**
 * Shared client shell coordinating header Search, Saved Drawings (localStorage),
 * and the Drawing Reference Dialog across `/` and `/random-things-to-draw`.
 */
export function AppShell({
  drawings,
  categories,
  categoryNames,
  children,
}: AppShellProps) {
  const stableCategoryNames = useMemo(() => categoryNames, [categoryNames]);

  return (
    <SavedDrawingsProvider drawings={drawings}>
      <DrawingDialogProvider
        drawings={drawings}
        categoryNames={stableCategoryNames}
      >
        <AppShellInner
          drawings={drawings}
          categories={categories}
          categoryNames={stableCategoryNames}
        >
          {children}
        </AppShellInner>
      </DrawingDialogProvider>
    </SavedDrawingsProvider>
  );
}
