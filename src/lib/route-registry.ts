import type { Metadata } from "next";
import type { Category, CategoryId } from "@/types/content";
import type { ContentMode } from "./content-mode";

export const SITE_ORIGIN = "https://thingstodrawtoday.com" as const;
export const SITE_NAME = "Things to Draw Today" as const;

/**
 * Static allowlist of approved subject hub routes (`categoryId` -> canonical
 * path). Keep empty until a subject hub route has real published inventory and
 * passes QA. JSON `category.landingPage` values outside this allowlist are ignored.
 */
export const APPROVED_SUBJECT_HUB_ALLOWLIST: Readonly<
  Partial<Record<CategoryId, string>>
> = {
  animals: "/animals-to-draw",
  objects: "/objects-to-draw",
  nature: "/nature-drawing-ideas",
  food: "/food-drawing-ideas",
  space: "/space-drawing-ideas",
  fantasy: "/fantasy-drawing-ideas",
};

/**
 * Resolves enabled subject hub links strictly from the static allowlist plus
 * `category.landingPage`. In public mode, also requires the route registry entry
 * (when registered) to be `releaseReady: true`.
 */
export function getEnabledSubjectHubRouteMap(
  categories: readonly Pick<Category, "id" | "landingPage" | "enabled">[],
  mode: ContentMode,
  allowlist: Readonly<
    Partial<Record<CategoryId, string>>
  > = APPROVED_SUBJECT_HUB_ALLOWLIST,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const category of categories) {
    if (!category.enabled || !category.landingPage) continue;
    const allowedPath = allowlist[category.id];
    if (!allowedPath || category.landingPage !== allowedPath) continue;
    const registered = getRouteByPath(allowedPath, registry);
    if (registered && !isRouteLinkEnabled(registered, mode)) continue;
    if (!registered && mode === "public") continue;
    map[category.id] = allowedPath;
  }
  return map;
}

export type RouteKind = "core" | "tool" | "collection" | "guide" | "info";

export type RouteId =
  | "home"
  | "explore"
  | "guides"
  | "random-things-to-draw"
  | "drawing-prompt-generator"
  | "what-to-draw-wheel"
  | "easy-things-to-draw"
  | "cute-things-to-draw"
  | "things-to-draw-when-bored"
  | "cool-things-to-draw"
  | "fun-things-to-draw"
  | "how-to-draw-cute-things"
  | "how-to-draw-a-moon"
  | "how-to-draw-a-star"
  | "drawing-with-shapes"
  | "what-to-draw-in-a-sketchbook"
  | "birthday-card-drawing-ideas"
  | "valentines-day-drawing-ideas"
  | "mothers-day-drawing-ideas"
  | "whiteboard-drawing-ideas"
  | "pencil-drawing-ideas"
  | "hard-things-to-draw"
  | "objects-to-draw"
  | "animals-to-draw"
  | "nature-drawing-ideas"
  | "space-drawing-ideas"
  | "food-drawing-ideas"
  | "fantasy-drawing-ideas"
  | "about"
  | "editorial-approach"
  | "contact"
  | "privacy"
  | "cookie-policy"
  | "terms";

export interface RouteDefinition {
  id: RouteId;
  /** Canonical no-trailing-slash path (`"/"` for homepage). */
  path: string;
  label: string;
  kind: RouteKind;
  /**
   * Release gate for public production indexing and internal linking.
   * Only flip to `true` after the route passes its own content/review gate.
   */
  releaseReady: boolean;
  changeFrequency: "weekly" | "monthly" | "yearly";
  priority: number;
  collectionId?: string;
}

/**
 * Single typed inventory of all registered `page.tsx` routes in the application.
 * Filter, saved, dialog, generator-result, and internal search states are
 * intentionally excluded and must never be registered here.
 */
