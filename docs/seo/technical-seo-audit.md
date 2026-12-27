# Final Technical SEO Audit — ThingsToDrawToday.com

**Date:** `2026-12-27`  
**Preferred production domain:** `https://thingstodrawtoday.com` (no trailing slash on internal routes; `/easy-things-to-draw/` → single-hop `308` → `/easy-things-to-draw`).  
**Verified environments:** Both `TTD_CONTENT_MODE=preview` (`http://127.0.0.1:3005`) and `TTD_CONTENT_MODE=public` (temporary `http://127.0.0.1:3006`).  
**Strict release validation:** `npm run validate:release` honestly exits **`1`** (`0 published drawings exist in public inventory`).

---

## 1. Dual-Mode Technical Behavior Verification

| Check | `preview` Mode (`TTD_CONTENT_MODE=preview`) | `public` Mode (`TTD_CONTENT_MODE=public`) |
| --- | --- | --- |
| **`/robots.txt`** | `Allow: /` (no sitemap directive) | `Allow: /`, `Host: https://thingstodrawtoday.com`, `Sitemap: https://thingstodrawtoday.com/sitemap.xml` |
| **`/sitemap.xml`** | Empty `<urlset>` (`0` URLs) | `2` URLs only (`https://thingstodrawtoday.com`, `https://thingstodrawtoday.com/random-things-to-draw`) |
| **HTTP Header** | `X-Robots-Tag: noindex, nofollow` | None (indexability governed by per-route `<meta name="robots">`) |
| **Homepage (`/`)** | `200`, `noindex, nofollow`, `9` illustrated drawings + `180` guided ideas | `200`, `index, follow`, empty-state fallback (`0` published drawings) |
| **`/random-things-to-draw`** | `200`, `noindex, nofollow` | `200`, `index, follow` |
| **Other `23` routes** | `200`, `noindex, nofollow` | `200`, `noindex, follow` (excluded from sitemap) |
| **Invalid paths / 404** | Genuine `404` with helpful nav | Genuine `404` with mode-gated nav (`/does-not-exist`, `/guides/not-a-guide`, `/objects-to-draw/page/99`, `/images/drawings/animals/missing.webp`) |
| **Trailing slash** | Single-hop `308` → no-trailing-slash | Single-hop `308` → `/easy-things-to-draw` |
| **Release gate (`validate:release`)** | N/A | **Exits `1`** honestly (`0` published drawings) |
| **Readiness suite (`test:readiness`)** | **`79` checks passed** | Unit/fixture **`49` checks passed** (note: pass `TEST_BASE_URL` when running `npm run test:release` against a live public server to enforce the non-empty public homepage check) |

---

## 2. Complete `25`-Route Technical SEO Matrix

