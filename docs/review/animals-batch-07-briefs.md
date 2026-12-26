# Animals Batch 07 — Private Staging & Art Briefs

Internal production file only. Do not expose on public pages or import into runtime code.

**Existing animals record (intact):** `sleepy-tabby-cat` (`public/images/drawings/animals/sleepy-tabby-cat.webp`)

## Batch Status (11 Proposed New Drawings)

- **Created & staged privately:** `1` (`loaf-rabbit`)
  - Staged WebP: `staging/animals/loaf-rabbit.webp` (`1200 × 1200`, `39,936` bytes, visually inspected at `120 × 120` and full `1200 × 1200`).
  - Staged record: `staging/animals/staged-records.json` (all 4 review flags `false`, `status: "draft"`).
  - NOT copied to `public/images/drawings/animals/` or `src/data/drawings/animals.json` yet, keeping unreviewed records outside public/preview builds until cleared.
- **Outstanding (blocked by HTTP 503 capacity outage):** `10`
  - Error returned by `image-generator`: `transport error (Unavailable, HTTP 503): No capacity available for model gemini-nano-banana-3 on the server`.

## Reference & Base Prompt

Supply `/Users/riponchakma/Documents/thingstodraw/public/images/drawings/animals/sleepy-tabby-cat.webp` as style reference for every generation.

> Draw one original [subject and action] for a beginner's sketchbook. Match the supplied project samples' slightly irregular dark-indigo outline, rounded forms, visible colored-pencil grain and restrained mint, warm yellow, coral and periwinkle accents. Keep the pose instantly legible with one specific identifying detail. For easy use one to three main shapes. For medium use clear overlaps. Center the complete silhouette on pure white with roughly 10% breathing room per edge. Square, high resolution. No text, watermark, collage, frame, background scene unrelated to the subject or borrowed character. Change the composition materially from other cards.

## Outstanding Briefs

| ID | Suggested Difficulty | Status | Subject & Identifying Detail | Composition Note |
|---|---|---|---|---|
| `sideways-crab` | easy | HTTP 503 | Small crab scuttling sideways; wide oval shell, two raised rounded pincer claws, short eyestalks | Wide horizontal silhouette, coral-red & soft orange |
| `penguin-chick` | easy | HTTP 503 | Round fluffy baby penguin chick standing upright facing front-left; tilted flippers, tiny orange beak, webbed feet | Vertical egg silhouette, periwinkle-blue & cream |
| `curled-fox` | easy | HTTP 503 | Small fox curled facing right; pointed tall ears, solid orange-coral coat (no stripes), large cream-tipped tail | Clearly distinct from `sleepy-tabby-cat` (faces right, pointed snout, big white tail tip) |
| `honeybee-in-flight` | easy | HTTP 503 | Plump striped honeybee flying diagonally up-right; pale periwinkle oval wings, curled antennae, short dashed loop trail | Diagonal upward motion, warm yellow & indigo |
| `pond-turtle` | easy | HTTP 503 | Little turtle walking left in side view; rounded mint-and-yellow dome shell with 3–4 plate lines, cream belly rim | Low side profile, soft mint & yellow |
| `puffin-on-a-rock` | easy | Not run | Puffin perched sideways on one small rounded rock; bold striped coral-and-yellow beak, white cheek patch | Vertical upright bird anchored on one small rock |
| `jumping-dolphin` | easy | Not run | Smiling periwinkle-blue dolphin curving upward; rounded dorsal fin, flippers, forked tail, two tiny water droplets | Dynamic curved arc across canvas |
| `floppy-eared-puppy` | easy | Not run | Sitting puppy facing front-left; long drooping ears, rounded muzzle, one paw slightly raised, short wagging tail | Upright seated front-three-quarter silhouette |
| `coiled-snail` | medium | Not run | Side-view snail gliding right; warm yellow-and-coral spiral shell overlapping soft cream body and two slender eyestalks | Clear shell-over-body overlap |
| `perched-owl` | medium | Not run | Plump owl facing forward on one short twig branch; overlapping scalloped wing feathers, ear tufts, big ringed eyes | Symmetric frontal bird on simple curved twig |
