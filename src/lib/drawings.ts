import animalsRaw from "@/data/drawings/animals.json";
import fantasyRaw from "@/data/drawings/fantasy.json";
import foodRaw from "@/data/drawings/food.json";
import natureRaw from "@/data/drawings/nature.json";
import objectsRaw from "@/data/drawings/objects.json";
import spaceRaw from "@/data/drawings/space.json";
import { drawingListSchema } from "@/schemas/drawing.schema";
import type {
  CatalogIndexEntry,
  CategoryId,
  Drawing,
  DrawingQueryOptions,
  PublicDrawingCard,
  PublicDrawingDetail,
} from "@/types/content";
import { isPreviewMode, resolveContentMode, type ContentMode } from "./content-mode";

const CATEGORY_FILES: Record<CategoryId, unknown> = {
  animals: animalsRaw,
  food: foodRaw,
  nature: natureRaw,
  objects: objectsRaw,
  fantasy: fantasyRaw,
  space: spaceRaw,
};

function loadValidatedDrawings(): readonly Drawing[] {
  const seenIds = new Set<string>();
  const seenSlugs = new Set<string>();
  const combined: Drawing[] = [];

  for (const [categoryKey, rawData] of Object.entries(CATEGORY_FILES) as [
    CategoryId,
    unknown,
  ][]) {
    const parsed = drawingListSchema.parse(rawData);

    for (const drawing of parsed) {
      if (drawing.category !== categoryKey) {
        throw new Error(
          `Drawing "${drawing.id}" is stored in ${categoryKey}.json but has category "${drawing.category}"`,
        );
      }
      if (seenIds.has(drawing.id)) {
        throw new Error(`Duplicate drawing id "${drawing.id}"`);
      }
      if (seenSlugs.has(drawing.slug)) {
        throw new Error(`Duplicate drawing slug "${drawing.slug}"`);
      }
      seenIds.add(drawing.id);
      seenSlugs.add(drawing.slug);
      combined.push(drawing);
    }
  }

  return combined.sort(
    (a, b) => a.editorialOrder - b.editorialOrder || a.title.localeCompare(b.title),
  );
}

const ALL_DRAWINGS: readonly Drawing[] = loadValidatedDrawings();
const DRAWINGS_BY_ID = new Map(ALL_DRAWINGS.map((d) => [d.id, d]));
const DRAWINGS_BY_SLUG = new Map(ALL_DRAWINGS.map((d) => [d.slug, d]));

/**
 * Draft previews are restricted to explicit private preview mode so
 * unapproved records never ship in public production builds.
 */
export function isDraftPreviewAllowed(mode?: ContentMode): boolean {
  return isPreviewMode(mode);
}

function resolveIncludeDrafts(requested?: boolean, mode?: ContentMode): boolean {
  if (!requested) return false;
  return isPreviewMode(mode);
}

function isDrawingEligibleForMode(drawing: Drawing, mode: ContentMode): boolean {
  if (drawing.status === "published") return true;
  if (mode === "preview") return drawing.review.illustrationApproved;
  return false;
}

function isDrawingVisible(drawing: Drawing, includeDrafts: boolean): boolean {
  return drawing.status === "published" || includeDrafts;
}

function sortDrawings(records: Drawing[]): Drawing[] {
  return records.sort(
    (a, b) => a.editorialOrder - b.editorialOrder || a.title.localeCompare(b.title),
  );
}

/**
 * Pure selector used by both runtime loaders and isolated fixture tests.
 * Deduplicates by ID (preferring published over non-published on collision).
 *
 * - `"public"`: strictly `status === "published"`
 * - `"preview"`: `status === "published"` OR `review.illustrationApproved`
 */
export function selectVisibleDrawings(
  records: readonly Drawing[],
  mode: ContentMode = resolveContentMode(),
): Drawing[] {
  const byId = new Map<string, Drawing>();

  for (const drawing of records) {
    if (!isDrawingEligibleForMode(drawing, mode)) continue;
    const existing = byId.get(drawing.id);
    if (!existing || (existing.status !== "published" && drawing.status === "published")) {
      byId.set(drawing.id, drawing);
    }
  }

  return sortDrawings(Array.from(byId.values()));
}

/**
 * Returns drawings eligible for the active content mode (`preview` or `public`).
 * Publishing one record never removes illustration-approved preview records
 * in preview mode, and drafts never appear in public mode.
 */
export function getVisibleDrawings(
  mode: ContentMode = resolveContentMode(),
): Drawing[] {
  return selectVisibleDrawings(ALL_DRAWINGS, mode);
}

/**
 * Returns every validated drawing record for server-side tooling, validation,
 * and explicit development checks. Prefer `getVisibleDrawings()` or
 * `getPublishedDrawings()` for rendered routes.
 */
export function getAllDrawings(): readonly Drawing[] {
  return ALL_DRAWINGS;
}

export function getPublishedDrawings(): Drawing[] {
  return selectVisibleDrawings(ALL_DRAWINGS, "public");
}

