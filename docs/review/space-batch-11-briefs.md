# Space Batch 11 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing space record (intact):** `ringed-planet` (`public/images/drawings/space/ringed-planet.webp`).

## Batch Status (11 Proposed New Drawings)

- **Created & staged privately:** `0` of `11`
- **Outstanding (blocked by image-generator quota exhaustion):** `11` of `11`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - No calls were wasted against the exhausted quota, and zero placeholder, renamed, or recolored files were created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/space/ringed-planet.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/space/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/space/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (11)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `crescent-moon` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `things-to-draw-when-bored` | Plump tilted warm yellow crescent moon with soft cream rim highlight, two tiny gentle crater ovals, and subtle periwinkle shadow tick | Balanced C-curve silhouette, warm yellow |
| `five-point-star` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `fun-things-to-draw` | Rounded five-point star tilted slightly with soft orange inner bevel lines and one cream gleam | Compact tilted star, warm yellow |
| `launching-rocket` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Chunky retro rocket tilted diagonally up-right with coral nose cone, cream hull, round periwinkle porthole, side fins, and yellow/orange exhaust puff | Diagonal up-right thrust pose |
| `shooting-star` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Rounded warm yellow star streaking diagonally down-left with three curving ribbon tail stripes in coral, periwinkle, and cream | Sweeping curved diagonal motion |
| `cratered-full-moon` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Round warm cream full moon with five varied indented periwinkle-shaded craters and gentle lower-right shadow hatching | Centered circle with asymmetric crater balance |
| `lunar-flag` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Small tilted flag planted in one tiny curved crater mound with horizontal cross-bar support and simple wavy coral/mint/periwinkle stripes (no real country flag) | Grounded vertical accent on low mound |
| `solar-eclipse` | easy | `easy-things-to-draw`, `cool-things-to-draw` | Dark indigo disc overlapping a bright warm yellow ring corona with soft scalloped orange halo flares and one crisp diamond-ring sparkle | Concentric high-contrast circular ring |
| `orbiting-satellite` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Friendly boxy satellite tilted diagonally with small cream drum body, round coral dish antenna, and two gridded periwinkle solar wing panels | Wide diagonal wingspan silhouette |
| `small-constellation` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Compact dipper-style constellation of seven varied warm yellow and cream stars joined cleanly by delicate dashed periwinkle connecting lines | Airy asymmetric geometric cluster |
| `spiral-galaxy` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Tilted elliptical spiral galaxy with glowing warm yellow core, two sweeping overlapping periwinkle and mint arms, and tiny coral/cream star dots | Flat angled vortex overlap |
| `meteor-with-a-trail` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Faceted rocky cratered meteor chunk tumbling diagonally down-right trailing overlapping coral, warm orange, and pale yellow flame ribbons and tiny pebbles | Heavy nose with layered overlapping trail |
