import { breadcrumbId, canonicalPageUrl } from "./ids";

export interface BreadcrumbSchemaItem {
  name: string;
  path: string;
}

/**
 * Builds a `BreadcrumbList` entity matching visible breadcrumb navigation.
 * Only include genuine, existing destinations.
 */
export function buildBreadcrumbSchema(
  pagePath: string,
  items: readonly BreadcrumbSchemaItem[],
): Record<string, unknown> {
  return {
    "@type": "BreadcrumbList",
    "@id": breadcrumbId(pagePath),
    itemListElement: items.map((item, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name: item.name,
      item: canonicalPageUrl(item.path),
    })),
  };
}
