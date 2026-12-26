import categoriesRaw from "@/data/categories.json";
import { categoryListSchema } from "@/schemas/category.schema";
import type { Category, CategoryId, Drawing } from "@/types/content";
import type { ContentMode } from "./content-mode";
import { getVisibleDrawings } from "./drawings";

function loadValidatedCategories(): readonly Category[] {
  const parsed = categoryListSchema.parse(categoriesRaw);
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const category of parsed) {
    if (seenIds.has(category.id)) {
      throw new Error(`Duplicate category id "${category.id}"`);
    }
    if (seenSlugs.has(category.slug)) {
      throw new Error(`Duplicate category slug "${category.slug}"`);
    }
    seenIds.add(category.id);
    seenSlugs.add(category.slug);
  }

  return [...parsed].sort((a, b) => a.editorialOrder - b.editorialOrder);
}

const ALL_CATEGORIES: readonly Category[] = loadValidatedCategories();
const CATEGORIES_BY_ID = new Map(ALL_CATEGORIES.map((c) => [c.id, c]));
const CATEGORIES_BY_SLUG = new Map(ALL_CATEGORIES.map((c) => [c.slug, c]));

export function getAllCategories(): readonly Category[] {
  return ALL_CATEGORIES;
}

export function getEnabledCategories(): Category[] {
  return ALL_CATEGORIES.filter((category) => category.enabled);
}

export function getCategoryById(id: CategoryId | string): Category | undefined {
  return CATEGORIES_BY_ID.get(id as CategoryId);
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return CATEGORIES_BY_SLUG.get(slug);
}

export function getCategoryThumbnailDrawing(
  category: Category,
  mode?: ContentMode,
): Drawing | undefined {
  const visible = getVisibleDrawings(mode);
  return (
    visible.find((d) => d.id === category.thumbnailDrawingId) ??
    visible.find((d) => d.category === category.id)
  );
}
