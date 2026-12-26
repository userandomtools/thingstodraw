import type { MetadataRoute } from "next";
import { isPreviewMode } from "@/lib/content-mode";
import { SITE_ORIGIN } from "@/lib/route-registry";

/**
 * Preview builds keep crawling allowed so search engines can actually observe
 * the sitewide `noindex` meta tag and `X-Robots-Tag` header, while omitting
 * any production sitemap submission.
 */
export default function robots(): MetadataRoute.Robots {
  if (isPreviewMode()) {
    return {
      rules: {
        userAgent: "*",
        allow: "/",
      },
    };
  }

  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_ORIGIN}/sitemap.xml`,
    host: SITE_ORIGIN,
  };
}
