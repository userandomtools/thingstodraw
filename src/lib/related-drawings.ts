import type { CategoryId } from "@/types/content";

export interface RelatableDrawing {
  id: string;
  category: CategoryId;
  collections: readonly string[];
  styles: readonly string[];
  startingShapes?: readonly string[];
  relatedDrawingIds?: readonly string[];
}

/**
 * Pure, client-safe selector that resolves up to `limit` varied related
 * drawing IDs from `pool`. Honors valid explicit `source.relatedDrawingIds`
 * first, then repairs missing/short lists by scoring shared starting shapes,
 * subject/category, styles/technique, and collections while preferring variety
 * across categories.
 */
export function selectRelatedDrawingIds<T extends RelatableDrawing>(
  source: RelatableDrawing,
  pool: readonly T[],
  limit = 3,
): string[] {
  if (limit <= 0) return [];
  const byId = new Map<string, T>();
  for (const item of pool) {
    if (item.id !== source.id && !byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  const chosen: T[] = [];
  const chosenIds = new Set<string>();
  const usedCategories = new Set<CategoryId>();

  const add = (candidate: T | undefined) => {
    if (!candidate || chosen.length >= limit || chosenIds.has(candidate.id)) {
      return;
    }
    chosenIds.add(candidate.id);
    usedCategories.add(candidate.category);
    chosen.push(candidate);
  };

  // 1. Honor valid explicit related IDs that exist in the visible pool.
  for (const id of source.relatedDrawingIds ?? []) {
    add(byId.get(id));
  }
  if (chosen.length >= limit) {
    return chosen.map((d) => d.id);
  }

  // 2. Score remaining pool by shared starting shape, subject, technique, collection.
  const sourceShapes = new Set(source.startingShapes ?? []);
  const sourceStyles = new Set(source.styles);
  const sourceCollections = new Set(source.collections);

  const scored = Array.from(byId.values())
    .filter((candidate) => !chosenIds.has(candidate.id))
    .map((candidate) => {
      let score = 0;
      for (const shape of candidate.startingShapes ?? []) {
        if (sourceShapes.has(shape)) score += 3;
      }
      if (candidate.category === source.category) score += 2;
      for (const style of candidate.styles) {
        if (sourceStyles.has(style)) score += 2;
      }
      for (const col of candidate.collections) {
        if (sourceCollections.has(col)) score += 1;
      }
      return { candidate, score };
    })
    .sort(
      (a, b) =>
        b.score - a.score || a.candidate.id.localeCompare(b.candidate.id),
    );

  // Pick iteratively so varied categories win close ties.
  const remaining = [...scored];
  while (chosen.length < limit && remaining.length > 0) {
    let bestIdx = 0;
    let bestEffective = -Infinity;
    for (let i = 0; i < remaining.length; i += 1) {
      const { candidate, score } = remaining[i];
      const varietyBonus = usedCategories.has(candidate.category) ? 0 : 1.5;
      const effective = score + varietyBonus;
      if (effective > bestEffective) {
        bestEffective = effective;
        bestIdx = i;
      }
    }
    const [picked] = remaining.splice(bestIdx, 1);
    add(picked.candidate);
  }

  return chosen.map((d) => d.id);
}
