# Human Editorial Review Sheet — 20 Staged `sketchbook-v1` Illustrations

Internal production review sheet only. Do not expose on public pages or import into runtime code.

**Contact sheet:** `docs/review/contact-sheets/staged-all-20.png`  
**All 20 WebPs verified:** `1200 × 1200` · `#FFFFFF` background · ≥10% margin · `0` duplicate SHA-256 hashes · all `status: "draft"` · all 4 review flags `false`.  
**No image-generation quota required** to review and publish these 20 drawings (would take the published catalog from **`29` → `49`**, adding the first **`2` genuine `Hard`** drawings!).

| ID | Category | Difficulty | Size | SHA-256 (12) | Staged Path | Illustration | Instructions | Difficulty | Time |
| --- | --- | --- | ---: | --- | --- | :---: | :---: | :---: | :---: |
| `honeybee-in-flight` | `animals` | `easy` | 73,514 B | `0ee77f93e1bb` | `staging/animals/honeybee-in-flight.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `pond-turtle` | `animals` | `easy` | 65,956 B | `31efc61dd402` | `staging/animals/pond-turtle.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `loping-horse` | `animals` | `hard` | 100,944 B | `dc419b2b4b3c` | `staging/animals/loping-horse.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `branch-with-acorns` | `nature` | `easy` | 92,714 B | `a27349f5d2c0` | `staging/nature/branch-with-acorns.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `brass-key` | `objects` | `easy` | 56,418 B | `c722d7086871` | `staging/objects/brass-key.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `alarm-clock` | `objects` | `easy` | 84,420 B | `be05a969f3c0` | `staging/objects/alarm-clock.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `desk-lamp` | `objects` | `easy` | 49,476 B | `6a9cef10ed34` | `staging/objects/desk-lamp.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `instant-camera` | `objects` | `medium` | 102,848 B | `55f78ebce509` | `staging/objects/instant-camera.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `stack-of-pancakes` | `food` | `medium` | 96,856 B | `dad1e6bb423b` | `staging/food/stack-of-pancakes.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `crescent-moon` | `space` | `easy` | 69,704 B | `eeb4d5f5175e` | `staging/space/crescent-moon.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `cratered-full-moon` | `space` | `easy` | 92,982 B | `07a866f2cbdd` | `staging/space/cratered-full-moon.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `launching-rocket` | `space` | `easy` | 73,902 B | `5dfd0ae9e50b` | `staging/space/launching-rocket.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `shooting-star` | `space` | `easy` | 55,382 B | `5f2f41e1207d` | `staging/space/shooting-star.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `space-station` | `space` | `hard` | 96,526 B | `dd28bd5e1d65` | `staging/space/space-station.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `corked-potion-bottle` | `fantasy` | `easy` | 64,478 B | `11a9241d51ac` | `staging/fantasy/corked-potion-bottle.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `cloud-whale` | `fantasy` | `easy` | 68,850 B | `4b4904fca44b` | `staging/fantasy/cloud-whale.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `floating-spell-book` | `fantasy` | `easy` | 79,210 B | `f36d9050be74` | `staging/fantasy/floating-spell-book.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `mushroom-cottage` | `fantasy` | `easy` | 96,274 B | `aa6ee73904f2` | `staging/fantasy/mushroom-cottage.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `wizard-hat` | `fantasy` | `easy` | 64,338 B | `85b5bcc2fa8e` | `staging/fantasy/wizard-hat.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |
| `tiny-slime-creature` | `fantasy` | `easy` | 74,118 B | `1989f13d1970` | `staging/fantasy/tiny-slime-creature.webp` | `[ ]` | `[ ]` | `[ ]` | `[ ]` |

## Promote After Real Human Review

Do **not** mark any box `[x]` or add `reviewEvidence` until a real reviewer approves the illustration, step instructions, difficulty, and time estimate. Once verified and recorded in `src/data/editorial-manifest.json` (`reviewEvidence`), promote atomically:

```bash
npm run import:batch -- --ids <comma-separated-ids> --dry-run
npm run import:batch -- --ids <comma-separated-ids> --apply
```
