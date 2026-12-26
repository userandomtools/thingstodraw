import collectionsRaw from "@/data/collections.json";
import { collectionListSchema } from "@/schemas/collection.schema";
import type { Collection, Drawing } from "@/types/content";
import {
  isPreviewMode,
  resolveContentMode,
  type ContentMode,
} from "./content-mode";
import {
  getAllDrawings,
  selectVisibleDrawings,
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

function resolveIncludeDrafts(requested?: boolean, mode?: ContentMode): boolean {
  if (!requested) return false;
  return isPreviewMode(mode);
}

/**
 * Pure selector used by runtime loaders and isolated fixture tests.
 * Deduplicates by ID (preferring published over draft on collision).
 *
 * - `"public"`: strictly `status === "published"`
 * - `"preview"`: published plus draft collections
 */
export function selectVisibleCollections(
  records: readonly Collection[],
  mode: ContentMode = resolveContentMode(),
): Collection[] {
  const byId = new Map<string, Collection>();

  for (const collection of records) {
    if (mode === "public" && collection.status !== "published") continue;
    const existing = byId.get(collection.id);
    if (
      !existing ||
      (existing.status !== "published" && collection.status === "published")
    ) {
      byId.set(collection.id, collection);
    }
  }

  return Array.from(byId.values());
}

/**
 * Returns collections eligible for the active content mode (`preview` or `public`).
 * Publishing one collection never removes draft collections from preview mode.
 */
export function getVisibleCollections(
  mode: ContentMode = resolveContentMode(),
): Collection[] {
  return selectVisibleCollections(ALL_COLLECTIONS, mode);
}

export function getAllCollections(): readonly Collection[] {
  return ALL_COLLECTIONS;
}

export function getPublishedCollections(): Collection[] {
  return selectVisibleCollections(ALL_COLLECTIONS, "public");
}

/**
 * Backward-compatible alias delegating to `getVisibleCollections(mode)`.
 */
export function getHomepageSeedCollections(
  mode: ContentMode = resolveContentMode(),
): readonly Collection[] {
  return getVisibleCollections(mode);
}

/**
 * Resolves deduplicated member and cover drawings for a collection strictly
 * from `drawing.collections`, using `curatedDrawingIds` as ordered pins only.
 * Pins/covers that do not belong to `collection.id` are ignored, and cover
 * collages fall back to visible member drawings when configured covers are
 * unpublished.
 */
export function resolveVisibleCollectionMembers<
  T extends Pick<Drawing, "id" | "collections">,
>(
  collection: Collection,
  visibleDrawings: readonly T[],
): { coverDrawings: T[]; memberDrawings: T[] } {
  const memberById = new Map<string, T>();
  for (const item of visibleDrawings) {
    if (item.collections.includes(collection.id) && !memberById.has(item.id)) {
      memberById.set(item.id, item);
    }
  }

  const seen = new Set<string>();
  const memberDrawings: T[] = [];
  const addMember = (item: T | undefined) => {
    if (!item || seen.has(item.id)) return;
    seen.add(item.id);
    memberDrawings.push(item);
  };

  // Ordered pins first (only if they are members of this collection)
  for (const id of collection.curatedDrawingIds) {
    addMember(memberById.get(id));
  }
  // Remaining members in catalog order
  for (const item of memberById.values()) {
    addMember(item);
  }

  const configuredCovers = collection.coverDrawingIds
    .map((id) => memberById.get(id))
    .filter((item): item is T => Boolean(item));

  const coverDrawings =
    configuredCovers.length > 0 ? configuredCovers : memberDrawings.slice(0, 3);

  return { coverDrawings, memberDrawings };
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

/**
 * Resolves unique drawings for a collection strictly from `drawing.collections`,
 * with `curatedDrawingIds` defining ordered pins first. Draft/preview gating
 * uses the shared content mode selector.
 */
export function getCollectionDrawings(
  collection: Collection,
  options: { includeDrafts?: boolean; mode?: ContentMode } = {},
): Drawing[] {
  const effectiveMode: ContentMode =
    options.mode ??
    (options.includeDrafts !== undefined
      ? resolveIncludeDrafts(options.includeDrafts)
        ? "preview"
        : "public"
      : resolveContentMode());
  const visibleDrawings = selectVisibleDrawings(getAllDrawings(), effectiveMode);
  return resolveVisibleCollectionMembers(collection, visibleDrawings).memberDrawings;
}

export function getCollectionCoverDrawings(
  collection: Collection,
  options: { includeDrafts?: boolean; mode?: ContentMode } = {},
): Drawing[] {
  const effectiveMode: ContentMode =
    options.mode ??
    (options.includeDrafts !== undefined
      ? resolveIncludeDrafts(options.includeDrafts)
        ? "preview"
        : "public"
      : resolveContentMode());
  const visibleDrawings = selectVisibleDrawings(getAllDrawings(), effectiveMode);
  const memberById = new Map<string, Drawing>();
  for (const drawing of visibleDrawings) {
    if (drawing.collections.includes(collection.id)) {
      memberById.set(drawing.id, drawing);
    }
  }

  return collection.coverDrawingIds
    .map((id) => memberById.get(id))
    .filter((item): item is Drawing => Boolean(item));
}
