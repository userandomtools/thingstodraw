import animalsRaw from "@/data/drawings/animals.json";
import fantasyRaw from "@/data/drawings/fantasy.json";
import foodRaw from "@/data/drawings/food.json";
import natureRaw from "@/data/drawings/nature.json";
import objectsRaw from "@/data/drawings/objects.json";
import spaceRaw from "@/data/drawings/space.json";
import { drawingListSchema } from "@/schemas/drawing.schema";
import type {
  CategoryId,
  Drawing,
  DrawingQueryOptions,
  PublicDrawingCard,
  PublicDrawingDetail,
} from "@/types/content";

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
 * Draft previews are restricted to non-production environments so unapproved
 * records never ship in production pages.
 */
export function isDraftPreviewAllowed(): boolean {
  return process.env.NODE_ENV !== "production";
}

function resolveIncludeDrafts(requested?: boolean): boolean {
  if (!requested) return false;
  return isDraftPreviewAllowed();
}

function isDrawingVisible(drawing: Drawing, includeDrafts: boolean): boolean {
  return drawing.status === "published" || includeDrafts;
}

/**
 * Returns every validated drawing record for server-side tooling, validation,
 * and explicit development checks. Prefer `getPublishedDrawings()` or
 * `filterDrawings()` for rendered routes.
 */
export function getAllDrawings(): readonly Drawing[] {
  return ALL_DRAWINGS;
}

export function getPublishedDrawings(): Drawing[] {
  return ALL_DRAWINGS.filter((drawing) => drawing.status === "published");
}

/**
 * Returns published drawings when available, falling back to
 * illustration-approved seed drawings so pre-launch homepage builds remain
 * complete without altering draft editorial statuses.
 */
export function getHomepageSeedDrawings(): Drawing[] {
  const published = getPublishedDrawings();
  if (published.length > 0) return published;
  return ALL_DRAWINGS.filter((drawing) => drawing.review.illustrationApproved);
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
    search,
  } = options;

  const allowDrafts = resolveIncludeDrafts(includeDrafts);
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
    if (maxMinutes !== undefined && drawing.estimatedMinutes > maxMinutes) {
      return false;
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
 * Projects a drawing record into a lightweight client-safe card payload,
 * stripping internal editorial, review, and asset-source metadata.
 */
export function toPublicDrawingCard(drawing: Drawing): PublicDrawingCard {
  return {
    id: drawing.id,
    slug: drawing.slug,
    title: drawing.title,
    shortTitle: drawing.shortTitle,
    description: drawing.description,
    category: drawing.category,
    collections: [...drawing.collections],
    difficulty: drawing.difficulty,
    estimatedMinutes: drawing.estimatedMinutes,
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
): PublicDrawingCard[] {
  return drawings.map(toPublicDrawingCard);
}

/**
 * Projects a drawing record into a client-safe detail payload without internal
 * editorial workflow metadata (`status`, `review`, `assetSource`, `editorialOrder`).
 */
export function toPublicDrawingDetail(drawing: Drawing): PublicDrawingDetail {
  return {
    ...toPublicDrawingCard(drawing),
    aliases: [...drawing.aliases],
    startingShapes: [...drawing.startingShapes],
    outlineImage: drawing.outlineImage,
    instructions: drawing.instructions.map((step) => ({ ...step })),
    variations: [...drawing.variations],
    challenge: drawing.challenge,
    relatedDrawingIds: [...drawing.relatedDrawingIds],
    guideSlug: drawing.guideSlug,
    verifiedMinutes: drawing.review.timeVerified
      ? drawing.estimatedMinutes
      : null,
  };
}
