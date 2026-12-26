# Space Batch 26 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing space record (intact):** `ringed-planet` (`public/images/drawings/space/ringed-planet.webp`).
**Previous space batch (Prompt 11):** `11` wave-1 briefs queued in `editorial-manifest.json` (`docs/review/space-batch-11-briefs.md`).

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched at `2026-12-26T18:20+05:30` (~2h 04m before expected reset); zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/space/ringed-planet.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/space/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/space/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `astronaut-helmet` | medium | `cool-things-to-draw`, `cute-things-to-draw`, `things-to-draw-when-bored` | Chunky cream helmet in three-quarter view with large domed periwinkle visor reflecting a tiny yellow crescent star, recessed collar ring, side nubs, and coral trim | Domed visor ellipse & neck ring overlap |
| `telescope-on-tripod` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Tilted periwinkle-and-cream refractor aiming up-right on three overlapping tripod legs with coral lens band, center hinge, eyepiece tube, and star twinkle | Diagonal cylinder & three-point tripod overlap |
| `earth-from-orbit` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Tilted periwinkle globe with curving mint-and-cream continents, two wispy cloud bands wrapping the sphere contour, and soft indigo crescent shadow | Wrapped continents, clouds & spherical shade |
| `binary-stars` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Paired unequal stars (warm yellow and smaller coral-orange) orbiting on tilted overlapping elliptical paths with dashed trails and sparkle dots | Interlocking tilted orbits & scale balance |
| `lunar-rover` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Retro cream-and-orange wheeled rover in three-quarter view with four chunky dark-indigo mesh tires, angled solar deck, dish antenna, and camera mast | Four-wheel alignment & chassis overlap |
| `space-station` | hard | `cool-things-to-draw` | Modular orbital station in sharp three-quarter perspective with cylindrical cream modules along a dark-indigo truss, four angled gridded periwinkle solar arrays, and docking ellipses | Real truss perspective & repeated solar panels |
| `astronaut-on-a-tether` | hard | `cool-things-to-draw`, `fun-things-to-draw` | Weightless astronaut floating diagonally with tucked bent knees, reaching arms, boxy backpack, helmet visor, and looping S-curved coral safety tether | Real floating anatomy, foreshortening & tether curve |
| `nebula-over-mountains` | hard | `cool-things-to-draw` | Compact rounded diamond vignette of jagged dark-indigo-and-cream mountain ridges framing swirling periwinkle, coral, and yellow nebula wisps and pinprick stars | Real atmospheric layering & soft blending |
