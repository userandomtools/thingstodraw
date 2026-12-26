export const SAVED_DRAWINGS_STORAGE_KEY = "ttd:saved-drawings:v1";

export interface SavedStorageReadResult {
  ids: string[];
  available: boolean;
}

/**
 * Safely reads saved drawing IDs from localStorage, returning an empty list
 * and `available: false` when storage is blocked or unavailable.
 */
export function readSavedDrawingIds(
  validIds?: ReadonlySet<string>,
): SavedStorageReadResult {
  if (typeof window === "undefined") {
    return { ids: [], available: true };
  }

  try {
    const raw = window.localStorage.getItem(SAVED_DRAWINGS_STORAGE_KEY);
    if (!raw) return { ids: [], available: true };

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { ids: [], available: true };

    const unique: string[] = [];
    const seen = new Set<string>();
    for (const item of parsed) {
      if (typeof item !== "string" || item.length === 0) continue;
      if (seen.has(item)) continue;
      if (validIds && !validIds.has(item)) continue;
      seen.add(item);
      unique.push(item);
    }

    return { ids: unique, available: true };
  } catch {
    return { ids: [], available: false };
  }
}

export function writeSavedDrawingIds(ids: readonly string[]): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(
      SAVED_DRAWINGS_STORAGE_KEY,
      JSON.stringify(ids),
    );
    return true;
  } catch {
    return false;
  }
}
