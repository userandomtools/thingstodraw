# Subject Taxonomy Expansion Plan & Gap Audit

Internal editorial & SEO planning document. **Do not create new public routes until the recommended category passes its 12-reference editorial gate.**

**Created:** `2026-12-28`  
**Current catalog baseline:** `29` published drawings · `7` staged drafts awaiting review (`3 space`, `2 fantasy`, `2 objects`) · `92` briefed awaiting generation · `61` unbriefed ideas.  
**Header navigation rule:** Keep [navigation.ts](../../src/lib/navigation.ts) unchanged at 5 top-level links (`Explore`, `Easy`, `Cute`, `Guides`, `Tools`) plus `Roll a Drawing`. Discover all future approved categories via `/#explore` and contextual footer/internal links.

---

## 1. Existing Taxonomy Baseline

- **Primary categories (`6` enabled in `src/data/categories.json`):** `animals` (`5` pub), `objects` (`4` pub / `2` staged), `nature` (`4` pub), `food` (`11` pub), `space` (`2` pub / `3` staged), `fantasy` (`3` pub / `2` staged).
- **Collections (`5` published in `src/data/collections.json`):** `easy-things-to-draw`, `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored`, `fun-things-to-draw`.
- **Guides (`8` live in `src/app/guides/`):** `how-to-draw-a-moon`, `how-to-draw-a-star`, `drawing-with-shapes`, `what-to-draw-in-a-sketchbook`, `birthday-card-drawing-ideas`, `valentines-day-drawing-ideas`, `mothers-day-drawing-ideas`, `whiteboard-drawing-ideas`.
- **Deferred collection hubs (`releaseReady: false`):** `/pencil-drawing-ideas`, `/hard-things-to-draw`.
- **Tools (`3` live):** `/random-things-to-draw`, `/drawing-prompt-generator`, `/what-to-draw-wheel`.

---

## 2. 12-Subject Evaluation Matrix (Priority Order)

> **Keyword transparency:** [Keywords.csv](../../../../Downloads/Plan/Keywords.csv) contains verified Semrush rows only for Greeting Card (`birthday card`), Seasonal (`valentine's day`, `mother's day`), and bored/classroom queries. **No search-volume figures are invented** for the remaining candidate subjects — target-country research should confirm exact priority before launching each new route.

