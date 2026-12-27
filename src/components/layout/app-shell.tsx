"use client";

import { useCallback, useMemo, useRef, useState, type ReactNode } from "react";
import { DrawingDialogProvider, useDrawingDialog } from "@/components/drawings/drawing-dialog-provider";
import { SavedDrawingsDialog } from "@/components/drawings/saved-drawings-dialog";
import { SavedDrawingsProvider, useSavedDrawings } from "@/components/drawings/saved-drawings-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { ScrollToTopOnRoute } from "@/components/layout/scroll-to-top-on-route";
import { SearchDialog } from "@/components/search/search-dialog";
import type { ContentMode } from "@/lib/content-mode";
import { getActiveNavItems, type NavLinkItem } from "@/lib/navigation";
import type {
  CatalogIndexEntry,
  Category,
  PublicDrawingDetail,
} from "@/types/content";

interface AppShellInnerProps {
  catalogIndex: readonly CatalogIndexEntry[];
  categories: readonly Category[];
  categoryNames: Readonly<Record<string, string>>;
  navItems: readonly NavLinkItem[];
  children: ReactNode;
}

function AppShellInner({
  catalogIndex,
  categories,
  categoryNames,
  navItems,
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
      <ScrollToTopOnRoute />
      <SiteHeader
        navItems={navItems}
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
        catalogIndex={catalogIndex}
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
  catalogIndex: readonly CatalogIndexEntry[];
  initialDetails?: readonly PublicDrawingDetail[];
  categories: readonly Category[];
  categoryNames: Readonly<Record<string, string>>;
  contentMode?: ContentMode;
  navItems?: readonly NavLinkItem[];
  children: ReactNode;
}

/**
 * Shared client shell backed by a single compact `catalogIndex` plus minimal
 * SSR `initialDetails`. Full drawing lessons load on demand by ID via the
 * cached read-only API endpoint.
 */
export function AppShell({
  catalogIndex,
  initialDetails = [],
  categories,
  categoryNames,
  contentMode = "public",
  navItems,
  children,
}: AppShellProps) {
  const stableCategoryNames = useMemo(() => categoryNames, [categoryNames]);
  const resolvedNavItems = useMemo(
    () => navItems ?? getActiveNavItems(contentMode),
    [contentMode, navItems],
  );

  return (
    <SavedDrawingsProvider catalogIndex={catalogIndex}>
      <DrawingDialogProvider
        catalogIndex={catalogIndex}
        initialDetails={initialDetails}
        categoryNames={stableCategoryNames}
        contentMode={contentMode}
      >
        <AppShellInner
          catalogIndex={catalogIndex}
          categories={categories}
          categoryNames={stableCategoryNames}
          navItems={resolvedNavItems}
        >
          {children}
        </AppShellInner>
      </DrawingDialogProvider>
    </SavedDrawingsProvider>
  );
}
