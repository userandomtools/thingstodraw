# Nature Batch 24 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing nature record (intact):** `spotted-mushroom` (`public/images/drawings/nature/spotted-mushroom.webp`).
**Previous nature batch (Prompt 09):** `maple-leaf` staged privately (`staging/nature/maple-leaf.webp`), `10` wave-1 briefs queued in `editorial-manifest.json`.

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched at `2026-12-26T18:15+05:30` (~2h 10m before expected reset); zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/nature/spotted-mushroom.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/nature/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/nature/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `rolling-ocean-wave` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Curling periwinkle-and-mint ocean wave in side-three-quarter view with arching crest, overlapping foam curls, cream spray droplets, and layered contour lines | Clear crest overlap & layered water flow |
| `water-lily` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Layered coral-and-cream water lily resting on a notched soft-mint lily pad with overlapping pointed petals, warm yellow stamens, and ripple oval | Radial petal overlap on flat notched pad |
| `dandelion-clock` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Tilted soft-mint dandelion stem with airy round head of overlapping radiating parachute tufts, indigo seed tips, and three loose drifting seeds | Radiating stem overlap & asymmetric drift |
| `pine-cone` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Tilted ovoid warm-orange-and-cream pine cone with staggered overlapping rounded scales spiraling from base to tip and tucked indigo crevice shading | Staggered diagonal scale overlap & crevice shade |
| `waterfall-over-rocks` | medium | `cool-things-to-draw` | Compact isolated vignette of a periwinkle waterfall spilling in two overlapping ribbon bands over rounded cream-and-indigo rocks into a ruffled mint foam pool | Overlapping rock ledges & ribbon water curve |
| `twisted-oak` | hard | `cool-things-to-draw` | Sturdy warm-orange-and-indigo oak tree with gnarled twisting trunk, three overlapping primary boughs, flared roots, and layered mint-and-yellow canopy clusters | Real organic taper, trunk torsion & canopy depth |
| `desert-arch` | hard | `cool-things-to-draw` | Isolated coral-orange-and-cream sandstone rock arch from a low three-quarter angle with curved horizontal strata, shaded underside, and two tiny mint scrub tufts | Real inner-vault perspective, curved strata & shading |
| `rose-in-bloom` | hard | `cool-things-to-draw`, `cute-things-to-draw` | Upright coral-red rose in three-quarter bloom with tight spiral inner bud, cupped overlapping outer petals with rolled edges, sepal curls, and mint stem with serrated leaves | Real spiral petal nesting, rolled edges & soft shade |
