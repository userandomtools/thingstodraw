import collectionsRaw from "@/data/collections.json";
import { collectionListSchema } from "@/schemas/collection.schema";
import type { Collection, Drawing } from "@/types/content";
import {
  getAllDrawings,
  getDrawingById,
  isDraftPreviewAllowed,
} from "./drawings";

function loadValidatedCollections(): readonly Collection[] {
  const parsed = collectionListSchema.parse(collectionsRaw);
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();

  for (const collection of parsed) {
    if (seenIds.has(collection.id)) {
      throw new Error(`Duplicate collection id "${collection.id}"`);
    }
    if (seenSlugs.has(collection.slug)) {
      throw new Error(`Duplicate collection slug "${collection.slug}"`);
    }
    seenIds.add(collection.id);
    seenSlugs.add(collection.slug);
  }

  return parsed;
}

const ALL_COLLECTIONS: readonly Collection[] = loadValidatedCollections();
const COLLECTIONS_BY_ID = new Map(ALL_COLLECTIONS.map((c) => [c.id, c]));
const COLLECTIONS_BY_SLUG = new Map(ALL_COLLECTIONS.map((c) => [c.slug, c]));

function resolveIncludeDrafts(requested?: boolean): boolean {
  if (!requested) return false;
  return isDraftPreviewAllowed();
}

export function getAllCollections(): readonly Collection[] {
  return ALL_COLLECTIONS;
}

export function getPublishedCollections(): Collection[] {
  return ALL_COLLECTIONS.filter(
    (collection) => collection.status === "published",
  );
}

/**
 * Returns published collections when available, falling back to validated
 * draft collections during pre-launch homepage review builds.
 */
export function getHomepageSeedCollections(): readonly Collection[] {
  const published = getPublishedCollections();
  if (published.length > 0) return published;
  return ALL_COLLECTIONS;
}

export function getIndexableCollections(): Collection[] {
  return ALL_COLLECTIONS.filter(
    (collection) => collection.indexable && collection.status === "published",
  );
}

export function getCollectionById(
  id: string,
  options: { includeDrafts?: boolean } = {},
): Collection | undefined {
  const collection = COLLECTIONS_BY_ID.get(id);
  if (!collection) return undefined;
  const allowDrafts = resolveIncludeDrafts(options.includeDrafts);
  return collection.status === "published" || allowDrafts
    ? collection
    : undefined;
}

export function getCollectionBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {},
): Collection | undefined {
  const collection = COLLECTIONS_BY_SLUG.get(slug);
  if (!collection) return undefined;
  const allowDrafts = resolveIncludeDrafts(options.includeDrafts);
  return collection.status === "published" || allowDrafts
    ? collection
    : undefined;
}

function matchesCollectionFilters(
  drawing: Drawing,
  collection: Collection,
): boolean {
  const { category, difficulty, styles, moods, tags, maxMinutes } =
    collection.filters;

  if (category && !category.includes(drawing.category)) return false;
  if (difficulty && !difficulty.includes(drawing.difficulty)) return false;
  if (styles && !styles.some((s) => drawing.styles.includes(s))) return false;
  if (moods && !moods.some((m) => drawing.moods.includes(m))) return false;
  if (tags && !tags.some((t) => drawing.tags.includes(t))) return false;
  if (maxMinutes !== undefined && drawing.estimatedMinutes > maxMinutes) {
    return false;
  }

  return true;
}

/**
 * Resolves unique drawings for a collection: curated records appear first in
 * editorial order, followed by drawings tagged into the collection or matching
 * its filter definition. Drafts are returned only in development.
 */
export function getCollectionDrawings(
  collection: Collection,
  options: { includeDrafts?: boolean } = {},
): Drawing[] {
  const allowDrafts = resolveIncludeDrafts(options.includeDrafts);
  const seen = new Set<string>();
  const resolved: Drawing[] = [];

  const pushIfEligible = (drawing: Drawing | undefined) => {
    if (!drawing || seen.has(drawing.id)) return;
    if (!allowDrafts && drawing.status !== "published") return;
    seen.add(drawing.id);
    resolved.push(drawing);
  };

  for (const id of collection.curatedDrawingIds) {
    pushIfEligible(getDrawingById(id, { includeDrafts: allowDrafts }));
  }

  for (const drawing of getAllDrawings()) {
    if (
      drawing.collections.includes(collection.id) ||
      matchesCollectionFilters(drawing, collection)
    ) {
      pushIfEligible(drawing);
    }
  }

  return resolved;
}

export function getCollectionCoverDrawings(
  collection: Collection,
  options: { includeDrafts?: boolean } = {},
): Drawing[] {
  const allowDrafts = resolveIncludeDrafts(options.includeDrafts);

  return collection.coverDrawingIds
    .map((id) => getDrawingById(id, { includeDrafts: allowDrafts }))
    .filter((item): item is Drawing => Boolean(item));
}
