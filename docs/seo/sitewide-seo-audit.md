# Comprehensive Sitewide SEO Audit — ThingsToDrawToday.com

**Last updated:** `2026-12-27` (post **TASK SEO 02** centralized metadata implementation & live head verification)  
**Audited environment:** Local production-built preview server (`http://127.0.0.1:3005`, `TTD_CONTENT_MODE=preview`, Next.js `16.5.3` with `cacheComponents: true`) + full source inspection of `src/app/`, `src/lib/`, `src/data/`, `next.config.ts`, and `package.json`.  
**Keyword research files check:** No `Keyword-map.csv`, `Keyword-evidence.csv`, or Semrush export exists inside the repository. Per audit instructions, **zero** search volumes, keyword difficulties, rankings, or traffic numbers are invented or cited. Mapping uses the approved keyword ownership supplied in Task SEO 01.  
**Related deliverables:**
- [keyword-page-mapping.csv](file:///Users/riponchakma/Documents/thingstodraw/docs/seo/keyword-page-mapping.csv) (all 25 routes, 17 columns)
- [sitemap-complete-list.md](file:///Users/riponchakma/Documents/thingstodraw/docs/seo/sitemap-complete-list.md) (complete 25-URL inventory + reference XML)

---

## Executive Summary

The technical SEO and metadata foundation is complete and verified: **25/25 routes return HTTP `200`**, custom 404 returns HTTP **`404`**, **0 duplicate `<title>` tags**, **0 duplicate meta descriptions**, **0 duplicate canonicals**, **0 `<meta name="keywords">` tags**, **0 OG/Twitter mismatches** (all `11` inherited social-tag defects fixed via `src/data/seo.json` + `src/lib/seo.ts`), **0 broken internal links**, **0 missing `alt` attributes** across `103` rendered `<img>` tags, and **exactly one `<h1>` per page**.

The remaining blockers are **content publication readiness and contextual internal linking**, not metadata or architecture:

1. **P0 — `0` published drawings in public mode:** All `9` active illustrated records have `status: "draft"` (`illustrationApproved: true`, other 3 review checks `false`). Twenty additional `1200×1200` WebPs sit in `staging/` awaiting human approval. Public mode (`TTD_CONTENT_MODE=public`) serves an empty homepage hero and empty collection grids, while `sitemap.xml` includes only `2` URLs (`/` and `/random-things-to-draw`).
2. **P1 — Weak contextual internal linking on specific pages:** `/guides/how-to-draw-a-star` has only **`1`** main-content inbound link; `/pencil-drawing-ideas`, `/food-drawing-ideas`, and `/fantasy-drawing-ideas` each have only **`2`**.
3. **P1 — Unmatched visual artwork depth on hubs & guides:** All 6 subject hubs now carry **`1,426–1,522` words** thanks to `30` guided step-by-step text ideas each, but raster illustrated cards remain `1–3` per hub (`0` raster `<img>` elements on `/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/pencil-drawing-ideas`, and `/hard-things-to-draw`).
4. **Completed (TASK SEO 02):** Centralized `src/data/seo.json` + `src/lib/seo.ts` (`buildPageMetadata()`), removed hardcoded homepage canonical from `src/app/layout.tsx`, added `viewport` (`themeColor: "#f9f7ef"`), upgraded all `25` routes to exact approved titles, descriptions (`117–152` chars), and complete matching `openGraph` + `twitter` (`summary_large_image`) tags.

---

## 1. Technical SEO Findings

| Area | Status | Verified Observation |
| --- | :---: | --- |
| **HTTP Status Codes** | Pass | All `25` registered routes return `200`; unknown URL (`/definitely-does-not-exist-xyz`) returns `404` with custom [not-found.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/app/not-found.tsx). |
| **Canonical URLs** | Pass | Consistent preferred origin `https://thingstodrawtoday.com`, no trailing slashes (`/` root has origin only). Every route self-references accurately via `buildRouteMetadata()`. |
| **Robots (`robots.txt` & meta)** | Pass | Preview mode returns `Allow: /` with **no** sitemap directive + `<meta name="robots" content="noindex, nofollow">` + `X-Robots-Tag: noindex, nofollow`. Public mode returns `Allow: /`, `Sitemap: https://thingstodrawtoday.com/sitemap.xml`, `Host: https://thingstodrawtoday.com`, and emits `index, follow` only on `releaseReady: true` routes (`noindex, follow` on the other 23). |
| **XML Sitemap (`src/app/sitemap.ts`)** | Pass (Gated) | Preview emits empty `<urlset>`. Public emits only `releaseReady: true` routes (`2` URLs currently). Statically prerendered (`○ /sitemap.xml`). **Enhancement (P2):** add explicit ISO `lastModified` dates from real content edits (never `new Date()`). |
| **Duplicate Titles / Descriptions** | Pass | `0` duplicate `<title>` tags and `0` duplicate `<meta name="description">` tags across all 25 routes. |
| **Heading Hierarchy (`H1`)** | Pass | Every single page renders exactly `1` semantic `<h1>`. Category hub `CategoryIdeasList` uses `headingLevel={2}` so headings flow cleanly (`H1 → H2 → H3`). |
| **SSR HTML Discoverability** | Pass | Important content (hero default drawing, subject tiles + counts, 30 guided text ideas per hub, FAQs, guides, breadcrumbs) is present in initial server-rendered HTML without client JS. |
| **Image Optimization & Alt Text** | Pass | `103` rendered `<img>` elements across crawled preview pages; **`0`** missing or empty `alt` attributes. `DrawingImage` uses `object-contain`, explicit dimensions, and responsive `sizes`. |
| **Open Graph & Twitter Cards** | **Pass (Fixed SEO 02)** | All `25/25` routes emit unique, matching `og:title`, `og:description`, `og:url`, `og:type`, `og:site_name`, `og:image` (`1200×630`, HTTP `200`), `og:image:alt`, `twitter:card` (`summary_large_image`), `twitter:title`, `twitter:description`, `twitter:image`, and `twitter:image:alt`. Previously `11` routes inherited homepage tags; resolved via [seo.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/seo.ts) + [seo.json](file:///Users/riponchakma/Documents/thingstodraw/src/data/seo.json). |
| **Broken Internal Links** | Pass | `0` broken internal links across all 25 routes. |
| **Orphan Pages** | Pass (Footer) | Every route is linked from [site-footer.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/components/layout/site-footer.tsx) in preview mode (and gated cleanly in public mode). Main-content (`<main>`) orphan check below flags weakly linked pages. |
| **Structured Data (JSON-LD)** | Pass (Minor P2) | Homepage: `WebSite`. Collections/Tools/Subjects/Info: `BreadcrumbList`. All 4 Guides: `BreadcrumbList` + `Article` (3 `/guides/*` pages emit a valid top-level JSON array `[BreadcrumbList, Article]`, `/how-to-draw-cute-things` emits two separate `<script>` tags). No fabricated ratings, reviews, authors, or FAQ schema. |
| **Title/Description Lengths** | **Pass (Fixed SEO 02)** | All `25` titles are concise & unique (`26–57` chars); all `25` descriptions are concise, accurate, and unique (`117–152` chars). Hardcoded root canonical removed from [layout.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/app/layout.tsx); `theme-color: #f9f7ef` added via `viewport`. |
| **Analytics & Verification** | Pending (P1) | `GOOGLE_SITE_VERIFICATION` env var wired in [layout.tsx](file:///Users/riponchakma/Documents/thingstodraw/src/app/layout.tsx); not set until owner provides token. |

---

## 2. Keyword Ownership & Cannibalization Review

All approved keyword clusters have clear single-page ownership:

- **Homepage (`/`)** owns broad discovery: *things to draw*, *what to draw*, *stuff to draw*, *something to draw*, *drawing ideas*, *things to sketch*.
- **Interactive Tools:** `/random-things-to-draw` (*random things to draw*, *what should I draw*, *random drawing generator*) vs. `/drawing-prompt-generator` (*drawing prompt generator*, *drawing prompts*, *art prompts*). Keep their value propositions distinct — single-subject spinner vs. multi-part scene composer (subject + setting + twist).
- **Mood/Difficulty Collections:** `/easy-things-to-draw`, `/cute-things-to-draw`, `/things-to-draw-when-bored`, `/cool-things-to-draw`, `/fun-things-to-draw`, `/pencil-drawing-ideas`, `/hard-things-to-draw`.
- **Subject Hubs (6):** `/animals-to-draw`, `/objects-to-draw`, `/nature-drawing-ideas`, `/space-drawing-ideas`, `/food-drawing-ideas`, `/fantasy-drawing-ideas`.
- **Educational Guides (4):** `/how-to-draw-cute-things`, `/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/guides/drawing-with-shapes`.

### Potential Overlap Watchlist (Low Risk, Monitor After Launch)
1. **Cute Things to Draw (`/cute-things-to-draw`) vs. How to Draw Cute Things (`/how-to-draw-cute-things`):** Intent is properly split (browsing inspiration vs. 4-step strawberry tutorial). Keep reciprocal links strong.
2. **Animals to Draw (`/animals-to-draw`) vs. Cute Things to Draw (`/cute-things-to-draw`):** Differentiate by breadth (pets + wildlife + pose anatomy vs. cute rounded expressions across animals/food/objects).
3. **Random Things to Draw (`/random-things-to-draw`) vs. Drawing Prompt Generator (`/drawing-prompt-generator`):** Ensure copy explicitly distinguishes *random subject picker* from *customizable scene/art prompt composer*.
4. **Space Drawing Ideas (`/space-drawing-ideas`) vs. `/guides/how-to-draw-a-moon` & `/guides/how-to-draw-a-star`:** Properly split (collection hub vs. focused step-by-step construction lessons).

---

## 3. Live Rendered Audit Snapshot (All `25` Routes)

| Route | Words (`<main>`) | `<img>` (noAlt) | `<main>` Inbound | OG / Twitter Match | JSON-LD | `releaseReady` |
| --- | ---: | :---: | ---: | :---: | --- | :---: |
| `/` | 1,000 | 37 (0) | 24 | Pass / Pass | `WebSite` | `true` |
| `/random-things-to-draw` | 846 | 22 (0) | 9 | Pass / Pass | `BreadcrumbList` | `true` |
| `/drawing-prompt-generator` | 625 | 1 (0) | 4 | Pass / Pass | `BreadcrumbList` | `false` |
| `/easy-things-to-draw` | 612 | 15 (0) | 14 | Pass / Pass | `BreadcrumbList` | `false` |
| `/cute-things-to-draw` | 417 | 6 (0) | 7 | Pass / Pass | `BreadcrumbList` | `false` |
| `/things-to-draw-when-bored` | 760 | 1 (0) | 3 | Pass / Pass | `BreadcrumbList` | `false` |
| `/cool-things-to-draw` | 377 | 3 (0) | 5 | Pass / Pass | `BreadcrumbList` | `false` |
| `/fun-things-to-draw` | 812 | 3 (0) | 5 | Pass / Pass | `BreadcrumbList` | `false` |
| `/how-to-draw-cute-things` | 665 | 5 (0) | 3 | Pass / Pass | `BreadcrumbList`, `Article` | `false` |
| `/guides/how-to-draw-a-moon` | 491 | 0 (0) | 3 | Pass / Pass | `BreadcrumbList`, `Article` | `false` |
| `/guides/how-to-draw-a-star` | 410 | 0 (0) | **1** | Pass / Pass | `BreadcrumbList`, `Article` | `false` |
| `/guides/drawing-with-shapes` | 405 | 3 (0) | 3 | Pass / Pass | `BreadcrumbList`, `Article` | `false` |
| `/pencil-drawing-ideas` | 409 | 0 (0) | **2** | Pass / Pass | `BreadcrumbList` | `false` |
| `/hard-things-to-draw` | 514 | 0 (0) | 3 | Pass / Pass | `BreadcrumbList` | `false` |
| `/objects-to-draw` | 1,522 | 3 (0) | 5 | Pass / Pass | `BreadcrumbList` | `false` |
| `/animals-to-draw` | 1,452 | 1 (0) | 3 | Pass / Pass | `BreadcrumbList` | `false` |
| `/nature-drawing-ideas` | 1,440 | 1 (0) | 5 | Pass / Pass | `BreadcrumbList` | `false` |
| `/space-drawing-ideas` | 1,426 | 1 (0) | 4 | Pass / Pass | `BreadcrumbList` | `false` |
| `/food-drawing-ideas` | 1,456 | 1 (0) | **2** | Pass / Pass | `BreadcrumbList` | `false` |
| `/fantasy-drawing-ideas` | 1,492 | 2 (0) | **2** | Pass / Pass | `BreadcrumbList` | `false` |
| `/about` | 94 | 0 (0) | 0 | Pass / Pass | `BreadcrumbList` | `false` |
| `/editorial-approach` | 240 | 0 (0) | 1 | Pass / Pass | `BreadcrumbList` | `false` |
| `/contact` | **25** | 0 (0) | 1 | Pass / Pass | `BreadcrumbList` | `false` |
| `/privacy` | 186 | 0 (0) | 0 | Pass / Pass | `BreadcrumbList` | `false` |
| `/terms` | 85 | 0 (0) | 0 | Pass / Pass | `BreadcrumbList` | `false` |

---

## 4. Prioritized Action Plan (P0–P3)

### P0 — Critical Launch Blockers
1. **Complete human editorial review & publish real drawings:** Review and promote the `9` active drafts and `20` completed `staging/` WebPs (plus generate remaining subjects once `gemini-nano-banana-3` quota resets). Until `status: "published"` drawings exist, public mode serves empty galleries on `/` and `/random-things-to-draw`.
2. **Keep `TTD_CONTENT_MODE` aligned per deployment:** Keep `preview` deployments on `TTD_CONTENT_MODE=preview` (`noindex, nofollow` + empty sitemap). Only deploy `main` in `public` mode once `npm run validate:release` and `npm run test:release` pass.

### P1 — High-Impact Quick Wins (Pre-Launch & Early Release)
1. **~~Fix inherited `twitter:` and `openGraph:` metadata on `11` routes~~ (Completed — TASK SEO 02):** All `25` routes now use `buildPageMetadata()` backed by `src/data/seo.json` + `src/lib/seo.ts`.
2. **Strengthen `<main>` internal links to under-linked routes:**
   - `/guides/how-to-draw-a-star` (`1` → `3+` links: add contextual links from `/easy-things-to-draw`, `/cool-things-to-draw`, `/guides/drawing-with-shapes`).
   - `/food-drawing-ideas` (`2` → `4+` links: add from `/easy-things-to-draw`, `/how-to-draw-cute-things`).
   - `/fantasy-drawing-ideas` (`2` → `4+` links: add from `/cool-things-to-draw`, `/things-to-draw-when-bored`).
   - `/pencil-drawing-ideas` (`2` → `4+` links: add from `/easy-things-to-draw`, `/hard-things-to-draw`).
3. **Complete owner inputs for Trust & Contact pages:** Real contact destination for `/contact` (currently `25` words), owner attribution for `/about`, legal review for `/privacy` & `/terms`, and `GOOGLE_SITE_VERIFICATION` token.
4. **Promote `staging/` illustrations as reviewed:** Immediately doubles/triples artwork on Food (`1 → 11`), Animals (`1 → 5`), Objects (`3 → 4`), Nature (`1 → 3`), Fantasy (`2 → 3`), Space (`1 → 2`) — including `five-point-star` right for `/guides/how-to-draw-a-star`.

### P2 — Additional Optimization Opportunities
1. **Expand short meta descriptions (`79–94` chars) to ~`120–150` chars** using concrete visual details (no stuffing). See exact suggestions in [keyword-page-mapping.csv](file:///Users/riponchakma/Documents/thingstodraw/docs/seo/keyword-page-mapping.csv).
2. **Add real `lastModified` ISO dates to `src/app/sitemap.ts`** when routes flip to `releaseReady: true` (avoid dynamic `new Date()` so `/sitemap.xml` stays statically prerendered `○`).
3. **Add `CollectionPage` JSON-LD** to collection/subject hubs once populated with published drawings.
4. **Add raster WebP references** to `/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/pencil-drawing-ideas`, and `/hard-things-to-draw` as artwork finishes.
5. **Deepen `/cool-things-to-draw` (`377` words)** and `/guides/drawing-with-shapes` (`405` words) with concise, practical visual comparisons after artwork arrives.
6. **Standardize JSON-LD emission style** on the 4 guides (either all single array or all separate `<script>` tags — cosmetic consistency only, both are valid).

### P3 — Future Expansion Opportunities
1. **Continue `sketchbook-v1` illustration production** toward `120` → `189`+ unique WebPs across all 6 categories (see [task-46-resumable-illustration-batch.md](file:///Users/riponchakma/Documents/thingstodraw/docs/review/task-46-resumable-illustration-batch.md)).
2. **Optional `image:image` entries in `sitemap.xml`** once full reviewed illustration catalogs are published on canonical hub pages.
3. **Search Console query-driven iteration** after launch — expand existing collections/FAQs using real impression/CTR data rather than mass-producing near-duplicate keyword pages.

---

## 5. Programmatic SEO & Index-Bloat Safeguards
- **Verified clean:** Filter states, search queries, saved drawings (`localStorage`), generator results, and drawing dialogs have **no** indexable URLs and are absent from `route-registry.ts` and `sitemap.ts`.
- Keep individual drawing references inside the accessible dialog until a specific drawing earns clear standalone demand and full tutorial depth.

## 6. Post-Launch Measurement Plan
1. Submit `https://thingstodrawtoday.com/sitemap.xml` in Google Search Console once `TTD_CONTENT_MODE=public` serves published drawings.
2. Monitor **Page indexing** (ensure only `releaseReady: true` routes show *Indexed* and no `noindex` URLs leak into the sitemap).
3. Track Search Console CTR & query overlap for the watchlist pairs (`random-things-to-draw` vs `drawing-prompt-generator`; `cute-things-to-draw` vs `how-to-draw-cute-things`).
4. Review Core Web Vitals (`LCP ≤ 2.5s`, `INP ≤ 200ms`, `CLS ≤ 0.1`) in field data (CrUX / GSC) after live traffic arrives — do not infer field CWV from local tests.
5. Activate the privacy-conscious analytics abstraction documented in [analytics.md](file:///Users/riponchakma/Documents/thingstodraw/docs/analytics.md) only after owner configuration & consent settings are ready.
