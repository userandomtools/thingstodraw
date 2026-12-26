# Fantasy Batch 27 (13 to 20) — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing fantasy records (intact):** `pocket-dragon` (`public/images/drawings/fantasy/pocket-dragon.webp`) and `happy-ghost` (`public/images/drawings/fantasy/happy-ghost.webp`).
**Previous fantasy batch (Prompt 12):** `10` wave-1 briefs queued in `editorial-manifest.json` (`docs/review/fantasy-batch-12-briefs.md`).

## Batch Status (8 Proposed New Drawings)

- **Created & staged privately:** `0` of `8`
- **Outstanding (blocked by image-generator quota exhaustion):** `8` of `8`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - Zero failing calls dispatched at `2026-12-26T18:22+05:30` (~2h 03m before expected reset); zero placeholder, renamed, or recolored art created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/fantasy/pocket-dragon.webp`, `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/fantasy/happy-ghost.webp`, and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/fantasy/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/fantasy/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (8)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition / Challenge Note |
|---|---|---|---|---|
| `forest-sprite` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Small perched woodland sprite with pointed soft-mint leaf cap, short cream tunic, overlapping periwinkle leaf-vein wings, dangling legs, and glowing acorn lantern | Overlapping leaf wings & perched balance |
| `stone-golem` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Stocky gentle golem in three-quarter front built from chunky overlapping cream-and-periwinkle boulder blocks, mossy mint tufts, glowing yellow eye slit, and rounded forearms | Stacked blocky volume overlaps & rock planes |
| `enchanted-door` | medium | `cool-things-to-draw`, `cute-things-to-draw`, `things-to-draw-when-bored` | Isolated arched wooden fairy door framed by stacked mossy stones, curved planks, warm-yellow brass ring knocker, tiny coral sconce, and curling mint ivy vines | Concentric arch recess, stone border & vine wrap |
| `floating-island` | medium | `cool-things-to-draw`, `fun-things-to-draw` | Levitating teardrop rock island angled slightly from below with flat mint grass cap, leaning tree, stone arch, dangling rootlets, faceted underside, and two orbiting pebbles | Elevated grassy plane & inverted underside cone |
| `mermaid-on-a-rock` | medium | `cute-things-to-draw`, `cool-things-to-draw` | Friendly mermaid seated sideways on a rounded cream sea rock with flowing coral hair, curving scaly mint tail looping down the rock edge, forked fins, and tiny starfish | Curved torso-to-tail flow over rock form |
| `unicorn-in-motion` | hard | `cool-things-to-draw`, `cute-things-to-draw` | Graceful cream unicorn mid-bound in side-three-quarter view with tucked bent forelegs, extended hind hooves, spiraling yellow horn, and swept periwinkle-coral mane/tail | Real equine stride anatomy & hair overlaps |
| `castle-on-a-cliff` | hard | `cool-things-to-draw` | Compact storybook castle atop a jagged stepped cream-and-indigo cliff from a low three-quarter angle with cylindrical turrets, pointed coral roofs, curtain walls, and shadow planes | Real low-angle perspective & cliffside shading |
| `phoenix-rising` | hard | `cool-things-to-draw` | Original coral-and-yellow phoenix ascending diagonally with S-curved neck, fanned layered wings in foreshortened view, tucked talons, crest plumes, and golden flame tail ribbons | Real layered wing anatomy & foreshortened sweep |
