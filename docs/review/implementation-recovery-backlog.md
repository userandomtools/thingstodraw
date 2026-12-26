# Implementation Completion Audit & Recovery Backlog

Audit date: `2026-12-26` · Branch: `pre-release/content-production` (`be40aca`) · Next.js `16.5.3`

> **Single source of truth:** `src/data/editorial-manifest.json` remains the sole machine-readable content production queue (`119` briefs + `reviewEvidence`). No duplicate queue file was created.

---

## 1. Executive Summary

- **Infrastructure & UI:** Technically complete and verified (`25` routes, `32/32` static pages, `79/79` live `[public]` readiness checks, `0` lint/TS errors, `0` secret leaks, `0` broken links).
- **Content & publication:** **`0` published drawings.** All `9` active catalog records remain `status: "draft"` (`illustrationApproved: 9`, other three flags `false`). Another `12` unique WebPs + complete draft records sit in `staging/` awaiting human review. **`107` briefed subjects have no illustration yet** (blocked by `gemini-nano-banana-3` HTTP `429` quota reset ~`2026-12-26T14:55Z` / `20:25 IST`).
- **Public mode truth:** In default `public` mode, **zero `<img>` tags render on any of the 25 routes**, and `/` + `/random-things-to-draw` (the only two `index, follow` routes) display honest empty states.

---

## 2. Full Prompt-by-Prompt Classification (Prompts 01–43)

