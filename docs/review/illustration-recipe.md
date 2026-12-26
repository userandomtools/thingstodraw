# Illustration Production Recipe (Locked — `sketchbook-v1`)

Internal production standard for ThingsToDrawToday.com. Do not expose this document on public pages.

## 1. Visual Reference Set

Always supply at least one of these three approved masters as the style reference when producing new illustrations:

1. `public/images/drawings/animals/sleepy-tabby-cat.webp` (organic character, stripes, blush, curved closed eyes)
2. `public/images/drawings/food/smiling-strawberry.webp` (expressive food, scalloped leaves, soft red/mint grain)
3. `public/images/drawings/space/ringed-planet.webp` (geometric form, wrap-around ellipse, sparkle stars)

## 2. Locked Visual & Composition Rules

- **Subject count:** Exactly one isolated original subject per file. No scenery, backgrounds, props unrelated to the subject, borders, frames, UI elements, text, labels, signatures, or watermarks.
- **Background:** Plain pure white (`#FFFFFF`) so `DrawingImage` blends seamlessly inside white paper cards using `object-fit: contain`.
- **Canvas & framing:** Square `1:1`, centered, entire subject visible with roughly `75–82%` canvas occupancy and even breathing room on all four sides.
- **Linework:** Thick, slightly imperfect dark indigo ink contours (`#222849`) matching the weight of `sleepy-tabby-cat` and `ringed-planet`. Rounded, beginner-reproducible geometry.
- **Shading & texture:** Soft colored-pencil grain with minimal interior hatching ticks. No photorealism, 3D renders, glossy highlights, heavy cast shadows, or flat corporate vector gradients.
- **Approved palette (use only colors needed for the subject):**
  - Dark indigo ink: `#222849`
  - Warm yellow: `#FFCB59`
  - Soft mint: `#A8E6CF`
  - Coral red: `#FF786A`
  - Soft orange: `#FFB266`
  - Periwinkle blue: `#899DEC`
  - Warm cream: `#FFF3DB`
- **Originality:** Never copy competitor artwork, stock illustrations, or recognizable copyrighted characters.

## 3. Master Files, Exports, and Outlines

- **Keep editable masters outside `public/images/drawings/`** (e.g., private design storage or an unserved `masters/` directory outside `public/`).
- **Web export:** Export final art to `public/images/drawings/{category}/{id}.webp` at **`1200 × 1200`** pixels (lossy/balanced WebP matching the existing `45–115 KB` range).
- **Outline assets (`outlineImage`):** Generate outlines strictly by hiding color/texture layers from the **same registered master** as the final illustration. Never generate a separate unaligned outline with AI.
- **One real file per ID:** Every new drawing ID requires its own unique image file. `scripts/validate-data.mjs` rejects byte-identical art across distinct IDs (SHA-256) and verifies real binary WebP/PNG dimensions against declared JSON `width` and `height`.

## 4. Schema & Workflow Rules

1. **Pending ideas first:** Track unillustrated ideas, briefs, and human review evidence in `src/data/editorial-manifest.json` (`editorialManifestSchema`). Never cast an idea list to `Drawing[]`.
2. **Exact strict schema:** When a real image exists, add the record to its matching `src/data/drawings/{category}.json` file conforming to `drawingSchema` (`.strict()`).
   - `id` and `slug`: unique lowercase kebab-case matching the filename stem.
   - `category`: must match the JSON file and image folder.
   - `tags` and `startingShapes`: unique lowercase kebab-case slug tokens.
   - `instructions`: contiguous `1..N`, unique descriptions matching what is visibly drawn in the image.
   - `guideSlug`: keep `null` until a real destination route exists and is registered.
   - `assetSource.styleVersion`: `"sketchbook-v1"`.
3. **Two-pass `relatedDrawingIds`:**
   - Pass 1: create records with valid existing IDs or `[]` (no self-references, no placeholders).
   - Pass 2: once a batch of IDs exists in the catalog, fill reciprocal valid `relatedDrawingIds` and run `npm run validate:data`.
4. **Separate approval from collection pages:**
   - Individual drawings move `draft` → `reviewed` → `published` only after all four flags (`illustrationApproved`, `instructionsApproved`, `difficultyVerified`, `timeVerified`) pass with human evidence.
   - Collection pages remain `releaseReady: false` in `src/lib/route-registry.ts` until their own inventory and QA gates pass.

## 5. Verification Before Merging Any New Art Batch

```bash
npm run validate:data
npm run report:coverage
npm run test:readiness
npm run lint
npx tsc --noEmit
```
