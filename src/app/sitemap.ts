import type { MetadataRoute } from "next";

const SITE_URL = "https://thingstodrawtoday.com";

/**
 * Includes strictly canonical, indexable public routes.
 * Draft/noindex collections, guides, search states, filters, saved states,
 * and drawing reference dialogs are intentionally excluded.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/random-things-to-draw`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
  ];
}
