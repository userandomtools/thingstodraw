import { getRouteDefinition, type RouteId } from "@/lib/route-registry";
import { getRouteSeoConfig } from "@/lib/seo";
import { buildArticleSchema } from "./article";
import {
  buildBreadcrumbSchema,
  type BreadcrumbSchemaItem,
} from "./breadcrumb";
import { articleId, breadcrumbId, primaryImageId, webAppId } from "./ids";
import {
  buildImageObjectSchema,
  type ImageObjectSchemaInput,
} from "./image";
import { buildWebApplicationSchema } from "./web-application";
import { buildWebPageSchema, type WebPageKind } from "./webpage";
import { buildWebSiteSchema } from "./website";

export interface RouteSchemaGraphOptions {
  /** Override visible breadcrumb trail so JSON-LD stays synced with `<PageBreadcrumbs>`. */
  breadcrumbs?: readonly BreadcrumbSchemaItem[];
  /** Optional genuine original editorial illustration to attach as `ImageObject`. */
  primaryImage?: Omit<ImageObjectSchemaInput, "pagePath">;
  /** Optional override for `WebPage.name` / `Article.headline`. */
  name?: string;
}

const TOOL_ROUTES = new Set<RouteId>([
  "random-things-to-draw",
  "drawing-prompt-generator",
  "what-to-draw-wheel",
]);

const GUIDE_ROUTES = new Set<RouteId>([
  "how-to-draw-cute-things",
  "how-to-draw-a-moon",
  "how-to-draw-a-star",
  "drawing-with-shapes",
  "what-to-draw-in-a-sketchbook",
  "birthday-card-drawing-ideas",
  "valentines-day-drawing-ideas",
  "mothers-day-drawing-ideas",
  "whiteboard-drawing-ideas",
]);

const COLLECTION_ROUTES = new Set<RouteId>([
  "explore",
  "guides",
  "easy-things-to-draw",
  "cute-things-to-draw",
  "things-to-draw-when-bored",
  "cool-things-to-draw",
  "fun-things-to-draw",
  "pencil-drawing-ideas",
  "hard-things-to-draw",
  "objects-to-draw",
  "animals-to-draw",
  "nature-drawing-ideas",
  "space-drawing-ideas",
  "food-drawing-ideas",
  "fantasy-drawing-ideas",
]);

/**
 * Builds the complete, honest `@graph` JSON-LD document for any registered route.
 * Uses stable `#website`, `#webpage`, `#breadcrumb`, `#article`, `#webapp`, and
 * `#primaryimage` IDs with zero fabricated authors, dates, ratings, or offers.
 */
export function buildRouteSchemaGraph(
  routeId: RouteId,
  options: RouteSchemaGraphOptions = {},
): Record<string, unknown> {
  const route = getRouteDefinition(routeId);
  const seo = getRouteSeoConfig(routeId);
  const nodes: Record<string, unknown>[] = [];
  const pageName = options.name ?? seo.title;

  if (routeId === "home") {
    nodes.push(buildWebSiteSchema(seo.description));
  }

  let imgId: string | undefined;
  if (options.primaryImage) {
    imgId = primaryImageId(route.path);
    nodes.push(
      buildImageObjectSchema({
        pagePath: route.path,
        ...options.primaryImage,
      }),
    );
  }

  let bcId: string | undefined;
  if (routeId !== "home") {
    const items: readonly BreadcrumbSchemaItem[] = options.breadcrumbs ?? [
      { name: "Home", path: "/" },
      { name: route.label, path: route.path },
    ];
    bcId = breadcrumbId(route.path);
    nodes.push(buildBreadcrumbSchema(route.path, items));
  }

  let mainEntityId: string | undefined;
  if (TOOL_ROUTES.has(routeId)) {
    mainEntityId = webAppId(route.path);
    nodes.push(
      buildWebApplicationSchema({
        path: route.path,
        name: route.label,
        description: seo.description,
      }),
    );
  } else if (GUIDE_ROUTES.has(routeId)) {
    mainEntityId = articleId(route.path);
    nodes.push(
      buildArticleSchema({
        path: route.path,
        headline: pageName,
        description: seo.description,
        imageId: imgId,
      }),
    );
  }

  let pageType: WebPageKind = "WebPage";
  if (routeId === "about") pageType = "AboutPage";
  else if (routeId === "contact") pageType = "ContactPage";
  else if (COLLECTION_ROUTES.has(routeId)) pageType = "CollectionPage";

  nodes.push(
    buildWebPageSchema({
      path: route.path,
      name: pageName,
      description: seo.description,
      pageType,
      breadcrumbId: bcId,
      primaryImageId: imgId,
      mainEntityId,
    }),
  );

  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