| Priority | Candidate Subject | Existing Overlap | Current Illustrated Art | Primary Search Intent | Recommended Classification | Gate / Rationale |
| :---: | --- | --- | :---: | --- | --- | --- |
| **P1-1** | **Patterns and Doodles** | None (adjacent to `/things-to-draw-when-bored` & `/guides/what-to-draw-in-a-sketchbook`) | `0` pub / `0` staged | Repeatable borders, margin fillers, calming grid/mandala motifs | **Future Standalone Category** (`/patterns-and-doodles` or `/doodle-ideas`) | Zero cannibalization with existing 6 subjects. Launch **only** after `12` reviewed illustrated references exist. |
| **P1-2** | **Flowers** | Strong overlap with **`nature`** (`single-tulip` pub; `rose-in-bloom`, `sunflower-head`, `water-lily` briefed; `round-daisy`, `lotus-pod` ideas) | `1` pub (`single-tulip`) | Specific botanical flower tutorials & simple blooms | **Start as Tag/Filter inside `nature`** (promote to Standalone Category only after `12` unique flower WebPs exist *and* SERP intent justifies splitting from `nature`) | Avoids thinning `nature` (currently `4` published) or duplicating `nature-drawing-ideas`. |
| **P1-3** | **Vehicles** | Minor (`paper-airplane` pub in `objects`; `folding-bicycle` briefed in `objects`; `launching-rocket` staged in `space`) | `0` true vehicle pub (`paper-airplane` is origami) | Cars, bikes, boats, trains, planes, construction/flight | **Future Standalone Category** (`/vehicles-to-draw`) | Distinct silhouette & perspective practice. Launch after `12` reviewed vehicle references exist (reusing `folding-bicycle` once drawn). |
| **P1-4** | **People and Poses** | None (zero human anatomy/pose records) | `0` pub / `0` staged | Gestures, simple faces, proportions, waving hands, action poses | **Future Standalone Category** (`/people-and-poses`) | Distinct learning intent and supports future `/hard-things-to-draw` hands/anatomy requirements. Needs careful style consistency review. |
| **P2-5** | **Buildings and Architecture** | Minor (`mushroom-cottage`, `enchanted-door` briefed in `fantasy`; `observatory-dome` idea in `space`) | `0` pub / `0` staged | Houses, storefronts, castles, perspective rooftops | **Sub-group / Tag inside `objects` & `fantasy` initially** → evaluate Standalone Category later | Prevents thin route while `objects` is still building toward `12`. |
| **P2-6** | **Pixel Art** | None | `0` pub / `0` staged | Grid-based blocky sprites & retro icons | **Style Filter (`styles: ["pixel-art"]`)** — *not* a subject category | Pixel art is a *medium/style* (like `colored-pencil` or `line-art`), not a subject. Creating a category page would duplicate subject taxonomies. |
| **P2-7** | **Landscape Drawings** | Strong overlap with **`nature`** (`mountain-lake` briefed; `island-ridge`, `canyon-wall` ideas; `nebula-over-mountains` in `space`) | `0` pub / `0` staged | Horizons, mountains, lakes, atmospheric layering | **Tag/Section inside `nature`** initially (re-evaluate as guide or standalone once `nature` ≥ `12`) | Keeps `nature` cohesive and avoids cannibalizing `nature-drawing-ideas`. |
| **P2-8** | **Cartoon Drawing Ideas** | Strong overlap with **`cute-things-to-draw`** & **`how-to-draw-cute-things`** | Existing style overlap (`sketchbook-v1` is stylized/rounded) | Expressive eyes, exaggerated silhouettes, original characters | **Collection / Style Tag**, not a duplicate category | Risk of cannibalizing `cute-things-to-draw` unless scoped narrowly to *original* character expressions (no copyrighted characters!). |
| **P3-9** | **Sports** | None | `0` pub / `0` staged | Balls, gear, athletic action silhouettes | **Deferred (Tag inside `objects` / `people-and-poses` later)** | Low immediate fit until `objects` and `people-and-poses` mature. |
| **P3-10** | **School Objects** | Direct overlap with **`objects`** (`short-yellow-pencil` pub; `binder-clip-side` briefed; `pocket-notebook` idea) | `1` pub (`short-yellow-pencil`) | Pencils, notebooks, backpacks, rulers, classroom doodles | **Tag inside `objects`** (`tags: ["school"]`) + cross-link from `/things-to-draw-when-bored` | Already verified classroom intent in `Keywords.csv` (`what to draw in class`: `140`). No separate category needed. |
| **P3-11** | **Greeting Card Drawings** | Already live: **`/guides/birthday-card-drawing-ideas`**, **`/guides/valentines-day-drawing-ideas`**, **`/guides/mothers-day-drawing-ideas`** | Covered by existing guide SVGs + published card motifs | Front-cover icons, borders, thank-you/birthday card layouts | **Guide Collection** (existing `/guides/*` pattern) | Matches verified `Keywords.csv` intent (`390`/`260`/`390` birthday card queries). Do not duplicate as a primary category. |
| **P3-12** | **Seasonal Drawing Ideas** | Already live: **`/guides/valentines-day-drawing-ideas`**, **`/guides/mothers-day-drawing-ideas`** (`maple-leaf` pub in `nature`) | `1` nature seasonal WebP + `2` live seasonal guides | Holiday & season-specific drawing sets (autumn, winter, spring, summer) | **Seasonal Guide Set** (expand one verified holiday guide at a time) | Avoids stale/empty off-season category hubs. |

---

## 3. First Production Subject Gap Audit (`48` Subjects)

Checked against all `29` published drawings, `7` staged drafts, `92` briefed `pendingBriefs`, and `180` written ideas. **Do not create duplicate IDs** where matches already exist.

### A. Patterns and Doodles (`0 / 12` ready — `12` new records needed)
All 12 are completely greenfield (`0` published, `0` staged, `0` briefed, `0` ideas):
`wave-pattern`, `checkerboard-pattern`, `repeating-stars`, `simple-mandala`, `leaf-border`, `geometric-tiles`, `spiral-pattern`, `heart-pattern`, `flower-border`, `mountain-pattern`, `bubble-pattern`, `zigzag-pattern`.

