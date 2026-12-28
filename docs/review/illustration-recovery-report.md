# Illustration Production Audit & Recovery Report

Internal production document only. Do not expose on public pages or import into runtime code.

**Generated:** `2026-12-28`  
**Persistent resumable queue:** `docs/review/illustration-production-queue.json` (regenerated read-only via `node scripts/audit-illustration-queue.mjs --write-queue`)  
**Release gates modified:** None (`0` drafts published, `0` review evidence fabricated, `0` API retries executed).

---

## 1. Reconciled Inventory Summary (No Double Counting)

| Bucket | Status | Count | Storage / Source Path |
| --- | --- | ---: | --- |
| **1. Published illustrated drawings** | Completed | **29** | `src/data/drawings/*.json` + `public/images/drawings/*/*.webp` |
| **2. Draft drawings with completed artwork** | Awaiting review / Ready for integration (after review) | **3** | `staging/space/{crescent-moon,cratered-full-moon,launching-rocket}.webp` + `staging/space/staged-records.json` |
| **3. Generated artwork awaiting catalog integration (unreviewed)** | Awaiting review | **3** | Same 3 staged Space drafts above — **not** promoted yet; all 4 review flags `false` |
| **4. Promoted staging backups (already published)** | Completed (backup copy) | **20** | `staging/*/*.webp` byte-identical to `public/images/drawings/*/*.webp` (excluded from draft totals) |
| **5. Briefed drawings awaiting generation** | Awaiting generation | **96** | `src/data/editorial-manifest.json` (`pendingBriefs`, `stage: "briefed"`) |
| **6. Missing illustration files (published / staged)** | Clean | **0** | All 29 published and 3 staged records have verified `1200×1200` WebP files |
| **7. Duplicate or orphaned assets** | Clean | **0** | `0` duplicate SHA-256 across public WebPs; `0` orphan public/staged WebPs; `0` orphan `reviewEvidence` |
| **8. Written exercises without illustrations** | Missing brief / Not illustrated | **61** | `src/data/ideas/*.json` entries with no brief, staged file, or published record (**160** total idea entries lack published art: `3` staged + `96` briefed + `61` idea-only) |
| **9. Inline SVG instructional diagrams** | Guide diagrams (not raster references) | **20** | `src/components/guides/*.tsx` (excluded from drawing-reference totals) |
| **10. Blocked guides & deferred collection gates** | Blocked / Missing real-world assets | **6** | `chalk`, `marker`, `oil-pastel`, `canvas`, `/hard-things-to-draw`, `/pencil-drawing-ideas` |

**Total unique drawing concepts tracked:** `29` published + `3` staged + `96` briefed + `61` idea-only = **`189`** unique concepts.

*(Also verified: `43` source JPGs exist in the conversation artifact directory covering `32` unique subjects — `29` published + `3` staged; the extra `11` are earlier v1/v2 iteration passes. Zero unconverted orphaned subjects exist.)*

---

## 2. Category × Difficulty Coverage

| Category | Published (E/M/H) | Staged Drafts (E/M/H) | Briefed Awaiting Gen (E/M/H) | Written Ideas Without Brief | Remaining to Reach 12 (incl. Staged) |
| --- | :---: | :---: | :---: | :---: | ---: |
| **animals** | **5** (5 / 0 / 0) | 0 | **15** (5 / 7 / 3) | 11 | **7** |
| **objects** | **4** (3 / 1 / 0) | 0 | **24** (9 / 10 / 5) | 5 | **8** |
| **nature** | **4** (4 / 0 / 0) | 0 | **16** (6 / 7 / 3) | 11 | **8** |
| **food** | **11** (9 / 2 / 0) | 0 | **9** (1 / 5 / 3) | 11 | **1** |
| **space** | **2** (2 / 0 / 0) | **3** (3 / 0 / 0) | **18** (8 / 7 / 3) | 11 | **7** *(10 published-only)* |
| **fantasy** | **3** (2 / 1 / 0) | 0 | **17** (7 / 7 / 3) | 12 | **9** |
| **Total** | **29** (25 / 4 / 0) | **3** (3 / 0 / 0) | **96** (33 / 43 / 20) | **61** | **40** *(43 published-only)* |

Key balance observations:
- **`hard` published drawings = `0`** across all 6 categories (`20` briefed `hard` drawings sit in `P2_HARD_FOUNDATION`).
- **`medium` published drawings = `4`** (`daisy-teacup`, `sushi-roll`, `twin-cherries`, `pocket-dragon`).
- **`food` is already 1 away from 12**, while **`fantasy` (9 gap), `objects` (8), `nature` (8), `animals` (7), and `space` (7 incl. staged)** should be generated first.

