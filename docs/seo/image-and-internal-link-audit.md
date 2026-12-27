# Image SEO & Internal Linking Audit — ThingsToDrawToday.com

**Date:** `2026-12-27`  
**Verified against:** Local production-built preview server (`http://127.0.0.1:3005`) + full file inspection of `public/images/` and `src/data/drawings/*.json`.

---

## 1. Image Inventory Audit (`public/images/`)

| Directory | Image Files | Status |
| --- | ---: | --- |
| `public/images/drawings/` | **9** `.webp` (`1200×1200`, `45–111 KB`) | Pass — 0 missing, 0 duplicates, 0 broken paths |
| `public/images/branding/` | **1** `.png` (`og-image.png`, `1200×630`, `166 KB`) | Pass — HTTP `200`, used in OG & Twitter tags |
| `public/images/categories/` | `0` (`.gitkeep` only) | Clean placeholder |
| `public/images/collections/` | `0` (`.gitkeep` only) | Clean placeholder |
| `public/images/guides/` | `0` (`.gitkeep` only) | Clean placeholder |
| `public/images/decorations/` | `0` (`.gitkeep` only) | Clean placeholder |

*All `20` unreviewed illustrations remain isolated in `staging/` (outside `public/`), so zero draft assets leak to public URLs.*

### Active Drawing Assets & Alt Text Audit (`9/9` Verified)

| Drawing ID | Path | Dimensions | Size | Alt Text | Issues |
| --- | --- | :---: | ---: | --- | :---: |
| `sleepy-tabby-cat` | `/images/drawings/animals/sleepy-tabby-cat.webp` | 1200×1200 | 111 KB | Orange tabby cat sleeping with its striped tail curled around its front paws | None |
| `pocket-dragon` | `/images/drawings/fantasy/pocket-dragon.webp` | 1200×1200 | 85 KB | Soft mint dragon sitting sideways facing left with stubby yellow horns, blush cheek, cream belly, one visible folded wing, yellow back ridges, and a spade-tipped tail | None |
| `happy-ghost` | `/images/drawings/fantasy/happy-ghost.webp` | 1200×1200 | 50 KB | Friendly floating ghost with dark oval eyes, soft coral blush cheeks, a small smile, raised arms, and a wavy sheet hem | None |
| `smiling-strawberry` | `/images/drawings/food/smiling-strawberry.webp` | 1200×1200 | 109 KB | Red strawberry with green leafy crown, tiny teardrop seeds, curved happy eyes, soft blush cheeks, and a small smile | None |
| `spotted-mushroom` | `/images/drawings/nature/spotted-mushroom.webp` | 1200×1200 | 101 KB | Woodland mushroom with a coral-red spotted cap, thick cream stem, striped gills, and small mint grass tufts at the base | None |
| `daisy-teacup` | `/images/drawings/objects/daisy-teacup.webp` | 1200×1200 | 111 KB | Periwinkle-blue ceramic teacup on a matching saucer with a cream-and-yellow daisy, warm tea inside, and two steam curls | None |
| `short-yellow-pencil` | `/images/drawings/objects/short-yellow-pencil.webp` | 1200×1200 | 67 KB | Short sharpened yellow pencil drawn diagonally with a ridged metal ferrule and rounded pink eraser | None |
| `paper-airplane` | `/images/drawings/objects/paper-airplane.webp` | 1200×1200 | 45 KB | Folded warm cream paper airplane angled upward with a periwinkle-blue inner crease, mint underside accent, and looping dashed trail | None |
| `ringed-planet` | `/images/drawings/space/ringed-planet.webp` | 1200×1200 | 110 KB | Tilted planet with periwinkle-blue, orange, and cream stripes, a warm yellow elliptical ring, and three four-point stars | None |

- **Filenames:** Concise, descriptive kebab-case; zero keyword-stuffed filenames; established URLs preserved.
- **Duplicates:** `0` duplicate SHA-256 hashes across `public/images/` (and `0` across all `29` active + staged WebPs).
- **Discoverability:** Rendered through `next/image` inside `DrawingImage` with `object-contain`, explicit `width`/`height`, responsive `sizes`, and descriptive `alt` text (zero missing/empty alts across `103` live `<img>` renders).