export const ROUTE_REGISTRY: readonly RouteDefinition[] = [
  {
    id: "home",
    path: "/",
    label: "Home",
    kind: "core",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 1,
  },
  {
    id: "explore",
    path: "/explore",
    label: "Explore",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    id: "guides",
    path: "/guides",
    label: "Drawing Guides",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    id: "random-things-to-draw",
    path: "/random-things-to-draw",
    label: "Random Things to Draw",
    kind: "tool",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.9,
  },
  {
    id: "drawing-prompt-generator",
    path: "/drawing-prompt-generator",
    label: "Drawing Prompt Generator",
    kind: "tool",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    id: "what-to-draw-wheel",
    path: "/what-to-draw-wheel",
    label: "What to Draw Wheel",
    kind: "tool",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.85,
  },
  {
    id: "easy-things-to-draw",
    path: "/easy-things-to-draw",
    label: "Easy Things to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.8,
    collectionId: "easy-things-to-draw",
  },
  {
    id: "cute-things-to-draw",
    path: "/cute-things-to-draw",
    label: "Cute Things to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.8,
    collectionId: "cute-things-to-draw",
  },
  {
    id: "things-to-draw-when-bored",
    path: "/things-to-draw-when-bored",
    label: "Things to Draw When Bored",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.8,
    collectionId: "things-to-draw-when-bored",
  },
  {
    id: "cool-things-to-draw",
    path: "/cool-things-to-draw",
    label: "Cool Things to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.8,
    collectionId: "cool-things-to-draw",
  },
  {
    id: "fun-things-to-draw",
    path: "/fun-things-to-draw",
    label: "Fun Things to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.8,
    collectionId: "fun-things-to-draw",
  },
  {
    id: "how-to-draw-cute-things",
    path: "/how-to-draw-cute-things",
    label: "How to Draw Cute Things",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "how-to-draw-a-moon",
    path: "/guides/how-to-draw-a-moon",
    label: "How to Draw a Moon",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "how-to-draw-a-star",
    path: "/guides/how-to-draw-a-star",
    label: "How to Draw a Star",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "drawing-with-shapes",
    path: "/guides/drawing-with-shapes",
    label: "Drawing With Basic Shapes",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.75,
  },
  {
    id: "what-to-draw-in-a-sketchbook",
    path: "/guides/what-to-draw-in-a-sketchbook",
    label: "What to Draw in a Sketchbook",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.75,
  },
  {
    id: "birthday-card-drawing-ideas",
    path: "/guides/birthday-card-drawing-ideas",
    label: "Birthday Card Drawing Ideas",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "valentines-day-drawing-ideas",
    path: "/guides/valentines-day-drawing-ideas",
    label: "Valentine's Day Drawing Ideas",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.65,
  },
  {
    id: "mothers-day-drawing-ideas",
    path: "/guides/mothers-day-drawing-ideas",
    label: "Mother's Day Drawing Ideas",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.65,
  },
  {
    id: "whiteboard-drawing-ideas",
    path: "/guides/whiteboard-drawing-ideas",
    label: "Whiteboard Drawing Ideas",
    kind: "guide",
    releaseReady: true,
    changeFrequency: "monthly",
    priority: 0.65,
  },
  {
    id: "pencil-drawing-ideas",
    path: "/pencil-drawing-ideas",
    label: "Pencil Drawing Ideas",
    kind: "collection",
    releaseReady: false,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "hard-things-to-draw",
    path: "/hard-things-to-draw",
    label: "Hard Things to Draw",
    kind: "collection",
    releaseReady: false,
    changeFrequency: "monthly",
    priority: 0.7,
  },
  {
    id: "objects-to-draw",
    path: "/objects-to-draw",
    label: "Objects to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "animals-to-draw",
    path: "/animals-to-draw",
    label: "Animals to Draw",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "nature-drawing-ideas",
    path: "/nature-drawing-ideas",
    label: "Nature Drawing Ideas",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "space-drawing-ideas",
    path: "/space-drawing-ideas",
    label: "Space Drawing Ideas",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "food-drawing-ideas",
    path: "/food-drawing-ideas",
    label: "Food Drawing Ideas",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "fantasy-drawing-ideas",
    path: "/fantasy-drawing-ideas",
    label: "Fantasy Drawing Ideas",
    kind: "collection",
    releaseReady: true,
    changeFrequency: "weekly",
    priority: 0.75,
  },
  {
    id: "about",
    path: "/about",
    label: "About",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    id: "editorial-approach",
    path: "/editorial-approach",
    label: "Editorial Approach",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    id: "contact",
    path: "/contact",
    label: "Contact",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.3,
  },
  {
    id: "privacy",
    path: "/privacy",
    label: "Privacy",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.2,
  },
  {
    id: "cookie-policy",
    path: "/cookie-policy",
    label: "Cookie Policy",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.2,
  },
  {
    id: "terms",
    path: "/terms",
    label: "Terms",
    kind: "info",
    releaseReady: true,
    changeFrequency: "yearly",
    priority: 0.2,
  },
] as const;