### B. Vehicles (`0 / 12` true vehicles ready — `1` reusable brief, `1` adjacent object)
| Candidate Subject | Existing Match | Action |
| --- | --- | --- |
| Bicycle | Briefed + idea: **`folding-bicycle`** (`objects`) | Reuse `folding-bicycle` (do not duplicate as `bicycle`). |
| Airplane | Adjacent published: `paper-airplane` (`objects`) | Origami paper glider is distinct; create new **`propeller-airplane`** or **`simple-airplane`** ID if adding real aircraft. |
| Simple car, Race car, Train, Bus, Tractor, Helicopter, Sailboat, Motorcycle, Truck, Hot air balloon | None (`0` matches) | `10` new briefs + illustrations needed. |

### C. People and Poses (`0 / 12` ready — `12` new records needed)
All 12 are completely greenfield (`0` published, `0` staged, `0` briefed, `0` ideas):
`standing-figure`, `walking-figure`, `running-figure`, `sitting-figure`, `waving-hand` *(also directly helps future `/hard-things-to-draw` hands requirement)*, `simple-face`, `side-profile`, `cartoon-eyes`, `dancing-figure`, `jumping-figure`, `reading-pose`, `drawing-pose`.

### D. Flowers (`1 / 12` published — `5` reusable matches inside `nature`)
| Candidate Subject | Existing Match | Action |
| --- | --- | --- |
| Tulip | **Published:** `single-tulip` (`nature`) | **Reuse** — already live & verified. |
| Rose | Briefed + idea: **`rose-in-bloom`** (`nature`) | **Reuse** existing brief ID. |
| Sunflower | Briefed + idea: **`sunflower-head`** (`nature`) | **Reuse** existing brief ID. |
| Lily | Briefed + idea: **`water-lily`** (`nature`) | **Reuse** existing brief ID (note: water lily vs. garden lily). |
| Daisy | Idea only: **`round-daisy`** (`nature`) | **Reuse** idea ID (`daisy-teacup` is a cup motif in `objects`, not a standalone flower). |
| Lotus | Adjacent idea: `lotus-pod` (`nature`) | Pod is distinct from blooming flower; create **`lotus-flower`** if adding full bloom. |
| Lavender, Poppy, Hibiscus, Daffodil, Cherry blossom, Carnation | None (`0` matches) | `6` new briefs + illustrations needed. |

---

## 4. Recommended Rollout Sequence (One Category at a Time)

1. **First:** Finish Milestone 1 (`12` reviewed illustrations) for the existing `6` categories (currently `29` published + `7` staged; `36` remaining to reach `12` incl. staged — see [illustration-recovery-report.md](../review/illustration-recovery-report.md)).
2. **First new standalone category candidate:** **`Patterns and Doodles`** (`12` greenfield subjects, zero cannibalization, pairs naturally with `/things-to-draw-when-bored`, `/easy-things-to-draw`, and `/guides/what-to-draw-in-a-sketchbook`).
3. **Second expansion:** **`Flowers` as a `nature` tag/section** (reusing `single-tulip`, `rose-in-bloom`, `sunflower-head`, `water-lily`, `round-daisy` first) — only promote to a standalone route if `nature` stays healthy at ≥ `12` and search intent warrants splitting.
4. **Third expansion:** **`Vehicles`** (`12` subjects, reusing `folding-bicycle`).
5. **Fourth expansion:** **`People and Poses`** (`12` subjects, prioritizing `waving-hand` so it supports future `/hard-things-to-draw` comparisons).

---

## 5. Standalone Category Release Gate Checklist

Before creating or indexing **any** new standalone category route:
- [ ] `≥ 12` unique, reviewed, published `1200×1200` `sketchbook-v1` WebPs (all 4 `review.*` flags backed by real `reviewEvidence`).
- [ ] Natural H1, short helpful intro, image-first gallery, difficulty filters (non-indexable query state!), beginner recommendations, category-specific drawing challenge, related guides, and bidirectional internal links.
- [ ] Unique metadata in `src/data/seo.json`, entry in `src/lib/route-registry.ts`, JSON-LD in `src/lib/schema/route-graph.ts`, and `1200×630` OG PNG via `scripts/generate-og-images.mjs` (generated before `build:vinext`).
- [ ] Discoverable via `/#explore` and footer/contextual links without bloating the 5-item top header nav.
- [ ] Verified: `validate:data`, `validate:release`, `test:release`, `test:seo`, `320px`/`390px`/`1440px` visual & keyboard QA.
