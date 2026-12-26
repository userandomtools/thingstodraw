# Nature Batch 09 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing nature record (intact):** `spotted-mushroom` (`public/images/drawings/nature/spotted-mushroom.webp`).

## Batch Status (11 Proposed New Drawings)

- **Created & staged privately:** `1` (`maple-leaf`)
  - Staged WebP: `staging/nature/maple-leaf.webp` (`1200 × 1200`, `63,610` bytes, visually inspected at `120 × 120` and full `1200 × 1200`).
  - Staged record: `staging/nature/staged-records.json` (strict `drawingSchema` validated, `status: "draft"`, all 4 review flags `false`).
  - NOT copied to `public/images/drawings/nature/` or `src/data/drawings/nature.json` yet, keeping unreviewed records outside public/preview builds until cleared.
- **Outstanding (held back after HTTP 503 on optional pass 2):** `10`
  - Error returned by `image-generator`: `UNAVAILABLE (code 503): No capacity available for model gemini-nano-banana-3 on the server`.

## Reference & Base Prompt

Supply `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/nature/spotted-mushroom.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner's sketchbook. Match the supplied project samples' slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

## Outstanding Briefs

| ID | Suggested Difficulty | Status | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `single-tulip` | easy | Not run | Upright cupped tulip bloom; 3 overlapping rounded petals, curved stem, 2 broad leaves | Tall vertical silhouette, coral & mint |
| `raindrop-on-grass` | easy | Not run | Curved grass blade bending under one plump water droplet with tiny highlight oval | Simple diagonal curve, mint & periwinkle |
| `branch-with-acorns` | easy | Not run | Short twig with 2 plump acorns, crosshatched caps, and 1 small oak leaf | Horizontal twig hang, warm orange & cream |
| `potted-cactus` | easy | Not run | Rounded cactus with 2 short arms in coral terracotta pot and 1 tiny yellow flower | Upright symmetric silhouette, mint & coral |
| `sun-behind-a-cloud` | easy | Not run | Fluffy scalloped cloud overlapping a warm yellow sun disc with short rays | Horizontal layered shape, cream & warm yellow |
| `fern-frond` | easy | Not run | Arching fern stem lined with paired tapering oval leaflets shrinking to a curled tip | Graceful S-curve arc, soft mint |
| `mountain-lake` | easy | Not run | Compact isolated vignette of two triangular peaks over one curved lake line | Centered low triangle silhouette, periwinkle & cream |
| `spiral-seashell` | easy | Not run | Tilted spiral shell with clean coiled ridges tapering to one rounded point | Diagonal conical spiral, cream & coral |
| `sunflower-head` | medium | Not run | Front-three-quarter sunflower bloom with crosshatched center and overlapping petal rows | Large circular radial overlap, yellow & indigo |
| `sprouting-seed` | medium | Not run | Teardrop seed splitting with 2 overlapping curved starter leaves and short roots | Vertical growth overlap, mint & soft orange |
