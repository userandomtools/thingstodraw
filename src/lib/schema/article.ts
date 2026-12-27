import { articleId, canonicalPageUrl, webpageId, WEBSITE_ID } from "./ids";

export interface ArticleSchemaInput {
  path: string;
  headline: string;
  description: string;
  imageId?: string;
}

/**
 * Builds an honest `Article` entity for instructional guides.
 * Intentionally omits unverified `author`, `datePublished`, `dateModified`,
 * and fabricated `Organization` publisher fields until verified metadata exists.
 */
export function buildArticleSchema({
  path,
  headline,
  description,
  imageId,
}: ArticleSchemaInput): Record<string, unknown> {
  const url = canonicalPageUrl(path);
  return {
    "@type": "Article",
    "@id": articleId(path),
    headline,
    description,
    url,
    inLanguage: "en",
    mainEntityOfPage: { "@id": webpageId(path) },
    isPartOf: { "@id": WEBSITE_ID },
    ...(imageId ? { image: { "@id": imageId } } : {}),
  };
}
