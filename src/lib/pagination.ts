import type { Metadata } from "next";
import type { ContentMode } from "./content-mode";
import { buildRouteRobots, SITE_ORIGIN } from "./route-registry";
import type { Category, CategoryId } from "@/types/content";

export const HUB_PAGE_SIZE = 24;

export interface OrderedItem {
  id: string;
  editorialOrder?: number;
}

/**
 * Stable locale-independent sort by ascending `editorialOrder`, breaking ties
 * by ascending ASCII `id` so unfiltered hub pages never drift, gap, or repeat.
 */
export function sortByEditorialOrder<T extends OrderedItem>(
  items: readonly T[],
): T[] {
  return [...items].sort((a, b) => {
    const orderA =
      typeof a.editorialOrder === "number" && Number.isFinite(a.editorialOrder)
        ? a.editorialOrder
        : Number.MAX_SAFE_INTEGER;
    const orderB =
      typeof b.editorialOrder === "number" && Number.isFinite(b.editorialOrder)
        ? b.editorialOrder
        : Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    if (a.id < b.id) return -1;
    if (a.id > b.id) return 1;
    return 0;
  });
}

/**
 * Strictly parses a canonical positive integer route segment (`"2"`, `"10"`).
 * Rejects `"0"`, negative numbers, leading zeros (`"01"`), decimals, and junk.
 */
export function parsePageParam(raw: string | number | undefined): number | null {
  if (typeof raw === "number") {
    return Number.isInteger(raw) && raw >= 1 ? raw : null;
  }
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!/^[1-9]\d*$/.test(trimmed)) return null;
  const num = Number.parseInt(trimmed, 10);
  return Number.isSafeInteger(num) && num >= 1 ? num : null;
}

export function normalizeBasePath(basePath: string): string {
  const withLead = basePath.startsWith("/") ? basePath : `/${basePath}`;
  if (withLead === "/") return "/";
  return withLead.replace(/\/+$/, "");
}

export function getPageHref(basePath: string, page: number): string {
  const clean = normalizeBasePath(basePath);
  if (page <= 1) return clean;
  return clean === "/" ? `/page/${page}` : `${clean}/page/${page}`;
}

export type PaginationWindowItem =
  | { kind: "page"; page: number; href: string; current: boolean }
  | { kind: "ellipsis"; key: string };

/**
 * Produces a compact mobile-safe page link window (always includes page 1,
 * current ±1, and the final page, with ellipses for skipped ranges).
 */
export function buildPaginationWindow(
  currentPage: number,
  totalPages: number,
  basePath: string,
): PaginationWindowItem[] {
  if (totalPages <= 1) return [];
  const wanted = new Set<number>([1, totalPages]);
  for (let p = currentPage - 1; p <= currentPage + 1; p += 1) {
    if (p >= 1 && p <= totalPages) wanted.add(p);
  }
  const sorted = [...wanted].sort((a, b) => a - b);
  const out: PaginationWindowItem[] = [];
  for (let i = 0; i < sorted.length; i += 1) {
    const page = sorted[i];
    const prev = sorted[i - 1];
    if (prev !== undefined && page - prev > 1) {
      if (page - prev === 2) {
        const mid = prev + 1;
        out.push({
          kind: "page",
          page: mid,
          href: getPageHref(basePath, mid),
          current: mid === currentPage,
        });
      } else {
        out.push({ kind: "ellipsis", key: `gap-${prev}-${page}` });
      }
    }
    out.push({
      kind: "page",
      page,
      href: getPageHref(basePath, page),
      current: page === currentPage,
    });
  }
  return out;
}

export interface PaginatedResultOk<T> {
  status: "ok";
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  items: T[];
  prevHref: string | null;
  nextHref: string | null;
  pageLinks: PaginationWindowItem[];
}

export type PaginatedResult<T> =
  | PaginatedResultOk<T>
  | { status: "redirect"; redirectTo: string }
  | { status: "invalid" };

export interface ResolvePaginatedOptions {
  basePath: string;
  pageSize?: number;
  /**
   * True when invoked from a `/page/[n]` segment. Ensures `/page/1` returns a
   * redirect decision back to `basePath` to avoid duplicate URLs.
   */
  isPagedSegment?: boolean;
}

/**
 * Pure pagination resolver shared by subject hubs and large intent collections.
 * Guarantees deterministic zero-gap, zero-repeat slicing across pages.
 */
export function resolvePaginatedSlice<T extends OrderedItem>(
  rawItems: readonly T[],
  rawPage: string | number | undefined,
  options: ResolvePaginatedOptions,
): PaginatedResult<T> {
  const { basePath, pageSize = HUB_PAGE_SIZE, isPagedSegment = false } = options;
  const cleanBase = normalizeBasePath(basePath);

  if (!Number.isInteger(pageSize) || pageSize <= 0) {
    throw new Error(`Invalid pageSize: ${pageSize}`);
  }

  const page = parsePageParam(rawPage);
  if (page === null) return { status: "invalid" };

  if (isPagedSegment && page === 1) {
    return { status: "redirect", redirectTo: cleanBase };
  }

  // Deduplicate by id before stable sort so repeated references can never skew pages.
  const seen = new Set<string>();
  const unique: T[] = [];
  for (const item of rawItems) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    unique.push(item);
  }

  const ordered = sortByEditorialOrder(unique);
  const totalItems = ordered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  if (totalItems === 0 && page > 1) return { status: "invalid" };
  if (page > totalPages) return { status: "invalid" };

  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  const items = ordered.slice(startIndex, endIndex);

  return {
    status: "ok",
    page,
    pageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    items,
    prevHref: page > 1 ? getPageHref(cleanBase, page - 1) : null,
    nextHref: page < totalPages ? getPageHref(cleanBase, page + 1) : null,
    pageLinks: buildPaginationWindow(page, totalPages, cleanBase),
  };
}

