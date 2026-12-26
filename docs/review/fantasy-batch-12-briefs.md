# Fantasy Batch 12 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing fantasy records (intact):** `pocket-dragon` (`public/images/drawings/fantasy/pocket-dragon.webp`) and `happy-ghost` (`public/images/drawings/fantasy/happy-ghost.webp`).

## Batch Status (10 Proposed New Drawings)

- **Created & staged privately:** `0` of `10`
- **Outstanding (blocked by image-generator quota exhaustion):** `10` of `10`
  - Error reported during Prompt 10 on `gemini-nano-banana-3`: `RESOURCE_EXHAUSTED (code 429): You have exhausted your capacity on this model. Your quota will reset after 3h8m45s` (measured around `2026-12-26T11:46:18Z`, expected reset roughly `2026-12-26T14:55Z` / `20:25 IST`).
  - No calls were wasted against the exhausted quota, and zero placeholder, renamed, or recolored files were created.

## Reference & Base Prompt

When quota resets, generate **one illustration at a time**, supplying `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/fantasy/pocket-dragon.webp`, `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/fantasy/happy-ghost.webp`, and `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style references.

> Draw one original [subject and action] for a beginner’s sketchbook. Match the supplied project samples’ slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. For hard demonstrate one real perspective, anatomy or shading challenge. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

Export each approved draft to `staging/fantasy/[id].webp` (`1200 × 1200` VP8 WebP), visually verify at `120 × 120` and full resolution, and record in `staging/fantasy/staged-records.json` with `status: "draft"` and all four review flags `false` until separately evidenced.

## Outstanding Briefs (10)

| ID | Suggested Difficulty | Target Collections | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `star-tipped-wand` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `fun-things-to-draw` | Diagonal slender wooden wand topped with plump rounded warm yellow five-point star, short coral ribbon tie, and three tiny drifting sparkles | Long diagonal wand silhouette |
| `corked-potion-bottle` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Round glass flask with snug tan cork stopper, glowing soft mint liquid half-filling the belly, two rising bubbles, and tiny curved shine | Upright bulb flask silhouette |
| `tiny-slime-creature` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `fun-things-to-draw` | Plump teardrop-blob periwinkle slime resting softly with curved jelly shine, two dark oval eyes, tiny smile, and soft coral blush cheeks | Low rounded dome creature |
| `winged-heart` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `fun-things-to-draw` | Rounded coral heart flanked symmetrically by two small scalloped cream-and-periwinkle feathered wings with soft highlight sheen | Wide symmetric emblem silhouette |
| `wizard-hat` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Periwinkle pointed wizard hat with floppy bent crown tip, wide curved brim, and warm yellow ribbon band with one tiny crescent moon | Tall leaning cone over curved brim |
| `floating-spell-book` | easy | `easy-things-to-draw`, `cool-things-to-draw`, `fun-things-to-draw` | Open hardcover spell book hovering slightly tilted with curved cream pages, coral cover edges, mint bookmark ribbon, and three tiny yellow sparkles | Open gull-wing floating pose |
| `mushroom-cottage` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `things-to-draw-when-bored` | Cozy tiny cottage carved into a plump coral-capped spotted mushroom stem with one arched wooden door, round glowing yellow window, and tiny chimney puff | Grounded dome-roof house silhouette (distinct from `spotted-mushroom`) |
| `cloud-whale` | easy | `easy-things-to-draw`, `cute-things-to-draw`, `cool-things-to-draw` | Gentle flying periwinkle whale with scalloped cream cloud belly, tiny smiling eye, stubby side fin, and wispy cloud curl trailing from its tail | Horizontal swimming/floating curve |
| `crystal-cluster` | medium | `cool-things-to-draw`, `things-to-draw-when-bored` | Group of five overlapping faceted hexagonal quartz crystals rising from a rounded base in translucent periwinkle, mint, and cream planes | Fanning angular overlap planes |
| `fairy-lantern` | medium | `cute-things-to-draw`, `cool-things-to-draw`, `things-to-draw-when-bored` | Hanging glass jar lantern with arched indigo wire handle, overlapping mint leaf cap, and warm yellow glowing firefly orbs swirling inside | Hanging vertical jar with layered lid & glass |
