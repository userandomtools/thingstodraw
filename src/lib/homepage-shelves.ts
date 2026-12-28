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

/**
 * Pure deterministic FNV-1a 32-bit string hash used for optional seeded
 * rotation. Never uses `Math.random()`, so server renders and client
 * hydration always agree.
 */
function hashSeed(seed: number | string): number {
  const text = String(seed);
  let hash = 0x811c9dc5;
  for (let i = 0; i < text.length; i += 1) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * Counts adjacent pairs in a sequence that share the same category.
 */
export function countConsecutiveCategoryRepeats<
  T extends { category: string },
>(items: readonly T[]): number {
  let repeats = 0;
  for (let i = 1; i < items.length; i += 1) {
    if (items[i].category === items[i - 1].category) {
      repeats += 1;
    }
  }
  return repeats;
}

export interface CategoryBalancedOptions<
  T extends { id: string; category: string },
> {
  items: readonly T[];
  limit: number;
  /** Optional editorial priority order applied within each category bucket. */
  preferredIds?: readonly string[];
  /**
   * IDs already shown in adjacent sections (hero, category thumbnails, sibling
   * collections). Placed behind fresh items inside each category bucket and
   * only used once fresh items run short.
   */
  deprioritizedIds?: Iterable<string>;
  /**
   * Optional dynamic category tie-breaker order (e.g. from `categories.json`).
   * Any new/unlisted categories are automatically discovered and appended in
   * deterministic alphabetical order.
   */
  categoryOrder?: readonly string[];
  /**
   * Optional deterministic rotation seed for category bucket ordering.
   * Defaults to `0` (stable, no rotation).
   */
  seed?: number | string;
}

/**
 * Deterministic, duplicate-free, category-balanced round-robin selector.
 *
 * Guarantees:
 * - Never emits duplicate drawing IDs.
 * - Dynamically discovers all categories present in `items` (zero hardcoding).
 * - Prioritizes fresh (non-deprioritized) items before falling back.
 * - Spreads categories evenly across the output and avoids consecutive items
 *   from the same category whenever any alternative bucket remains.
 * - Preserves `preferredIds` order and original catalog order inside buckets.
 * - Uses zero randomness (`Math.random()` is never called).
 */
export function selectCategoryBalancedDrawings<
  T extends { id: string; category: string },
>({
  items,
  limit,
  preferredIds = [],
  deprioritizedIds = [],
  categoryOrder = [],
  seed = 0,
}: CategoryBalancedOptions<T>): T[] {
  const unique = dedupeById(items);
  if (unique.length === 0 || limit <= 0) return [];

  const targetCount = Math.min(limit, unique.length);
  const preferredRank = new Map<string, number>();
  preferredIds.forEach((id, idx) => {
    if (!preferredRank.has(id)) preferredRank.set(id, idx);
  });
  const deprioritizedSet = new Set<string>(deprioritizedIds);

  const categoryRank = new Map<string, number>();
  categoryOrder.forEach((cat, idx) => {
    if (!categoryRank.has(cat)) categoryRank.set(cat, idx);
  });

  // Group dynamically by actual category values present in eligible inventory.
  const bucketMap = new Map<string, T[]>();
  const indexMap = new Map<string, number>();
  unique.forEach((item, idx) => {
    indexMap.set(item.id, idx);
    const list = bucketMap.get(item.category);
    if (list) list.push(item);
    else bucketMap.set(item.category, [item]);
  });

  // Order each bucket: fresh before deprioritized, then preferredIds, then input order.
  for (const bucket of bucketMap.values()) {
    bucket.sort((a, b) => {
      const aDep = deprioritizedSet.has(a.id) ? 1 : 0;
      const bDep = deprioritizedSet.has(b.id) ? 1 : 0;
      if (aDep !== bDep) return aDep - bDep;

      const aPref = preferredRank.get(a.id);
      const bPref = preferredRank.get(b.id);
      if (aPref !== undefined && bPref !== undefined) return aPref - bPref;
      if (aPref !== undefined) return -1;
      if (bPref !== undefined) return 1;

      return (indexMap.get(a.id) ?? 0) - (indexMap.get(b.id) ?? 0);
    });
  }

  // Deterministic category order with optional seeded rotation.
  const categories = Array.from(bucketMap.keys()).sort((a, b) => {
    const aRank = categoryRank.get(a);
    const bRank = categoryRank.get(b);
    if (aRank !== undefined && bRank !== undefined) return aRank - bRank;
    if (aRank !== undefined) return -1;
    if (bRank !== undefined) return 1;
    return a.localeCompare(b);
  });

  const rotation =
    categories.length > 1 && seed !== 0 && seed !== ""
      ? hashSeed(seed) % categories.length
      : 0;
  const orderedCategories =
    rotation > 0
      ? [...categories.slice(rotation), ...categories.slice(0, rotation)]
      : categories;

  const pickedCount = new Map<string, number>();
  const bucketOffsets = new Map<string, number>();
  const bucketIndex = new Map<string, number>();
  orderedCategories.forEach((cat, idx) => {
    pickedCount.set(cat, 0);
    bucketOffsets.set(cat, 0);
    bucketIndex.set(cat, idx);
  });

  const peek = (cat: string): T | undefined => {
    const list = bucketMap.get(cat);
    const offset = bucketOffsets.get(cat) ?? 0;
    return list && offset < list.length ? list[offset] : undefined;
  };

  const picked: T[] = [];
  let lastCategory: string | null = null;
  let roundCursor = 0;

  while (picked.length < targetCount) {
    const available = orderedCategories.filter((cat) => peek(cat) !== undefined);
    if (available.length === 0) break;

    // 1. Avoid repeating the previous category whenever any alternative exists.
    const nonConsecutive: string[] =
      lastCategory !== null
        ? available.filter((cat) => cat !== lastCategory)
        : available;
    const stepOnePool: string[] =
      nonConsecutive.length > 0 ? nonConsecutive : available;

    // 2. Round-robin balance: prioritize categories with the fewest picks so far.
    let minPicked = Infinity;
    for (const cat of stepOnePool) {
      const c = pickedCount.get(cat) ?? 0;
      if (c < minPicked) minPicked = c;
    }
    const leastPickedPool: string[] = stepOnePool.filter(
      (cat) => (pickedCount.get(cat) ?? 0) === minPicked,
    );

    // 3. Within equally balanced categories, prefer fresh (non-deprioritized) items.
    const freshPool: string[] = leastPickedPool.filter((cat) => {
      const next = peek(cat);
      return next !== undefined && !deprioritizedSet.has(next.id);
    });
    const candidates: string[] =
      freshPool.length > 0 ? freshPool : leastPickedPool;

    // 4. Deterministic cursor tie-break for stable round-robin rotation.
    let bestCat: string = candidates[0];
    let bestCursorDist =
      ((bucketIndex.get(bestCat) ?? 0) - roundCursor + orderedCategories.length) %
      orderedCategories.length;

    for (let i = 1; i < candidates.length; i += 1) {
      const cat = candidates[i];
      const dist =
        ((bucketIndex.get(cat) ?? 0) - roundCursor + orderedCategories.length) %
        orderedCategories.length;
      if (dist < bestCursorDist) {
        bestCat = cat;
        bestCursorDist = dist;
      }
    }

    const nextItem = peek(bestCat);
    if (!nextItem) break;

    picked.push(nextItem);
    bucketOffsets.set(bestCat, (bucketOffsets.get(bestCat) ?? 0) + 1);
    pickedCount.set(bestCat, (pickedCount.get(bestCat) ?? 0) + 1);
    lastCategory = bestCat;
    roundCursor = ((bucketIndex.get(bestCat) ?? 0) + 1) % orderedCategories.length;
  }

  return picked;
}

export interface CuratedEasyShelfOptions<
  T extends Pick<PublicDrawingCard, "id" | "category" | "difficulty">,
> {
  easyDrawings: readonly T[];
  starterDrawingIds?: readonly string[];
  heroDrawingId?: string | null;
  categoryThumbnailIds?: Iterable<string>;
  deprioritizedIds?: Iterable<string>;
  categoryOrder?: readonly string[];
  seed?: number | string;
  limit?: number;
  firstRowSize?: number;
}

/**
 * Selects a deterministic, duplicate-free, category-balanced shelf of easy
 * drawings (up to `limit`, default 12). Prioritizes fresh drawings not shown
 * in the hero or category thumbnails while spreading categories evenly across
 * all rows with zero consecutive repeats whenever alternatives exist.
 */
export function selectCuratedEasyShelf<
  T extends Pick<PublicDrawingCard, "id" | "category" | "difficulty">,
>({
  easyDrawings,
  starterDrawingIds = [],
  heroDrawingId = null,
  categoryThumbnailIds = [],
  deprioritizedIds = [],
  categoryOrder = [],
  seed = 0,
  limit = EASY_SHELF_LIMIT,
}: CuratedEasyShelfOptions<T>): T[] {
  const eligible = dedupeById(
    easyDrawings.filter((drawing) => drawing.difficulty === "easy"),
  );
  if (eligible.length === 0 || limit <= 0) return [];

  const deprioritized = new Set<string>(categoryThumbnailIds);
  for (const id of deprioritizedIds) deprioritized.add(id);
  if (heroDrawingId) deprioritized.add(heroDrawingId);

  return selectCategoryBalancedDrawings({
    items: eligible,
    limit,
    preferredIds: starterDrawingIds,
    deprioritizedIds: deprioritized,
    categoryOrder,
    seed,
  });
}

export interface CollectionWithCovers<T> {
  collection: Collection;
  coverDrawings: T[];
  memberDrawings: T[];
}

export interface DistinctCollectionCoversOptions {
  categoryOrder?: readonly string[];
  deprioritizedIds?: Iterable<string>;
  seed?: number | string;
}

/**
 * Resolves collection membership and assigns distinct, category-balanced
 * representative cover drawings across sibling featured collections in display
 * order whenever inventory permits. Never repeats a cover inside the same
 * collection and avoids consecutive same-category covers.
 */
export function assignDistinctCollectionCovers<
  T extends Pick<PublicDrawingCard, "id" | "category" | "collections">,
>(
  collections: readonly Collection[],
  visibleDrawings: readonly T[],
  maxCovers = 3,
  options: DistinctCollectionCoversOptions = {},
): CollectionWithCovers<T>[] {
  const usedAcrossCollections = new Set<string>();
  const globalDeprioritized = new Set<string>(options.deprioritizedIds ?? []);

  return collections.map((collection, colIndex) => {
    const { coverDrawings: configuredCovers, memberDrawings } =
      resolveVisibleCollectionMembers(collection, visibleDrawings);

    // Deprioritize covers already used on earlier collection cards first,
    // plus items already shown elsewhere on the homepage (e.g. hero/Easy shelf).
    const deprioritized = new Set<string>(usedAcrossCollections);
    for (const id of globalDeprioritized) deprioritized.add(id);

    const balancedMembers = selectCategoryBalancedDrawings({
      items: memberDrawings,
      limit: memberDrawings.length,
      preferredIds: configuredCovers.map((d) => d.id),
      deprioritizedIds: deprioritized,
      categoryOrder: options.categoryOrder,
      seed:
        options.seed !== undefined
          ? `${options.seed}:${colIndex}`
          : undefined,
    });

    // Cover selection strictly avoids repeating sibling collection covers
    // before falling back to configured/global-deprioritized members.
    const chosen: T[] = [];
    const chosenIds = new Set<string>();
    const pickFrom = (pool: readonly T[]) => {
      for (const item of pool) {
        if (chosen.length >= maxCovers) break;
        if (chosenIds.has(item.id)) continue;
        chosenIds.add(item.id);
        chosen.push(item);
      }
    };

    const unusedBySiblings = balancedMembers.filter(
      (d) => !usedAcrossCollections.has(d.id),
    );
    const chosenUnused = selectCategoryBalancedDrawings({
      items: unusedBySiblings,
      limit: maxCovers,
      preferredIds: configuredCovers.map((d) => d.id),
      deprioritizedIds: globalDeprioritized,
      categoryOrder: options.categoryOrder,
      seed:
        options.seed !== undefined
          ? `${options.seed}:${colIndex}`
          : undefined,
    });
    pickFrom(chosenUnused);
    pickFrom(balancedMembers);

    for (const item of chosen) {
      usedAcrossCollections.add(item.id);
    }

    return {
      collection,
      coverDrawings: chosen,
      memberDrawings: balancedMembers,
    };
  });
}
