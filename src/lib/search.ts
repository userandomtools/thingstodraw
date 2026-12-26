import type { CatalogIndexEntry, Category } from "@/types/content";

export type SearchableDrawing = Pick<
  CatalogIndexEntry,
  "id" | "title" | "shortTitle" | "category" | "tags" | "styles"
> & { aliases?: readonly string[] };

export interface SearchDrawingsResult {
  query: string;
  items: SearchableDrawing[];
}

function scoreDrawing(
  drawing: SearchableDrawing,
  normalized: string,
  categoryName: string,
): number {
  const title = drawing.title.toLowerCase();
  const shortTitle = drawing.shortTitle.toLowerCase();
  const category = drawing.category.toLowerCase();
  const catName = categoryName.toLowerCase();

  // 1. Exact title / shortTitle match
  if (title === normalized || shortTitle === normalized) return 100;

  // 2. Exact alias match
  const aliases =
    "aliases" in drawing && Array.isArray(drawing.aliases)
      ? (drawing.aliases as string[]).map((a) => a.toLowerCase())
      : [];
  if (aliases.some((alias) => alias === normalized)) return 90;

  // 3. Title prefix or substring match
  if (title.startsWith(normalized) || shortTitle.startsWith(normalized)) {
    return 80;
  }
  if (title.includes(normalized) || shortTitle.includes(normalized)) {
    return 70;
  }

  // 4. Partial alias match
  if (aliases.some((alias) => alias.includes(normalized))) return 60;

  // 5. Category match
  if (category === normalized || catName === normalized) return 50;
  if (category.includes(normalized) || catName.includes(normalized)) return 45;

  // 6. Tag match
  if (drawing.tags.some((tag) => tag === normalized)) return 40;
  if (drawing.tags.some((tag) => tag.includes(normalized))) return 32;

  // 7. Style match
  if (drawing.styles.some((style) => style === normalized)) return 25;
  if (drawing.styles.some((style) => style.replace(/-/g, " ").includes(normalized))) {
    return 20;
  }

  return 0;
}

/**
 * Case-insensitive drawing search prioritizing exact title, aliases, category,
 * tags, and style matches. Accepts trimmed or untrimmed queries.
 */
export function searchDrawings<T extends SearchableDrawing>(
  pool: readonly T[],
  categories: readonly Category[],
  rawQuery: string,
): T[] {
  const normalized = rawQuery.trim().toLowerCase();
  if (!normalized) return [];

  const categoryNameById = new Map(categories.map((c) => [c.id, c.name]));

  const scored: { drawing: T; score: number }[] = [];
  for (const drawing of pool) {
    const score = scoreDrawing(
      drawing,
      normalized,
      categoryNameById.get(drawing.category) ?? "",
    );
    if (score > 0) {
      scored.push({ drawing, score });
    }
  }

  return scored
    .sort((a, b) => b.score - a.score || a.drawing.title.localeCompare(b.drawing.title))
    .map((entry) => entry.drawing);
}
