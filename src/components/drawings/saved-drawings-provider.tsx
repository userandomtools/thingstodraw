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
import {
  SAVED_DRAWINGS_STORAGE_KEY,
  readSavedDrawingIds,
  writeSavedDrawingIds,
} from "@/lib/saved-drawings";
import type { PublicDrawingCard } from "@/types/content";

interface SavedDrawingsContextValue {
  savedIds: readonly string[];
  savedDrawings: readonly PublicDrawingCard[];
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
  drawings: readonly PublicDrawingCard[];
  children: ReactNode;
}

/**
 * LocalStorage-backed saved drawing IDs store. Starts empty on SSR and first
 * client render to avoid hydration mismatches, ignores removed/unpublished IDs,
 * and announces changes via a polite live region.
 */
export function SavedDrawingsProvider({
  drawings,
  children,
}: SavedDrawingsProviderProps) {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [isHydrated, setIsHydrated] = useState(false);
  const [announcement, setAnnouncement] = useState("");
  const lastAnnouncementRef = useRef(0);

  const byId = useMemo(
    () => new Map(drawings.map((d) => [d.id, d])),
    [drawings],
  );
  const validIds = useMemo(() => new Set(byId.keys()), [byId]);

  const announce = useCallback((message: string) => {
    lastAnnouncementRef.current += 1;
    setAnnouncement("");
    requestAnimationFrame(() => setAnnouncement(message));
  }, []);

  useEffect(() => {
    const result = readSavedDrawingIds(validIds);
    setSavedIds(result.ids);
    setStorageAvailable(result.available);
    setIsHydrated(true);

    // Prune stale/removed IDs from storage if any were filtered out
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

  const savedDrawings = useMemo(
    () =>
      savedIds
        .map((id) => byId.get(id))
        .filter((item): item is PublicDrawingCard => Boolean(item)),
    [byId, savedIds],
  );

  const value = useMemo<SavedDrawingsContextValue>(
    () => ({
      savedIds,
      savedDrawings,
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
      savedDrawings,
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