---

## 2. Image Sitemap Decision (`src/app/sitemap.ts`)

- **Current decision:** Do **not** attach image sitemap entries yet.
  - `preview` mode emits an empty sitemap intentionally.
  - `public` mode currently has `0` `status: "published"` drawings (`9` are `draft`), so emitting draft artwork or decorative icons into `sitemap.xml` would violate Google image-sitemap hygiene.
- **Ready-to-enable convention:** Once drawings reach `status: "published"` and live on canonical `releaseReady: true` routes, pass `images: [canonicalUrl(drawing.image.src)]` on each route entry in `src/app/sitemap.ts` (Next.js 16 emits `<image:image><image:loc>...</image:loc></image:image>` automatically without creating thin per-image HTML pages).

---

## 3. Related Drawings Algorithm Review

Reviewed [related-drawings.ts](file:///Users/riponchakma/Documents/thingstodraw/src/lib/related-drawings.ts):
- Excludes current drawing ID and deduplicates candidates.
- Constrains recommendations to the visible mode pool (zero unpublished/draft leaks in public mode).
- Honors explicit `relatedDrawingIds` first, then scores remaining pool by:
  - Shared starting shape (`+3`)
  - Same category (`+2`)
  - Shared style/technique (`+2`)
  - Shared collection (`+1`)
  - Category variety bonus (`+1.5`) so close ties surface diverse subjects.
- Targets up to `3` useful related suggestions on every drawing detail view.

---

## 4. BFS Crawl & Internal Linking Matrix (Live Verification)

### Crawl Health (Starting at `/`)
- **Reachable routes:** **`25/25`** at **`depth = 1`** click from `/`.
- **Orphan pages:** **`0`**.
- **Broken internal links:** **`0`**.
- **Empty anchors:** **`0`**.
- **Redirect chains:** **`0`**.

### Required Section 6 `<main>` Contextual Links (`8/8` Source Pages — `0` Missing)

| Source Page | Required Targets Verified | Added in SEO 06 |
| --- | --- | --- |
| `/` | `/easy-things-to-draw`, `/cute-things-to-draw`, `/cool-things-to-draw`, `/fun-things-to-draw`, `/things-to-draw-when-bored`, `/random-things-to-draw`, `/drawing-prompt-generator` | Already complete |
| `/easy-things-to-draw` | `/cute-things-to-draw`, `/animals-to-draw`, `/objects-to-draw`, `/guides/drawing-with-shapes`, `/random-things-to-draw#preset=easy` | Added `/animals-to-draw` |
| `/cute-things-to-draw` | `/easy-things-to-draw`, `/how-to-draw-cute-things`, `/food-drawing-ideas`, `/animals-to-draw` | Already complete |
| `/cool-things-to-draw` | `/space-drawing-ideas`, `/fantasy-drawing-ideas`, `/pencil-drawing-ideas` | Added `/pencil-drawing-ideas` |
| `/things-to-draw-when-bored` | `/random-things-to-draw#preset=easy`, `/fun-things-to-draw`, `/easy-things-to-draw` | Added `/easy-things-to-draw` |
| `/random-things-to-draw` | `/drawing-prompt-generator`, `/easy-things-to-draw`, `/objects-to-draw`, `/things-to-draw-when-bored` | Added `/objects-to-draw`, `/things-to-draw-when-bored` |
| `/space-drawing-ideas` | `/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/cool-things-to-draw` | Already complete |
| `/objects-to-draw` | `/pencil-drawing-ideas`, `/guides/drawing-with-shapes`, `/random-things-to-draw#preset=objects` | Added `/guides/drawing-with-shapes`, `/cool-things-to-draw` |

## 5. Remaining Artwork Gaps (Post-Quota Reset)
- `20` completed `1200×1200` WebPs sit in `staging/` pending human review.
- `4` pages (`/guides/how-to-draw-a-moon`, `/guides/how-to-draw-a-star`, `/pencil-drawing-ideas`, `/hard-things-to-draw`) currently use SVG diagrams only; attach raster WebPs as batches resume after quota reset (see [task-46-resumable-illustration-batch.md](file:///Users/riponchakma/Documents/thingstodraw/docs/review/task-46-resumable-illustration-batch.md)).