| # | Prompt | Status | Notes |
| --- | --- | --- | --- |
| 01 | Protect the homepage during publication | Fully Completed | `content-mode.ts` cleanly separates `preview` vs `public`; empty state verified |
| 02 | Unify indexability and route ownership | Fully Completed | `route-registry.ts` drives canonicals, robots, sitemap, footer, and mode-gated links |
| 03 | Prepare the catalog for 120 and 600 drawings | Fully Completed | Sharded JSON loaders, `editorial-manifest.json`, atomic batch importer, coverage script |
| 04 | Make the homepage scale without shipping every lesson | Fully Completed | Compact `catalogIndex` + cached `/api/drawings/[id]` and `/batch` endpoints |
| 05 | Give the homepage broad search coverage | Fully Completed | Local search covers title, aliases, category, tags, styles with exact-match priority |
| 06 | Review the existing nine and lock the illustration recipe | Partially Completed | Recipe locked (`docs/review/illustration-recipe.md`); `reviewEvidence` still `0` (`instructionsApproved`, `difficultyVerified`, `timeVerified` all `false`) |
| 07 | Animals artwork 1 to 12 | Blocked by External Service | `1` active + `1` staged (`loaf-rabbit`) + `10` wave-1 briefed (quota 429) |
| 08 | Objects artwork 1 to 12 | Blocked by External Service | `3` active + `1` staged (`open-envelope`) + `8` wave-1 briefed (quota 429) |
| 09 | Nature artwork 1 to 12 | Blocked by External Service | `1` active + `1` staged (`maple-leaf`) + `10` wave-1 briefed (quota 429) |
| 10 | Food & drinks artwork 1 to 12 | Awaiting Editorial Review | `1` active + `9` staged (all `food` wave-1 WebPs created!) + `2` wave-1 briefed |
| 11 | Space artwork 1 to 12 | Blocked by External Service | `1` active + `0` staged + `11` wave-1 briefed (quota 429) |
| 12 | Fantasy artwork 1 to 12 | Blocked by External Service | `2` active + `0` staged + `10` wave-1 briefed (quota 429) |
| 13 | Publish reviewed batches and expand homepage browsing | Technically Implemented | Homepage shelf expansion/paging built; `0` drawings published (no `reviewEvidence`) |
| 14 | Fix drawing references and guide links | Fully Completed | `guide-registry.ts` maps exact/technique links cleanly; broken `/guides/...` eliminated |
| 15 | Strengthen the existing random picker | Fully Completed | Snapshot history (cap 10), bag no-repeat, Surprise Me restore, preset fragments verified |
| 16 | Easy Things to Draw | Technically Implemented | Route, dynamic shape groups, tips, FAQs built; `7` draft / `0` published (`releaseReady: false`) |
| 17 | Cute Things to Draw | Technically Implemented | Route, curated groups, expression SVG built; `5` draft / `0` published (`releaseReady: false`) |
| 18 | Things to Draw When Bored | Technically Implemented | Route + `12` screen-free solo exercises built; `0` published refs (`releaseReady: false`) |
| 19 | How to Draw Cute Things | Technically Implemented | Route + 4-step strawberry SVGs built; strawberry still draft (`releaseReady: false`) |
| 20 | Cool Things to Draw | Technically Implemented | Route + 6 before/after SVGs built; `3` draft / `0` published (`releaseReady: false`) |
| 21 | Fun Things to Draw | Technically Implemented | Route + 6 solo/2-player games built; `4` draft / `0` published (`releaseReady: false`) |
| 22 | Animals artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/animals-batch-22-briefs.md`); quota 429 |
| 23 | Objects artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/objects-batch-23-briefs.md`); quota 429 |
| 24 | Nature artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/nature-batch-24-briefs.md`); quota 429 |
| 25 | Food & drinks artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/food-batch-25-briefs.md`); quota 429 |
| 26 | Space artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/space-batch-26-briefs.md`); quota 429 |
| 27 | Fantasy artwork 13 to 20 | Blocked by External Service | `8` briefs queued (`docs/review/fantasy-batch-27-briefs.md`); quota 429 |
| 28 | Release 120 drawings and add crawlable paging | Technically Implemented | `pagination.ts` + `CrawlablePagination` + allowlist verified; `0/120` published |
| 29 | Drawing Prompt Generator | Technically Implemented | `/drawing-prompt-generator` scene composer complete (`releaseReady: false`) |
| 30 | Objects to Draw | Technically Implemented | Hub + cup-angle & key/camera SVGs built; `3` draft / `0` published |
| 31 | Animals to Draw | Technically Implemented | Hub + shape SVGs built; `1` draft / `0` published (`6px` heron tick noted) |
| 32 | Nature Drawing Ideas | Technically Implemented | Hub + leaf/petal/mountain/bark SVGs built; `1` draft / `0` published |
| 33 | Space Drawing Ideas | Technically Implemented | Hub + space SVGs built; `1` draft / `0` published |
| 34 | Food Drawing Ideas | Technically Implemented | Hub + food SVGs built; `1` draft / `0` published (`9` more staged!) |
| 35 | Fantasy Drawing Ideas | Technically Implemented | Hub + fantasy SVGs built; `2` draft / `0` published |
| 36 | How to Draw a Moon | Awaiting Illustration Production | Guide SVGs complete; awaits final moon WebPs (`releaseReady: false`) |
| 37 | How to Draw a Star | Awaiting Illustration Production | Guide SVGs complete; awaits final star WebPs + physical pencil test (`releaseReady: false`) |
| 38 | Drawing With Basic Shapes | Technically Implemented | Guide SVGs + `guide-registry.ts` wired; awaits reviewed refs (`releaseReady: false`) |
| 39 | Pencil Drawing Ideas | Awaiting Illustration Production | Value strip + cup shadow + 4 swatches built; `0/12` real graphite scans (`releaseReady: false`) |
| 40 | Hard Things to Draw | Awaiting Illustration Production | 4 worked comparisons built; `0/12` verified Hard drawings (`releaseReady: false`) |
| 41 | Expand one subject toward 108 references | Blocked by External Service | `8` new `objects` briefs queued (`21–28`); quota 429 (`80` more briefs to `108`) |
| 42 | Finish trust and contact pages | Awaiting Owner Information | Zero placeholders; form tested via mock sink; needs owner identity + endpoint |
| 43 | Measure discovery and verify public release | Technically Implemented | All `14` analytics events wired, `25/25` crawl passed; blocked from launch by `0` published drawings & owner inputs |

---

## 3. Drawing Inventory Reconciliation (Zero Double-Counting)

- **Total unique drawing IDs project-wide:** **`128`**
  - **Active catalog (`src/data/drawings/*.json`):** **`9`** records (`0` overlap with `staging/` or manifest)
    - Original WebPs in `public/images/drawings/`: **`9`**
    - Descriptions & step instructions complete: **`9 / 9`**
    - Review flags: `illustrationApproved: 9`, `instructionsApproved: 0`, `difficultyVerified: 0`, `timeVerified: 0`
    - Published: **`0`** (`9` draft)
  - **Pending manifest (`src/data/editorial-manifest.json`):** **`119`** unique briefs (`0` overlap with active `9`)
    - **`12` at `stage: "ready-for-catalog"`** — **1-to-1 match** with `staging/*/staged-records.json` AND `staging/*/*.webp` (`0` orphan WebPs, `0` missing WebPs, `12/12` descriptions & instructions complete, all review flags `false`).
    - **`107` at `stage: "briefed"`** — **`0` illustrations created yet** (`107` missing WebPs).
- **Total original illustrations on disk:** `9` active + `12` staged = **`21`**
- **Duplicate candidates:** **`0`** (IDs, slugs, file hashes, staged/active overlap all clean).
- **Delta vs. original `120` target:**
  - Prompts 01–27 planned **`120`** (`20` × `6` categories).
  - Prompt 41 added **`+8`** `objects` briefs (`20 → 28`), making **`128`** planned total.
  - Remaining illustrations needed for `120`: **`99`** (`120 - 21` existing WebPs). Remaining across full `128` queue: **`107`**.

---

## 4. Category Content Coverage

| Category | Active | Ill. Approved | Staged (WebP) | Missing Ill. | Published | Active E / M / H | Planned Total (incl. Active) | Planned E / M / H | Gap to 12 (Ill.) | Gap to 20 (Ill.) | Gap to 100 (Ill.) | Diversity Note |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| **Animals** | 1 | 1 | 1 | 18 | 0 | 1 / 0 / 0 | 20 | 10 / 7 / 3 | 10 | 18 | 98 | Only sleeping cat active (`loaf-rabbit` staged); zero motion/bird/sea active |
| **Objects** | 3 | 3 | 1 | 24 | 0 | 2 / 1 / 0 | 28 | 12 / 11 / 5 | 8 | 16 | 96 | Best initial mix (teacup, pencil, plane + envelope staged); zero hard/perspective active |
| **Nature** | 1 | 1 | 1 | 18 | 0 | 1 / 0 / 0 | 20 | 10 / 7 / 3 | 10 | 18 | 98 | Only mushroom active (`maple-leaf` staged); zero flowers/landscapes active |
| **Food** | 1 | 1 | 9 | 10 | 0 | 1 / 0 / 0 | 20 | 10 / 7 / 3 | 2 | 10 | 98 | **Closest to 12** (`10` illustrated total across active + staged!) |
| **Space** | 1 | 1 | 0 | 19 | 0 | 1 / 0 / 0 | 20 | 10 / 7 / 3 | 11 | 19 | 99 | Only ringed planet active; zero moons/stars/rockets staged |
| **Fantasy** | 2 | 2 | 0 | 18 | 0 | 1 / 1 / 0 | 20 | 9 / 8 / 3 | 10 | 18 | 98 | Only ghost + dragon active; zero magic objects/buildings staged |
| **Total** | **9** | **9** | **12** | **107** | **0** | **7 / 2 / 0** | **128** | **61 / 47 / 20** | **51** | **99** | **579** | Hard tier currently `0` active and `0` staged |

---

## 5. Individual Public Page Readiness (All 25 Routes)

Tested against live `public` production build (`http://127.0.0.1:3005`, `0` `<img>` tags rendered anywhere in `public` mode):

| Route | Purpose | Status | Active / Pub | Public Mode Output | Missing / Blocker | Index / Sitemap | Inbound Links (`public`) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | Core hub + Roll | Technically Implemented | 9 / 0 | Honest empty state (`svg:0, img:0`) | Publish reviewed drawings | `index, follow` / Yes | Header, Footer |
| `/random-things-to-draw` | Random picker | Technically Implemented | 9 / 0 | Honest empty state (`svg:0, img:0`) | Publish reviewed drawings | `index, follow` / Yes | `/` |
| `/drawing-prompt-generator` | Scene composer | Technically Implemented | N/A | Interactive composer works (`img:0`) | Final QA + release flip | `noindex, follow` / No | Hidden |
| `/easy-things-to-draw` | Easy collection | Technically Implemented | 7 / 0 | Empty state (`img:0`) | `12+` reviewed Easy | `noindex, follow` / No | Hidden |
| `/cute-things-to-draw` | Cute collection | Technically Implemented | 5 / 0 | Expression SVGs only (`svg:3, img:0`) | `12+` reviewed Cute | `noindex, follow` / No | Hidden |
| `/things-to-draw-when-bored` | Bored activities | Technically Implemented | 7 / 0 | 12 text prompts, empty refs (`img:0`) | Reviewed linked refs | `noindex, follow` / No | Hidden |
| `/cool-things-to-draw` | Cool collection | Technically Implemented | 3 / 0 | 6 SVG pairs only (`svg:12, img:0`) | `12+` reviewed Cool | `noindex, follow` / No | Hidden |
| `/fun-things-to-draw` | Fun games | Technically Implemented | 4 / 0 | 6 games text only (`img:0`) | Reviewed linked refs | `noindex, follow` / No | Hidden |
| `/how-to-draw-cute-things` | Cute guide | Technically Implemented | 1 / 0 | 4-step SVGs only (`svg:7, img:0`) | Publish strawberry | `noindex, follow` / No | Hidden |
| `/guides/how-to-draw-a-moon` | Moon guide | Awaiting Art | 0 / 0 | Step SVGs only (`svg:10, img:0`) | Moon WebPs + review | `noindex, follow` / No | Hidden |
| `/guides/how-to-draw-a-star` | Star guide | Awaiting Art | 0 / 0 | Step SVGs only (`svg:8, img:0`) | Star WebPs + pencil test | `noindex, follow` / No | Hidden |
| `/guides/drawing-with-shapes` | Shapes guide | Technically Implemented | 3 / 0 | Step SVGs only (`svg:13, img:0`) | Publish linked refs | `noindex, follow` / No | Hidden |
| `/pencil-drawing-ideas` | Graphite hub | Awaiting Art | 0 / 0 | Digital SVGs + `0 of 12` (`svg:7`) | `12` real graphite scans | `noindex, follow` / No | Hidden |
| `/hard-things-to-draw` | Hard hub | Awaiting Art | 0 / 0 | 4 SVG pairs + `0 of 12` (`svg:8`) | `12` verified Hard | `noindex, follow` / No | Hidden |
| `/objects-to-draw` | Subject hub | Technically Implemented | 3 / 0 | SVGs + empty msg (`svg:4`) | `12+` reviewed Objects | `noindex, follow` / No | Hidden |
| `/animals-to-draw` | Subject hub | Technically Implemented | 1 / 0 | SVGs + empty msg (`svg:5`) | `12+` reviewed Animals | `noindex, follow` / No | Hidden |
| `/nature-drawing-ideas` | Subject hub | Technically Implemented | 1 / 0 | SVGs + empty msg (`svg:4`) | `12+` reviewed Nature | `noindex, follow` / No | Hidden |
| `/space-drawing-ideas` | Subject hub | Technically Implemented | 1 / 0 | SVGs + empty msg (`svg:3`) | `12+` reviewed Space | `noindex, follow` / No | Hidden |
| `/food-drawing-ideas` | Subject hub | Technically Implemented | 1 / 0 | SVGs + empty msg (`svg:5`) | Review `9` staged + `2` more | `noindex, follow` / No | Hidden |
| `/fantasy-drawing-ideas` | Subject hub | Technically Implemented | 2 / 0 | SVGs + empty msg (`svg:4`) | `12+` reviewed Fantasy | `noindex, follow` / No | Hidden |
| `/about` | Brand info | Awaiting Owner Info | N/A | Clean copy (zero placeholders) | Owner identity sign-off | `noindex, follow` / No | Hidden |
| `/editorial-approach` | Review policy | Awaiting Owner Info | N/A | Clean copy (zero placeholders) | Owner sign-off | `noindex, follow` / No | Hidden |
| `/contact` | Feedback form | Awaiting Owner Info | N/A | Disabled honestly (`turned off`) | Server endpoint + email | `noindex, follow` / No | Hidden |
| `/privacy` | Privacy policy | Awaiting Owner Info | N/A | Accurate to `localStorage` | Log retention + legal review | `noindex, follow` / No | Hidden |
| `/terms` | Terms of use | Awaiting Owner Info | N/A | Clean baseline copy | Jurisdiction + legal review | `noindex, follow` / No | Hidden |

*Preview vs. public mismatch:* All `20` content/guide routes look populated in `TTD_CONTENT_MODE=preview`, whereas in `public` mode **zero** drawing `<img>` cards appear until drafts receive `reviewEvidence` and `status: "published"`.

---

## 6. Classification of Validation Requirements (Artificial vs. Necessary)

| Requirement | Class | Assessment |
| --- | --- | --- |
| Valid Zod schema, unique IDs/slugs, clean `/images/` paths, real WebP files & exact dimensions | **A. Technically necessary** | Prevents crashes, broken `<img>` tags, and duplicate keys |
| `publishedCount === 0` fails `validate:release` | **A. Technically necessary** | Stops launching an empty homepage into Google |
| `illustrationApproved` + `instructionsApproved` + `reviewEvidence` | **B. Editorial quality** | Protects drawing accuracy and alt text; keep strict |
| `difficultyVerified` | **B. Editorial quality** | Prevents wrong Easy/Hard sorting; reasonable to require before publishing |
| **Mandatory `timeVerified` + positive `estimatedMinutes` to publish** | **F. Unnecessary restriction (artificial blocker)** | **`src/lib/drawings.ts` ALREADY supports untimed references cleanly (`verifiedMinutes: null`)!** UI safely hides unverified time, yet `src/schemas/drawing.schema.ts` blocks publishing without `timeVerified: true`. Relaxing `timeVerified` (optional/nullable) would allow honest untimed publication with zero fake estimates |
| Minimum `12` items per collection/subject hub before indexing | **C. Product preference** | Good thin-content guardrail for SEO collections, not a hard technical requirement for `/` or `/random-things-to-draw` |
| Owner bio/contact endpoint before flipping `/about` & `/editorial-approach` | **B / D. Trust / optional wiring** | `/contact` MUST stay disabled until a real handler is wired (`onSubmitSink` is missing in `src/app/contact/page.tsx`); `/about` and `/editorial-approach` copy is already clean and could publish once operator name is confirmed |
| Analytics adapter (`NEXT_PUBLIC_ANALYTICS_ENABLED`) | **D. Optional integration** | Correctly disabled by default; NOT a publication blocker |
| `GOOGLE_SITE_VERIFICATION` token | **D. Optional integration** | Optional post-deploy DNS/meta check; NOT a build blocker |
| Hosting config (`vercel.json`, `wrangler.*`) | **D. Optional integration** | Depends on chosen host; Next.js deploys without custom files |
| `108 × 6 = 648` inventory target | **E. Future expansion target** | Long-term growth roadmap, never a launch blocker |

---

## 7. Prioritized Recovery Backlog

### P0 — Required Before Public Launch
| Task ID | Prompt(s) | Current → Expected | Missing Deliverables | Dependencies | Recommended Action | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| `REC-01` | 06 | `9` drafts (`0` evidence) → `9` published | Human review + `reviewEvidence` for the existing 9 records | Owner review | Review existing 9 drafts, check instructions & difficulty (and decide on `timeVerified` policy below), log `reviewEvidence`, publish | `9` published drawings; `/` and `/random-things-to-draw` render real WebPs in `public` mode; `validate:release` passes |
| `REC-02` | 10, 13 | `12` staged WebPs (`0` imported) → `12` imported | Human review of `food` (`9`), `loaf-rabbit`, `maple-leaf`, `open-envelope` | Owner review | Inspect the `12` WebPs in `staging/`, record `reviewEvidence`, run `npm run import:batch -- --apply` | Active catalog grows from `9` → **`21` published** (`food` reaches **`10`**!) |
| `REC-03` | Schema review | Untimed drafts blocked from publishing → honest untimed publishing allowed (optional) | Remove `timeVerified` from mandatory publish gate if owner prefers untimed cards | Owner decision | Allow `status: "published"` with `timeVerified: false` while keeping `verifiedMinutes: null` (UI already hides unverified time) | Published records with `timeVerified: false` show zero fake minutes |
| `REC-04` | 42 | Trust pages gated (`releaseReady: false`) → verified launch trust pages | Owner identity, email, server handler (`onSubmitSink` / API route), jurisdiction/legal sign-off | Owner inputs (`docs/review/trust-and-contact-owner-checklist.md`) | Wire real server contact route, flip `about`, `editorial-approach`, `contact` (`privacy`/`terms` may stay `noindex`) | Zero dead links; live contact delivery verified with owner approval |
| `REC-05` | 43 | Pre-launch local build → deployed public v1 | Choose host, set HTTPS/redirects + `GOOGLE_SITE_VERIFICATION`, run `npm ci` in CI | `REC-01`, `REC-04`, deploy approval | Deploy `public` mode after explicit approval; run post-deploy smoke test | `200` on approved routes, `404` on unknown, `sitemap.xml` matches published routes |

### P1 — Important After Core Content Is Ready
| Task ID | Prompt(s) | Current → Expected | Missing Deliverables | Dependencies | Recommended Action | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| `REC-06` | 07–12 | `21` illustrated → `72` (`12 × 6` subjects) | **`51` wave-1 WebPs** (`food: 2`, `objects: 8`, `animals: 10`, `nature: 10`, `fantasy: 10`, `space: 11`) | Quota reset (~`20:25 IST`) | Generate one category at a time starting with `food` (`2` left!) then `objects` (`8` left) | All `6` categories hit `12` reviewed drawings; unlock `easy`, `cute`, `bored`, `cool`, `fun`, subject hubs |
| `REC-07` | 16–21, 29–35 | `releaseReady: false` hubs → published hubs | `12+` reviewed drawings per collection/subject + `APPROVED_SUBJECT_HUB_ALLOWLIST` update | `REC-06` | Flip routes one by one as each meets depth & QA gates | Live HTTP `[public]` checks + `sitemap.xml` match flipped routes |
| `REC-08` | 36–38 | Moon/Star/Shapes guides preview-only → published | Final moon & star WebPs + physical pencil test for Prompt 37 | `REC-06` (`space` batch) | Pair guide SVGs with published WebPs, flip `releaseReady: true` | Verified exact links from reference dialogs in `public` mode |
| `REC-09` | 22–28 | `72` → `120` (`20 × 6` subjects) | **`48` wave-2 WebPs** (already briefed in `editorial-manifest.json`) | `REC-06`, quota | Generate wave-2 batches 22–27 (`8` each), review, publish | `120` published drawings (`20` per subject); crawlable paging active if `>24` |

### P2 — Future Expansion
| Task ID | Prompt(s) | Current → Expected | Missing Deliverables | Dependencies | Recommended Action | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| `REC-10` | 39 | `0/12` graphite scans → `12` real graphite references | Scanned/created monochrome pencil art (never colored doodles) | Real graphite art | Produce `12` genuine graphite studies, review, flip `releaseReady: true` | `12` graphite assets verified visually |
| `REC-11` | 40 | `0/12` Hard drawings → `12+` verified Hard | Hard records from wave-2 (`18` briefed across 6 categories + `2` in Batch 41) | `REC-09` | Review & publish Hard tier as wave-2 lands; never promote Easy/Medium | `12+` verified `difficulty: "hard"` records live |
| `REC-12` | 41 | `objects: 28/108` → `108 × 6 = 648` | `520` additional briefs (`80` left for `objects`) + art | Search Console demand | Expand highest-demand subjects one batch of `8` at a time | Data-guided growth without doorway pages |

### P3 — Optional Enhancement
| Task ID | Prompt(s) | Current → Expected | Missing Deliverables | Dependencies | Recommended Action | Acceptance Criteria |
| --- | --- | --- | --- | --- | --- | --- |
| `REC-13` | 43 | Analytics off → consented production adapter | Adapter + consent UI if owner wants event telemetry | Owner decision | Keep off until privacy policy & consent banner exist | No PII or raw query text emitted |
| `REC-14` | 31, 35 | Minor SVG/sort polish | Remove tiny `6px` dashed tick on Heron SVG; adjust Fantasy card sort order if desired | Low priority | Fix opportunistically when editing those hubs | Visual re-check at `390` & `1440 px` |
