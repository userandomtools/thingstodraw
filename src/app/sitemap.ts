import type { MetadataRoute } from "next";
import { resolveContentMode } from "@/lib/content-mode";
import { getCanonicalUrl, getSitemapRoutes } from "@/lib/route-registry";

/**
 * Derived directly from the shared route registry and active content mode.
 * Preview builds emit an empty sitemap; public builds emit strictly
 * `releaseReady: true` canonical no-trailing-slash routes.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const mode = resolveContentMode();

  return getSitemapRoutes(mode).map((route) => ({
    url: getCanonicalUrl(route),
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));
}
