import { canonicalPageUrl, primaryImageId } from "./ids";

export interface ImageObjectSchemaInput {
  pagePath: string;
  imageSrc: string;
  name: string;
  caption: string;
  width: number;
  height: number;
}

/**
 * Builds an `ImageObject` strictly for original editorial illustrations.
 * Intentionally omits unverified license, rights, or creator claims.
 */
export function buildImageObjectSchema({
  pagePath,
  imageSrc,
  name,
  caption,
  width,
  height,
}: ImageObjectSchemaInput): Record<string, unknown> {
  const url = canonicalPageUrl(imageSrc);
  return {
    "@type": "ImageObject",
    "@id": primaryImageId(pagePath),
    url,
    contentUrl: url,
    name,
    caption,
    width,
    height,
  };
}
