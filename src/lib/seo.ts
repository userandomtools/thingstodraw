import type { Metadata } from "next";
import seoDataRaw from "@/data/seo.json";
import { resolveContentMode, type ContentMode } from "./content-mode";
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
  ogImage: SocialImageConfig;
  /** Internal editorial metadata only — never output as `<meta name="keywords">`. */
  primaryKeyword?: string;
  secondaryKeywords?: string[];
}

const SEO_CONFIG = seoDataRaw as Record<RouteId, RouteSeoConfig>;

export const DEFAULT_OG_IMAGE: SocialImageConfig = {
  url: "/images/branding/og-image.png",
  width: 1200,
  height: 630,
  alt: "Things to Draw Today sketchbook cards showing a sleepy tabby cat, smiling strawberry, and ringed planet",
};

export const DEFAULT_SEO = {
  title: SEO_CONFIG.home.title,
  description: SEO_CONFIG.home.description,
  siteName: SITE_NAME,
  origin: SITE_ORIGIN,
  ogImage: DEFAULT_OG_IMAGE,
} as const;

export function getRouteSeoConfig(id: RouteId): RouteSeoConfig {
  const entry = SEO_CONFIG[id];
  if (!entry) {
    throw new Error(`Missing SEO metadata config for route "${id}" in src/data/seo.json`);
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
  const seo = getRouteSeoConfig(id);
  const canonical = getCanonicalUrl(route);
  const image = seo.ogImage ?? DEFAULT_OG_IMAGE;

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
          url: image.url,
          width: image.width,
          height: image.height,
          alt: image.alt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
      images: [
        {
          url: image.url,
          alt: image.alt,
        },
      ],
    },
  };
}
