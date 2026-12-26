import type { ContentMode } from "./content-mode";
import {
  getRouteDefinition,
  isRouteLinkEnabled,
  ROUTE_REGISTRY,
  type RouteDefinition,
  type RouteId,
} from "./route-registry";

export interface GuideRegistryEntry {
  /** Stable guide ID referenced by `drawing.guideSlug`. */
  id: string;
  /** Canonical route ID owned in `route-registry.ts`. One route per lesson. */
  routeId: RouteId;
  title: string;
  /** Drawing IDs whose exact subject is taught step-by-step on this page. */
  subjectDrawingIds: readonly string[];
  /** CTA label when the drawing matches the exact taught subject. */
  exactCtaLabel: string;
}

export interface ResolvedGuideLink {
  href: string;
  label: string;
  relation: "exact" | "technique";
  guideId: string;
}

/**
 * Single verified registry mapping stable guide IDs to actual canonical
 * routes. Prevents speculative `/guides/[slug]` dead links (for example,
 * the strawberry lesson lives at `/how-to-draw-cute-things`, not
 * `/guides/how-to-draw-cute-things`). Future `/guides/...` pages simply
 * register their real `RouteId` here once built.
 */
export const GUIDE_REGISTRY: readonly GuideRegistryEntry[] = [
  {
    id: "how-to-draw-cute-things",
    routeId: "how-to-draw-cute-things",
    title: "How to Draw Cute Things",
    subjectDrawingIds: ["smiling-strawberry"],
    exactCtaLabel: "Read the strawberry step-by-step guide",
  },
  {
    id: "how-to-draw-a-moon",
    routeId: "how-to-draw-a-moon",
    title: "How to Draw a Moon",
    subjectDrawingIds: ["crescent-moon", "cratered-full-moon"],
    exactCtaLabel: "Read the moon step-by-step guide",
  },
  {
    id: "how-to-draw-a-star",
    routeId: "how-to-draw-a-star",
    title: "How to Draw a Star",
    subjectDrawingIds: ["five-point-star", "small-constellation"],
    exactCtaLabel: "Read the star step-by-step guide",
  },
  {
    id: "drawing-with-basic-shapes",
    routeId: "drawing-with-shapes",
    title: "Drawing With Basic Shapes",
    subjectDrawingIds: ["sleepy-tabby-cat", "paper-airplane", "spotted-mushroom"],
    exactCtaLabel: "Open the basic shapes guide",
  },
] as const;

const GUIDES_BY_ID = new Map(GUIDE_REGISTRY.map((entry) => [entry.id, entry]));

export function getGuideEntry(
  guideId: string,
  registry: readonly GuideRegistryEntry[] = GUIDE_REGISTRY,
): GuideRegistryEntry | undefined {
  if (registry === GUIDE_REGISTRY) return GUIDES_BY_ID.get(guideId);
  return registry.find((entry) => entry.id === guideId);
}

/**
 * Resolves a verified canonical guide link for a drawing reference dialog.
 * Returns `null` when the guide ID is null, unknown, or not enabled for the
 * active content mode. Never synthesizes fallback `/guides/[slug]` URLs.
 */
export function resolveGuideLink(
  guideSlug: string | null | undefined,
  drawingId: string,
  mode: ContentMode,
  options: {
    guideRegistry?: readonly GuideRegistryEntry[];
    routeRegistry?: readonly RouteDefinition[];
  } = {},
): ResolvedGuideLink | null {
  if (!guideSlug) return null;
  const entry = getGuideEntry(guideSlug, options.guideRegistry);
  if (!entry) return null;

  const route = getRouteDefinition(
    entry.routeId,
    options.routeRegistry ?? ROUTE_REGISTRY,
  );
  if (!isRouteLinkEnabled(route, mode)) return null;

  const isExact = entry.subjectDrawingIds.includes(drawingId);
  return {
    href: route.path,
    label: isExact ? entry.exactCtaLabel : `Related technique: ${entry.title}`,
    relation: isExact ? "exact" : "technique",
    guideId: entry.id,
  };
}
