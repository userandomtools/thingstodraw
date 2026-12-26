# Food & Drinks Batch 25 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing food record (intact):** `smiling-strawberry` (`public/images/drawings/food/smiling-strawberry.webp`).
**Previous food batch (Prompt 10):** `9` staged privately in `staging/food/` (`watermelon-wedge`, `glazed-doughnut`, `whole-pear`, `fried-egg`, `pizza-slice`, `bubble-tea`, `croissant`, `sushi-roll`, `twin-cherries`), `2` wave-1 briefs outstanding (`striped-popsicle`, `toast-with-jam`).

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched at `2026-12-26T18:19+05:30` (~2h 05m before expected reset); zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/food/smiling-strawberry.webp` and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/food/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/food/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `stack-of-pancakes` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Three thick warm-yellow pancakes slightly askew on a periwinkle plate with tilted melting butter square and wavy coral-orange syrup drips | Stacked ellipse & syrup drip overlap |
| `open-avocado` | medium | `cute-things-to-draw`, `things-to-draw-when-bored` | Halved soft-mint-and-cream avocado angled slightly forward with thick rind, curved inner lip, and glossy round orange pit inside the hollow | Recessed cavity & curved pit overlap |
| `taco-with-lettuce` | medium | `fun-things-to-draw`, `things-to-draw-when-bored` | Upright curved warm-yellow taco shell in three-quarter view packed with ruffled mint lettuce, diced coral tomatoes, and shredded yellow cheese | Folded U-shell enclosing layered fillings |
| `bowl-of-noodles` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Rounded periwinkle bowl with cream broth, swirling yellow noodles, half a soft-boiled egg, mint scallions, and chopsticks lifting one loop | Elliptical rim, swirls & chopstick lift overlap |
| `layered-sandwich` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Thick triangular sandwich resting on its crust edge with two cream bread slices, wavy mint lettuce, coral tomato rounds, yellow cheese, and wooden pick | Angled triangular depth & stacked offsets |
| `glass-of-lemonade` | hard | `cool-things-to-draw` | Tall tapered clear glass of yellow lemonade with floating ice cubes, lemon wheel on rim, bent coral-striped straw showing refraction shift, and base reflection | Real transparency, straw refraction & ice perspective |
| `braided-loaf` | hard | `cool-things-to-draw` | Plump golden-orange braided loaf in three-quarter view with three interlocking dough strands, warm cream highlights, sesame seeds, and crevice shading | Real three-strand weave & rounded shading |
| `fruit-market-basket` | hard | `cool-things-to-draw`, `cute-things-to-draw` | Woven cream-and-orange wicker basket with curved handle overflowing with pear, apple, grapes, sliced citrus edge, and tucked mint leaves | Real curved weave wrapping & multi-object occlusion |
