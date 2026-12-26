# Objects Batch 41 (21 to 28 toward 108) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Chosen subject:** `objects` (default per Prompt 41; no live search/save/open analytics override this selection).
**Existing objects records (intact):** `daisy-teacup`, `short-yellow-pencil`, `paper-airplane` (`src/data/drawings/objects.json`).
**Previous objects batches:**
- Prompt 08 (1–12): `open-envelope` staged privately (`staging/objects/open-envelope.webp`), `9` wave-1 briefs queued (`1` `ready-for-catalog`, `8` `briefed` in `editorial-manifest.json`).
- Prompt 23 (13–20): `8` wave-2 briefs queued (`briefed`).
- Prompt 41 (21–28): `8` expansion briefs queued (`briefed`).

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched; zero placeholder, renamed, or recolored art created.

## Exact Counts & Remaining Gap

- **Objects active drafts:** `3` (`0` published)
- **Objects pending manifest briefs:** `25` (`1` `ready-for-catalog`, `24` `briefed`)
- **Objects planned total:** `28` of `108` (`80` additional briefs remain across `10` future batches of `8`)
- **Global active drafts:** `9` (`0` published)
- **Global pending manifest briefs:** `119` (`12` `ready-for-catalog`, `107` `briefed`; `easy: 54`, `medium: 45`, `hard: 20`)
- **Global `reviewEvidence` entries:** `0`
- **Global planned total:** `128` of `648` (`520` additional briefs remain across all six categories to hit `108 × 6`)
- **Adjacent pagination projection for `objects` (`HUB_PAGE_SIZE = 24`):**
  - At `20` items: `1` page (`page 1: 20`).
  - At `28` items: `2` pages (`page 1: 24`, `page 2: 4`; `prevHref` / `nextHref` link cleanly between `/objects-to-draw` and `/objects-to-draw/page/2` once released).

## Reference & Image Prompt Template

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/objects/daisy-teacup.webp`, `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/objects/short-yellow-pencil.webp`, and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Original [subject] in [specific viewpoint], matching the attached project master’s indigo pencil line, grain, framing and palette. Show [identifying feature] clearly. One subject centered, no clipping, unrelated scenery, text or watermark.

Export each approved draft to `staging/objects/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/objects/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Queued Briefs (8)

| ID | Suggested Difficulty | Target Collections | Viewpoint & Identifying Feature | Construction Note |
|---|---|---|---|---|
| `binder-clip-side` | easy | `easy-things-to-draw`, `things-to-draw-when-bored` | Binder clip seen from the side showing dark-indigo triangular spring body, flared lip edge, and twin folded wire arms | Side-profile triangle & looped arms |
| `wooden-clothespin` | easy | `easy-things-to-draw`, `things-to-draw-when-bored` | Wooden clothespin in angled side-three-quarter view showing twin tapered cream-orange levers and coiled metal spring | Mirrored wedges & center coil |
| `handheld-mirror` | easy | `easy-things-to-draw`, `cute-things-to-draw` | Handheld mirror tilted diagonally with rounded warm-yellow oval rim, periwinkle glass sheen lines, and scalloped handle | Nested ovals & balanced handle |
| `pocket-compass` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Pocket compass opened in three-quarter view with hinged lid, crown loop, recessed dial (no text/numbers), and coral north needle | Hinged ellipse overlap & radial needle |
| `camping-lantern` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Camping lantern upright in three-quarter view with domed mint cap, wire bail handle, glass chimney flame glow, and ribbed tank | Stacked cylinder ellipses & cage bars |
| `rotary-egg-whisk` | medium | `fun-things-to-draw`, `cool-things-to-draw` | Rotary egg whisk in three-quarter view with curved side hand crank, beveled gear wheel, twin rods, and overlapping teardrop loops | Gear wheel overlap & crossed wire loops |
| `open-toolbox` | hard | `cool-things-to-draw` | Open toolbox in three-quarter perspective with split hinged coral lids, cantilevered inner tray, carry handle bar, and two peeking tool handles | Two-point open box perspective & occlusion |
| `wind-up-metronome` | hard | `cool-things-to-draw` | Wind-up metronome in angled three-quarter view with tapered pyramid wood body, recessed cavity, diagonal pendulum rod, weight, and winding key | Tapered pyramid foreshortening & recess |

## Secondary Collection Tracking (Cross-Listing Does Not Inflate Global Count)

- `easy-things-to-draw`: +3 candidates (`binder-clip-side`, `wooden-clothespin`, `handheld-mirror`)
- `cute-things-to-draw`: +1 candidate (`handheld-mirror`)
- `things-to-draw-when-bored`: +4 candidates (`binder-clip-side`, `wooden-clothespin`, `pocket-compass`, `camping-lantern`)
- `cool-things-to-draw`: +5 candidates (`pocket-compass`, `camping-lantern`, `rotary-egg-whisk`, `open-toolbox`, `wind-up-metronome`)
- `fun-things-to-draw`: +1 candidate (`rotary-egg-whisk`)

`objects-to-draw` remains `releaseReady: false` and `objects.landingPage` remains `null` until real artwork passes human review and `reviewEvidence` is logged.
