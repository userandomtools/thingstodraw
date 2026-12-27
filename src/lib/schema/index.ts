export { buildArticleSchema, type ArticleSchemaInput } from "./article";
export {
  buildBreadcrumbSchema,
  type BreadcrumbSchemaItem,
} from "./breadcrumb";
export {
  articleId,
  breadcrumbId,
  canonicalPageUrl,
  primaryImageId,
  webAppId,
  webpageId,
  WEBSITE_ID,
} from "./ids";
export { buildImageObjectSchema, type ImageObjectSchemaInput } from "./image";
export {
  buildWebApplicationSchema,
  type WebApplicationSchemaInput,
} from "./web-application";
export {
  buildWebPageSchema,
  type WebPageKind,
  type WebPageSchemaInput,
} from "./webpage";
export { buildWebSiteSchema } from "./website";
export {
  buildRouteSchemaGraph,
  type RouteSchemaGraphOptions,
} from "./route-graph";

/**
 * Wraps linked Schema.org entities into a single `@graph` JSON-LD document.
 */
export function buildSchemaGraph(
  nodes: readonly Record<string, unknown>[],
): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@graph": nodes,
  };
}
