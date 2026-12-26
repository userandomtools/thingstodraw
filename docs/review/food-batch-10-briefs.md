# Food & Drinks Batch 10 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing food record (intact):** `smiling-strawberry` (`public/images/drawings/food/smiling-strawberry.webp`).

## Batch Status (11 Proposed New Drawings)

- **Created & staged privately:** `9` of `11`
  - Staged WebPs: `staging/food/{id}.webp` (all `1200 × 1200` VP8 WebP, visually inspected at both `120 × 120` and full resolution).
  - Staged records: `staging/food/staged-records.json` (strict `drawingListSchema` validated, `status: "draft"`, all 4 review flags `false`, `assetSource.method: "ai-assisted"`, `styleVersion: "sketchbook-v1"`).
  - NOT copied to `public/images/drawings/food/` or `src/data/drawings/food.json` yet, keeping unreviewed records outside public and preview catalogs until cleared.
- **Outstanding (blocked by image-generator quota exhaustion):** `2` of `11`
  - Error returned on `striped-popsicle` retry: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s.`

## Staged Assets (9)

| ID | Suggested Difficulty | WebP Path | Bytes | Visual & Thumbnail Check |
|---|---|---|---|---|
| `watermelon-wedge` | easy | `staging/food/watermelon-wedge.webp` | 63,204 | Inspected `1200×1200` & `120×120` — crisp silhouette, thin side edge, rind strip, 6 seeds |
| `glazed-doughnut` | easy | `staging/food/glazed-doughnut.webp` | 82,428 | Inspected `1200×1200` & `120×120` — wavy coral icing, pastel sprinkles, clear hole depth |
| `whole-pear` | easy | `staging/food/whole-pear.webp` | 46,698 | Inspected `1200×1200` & `120×120` — warm yellow pear, coral blush, mint leaf, curved stem |
| `fried-egg` | easy | `staging/food/fried-egg.webp` | 47,692 | Inspected `1200×1200` & `120×120` — wavy toasted-rim white, glossy yellow-orange yolk |
| `pizza-slice` | easy | `staging/food/pizza-slice.webp` | 64,058 | Inspected `1200×1200` & `120×120` — puffy crust, cheese drip, 3 pepperoni, 2 basil leaves |
| `bubble-tea` | easy | `staging/food/bubble-tea.webp` | 62,450 | Inspected `1200×1200` & `120×120` — dome lid, coral-striped straw, dark glossy boba pearls |
| `croissant` | easy | `staging/food/croissant.webp` | 59,114 | Inspected `1200×1200` & `120×120` — 7 flaky golden overlapping segments, curled tips |
| `sushi-roll` | medium | `staging/food/sushi-roll.webp` | 95,168 | Inspected `1200×1200` & `120×120` — dark nori wrap, bumpy rice, salmon/avocado/egg overlap |
| `twin-cherries` | medium | `staging/food/twin-cherries.webp` | 55,334 | Inspected `1200×1200` & `120×120` — overlapping coral cherries, arched stems, notched mint leaf |

## Reference & Base Prompt

Supply `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/food/smiling-strawberry.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner's sketchbook. Match the supplied project samples' slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

## Outstanding Briefs (2)

| ID | Suggested Difficulty | Status | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `striped-popsicle` | easy | Blocked (`HTTP 503`, retry `HTTP 429`) | Rounded-top striped ice popsicle tilted diagonally with coral-red, warm yellow, and soft mint horizontal bands, subtle vertical grooves, and cream wooden stick | Diagonal rounded arch silhouette, bright tri-color bands |
| `toast-with-jam` | easy | Blocked (`HTTP 503`, held back on `HTTP 429`) | Arched toasted bread slice tilted gently upright with golden-brown rim crust and glossy wavy coral-red jam spread with tiny highlights | Upright arched bread silhouette, warm tan & coral berry center |
