# Objects Batch 23 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing objects records (intact):** `daisy-teacup`, `short-yellow-pencil`, `paper-airplane` (`src/data/drawings/objects.json`).
**Previous objects batch (Prompt 08):** `open-envelope` staged privately (`staging/objects/open-envelope.webp`), `8` wave-1 briefs queued in `editorial-manifest.json`.

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched; zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/objects/daisy-teacup.webp`, `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/objects/short-yellow-pencil.webp`, and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/objects/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/objects/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `open-scissors` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Diagonal open craft scissors with overlapping blades, center pivot screw, and asymmetric coral finger loops | Crossed-axis overlap |
| `glass-bottle` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Tall slender mint-tinted glass bottle with rounded shoulders, lip ring, curved specular shines, and inner bottom oval | Glass refraction ellipses |
| `headphones` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Over-ear retro headphones in three-quarter view with padded headband, overlapping cushioned oval ear cups, and curled wire | Paired curved cup symmetry |
| `violin-and-bow` | medium | `cool-things-to-draw` | Warm orange-tan wooden violin tilted diagonally with curved bouts, f-holes, pegbox, and slender bow crossing in front | Curved symmetry & crossing bow overlap |
| `rotary-telephone` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Chunky retro coral desk phone with handset on cradle, tilted round dial wheel (no numbers), and short coiled cord | Layered retro geometry & coil rhythm |
| `folding-bicycle` | hard | `cool-things-to-draw` | Compact mint folding bicycle in angled three-quarter view with hinge frame overlap, twin small spoked wheels, handlebars, pedals, and saddle | Real mechanical alignment & wheel ellipses |
| `vintage-sewing-machine` | hard | `cool-things-to-draw` | Classic dark-indigo and cream tabletop sewing machine in three-quarter view with arched arm, handwheel, spool pin, needle bar, and bed plate | Real 3D volume & machine part alignment |
| `stacked-books-in-perspective` | hard | `cool-things-to-draw`, `things-to-draw-when-bored` | Four hardcover books stacked at varied rotations in two-point perspective showing angled spines, cream page blocks, overhangs, and cast shadow | Real rotated two-point perspective & shading |