| URL | Status | Canonical URL | Public Robots | Preview Robots | Classification | Public Sitemap | `<main>` Inbound | Schema `@graph` | Content Readiness | Remaining Blockers |
| --- | :---: | --- | --- | --- | --- | :---: | ---: | --- | --- | --- |
| `/` | 200 | `https://thingstodrawtoday.com` | `index, follow` | `noindex, nofollow` | Published & indexable (`releaseReady=true`) | Yes | 24 | `WebSite`, `ImageObject`*, `WebPage` | Preview complete (`1,139`w) | `0` published drawings in public mode |
| `/random-things-to-draw` | 200 | `.../random-things-to-draw` | `index, follow` | `noindex, nofollow` | Published tool (`releaseReady=true`) | Yes | 9 | `BreadcrumbList`, `WebApplication`, `WebPage` | Preview complete (`856`w+) | `0` published drawings in public mode |
| `/drawing-prompt-generator` | 200 | `.../drawing-prompt-generator` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `WebApplication`, `WebPage` | Complete (`625`w) | Flip `releaseReady` after review |
| `/easy-things-to-draw` | 200 | `.../easy-things-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 14 | `BreadcrumbList`, `CollectionPage` | Complete (`654`w+) | Published WebP count & review |
| `/cute-things-to-draw` | 200 | `.../cute-things-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 7 | `BreadcrumbList`, `CollectionPage` | Modest (`417`w) | Published WebP count & review |
| `/things-to-draw-when-bored` | 200 | `.../things-to-draw-when-bored` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 4 | `BreadcrumbList`, `CollectionPage` | Complete (`798`w+) | Verified times & review |
| `/cool-things-to-draw` | 200 | `.../cool-things-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 7 | `BreadcrumbList`, `CollectionPage` | Modest (`400`w+) | Published WebP count & review |
| `/fun-things-to-draw` | 200 | `.../fun-things-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | Complete (`822`w) | Published WebP count & review |
| `/how-to-draw-cute-things` | 200 | `.../how-to-draw-cute-things` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 3 | `ImageObject`*, `BreadcrumbList`, `Article`, `WebPage` | Complete (`707`w) | Editorial sign-off + real dates/author |
| `/guides/how-to-draw-a-moon` | 200 | `.../guides/how-to-draw-a-moon` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 3 | `BreadcrumbList`, `Article`, `WebPage` | Complete SVG (`491`w) | `crescent-moon.webp` + review |
| `/guides/how-to-draw-a-star` | 200 | `.../guides/how-to-draw-a-star` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 4 | `BreadcrumbList`, `Article`, `WebPage` | Complete SVG (`410`w) | Approve staged `five-point-star.webp` |
| `/guides/drawing-with-shapes` | 200 | `.../guides/drawing-with-shapes` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `Article`, `WebPage` | Complete (`444`w) | Editorial sign-off |
| `/pencil-drawing-ideas` | 200 | `.../pencil-drawing-ideas` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | SVG exercises (`409`w) | Raster WebPs + review |
| `/hard-things-to-draw` | 200 | `.../hard-things-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 3 | `BreadcrumbList`, `CollectionPage` | SVG exercises (`550`w) | Hard-difficulty WebPs + review |
| `/objects-to-draw` | 200 | `.../objects-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 7 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,522`w+) | `3` active + `1` staged WebP; review |
| `/animals-to-draw` | 200 | `.../animals-to-draw` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,452`w+) | `1` active + `4` staged WebPs; review |
| `/nature-drawing-ideas` | 200 | `.../nature-drawing-ideas` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,440`w+) | `1` active + `2` staged WebPs; review |
| `/space-drawing-ideas` | 200 | `.../space-drawing-ideas` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 4 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,426`w+) | `1` active + `1` staged WebP; review |
| `/food-drawing-ideas` | 200 | `.../food-drawing-ideas` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,456`w+) | `1` active + `10` staged WebPs; review |
| `/fantasy-drawing-ideas` | 200 | `.../fantasy-drawing-ideas` | `noindex, follow` | `noindex, nofollow` | Pending editorial approval | No | 5 | `BreadcrumbList`, `CollectionPage` | Rich text (`1,492`w+) | `2` active + `1` staged WebP; review |
| `/about` | 200 | `.../about` | `noindex, follow` | `noindex, nofollow` | Pending owner info | No | 0 (footer) | `BreadcrumbList`, `AboutPage` | Thin (`94`w) | Owner identity/details |
| `/editorial-approach` | 200 | `.../editorial-approach` | `noindex, follow` | `noindex, nofollow` | Pending owner sign-off | No | 1 | `BreadcrumbList`, `WebPage` | Solid (`240`w) | Owner sign-off |
| `/contact` | 200 | `.../contact` | `noindex, follow` | `noindex, nofollow` | Pending owner info | No | 1 | `BreadcrumbList`, `ContactPage` | Placeholder (`25`w) | Real contact destination/form |
| `/privacy` | 200 | `.../privacy` | `noindex, follow` | `noindex, nofollow` | Pending legal review | No | 0 (footer) | `BreadcrumbList`, `WebPage` | Solid (`186`w) | Owner/legal review |
| `/terms` | 200 | `.../terms` | `noindex, follow` | `noindex, nofollow` | Pending legal review | No | 0 (footer) | `BreadcrumbList`, `WebPage` | Thin (`85`w) | Owner/legal review |

*\*`ImageObject` emitted conditionally only when real artwork is visible.*

## 3. Non-Indexable Interaction States (Verified Excluded)
- Search queries, filter chips, `localStorage` saved drawings, generator roll states, and drawing reference dialogs (`role="dialog"`) have **no** indexable URLs and do not appear in `route-registry.ts` or `sitemap.ts`.
- `/api/drawings/[id]` and `/api/drawings/batch` are dynamic runtime handlers excluded from `sitemap.ts`.
- `staging/` sits completely outside `public/`.

## 4. Pagination & Custom 404 Hardening
- [pagination.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/pagination.ts) rejects non-positive/leading-zero/junk page segments, redirects `/page/1` back to `basePath`, slices stably by `editorialOrder` + ASCII `id`, and outputs self-referencing canonical URLs on page `2+`.
- [not-found.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/app/not-found.tsx) returns HTTP `404` and now links to `/`, `/random-things-to-draw`, and mode-gated collections (*Easy*, *Cute*, *Animals*, *Objects*).

## 5. External Hosting Checks Still Required at Launch
- Verify apex vs `www` and HTTP → HTTPS single-hop redirects in Vercel / Cloudflare domain settings (not testable from localhost).
- Set `GOOGLE_SITE_VERIFICATION` env var and submit `https://thingstodrawtoday.com/sitemap.xml` in Search Console only after `npm run validate:release` passes and `TTD_CONTENT_MODE=public` serves approved published drawings.
- Run Google Rich Results Test & Schema.org Markup Validator externally after live public launch.
