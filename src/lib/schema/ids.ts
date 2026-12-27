import { SITE_ORIGIN } from "@/lib/route-registry";

export const WEBSITE_ID = `${SITE_ORIGIN}/#website` as const;

/**
 * Returns the canonical no-trailing-slash URL for a path (`SITE_ORIGIN` for root).
 */
export function canonicalPageUrl(path: string): string {
  const cleanOrigin = SITE_ORIGIN.replace(/\/+$/, "");
  if (!path || path === "/") return cleanOrigin;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${cleanOrigin}${normalized.replace(/\/+$/, "")}`;
}

export function webpageId(path: string): string {
  return `${canonicalPageUrl(path)}#webpage`;
}

export function breadcrumbId(path: string): string {
  return `${canonicalPageUrl(path)}#breadcrumb`;
}

export function articleId(path: string): string {
  return `${canonicalPageUrl(path)}#article`;
}

export function webAppId(path: string): string {
  return `${canonicalPageUrl(path)}#webapp`;
}

export function primaryImageId(path: string): string {
  return `${canonicalPageUrl(path)}#primaryimage`;
}