export function getRouteDefinition(
  id: RouteId,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): RouteDefinition {
  const found = registry.find((route) => route.id === id);
  if (!found) {
    throw new Error(`Unknown route id "${id}" in route registry`);
  }
  return found;
}

export function getRouteByPath(
  path: string,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): RouteDefinition | undefined {
  return registry.find((route) => route.path === path);
}

/**
 * Returns the canonical self-referencing URL for a route (no trailing slash,
 * except root origin itself).
 */
export function getCanonicalUrl(
  route: Pick<RouteDefinition, "path">,
  origin: string = SITE_ORIGIN,
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  return route.path === "/" ? cleanOrigin : `${cleanOrigin}${route.path}`;
}

/**
 * Single decision determining whether a route should be indexed in the given mode.
 * Preview mode always returns `false` (sitewide noindex override).
 */
export function isRouteIndexable(
  route: Pick<RouteDefinition, "releaseReady">,
  mode: ContentMode,
): boolean {
  if (mode === "preview") return false;
  return route.releaseReady;
}

/**
 * Single decision determining whether internal links to a route should render.
 * Preview keeps all destinations accessible for review; public hides unfinished routes.
 */
export function isRouteLinkEnabled(
  route: Pick<RouteDefinition, "releaseReady">,
  mode: ContentMode,
): boolean {
  if (mode === "preview") return true;
  return route.releaseReady;
}

export function isRouteIdLinkEnabled(
  id: RouteId,
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): boolean {
  return isRouteLinkEnabled(getRouteDefinition(id, registry), mode);
}

export function isHrefEnabled(
  href: string,
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): boolean {
  if (href.startsWith("/#") || href.startsWith("#")) return true;
  const route = getRouteByPath(href, registry);
  if (!route) return false;
  return isRouteLinkEnabled(route, mode);
}

/**
 * Returns the map of collectionId -> route path for collections enabled in the
 * active mode.
 */
export function getEnabledCollectionRouteMap(
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): Record<string, string> {
  const map: Record<string, string> = {};
  for (const route of registry) {
    if (route.collectionId && isRouteLinkEnabled(route, mode)) {
      map[route.collectionId] = route.path;
    }
  }
  return map;
}

/**
 * Returns routes eligible for `sitemap.xml` in the active mode.
 * Always empty in `"preview"` mode.
 */
export function getSitemapRoutes(
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): RouteDefinition[] {
  if (mode === "preview") return [];
  return registry.filter((route) => isRouteIndexable(route, mode));
}

/**
 * Produces consistent `robots` + `googleBot` metadata with zero conflicting
 * directives across layout and page levels.
 */
export function buildRouteRobots(
  route: Pick<RouteDefinition, "releaseReady">,
  mode: ContentMode,
): NonNullable<Metadata["robots"]> {
  if (mode === "preview") {
    return {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    };
  }

  if (route.releaseReady) {
    return {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    };
  }

  return {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  };
}

/**
 * Builds consistent canonical + robots metadata for a registered route.
 */
export function buildRouteMetadata(
  id: RouteId,
  mode: ContentMode,
  registry: readonly RouteDefinition[] = ROUTE_REGISTRY,
): Pick<Metadata, "alternates" | "robots"> {
  const route = getRouteDefinition(id, registry);
  return {
    alternates: {
      canonical: getCanonicalUrl(route),
    },
    robots: buildRouteRobots(route, mode),
  };
}