/**
 * Backward-compatible alias delegating to `getVisibleDrawings(mode)`.
 * Never shrinks preview inventory when a single drawing is published.
 */
export function getHomepageSeedDrawings(
  mode: ContentMode = resolveContentMode(),
): Drawing[] {
  return getVisibleDrawings(mode);
}

/**
 * Resolves the first available preferred drawing ID, falling back to the
 * first visible drawing or `""` when inventory is empty.
 */
export function resolveDefaultDrawingId(
  drawings: readonly Pick<Drawing, "id">[],
  preferredIds: readonly string[],
): string {
  const available = new Set(drawings.map((d) => d.id));
  for (const id of preferredIds) {
    if (available.has(id)) return id;
  }
  return drawings[0]?.id ?? "";
}

export function isDrawingPublishable(drawing: Drawing): boolean {
  return (
    drawing.review.illustrationApproved &&
    drawing.review.instructionsApproved &&
    drawing.review.difficultyVerified &&
    drawing.review.timeVerified
  );
}

export function getDrawingById(
  id: string,
  options: { includeDrafts?: boolean } = {},
): Drawing | undefined {
  const drawing = DRAWINGS_BY_ID.get(id);
  if (!drawing) return undefined;
  return isDrawingVisible(drawing, resolveIncludeDrafts(options.includeDrafts))
    ? drawing
    : undefined;
}

export function getDrawingBySlug(
  slug: string,
  options: { includeDrafts?: boolean } = {},
): Drawing | undefined {
  const drawing = DRAWINGS_BY_SLUG.get(slug);
  if (!drawing) return undefined;
  return isDrawingVisible(drawing, resolveIncludeDrafts(options.includeDrafts))
    ? drawing
    : undefined;
}

/**
 * Reusable filtering utility across category, collection, difficulty, style,
 * mood, tag, maximum estimated drawing time, featured flag, and search text.
 * Draft records are only returned in development when `includeDrafts: true`.
 */
export function filterDrawings(options: DrawingQueryOptions = {}): Drawing[] {
  const {
    category,
    collection,
    difficulty,
    style,
    mood,
    tag,
    maxMinutes,
    featuredOnly = false,
    includeDrafts = false,
    requireVerifiedTime,
    search,
  } = options;

  const allowDrafts = resolveIncludeDrafts(includeDrafts);
  const enforceVerifiedTime = requireVerifiedTime ?? !allowDrafts;
  const normalizedQuery = search?.trim().toLowerCase();

  return ALL_DRAWINGS.filter((drawing) => {
    if (!isDrawingVisible(drawing, allowDrafts)) return false;
    if (featuredOnly && !drawing.featured) return false;
    if (category && drawing.category !== category) return false;
    if (collection && !drawing.collections.includes(collection)) return false;
    if (difficulty && drawing.difficulty !== difficulty) return false;
    if (style && !drawing.styles.includes(style)) return false;
    if (mood && !drawing.moods.includes(mood)) return false;
    if (tag && !drawing.tags.includes(tag)) return false;
    if (maxMinutes !== undefined) {
      if (enforceVerifiedTime && !drawing.review.timeVerified) return false;
      if (drawing.estimatedMinutes > maxMinutes) return false;
    }

    if (normalizedQuery) {
      const haystack = [
        drawing.title,
        drawing.shortTitle,
        drawing.description,
        ...drawing.tags,
        ...drawing.aliases,
      ]
        .join(" ")
        .toLowerCase();

      if (!haystack.includes(normalizedQuery)) return false;
    }

    return true;
  });
}

export function getDrawingsByCategory(
  category: CategoryId,
  options: Omit<DrawingQueryOptions, "category"> = {},
): Drawing[] {
  return filterDrawings({ ...options, category });
}

export function getDrawingsByCollection(
  collectionId: string,
  options: Omit<DrawingQueryOptions, "collection"> = {},
): Drawing[] {
  return filterDrawings({ ...options, collection: collectionId });
}

export function getFeaturedDrawings(
  options: Omit<DrawingQueryOptions, "featuredOnly"> = {},
): Drawing[] {
  return filterDrawings({ ...options, featuredOnly: true });
}

export function getRelatedDrawings(
  drawing: Drawing,
  options: { includeDrafts?: boolean } = {},
): Drawing[] {
  const allowDrafts = resolveIncludeDrafts(options.includeDrafts);

  return drawing.relatedDrawingIds
    .map((id) => DRAWINGS_BY_ID.get(id))
    .filter((item): item is Drawing => {
      if (!item) return false;
      return isDrawingVisible(item, allowDrafts);
    });
}

export {
  selectRelatedDrawingIds,
  type RelatableDrawing,
} from "./related-drawings";

/**
 * Selects a random drawing from the matching pool while optionally avoiding
 * repeating the immediately previous result.
 */
