import {
  canonicalPageUrl,
  webpageId,
  WEBSITE_ID,
} from "./ids";

export type WebPageKind =
  | "WebPage"
  | "CollectionPage"
  | "AboutPage"
  | "ContactPage";

export interface WebPageSchemaInput {
  path: string;
  name: string;
  description: string;
  pageType?: WebPageKind;
  breadcrumbId?: string;
  primaryImageId?: string;
  mainEntityId?: string;
}

export function buildWebPageSchema({
  path,
  name,
  description,
  pageType = "WebPage",
  breadcrumbId,
  primaryImageId,
  mainEntityId,
}: WebPageSchemaInput): Record<string, unknown> {
  const url = canonicalPageUrl(path);
  return {
    "@type": pageType,
    "@id": webpageId(path),
    url,
    name,
    description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    ...(breadcrumbId ? { breadcrumb: { "@id": breadcrumbId } } : {}),
    ...(primaryImageId ? { primaryImageOfPage: { "@id": primaryImageId } } : {}),
    ...(mainEntityId ? { mainEntity: { "@id": mainEntityId } } : {}),
  };
}
