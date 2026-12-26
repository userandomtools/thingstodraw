# Objects Batch 08 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing objects records (intact):** `daisy-teacup`, `short-yellow-pencil`, `paper-airplane` (`3` total).

## Batch Status (9 Proposed New Drawings)

- **Created & staged privately:** `1` (`open-envelope`)
  - Staged WebP: `staging/objects/open-envelope.webp` (`1200 × 1200`, `36,156` bytes, visually inspected at `120 × 120` and full `1200 × 1200`).
  - Staged record: `staging/objects/staged-records.json` (strict `drawingSchema` validated, `status: "draft"`, all 4 review flags `false`).
  - NOT copied to `public/images/drawings/objects/` or `src/data/drawings/objects.json` yet, keeping unreviewed records outside public/preview builds until cleared.
- **Outstanding (blocked by HTTP 503 capacity outage):** `8`
  - Error returned on `brass-key`: `transport error (Unavailable, HTTP 503): No capacity available for model gemini-nano-banana-3 on the server`.

## Reference & Base Prompt

Supply `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/objects/daisy-teacup.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner's sketchbook. Match the supplied project samples' slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

## Outstanding Briefs

| ID | Suggested Difficulty | Status | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `brass-key` | easy | HTTP 503 | Vintage brass key angled diagonally; rounded cutout bow, collar ring, straight shaft, two squared teeth | Warm yellow & soft orange; diagonal opposite `short-yellow-pencil` |
| `desk-lamp` | easy | Not run | Classic bent-arm desk lamp; oval base, angled dome shade, tiny bulb peek, pull switch | Upright L-shape profile; mint or coral shade |
| `alarm-clock` | easy | Not run | Round twin-bell alarm clock; two stubby feet, simple hands (no numbers), top hammer | Frontal circular silhouette; coral red & warm cream |
| `folded-umbrella` | easy | Not run | Slightly tilted closed umbrella; scalloped fabric folds, snug button strap, J-shaped curved handle | Tall slender diagonal; periwinkle blue & yellow handle |
| `laced-sneaker` | easy | Not run | Side-profile low-top canvas sneaker; thick cream rubber sole, rounded toe cap, simple laces | Low horizontal profile; mint/coral upper |
| `wooden-chair` | easy | Not run | Simple slatted wooden chair in three-quarter view; rounded backrest slats, flat seat plane, four legs | Three-quarter upright perspective; warm yellow/orange wood |
| `instant-camera` | medium | Not run | Retro instant camera; layered round lens rings, flash window, coral shutter button, blank white photo sliding out | Slightly angled boxy body; cream & periwinkle accents |
| `watering-can` | medium | Not run | Metal watering can; cylindrical body, long diagonal spout overlapping front rim, rose sprinkler head, arched handle | Side-three-quarter overlap; soft mint & warm yellow |