export function getRandomDrawing(
  options: DrawingQueryOptions = {},
  excludeId?: string,
  rng: () => number = Math.random,
): Drawing | undefined {
  const pool = filterDrawings(options);
  if (pool.length === 0) return undefined;

  const candidates =
    excludeId && pool.length > 1
      ? pool.filter((drawing) => drawing.id !== excludeId)
      : pool;

  const index = Math.floor(rng() * candidates.length);
  return candidates[Math.min(index, candidates.length - 1)];
}

/**
 * Projects a drawing record into the compact selection index entry used by
 * client-side generators, search, saved-ID validation, and dialog lookups.
 * Deliberately excludes descriptions, tips, instructions, variations,
 * challenges, related IDs, image metadata, and internal review fields.
 */
export function toCatalogIndexEntry(
  drawing: Drawing,
  visibleCollectionIds?: ReadonlySet<string>,
): CatalogIndexEntry {
  return {
    id: drawing.id,
    title: drawing.title,
    shortTitle: drawing.shortTitle,
    category: drawing.category,
    collections: visibleCollectionIds
      ? drawing.collections.filter((id) => visibleCollectionIds.has(id))
      : [...drawing.collections],
    difficulty: drawing.difficulty,
    estimatedMinutes: drawing.estimatedMinutes,
    verifiedMinutes: drawing.review.timeVerified
      ? drawing.estimatedMinutes
      : null,
    styles: [...drawing.styles],
    moods: [...drawing.moods],
    tags: [...drawing.tags],
    aliases: [...drawing.aliases],
  };
}

export function toCatalogIndexEntries(
  drawings: readonly Drawing[],
  visibleCollectionIds?: ReadonlySet<string>,
): CatalogIndexEntry[] {
  return drawings.map((drawing) =>
    toCatalogIndexEntry(drawing, visibleCollectionIds),
  );
}

/**
 * Projects a drawing record into a lightweight client-safe card payload,
 * stripping internal editorial, review, and asset-source metadata. When
 * `visibleCollectionIds` is supplied, unpublished collection IDs are stripped.
 */
export function toPublicDrawingCard(
  drawing: Drawing,
  visibleCollectionIds?: ReadonlySet<string>,
): PublicDrawingCard {
  return {
    id: drawing.id,
    slug: drawing.slug,
    title: drawing.title,
    shortTitle: drawing.shortTitle,
    description: drawing.description,
    category: drawing.category,
    collections: visibleCollectionIds
      ? drawing.collections.filter((id) => visibleCollectionIds.has(id))
      : [...drawing.collections],
    difficulty: drawing.difficulty,
    estimatedMinutes: drawing.estimatedMinutes,
    verifiedMinutes: drawing.review.timeVerified
      ? drawing.estimatedMinutes
      : null,
    styles: [...drawing.styles],
    moods: [...drawing.moods],
    tags: [...drawing.tags],
    image: drawing.image,
    startingTip: drawing.startingTip,
    featured: drawing.featured,
  };
}

export function toPublicDrawingCards(
  drawings: readonly Drawing[],
  visibleCollectionIds?: ReadonlySet<string>,
): PublicDrawingCard[] {
  return drawings.map((drawing) =>
    toPublicDrawingCard(drawing, visibleCollectionIds),
  );
}

/**
 * Projects a drawing record into a client-safe detail payload without internal
 * editorial workflow metadata (`status`, `review`, `assetSource`, `editorialOrder`).
 * When `visibleDrawingIds` / `visibleCollectionIds` are supplied, references to
 * non-visible records are filtered out so draft IDs never leak to clients.
 */
export function toPublicDrawingDetail(
  drawing: Drawing,
  options: {
    visibleDrawingIds?: ReadonlySet<string>;
    visibleCollectionIds?: ReadonlySet<string>;
  } = {},
): PublicDrawingDetail {
  const { visibleDrawingIds, visibleCollectionIds } = options;

  return {
    ...toPublicDrawingCard(drawing, visibleCollectionIds),
    aliases: [...drawing.aliases],
    startingShapes: [...drawing.startingShapes],
    outlineImage: drawing.outlineImage,
    instructions: drawing.instructions.map((step) => ({ ...step })),
    variations: [...drawing.variations],
    challenge: drawing.challenge,
    relatedDrawingIds: visibleDrawingIds
      ? drawing.relatedDrawingIds.filter((id) => visibleDrawingIds.has(id))
      : [...drawing.relatedDrawingIds],
    guideSlug: drawing.guideSlug,
  };
}

/**
 * Batch projection that automatically constrains `relatedDrawingIds` to the
 * provided visible drawing list and `collections` to `visibleCollectionIds`.
 */
export function toPublicDrawingDetails(
  drawings: readonly Drawing[],
  visibleCollectionIds?: ReadonlySet<string>,
): PublicDrawingDetail[] {
  const visibleDrawingIds = new Set(drawings.map((d) => d.id));
  return drawings.map((drawing) =>
    toPublicDrawingDetail(drawing, {
      visibleDrawingIds,
      visibleCollectionIds,
    }),
  );
}
