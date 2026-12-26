"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { trackEvent } from "@/lib/analytics";
import {
  SAVED_DRAWINGS_STORAGE_KEY,
  readSavedDrawingIds,
  writeSavedDrawingIds,
} from "@/lib/saved-drawings";
import type { CatalogIndexEntry } from "@/types/content";

interface SavedDrawingsContextValue {
  savedIds: readonly string[];
  storageAvailable: boolean;
  isHydrated: boolean;
  isSaved: (drawingId: string) => boolean;
  toggleSaved: (drawingId: string) => void;
  removeSaved: (drawingId: string) => void;
  clearSaved: () => void;
}

const SavedDrawingsContext = createContext<SavedDrawingsContextValue | null>(
  null,
);

export function useSavedDrawings(): SavedDrawingsContextValue {
  const ctx = useContext(SavedDrawingsContext);
  if (!ctx) {
    throw new Error(
      "useSavedDrawings must be used inside SavedDrawingsProvider",
    );
  }
  return ctx;
}

export interface SavedDrawingsProviderProps {
  /**
   * Compact catalog index covering ALL eligible IDs across page boundaries so
   * saved IDs beyond page one are preserved instead of pruned.
   */
  catalogIndex: readonly CatalogIndexEntry[];
  children: ReactNode;
}

/**
 * LocalStorage-backed saved drawing IDs store. Starts empty on SSR and first
 * client render to avoid hydration mismatches, ignores removed/unpublished IDs,
 * and announces changes via a polite live region.
 */
export function SavedDrawingsProvider({
  catalogIndex,
  children,
}: SavedDrawingsProviderProps) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);
  const [announcement, setAnnouncement] = useState("");

  const byId = useMemo(
    () => new Map(catalogIndex.map((d) => [d.id, d])),
    [catalogIndex],
  );
  const validIds = useMemo(() => new Set(byId.keys()), [byId]);

  const announce = useCallback((message: string) => {
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  useEffect(() => {
    const result = readSavedDrawingIds(validIds);
    setSavedIds(result.ids);
    setStorageAvailable(result.available);
    setIsHydrated(true);

    if (result.available) {
      const raw = readSavedDrawingIds();
      if (raw.ids.length !== result.ids.length) {
        writeSavedDrawingIds(result.ids);
      }
    }

    const handleStorage = (event: StorageEvent) => {
      if (event.key !== SAVED_DRAWINGS_STORAGE_KEY) return;
      const updated = readSavedDrawingIds(validIds);
      setSavedIds(updated.ids);
      setStorageAvailable(updated.available);
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, [validIds]);

  const persist = useCallback((next: string[]) => {
    const ok = writeSavedDrawingIds(next);
    setStorageAvailable(ok);
  }, []);

  const toggleSaved = useCallback(
    (drawingId: string) => {
      if (!validIds.has(drawingId)) return;
      const label = byId.get(drawingId)?.title ?? "Drawing";

      setSavedIds((prev) => {
        const exists = prev.includes(drawingId);
        const next = exists
          ? prev.filter((id) => id !== drawingId)
          : [drawingId, ...prev];
        persist(next);
        trackEvent(
          exists ? "remove_saved_drawing" : "save_drawing",
          { drawingId, source: "toggle" },
        );
        announce(
          exists
            ? `Removed ${label} from saved drawings.`
            : `Saved ${label} on this device.`,
        );
        return next;
      });
    },
    [announce, byId, persist, validIds],
  );

  const removeSaved = useCallback(
    (drawingId: string) => {
      const label = byId.get(drawingId)?.title ?? "Drawing";
      setSavedIds((prev) => {
        const next = prev.filter((id) => id !== drawingId);
        persist(next);
        trackEvent("remove_saved_drawing", {
          drawingId,
          source: "saved-dialog",
        });
        announce(`Removed ${label} from saved drawings.`);
        return next;
      });
    },
    [announce, byId, persist],
  );

  const clearSaved = useCallback(() => {
    setSavedIds([]);
    persist([]);
    announce("Cleared all saved drawings from this device.");
  }, [announce, persist]);

  const savedSet = useMemo(() => new Set(savedIds), [savedIds]);

  const isSaved = useCallback(
    (drawingId: string) => savedSet.has(drawingId),
    [savedSet],
  );

  const value = useMemo<SavedDrawingsContextValue>(
    () => ({
      savedIds,
      storageAvailable,
      isHydrated,
      isSaved,
      toggleSaved,
      removeSaved,
      clearSaved,
    }),
    [
      clearSaved,
      isHydrated,
      isSaved,
      removeSaved,
      savedIds,
      storageAvailable,
      toggleSaved,
    ],
  );

  return (
    <SavedDrawingsContext.Provider value={value}>
      <div
        className="sr-only"
        role="status"
        aria-live="polite"
        aria-atomic="true"
      >
        {announcement}
      </div>
      {children}
    </SavedDrawingsContext.Provider>
  );
}