/**
 * Counts unique drawings strictly by exclusive primary `category` so counts
 * across all six subjects sum to the exact unique catalog total.
 */
export function countByExclusivePrimarySubject<
  T extends { id: string; category: CategoryId },
>(
  drawings: readonly T[],
  categoryIds: readonly CategoryId[],
): { byCategory: Record<CategoryId, number>; total: number } {
  const byCategory = Object.fromEntries(
    categoryIds.map((id) => [id, 0]),
  ) as Record<CategoryId, number>;
  const seen = new Set<string>();
  let total = 0;

  for (const drawing of drawings) {
    if (seen.has(drawing.id)) continue;
    seen.add(drawing.id);
    if (drawing.category in byCategory) {
      byCategory[drawing.category] += 1;
      total += 1;
    }
  }

  return { byCategory, total };
}

export interface ResolveSubjectHubOptions<
  T extends { id: string; category: CategoryId; editorialOrder?: number },
> {
  category: Category;
  visibleDrawings: readonly T[];
  rawPage: string | number | undefined;
  isPagedSegment?: boolean;
  pageSize?: number;
  allowlist: Readonly<Partial<Record<CategoryId, string>>>;
}

export type SubjectHubResolution<T> =
  | { status: "ok"; hubPath: string; category: Category; paged: PaginatedResultOk<T> }
  | { status: "redirect"; redirectTo: string }
  | { status: "invalid" };

/**
 * Shared resolver for approved subject hubs. Enforces static allowlist ownership
 * against `category.landingPage`, never exposes empty routes, and slices 24
 * items per page deterministically.
 */
export function resolveSubjectHubData<
  T extends { id: string; category: CategoryId; editorialOrder?: number },
>({
  category,
  visibleDrawings,
  rawPage,
  isPagedSegment = false,
  pageSize = HUB_PAGE_SIZE,
  allowlist,
}: ResolveSubjectHubOptions<T>): SubjectHubResolution<T> {
  const allowedPath = allowlist[category.id];
  if (!category.enabled || !allowedPath || category.landingPage !== allowedPath) {
    return { status: "invalid" };
  }

  const subjectDrawings = visibleDrawings.filter(
    (drawing) => drawing.category === category.id,
  );
  if (subjectDrawings.length === 0) {
    return { status: "invalid" };
  }

  const paged = resolvePaginatedSlice(subjectDrawings, rawPage, {
    basePath: allowedPath,
    pageSize,
    isPagedSegment,
  });

  if (paged.status !== "ok") return paged;
  return { status: "ok", hubPath: normalizeBasePath(allowedPath), category, paged };
}

export interface ResolveCollectionHubOptions<
  T extends { id: string; collections: readonly string[]; editorialOrder?: number },
> {
  collectionId: string;
  basePath: string;
  visibleDrawings: readonly T[];
  rawPage: string | number | undefined;
  isPagedSegment?: boolean;
  pageSize?: number;
}

/**
 * Reuses the exact same pagination resolver for large intent collections.
 */
export function resolveCollectionHubData<
  T extends { id: string; collections: readonly string[]; editorialOrder?: number },
>({
  collectionId,
  basePath,
  visibleDrawings,
  rawPage,
  isPagedSegment = false,
  pageSize = HUB_PAGE_SIZE,
}: ResolveCollectionHubOptions<T>): PaginatedResult<T> {
  const members = visibleDrawings.filter((d) =>
    d.collections.includes(collectionId),
  );
  if (members.length === 0) return { status: "invalid" };

  return resolvePaginatedSlice(members, rawPage, {
    basePath,
    pageSize,
    isPagedSegment,
  });
}

export interface PagedRouteMetadataOptions {
  baseTitle: string;
  baseDescription: string;
  basePath: string;
  page: number;
  totalPages: number;
  releaseReady: boolean;
  mode: ContentMode;
  origin?: string;
}

/**
 * Produces self-canonical URLs, page-specific titles, and robots directives for
 * paginated hub pages (`/hub` and `/hub/page/[n]`).
 */
export function buildPagedRouteMetadata({
  baseTitle,
  baseDescription,
  basePath,
  page,
  totalPages,
  releaseReady,
  mode,
  origin = SITE_ORIGIN,
}: PagedRouteMetadataOptions): Pick<
  Metadata,
  "title" | "description" | "alternates" | "robots"
> {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const canonicalPath = getPageHref(basePath, page);
  const title =
    page > 1 ? `${baseTitle} – Page ${page} of ${totalPages}` : baseTitle;
  const description =
    page > 1
      ? `${baseDescription} Page ${page} of ${totalPages}.`
      : baseDescription;

  return {
    title,
    description,
    alternates: {
      canonical:
        canonicalPath === "/" ? cleanOrigin : `${cleanOrigin}${canonicalPath}`,
    },
    robots: buildRouteRobots({ releaseReady }, mode),
  };
}
