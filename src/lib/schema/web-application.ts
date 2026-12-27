import { canonicalPageUrl, webAppId, WEBSITE_ID } from "./ids";

export interface WebApplicationSchemaInput {
  path: string;
  name: string;
  description: string;
}

/**
 * Builds a factual `WebApplication` entity for genuine interactive tools.
 * Intentionally omits fabricated pricing, offers, reviews, ratings, downloads,
 * or user counts.
 */
export function buildWebApplicationSchema({
  path,
  name,
  description,
}: WebApplicationSchemaInput): Record<string, unknown> {
  return {
    "@type": "WebApplication",
    "@id": webAppId(path),
    name,
    url: canonicalPageUrl(path),
    description,
    applicationCategory: "DesignApplication",
    operatingSystem: "Any",
    browserRequirements: "Requires JavaScript for interactive rolling and filtering",
    isPartOf: { "@id": WEBSITE_ID },
  };
}