---

## 3. Previously Interrupted / Blocked Generation Log

| Date | Incident | Impact & Recovery Status |
| --- | --- | --- |
| `2026-12-26` | `gemini-nano-banana-3` HTTP `429 RESOURCE_EXHAUSTED` during Batch 10–12 | Queued `99` briefs safely in `editorial-manifest.json`; zero placeholder art created. |
| `2026-12-27` | HTTP `429` burst after running 9 concurrent `image-generator` calls (`task-46-resumable-illustration-batch.md`) | `8` unique WebPs recovered and later reviewed/published. **Rule:** keep concurrency to **2–3 illustrators max** on resume. |
| `2026-12-28` | Transient HTTP `503 UNAVAILABLE` on secondary refinement passes for `crescent-moon` and `launching-rocket` | Primary renders succeeded for all 3 (`crescent-moon`, `cratered-full-moon`, `launching-rocket`); `launching-rocket` margin normalized to exact ≥10% via `sharp`. All 3 staged cleanly in `staging/space/`. |

---

## 4. Prioritized Production Queue (`166` Pending Tasks)

Full machine-readable queue persisted in `docs/review/illustration-production-queue.json`:

1. **`P0_REVIEW` (`awaiting_review`) — 3 items (NO quota required)**
   - `crescent-moon` (`space/easy`), `cratered-full-moon` (`space/easy`), `launching-rocket` (`space/easy`)
   - Action: Perform real human review of artwork, instructions, difficulty, and timing → record passed entries in `src/data/editorial-manifest.json` `reviewEvidence` → run `npm run import:batch -- --ids crescent-moon,cratered-full-moon,launching-rocket --dry-run` and then `--apply`.
2. **`P1_MILESTONE_12` (`awaiting_generation`) — 40 items**
   - Closes every category to **12** illustrated references (assuming `P0` passes review):
     - `fantasy`: `9` (`cloud-whale`, `corked-potion-bottle`, `floating-spell-book`, `mushroom-cottage`, `tiny-slime-creature`, `winged-heart`, `wizard-hat`, `crystal-cluster`, `enchanted-door`)
     - `objects`: `8` (starting with `alarm-clock`, `binder-clip-side`)
     - `nature`: `8` (starting with `branch-with-acorns`)
     - `animals`: `7`
     - `space`: `7`
     - `food`: `1`
3. **`P2_HARD_FOUNDATION` (`awaiting_generation`) — 20 items**
   - All `20` briefed `hard` subjects across the 6 categories to support unlocking `/hard-things-to-draw` honestly with real Hard inventory.
4. **`P3_BRIEFED_BACKLOG` (`awaiting_generation`) — 36 items**
   - Remaining `easy`/`medium` briefed subjects beyond Milestone 1.
5. **`P4_NEEDS_BRIEF` (`missing_brief`) — 61 items**
   - Written ideas in `src/data/ideas/*.json` that still need an editorial `poseBrief` and `targetCollections` before entering `editorial-manifest.json`.
6. **`BLOCKED` (`blocked`) — 6 guide/gate items**
   - `guide-chalk-drawing-ideas` (real chalk photos missing)
   - `guide-marker-drawing-ideas` (real ink swatch front/back bleed-through & two-color fruit study photos missing)
   - `guide-oil-pastel-drawing-ideas` (real sunset study, highlight, and overblending photos missing)
   - `guide-canvas-drawing-ideas` (painting-dominant SERP + real woven canvas layout photos missing)
   - `route-hard-things-to-draw` (`releaseReady: false`; needs verified `hard` records + hands, reflections, foreshortening references)
   - `route-pencil-drawing-ideas` (`releaseReady: false`; needs verified monochrome pencil references)

---

## 5. Safe Resume Workflow (When Quota Is Available)

```bash
# 1. Check current inventory & next pending items (read-only)
node scripts/audit-illustration-queue.mjs --next 6

# 2. Generate 2–3 items at a time (never 9+ in parallel) using approved category WebP style references
# 3. Convert each JPG -> centered 1200x1200 #FFFFFF WebP in staging/{category}/{id}.webp (≥10% margin)
# 4. Append status: "draft" record (all 4 review flags false) to staging/{category}/staged-records.json
# 5. Update matching brief stage in src/data/editorial-manifest.json to "ready-for-catalog"
# 6. Persist refreshed queue + verify catalog integrity
node scripts/audit-illustration-queue.mjs --write-queue --next 6
npm run validate:data
npm run validate:release
```

Do **not** move files into `public/images/drawings/` or set `review.*` flags to `true` until real human review evidence is recorded.
