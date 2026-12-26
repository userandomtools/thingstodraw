# Prompt 43 — Release Verification & Discovery Measurement Record

Verification run date: `2026-12-26` (local production build, default `public` mode, Next.js `16.5.3` Turbopack). **No deployment performed.**

## Analytics Wiring Summary

All 14 events in `src/lib/analytics.ts` are now wired once at their real UI interactions. External transport stays **disabled by default** until `NEXT_PUBLIC_ANALYTICS_ENABLED=true`, user consent is granted via `setAnalyticsConsent(true)`, and an adapter is registered. Raw search query text is never emitted.

Consecutive deliberate rolls in `HomeHero` and `ExpandedGenerator` pass per-click monotonic `dedupeKey` values (`roll_request:<surface>:<seq>`, `roll_result:<surface>:<seq>`) so rapid deliberate rolls within `1500ms` are never suppressed while identical double-fires remain deduplicated.

| Component | Events |
| --- | --- |
| `src/components/home/home-hero.tsx` | `discovery_view`, `roll_request`, `roll_result`, `filter_apply`, `zero_results` |
| `src/components/generator/expanded-generator.tsx` | `discovery_view`, `roll_request`, `roll_result`, `filter_apply`, `zero_results` |
| `src/components/home/category-explorer.tsx` | `category_select` |
| `src/components/drawings/drawing-dialog-provider.tsx` | `drawing_open`, `related_drawing_click` |
| `src/components/home/see-how-it-starts.tsx` | `step_reveal` |
| `src/components/search/search-dialog.tsx` | `search_complete`, `zero_results` (`350ms` debounce, zero raw text) |
| `src/components/drawings/saved-drawings-provider.tsx` | `save_drawing`, `remove_saved_drawing` |
| `src/components/home/five-minute-challenge.tsx` | `challenge_start` |
| `src/components/home/drawing-guides-section.tsx` | `guide_open` |

## 25-Route Pass/Fail Matrix (`public` Mode)

All `25` routes returned `HTTP 200`, valid self-referencing no-trailing-slash canonicals (`https://thingstodrawtoday.com...`), unique `<title>` and `<meta name="description">`, single `<h1>`, `<main>` landmark, `BreadcrumbList` JSON-LD (on all sub-routes), zero leaked draft labels, and zero links from `releaseReady: true` routes to deferred routes.

- **Indexable & in `sitemap.xml` (`2` routes):**
  - `/` — PASS (`index, follow`)
  - `/random-things-to-draw` — PASS (`index, follow`)
- **Deferred & `noindex, follow` (`23` routes, excluded from `sitemap.xml`):**
  - Tools/Collections/Subjects: `/drawing-prompt-generator`, `/easy-things-to-draw`, `/cute-things-to-draw`, `/things-to-draw-when-bored`, `/cool-things-to-draw`, `/fun-things-to-draw`, `/pencil-drawing-ideas`, `/hard-things-to-draw`, `/objects-to-draw`, `/animals-to-draw`, `/nature-drawing-ideas`, `/space-drawing-ideas`, `/food-drawing-ideas`, `/fantasy-drawing-ideas` — all PASS (`noindex, follow`)
  - Guides: `/how-to-draw-cute-things`, `/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/guides/drawing-with-shapes` — all PASS (`noindex, follow`)
  - Trust/Info: `/about`, `/editorial-approach`, `/contact`, `/privacy`, `/terms` — all PASS (`noindex, follow`)
- **Bad paths & pagination:** `/this-route-does-not-exist`, `/objects-to-draw/page/0`, `/objects-to-draw/page/999` → all `HTTP 404`.
- **`robots.txt`:** `Allow: /`, `Sitemap: https://thingstodrawtoday.com/sitemap.xml`, `Host: https://thingstodrawtoday.com`.
- **Denied `localStorage`:** passed on `/` with no runtime crash.

## Lab Observations vs. Field Targets

> Synthetic local measurements are **not** field data. Real-user p75 Core Web Vitals require production traffic after launch.

- **Cold lab observation on `/` (`320×720`, public empty state):** document `9,977 B`, JS scripts `241,886 B`, images `0 B` (`0` published drawings), `DOMContentLoaded` `78 ms`, `0` console errors, `0` failed requests, `0` horizontal overflow across `320`, `390`, `768`, and `1440 px`, `0` skipped heading levels, `0` duplicate IDs.
- **Cold lab observation on `/random-things-to-draw`:** document `11,059 B`, `0` horizontal overflow across `320`, `390`, `768`, and `1440 px`.
- **Field targets (p75, post-launch):** `LCP ≤ 2.5 s`, `INP ≤ 200 ms`, `CLS ≤ 0.1`.

## Launch Blockers

1. **Published artwork inventory:** `0` published drawings (`9` drafts, `119` pending manifest briefs, `0` `reviewEvidence`). Public homepage and `/random-things-to-draw` render honest empty states until reviewed artwork is promoted.
2. **Owner & legal inputs:** see `docs/review/trust-and-contact-owner-checklist.md` (operator identity, verified contact email/endpoint, licensing confirmation, hosting log retention, jurisdiction, legal review).
3. **Hosting & DNS not configured:** no `.env*`, hosting config, or `GOOGLE_SITE_VERIFICATION` token is set in this repo.
4. **Image-generation quota:** `gemini-nano-banana-3` quota reset expected around `2026-12-26T14:55Z` (`20:25 IST`).
5. **`npm ci` not executed in this turn:** skipped to avoid deleting local `node_modules` without confirmed offline cache/network. Run `npm ci` in CI before any authorized deployment.

## Search Console Review Cadence (Post-Launch)

- **Weekly:** check crawl stats, Coverage/Indexing errors, `sitemap.xml` ingestion, and broken image/asset reports across web and image search.
- **Every 28 days:** compare web and image query performance by page; watch for query overlap, CTR gaps in comparable positions, zero-result search/filter rates, `step_reveal` per `discovery_view` session, and category demand. Keep popularity/trending labels disabled until representative real traffic exists. Improve existing ranking pages before creating new wording variants.

## Rollback Procedure

1. Promote the prior known-good deployment in the hosting provider UI (preferred).
2. Or revert the release commit (`git revert <bad-sha>`) on `main` and redeploy through CI (never force-push).
3. For emergency SEO containment: set affected route `releaseReady: false` in `src/lib/route-registry.ts`, rebuild (removes it from `sitemap.xml` and emits `noindex, follow`), and redeploy.
4. Post-rollback smoke test: confirm `HTTP 200` on `/`, `/random-things-to-draw`, `/robots.txt`, `/sitemap.xml`, and `HTTP 404` on unknown paths.
