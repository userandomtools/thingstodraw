# Structured Data & Schema Audit — ThingsToDrawToday.com

**Date:** `2026-12-27`  
**Architecture:** Centralized typed builders under `src/lib/schema/` rendered through [json-ld.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/components/seo/json-ld.tsx) (`<script type="application/ld+json">` with `<`, `>`, `&`, `\u2028`, `\u2029` escaping).  
**Local validation:** Automated live HTML check across all `25/25` routes on `http://127.0.0.1:3005` (`0` errors).  
**External validators:** Google Rich Results Test and Schema.org Markup Validator were **not** run because the site is not yet deployed publicly in `public` mode with approved published drawings. Run both externally after deployment.

---

## Intentional Omissions (Policy & Google Support Check)

Per current Google Search Central guidance:
- **No `SearchAction` (Sitelinks Search Box):** Retired by Google on `2024-11-21`. General `WebSite` (for site names) remains supported and is implemented on `/`.
- **No `FAQPage`:** Google retired FAQ rich results for general sites on `2026-05-07`. FAQs remain visible in accessible native `<details>` HTML without `FAQPage` markup.
- **No `HowTo`:** Deprecated / removed from active Google rich-result features. Guides keep accessible ordered `<ol>` steps in HTML.
- **No fabricated `Organization`, `author`, `datePublished`, `dateModified`, `Offer`, `AggregateRating`, `Review`, or `license`:** None of those are invented. Add them only when genuine owner-verified values exist.
- **No `ItemList` with fake drawing URLs:** Individual drawings live inside accessible dialogs (not separate indexable URLs), so we do not invent drawing URLs.

---

## Route-by-Route Structured Data Inventory (`25` Routes)

| Route | Schema `@graph` Types | Breadcrumb Depth | Local Check | Remaining Review Requirement |
| --- | --- | :---: | :---: | --- |
| `/` | `WebSite`, `ImageObject`*, `WebPage` | — | Pass | Verify `primaryImageOfPage` in Google Rich Results Test after launch. |
| `/random-things-to-draw` | `BreadcrumbList`, `WebApplication`, `WebPage` | 2 | Pass | Optional `offers` only if owner documents free-forever policy explicitly. |
| `/drawing-prompt-generator` | `BreadcrumbList`, `WebApplication`, `WebPage` | 2 | Pass | Keep synced with tool copy; no fabricated ratings/offers. |
| `/easy-things-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Optional `ItemList` only if genuine anchor/page items are desired post-launch. |
| `/cute-things-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/things-to-draw-when-bored` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/cool-things-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/fun-things-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/how-to-draw-cute-things` | `ImageObject`*, `BreadcrumbList`, `Article`, `WebPage` | 2 | Pass | Add verified `author`, `datePublished`, `dateModified`, and `publisher` once owner provides real values. |
| `/guides/how-to-draw-a-moon` | `BreadcrumbList`, `Article`, `WebPage` | 3 (preview) / 2 (public) | Pass | Add `ImageObject` once `crescent-moon.webp` is generated & reviewed; add real dates/author later. |
| `/guides/how-to-draw-a-star` | `BreadcrumbList`, `Article`, `WebPage` | 3 (preview) / 2 (public) | Pass | Add `ImageObject` once staged `five-point-star.webp` is approved; add real dates/author later. |
| `/guides/drawing-with-shapes` | `BreadcrumbList`, `Article`, `WebPage` | 3 (preview) / 2 (public) | Pass | Add real dates/author when owner supplies editorial metadata. |
| `/pencil-drawing-ideas` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/hard-things-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/objects-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/animals-to-draw` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/nature-drawing-ideas` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/space-drawing-ideas` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/food-drawing-ideas` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/fantasy-drawing-ideas` | `BreadcrumbList`, `CollectionPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/about` | `BreadcrumbList`, `AboutPage` | 2 | Pass | Add verified `Organization` node only when real publisher details are published. |
| `/editorial-approach` | `BreadcrumbList`, `WebPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/contact` | `BreadcrumbList`, `ContactPage` | 2 | Pass | Add verified public contact email/form info once owner supplies it. |
| `/privacy` | `BreadcrumbList`, `WebPage` | 2 | Pass | Run external validator once `releaseReady: true`. |
| `/terms` | `BreadcrumbList`, `WebPage` | 2 | Pass | Run external validator once `releaseReady: true`. |

*\*`ImageObject` is emitted conditionally only when the real WebP reference is visible in the active mode (so zero broken or draft asset URLs leak in public mode).*

## Automated Local Validation Summary
- `25/25` routes emit **exactly `1`** valid `<script type="application/ld+json">` `@graph` script.
- `0` duplicate `@id` values, `0` dangling `@id` references, `0` empty/null properties.
- `0` occurrences of `SearchAction`, `FAQPage`, `HowTo`, `AggregateRating`, `Review`, `Offer`, `datePublished`, `dateModified`, `author`, or `license`.
- All `BreadcrumbList` positions (`1..N`) and canonical URLs match visible `<PageBreadcrumbs>` in preview mode (including dynamic 3-level trails on the 3 `/guides/*` pages).
- Schema source modules: [ids.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/ids.ts), [website.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/website.ts), [webpage.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/webpage.ts), [breadcrumb.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/breadcrumb.ts), [article.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/article.ts), [web-application.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/web-application.ts), [image.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/image.ts), [route-graph.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/route-graph.ts), [index.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/schema/index.ts).
