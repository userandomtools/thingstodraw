import type { Metadata } from "next";
import seoDataRaw from "@/data/seo.json";
import { resolveContentMode, type ContentMode } from "./content-mode";
import { buildHomepageSeoCopy } from "./seo-milestones";
import {
  buildRouteRobots,
  getCanonicalUrl,
  getRouteDefinition,
  SITE_NAME,
  SITE_ORIGIN,
  type RouteId,
} from "./route-registry";

export interface SocialImageConfig {
  url: string;
  width: number;
  height: number;
  alt: string;
}

export interface RouteSeoConfig {
  title: string;
  description: string;
  ogType: "website" | "article";
  ogImage?: SocialImageConfig;
  /** Internal editorial metadata only — never output as `<meta name="keywords">`. */
  primaryKeyword?: string;
  secondaryKeywords?: string[];
}

const SEO_CONFIG = seoDataRaw as Record<RouteId, RouteSeoConfig>;

export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;

export const DEFAULT_OG_IMAGE: SocialImageConfig = {
  url: "/images/og/home.png",
  width: OG_IMAGE_WIDTH,
  height: OG_IMAGE_HEIGHT,
  alt: "Things to Draw Today preview card with a sleepy tabby cat, smiling strawberry, and ringed planet",
};

/**
 * Deterministic page-specific Open Graph image path tied to `RouteId`.
 * Adding a route to `ROUTE_REGISTRY` and running `npm run generate:og`
 * automatically produces `/images/og/<id>.png`.
 */
export function getRouteOgImagePath(id: RouteId): string {
  return `/images/og/${id}.png`;
}

export const DEFAULT_SEO = {
  title: SEO_CONFIG.home.title,
  description: SEO_CONFIG.home.description,
  siteName: SITE_NAME,
  origin: SITE_ORIGIN,
  ogImage: DEFAULT_OG_IMAGE,
} as const;

export function getRouteSeoConfig(
  id: RouteId,
  mode: ContentMode = resolveContentMode(),
): RouteSeoConfig {
  const entry = SEO_CONFIG[id];
  if (!entry) {
    throw new Error(`Missing SEO metadata config for route "${id}" in src/data/seo.json`);
  }
  if (id === "home") {
    const dynamic = buildHomepageSeoCopy(mode);
    return {
      ...entry,
      title: dynamic.title,
      description: dynamic.description,
    };
  }
  return entry;
}

/**
 * Single centralized Metadata builder for all registered App Router pages.
 * Reuses `route-registry.ts` for canonical URLs, `releaseReady` gating, and
 * preview `noindex, nofollow` protection while guaranteeing complete, matching
 * Open Graph and Twitter Card metadata on every route.
 */
export function buildPageMetadata(
  id: RouteId,
  mode: ContentMode = resolveContentMode(),
): Metadata {
  const route = getRouteDefinition(id);
  const seo = getRouteSeoConfig(id, mode);
  const canonical = getCanonicalUrl(route);
  const image: SocialImageConfig = seo.ogImage ?? {
    url: getRouteOgImagePath(id),
    width: OG_IMAGE_WIDTH,
    height: OG_IMAGE_HEIGHT,
    alt: `${route.label} on ${SITE_NAME}`,
  };
  const absoluteImageUrl = image.url.startsWith("http")
    ? image.url
    : `${SITE_ORIGIN}${image.url.startsWith("/") ? image.url : `/${image.url}`}`;

  return {
    title: {
      absolute: seo.title,
    },
    description: seo.description,
    alternates: {
      canonical,
    },
    robots: buildRouteRobots(route, mode),
    openGraph: {
      type: seo.ogType,
      locale: "en_US",
      url: canonical,
      siteName: SITE_NAME,
      title: seo.title,
      description: seo.description,
      images: [
        {
          url: absoluteImageUrl,
          width: image.width,
          height: image.height,
          alt: image.alt,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [
        {
          url: absoluteImageUrl,
          alt: image.alt,
          width: image.width,
          height: image.height,
        },
      ],
    },
  };
}
