import type { Collection, PublicDrawingCard } from "@/types/content";
import { resolveVisibleCollectionMembers } from "./collections";

export const EASY_SHELF_LIMIT = 12;
export const EASY_FIRST_ROW_SIZE = 4;
export const SUBJECT_PAGE_SIZE = 12;

export function dedupeById<T extends { id: string }>(
  items: readonly T[],
): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const item of items) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
}

export interface CuratedEasyShelfOptions<
  T extends Pick<PublicDrawingCard, "id" | "difficulty">,
> {
  easyDrawings: readonly T[];
  starterDrawingIds?: readonly string[];
  heroDrawingId?: string | null;
  categoryThumbnailIds?: Iterable<string>;
  limit?: number;
  firstRowSize?: number;
}

/**
 * Selects a deterministic, duplicate-free curated shelf of easy drawings (up
 * to `limit`, default 12). When inventory allows, the first row avoids the
 * active hero drawing and category thumbnail IDs so adjacent homepage bands
 * feel varied and fresh.
 */
export function selectCuratedEasyShelf<
  T extends Pick<PublicDrawingCard, "id" | "difficulty">,
>({
  easyDrawings,
  starterDrawingIds = [],
  heroDrawingId = null,
  categoryThumbnailIds = [],
  limit = EASY_SHELF_LIMIT,
  firstRowSize = EASY_FIRST_ROW_SIZE,
}: CuratedEasyShelfOptions<T>): T[] {
  const eligible = dedupeById(
    easyDrawings.filter((drawing) => drawing.difficulty === "easy"),
  );
  if (eligible.length === 0 || limit <= 0) return [];

  const starterOrder = new Map<string, number>();
  starterDrawingIds.forEach((id, idx) => {
    if (!starterOrder.has(id)) starterOrder.set(id, idx);
  });

  const excludedForRowOne = new Set<string>(categoryThumbnailIds);
  if (heroDrawingId) excludedForRowOne.add(heroDrawingId);

  const byStarterThenOriginal = (a: T, b: T): number => {
    const aRank = starterOrder.get(a.id);
    const bRank = starterOrder.get(b.id);
    if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
    if (aRank !== undefined) return -1;
    if (bRank !== undefined) return 1;
    return 0;
  };

  const ordered = [...eligible].sort(byStarterThenOriginal);
  const nonExcluded = ordered.filter((d) => !excludedForRowOne.has(d.id));
  const excluded = ordered.filter((d) => excludedForRowOne.has(d.id));

  const picked: T[] = [];
  const pickedIds = new Set<string>();
  const add = (item: T) => {
    if (picked.length >= limit || pickedIds.has(item.id)) return;
    pickedIds.add(item.id);
    picked.push(item);
  };

  // Fill first row avoiding hero & category thumbnails whenever inventory permits.
  const rowOneTarget = Math.min(firstRowSize, limit);
  for (const item of nonExcluded) {
    if (picked.length >= rowOneTarget) break;
    add(item);
  }
  for (const item of excluded) {
    if (picked.length >= rowOneTarget) break;
    add(item);
  }

  // Fill remaining rows up to limit, preferring non-excluded items first.
  for (const item of nonExcluded) add(item);
  for (const item of excluded) add(item);

  return picked;
}

export interface CollectionWithCovers<T> {
  collection: Collection;
  coverDrawings: T[];
  memberDrawings: T[];
}

/**
 * Resolves collection membership and assigns distinct representative cover
 * drawings across sibling featured collections in display order whenever
 * inventory permits. Never repeats a cover inside the same collection.
 */
export function assignDistinctCollectionCovers<
  T extends Pick<PublicDrawingCard, "id" | "collections">,
>(
  collections: readonly Collection[],
  visibleDrawings: readonly T[],
  maxCovers = 3,
): CollectionWithCovers<T>[] {
  const usedAcrossCollections = new Set<string>();

  return collections.map((collection) => {
    const { coverDrawings: configuredCovers, memberDrawings } =
      resolveVisibleCollectionMembers(collection, visibleDrawings);

    const chosen: T[] = [];
    const chosenIds = new Set<string>();
    const pick = (item: T) => {
      if (chosen.length >= maxCovers || chosenIds.has(item.id)) return;
      chosenIds.add(item.id);
      chosen.push(item);
    };

    // 1. Prefer configured covers not yet used by an earlier collection card.
    for (const item of configuredCovers) {
      if (!usedAcrossCollections.has(item.id)) pick(item);
    }
    // 2. Fill with other collection members not yet used on earlier cards.
    for (const item of memberDrawings) {
      if (!usedAcrossCollections.has(item.id)) pick(item);
    }
    // 3. Only if inventory is tight, fall back to configured covers, then members.
    for (const item of configuredCovers) pick(item);
    for (const item of memberDrawings) pick(item);

    for (const item of chosen) {
      usedAcrossCollections.add(item.id);
    }

    return {
      collection,
      coverDrawings: chosen,
      memberDrawings,
    };
  });
}
