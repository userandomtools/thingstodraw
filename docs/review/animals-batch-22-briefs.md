# Animals Batch 22 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing animals record (intact):** `sleepy-tabby-cat` (`public/images/drawings/animals/sleepy-tabby-cat.webp`).
**Previous animals batch (Prompt 07):** `loaf-rabbit` staged privately (`staging/animals/loaf-rabbit.webp`), `10` wave-1 briefs queued in `editorial-manifest.json`.

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched; zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style reference.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/animals/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/animals/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `spotted-gecko` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Small soft mint gecko in an S-curved view with rounded sticky toe pads, curled tail, and warm yellow back spots | Curved S-line overlap |
| `grazing-deer` | medium | `cute-things-to-draw`, `cool-things-to-draw` | Soft orange young deer in side profile lowering its neck to graze with overlapping legs, cream belly spots, and short ears | Bent-neck balance & leg overlap |
| `seated-panda` | medium | `cute-things-to-draw`, `things-to-draw-when-bored` | Plump seated panda facing three-quarter front with rounded dark-indigo eye patches, overlapping paws, and one short mint bamboo sprig | Rounded tonal contrast & paw overlap |
| `hanging-bat` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Periwinkle-indigo bat hanging upside down from a tiny twig with scalloped wings wrapped over its chest and rounded ears | Inverted silhouette & folded wing overlap |
| `hummingbird-at-a-flower` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Hovering mint-and-periwinkle hummingbird tilted near one coral bell flower with slender beak reaching the bloom and fanned wings | Two-subject diagonal hover alignment |
| `loping-horse` | hard | `cool-things-to-draw` | Warm cream-and-orange horse mid-lope showing shoulder/hip bend, flowing mane, and tucked overlapping hooves | Real quadruped anatomy & stride motion |
| `octopus-reaching-up` | hard | `cool-things-to-draw`, `fun-things-to-draw` | Coral-orange octopus curving upward in foreshortened view with overlapping twisting tentacles, cream undersides, and suction cups | Real foreshortening & multi-limb overlap |
| `heron-taking-off` | hard | `cool-things-to-draw` | Periwinkle-and-cream heron lifting diagonally with S-curved neck, long beak, layered flight feathers, and trailing bent legs | Real wing feather layering & takeoff angle |
