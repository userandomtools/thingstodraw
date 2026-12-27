import { SITE_NAME, SITE_ORIGIN } from "@/lib/route-registry";
import { WEBSITE_ID } from "./ids";

/**
 * Builds the root `WebSite` entity using only verified site identity.
 * Intentionally omits obsolete Sitelinks Search Box (`SearchAction`) markup
 * and unverified Organization details.
 */
export function buildWebSiteSchema(description: string): Record<string, unknown> {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    name: SITE_NAME,
    url: SITE_ORIGIN,
    description,
    inLanguage: "en",
  };
}
