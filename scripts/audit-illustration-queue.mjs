#!/usr/bin/env node
/**
 * Read-only illustration production audit & resumable queue generator.
 *
 * Inspects:
 *  - src/data/drawings/*.json (published/active catalog)
 *  - public/images/drawings/* (published WebPs, orphans, duplicates)
 *  - staging/* (new drafts awaiting review vs. byte-identical promoted backups)
 *  - src/data/editorial-manifest.json (pendingBriefs + reviewEvidence)
 *  - src/data/ideas/*.json (written exercises / unbriefed ideas)
 *  - src/components/guides/*.tsx (inline SVG instructional diagrams)
 *
 * Usage:
 *   node scripts/audit-illustration-queue.mjs                 # print summary & next resume batch
 *   node scripts/audit-illustration-queue.mjs --json          # JSON summary to stdout
 *   node scripts/audit-illustration-queue.mjs --write-queue   # persist docs/review/illustration-production-queue.json
 *   node scripts/audit-illustration-queue.mjs --next 5        # show next N awaiting_generation items
 */
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const CATS = ["animals", "objects", "nature", "food", "space", "fantasy"];
const DRAWINGS_DIR = path.join(ROOT, "src", "data", "drawings");
const IDEAS_DIR = path.join(ROOT, "src", "data", "ideas");
const MANIFEST_PATH = path.join(ROOT, "src", "data", "editorial-manifest.json");
const PUBLIC_DRAWINGS_DIR = path.join(ROOT, "public", "images", "drawings");
const STAGING_DIR = path.join(ROOT, "staging");
const GUIDES_COMPONENTS_DIR = path.join(ROOT, "src", "components", "guides");
const QUEUE_OUT = path.join(ROOT, "docs", "review", "illustration-production-queue.json");
const TARGET_MILESTONE_1 = 12;

const BLOCKED_GUIDE_TASKS = [
  {
    id: "guide-chalk-drawing-ideas",
    category: "guide-media",
    difficulty: "n/a",
    assetRequirement: "Real chalk sample photos/scans (paper tooth comparison, blending smear, smudge mistake)",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["Owner-supplied real chalk sample photography"],
    nextAction: "Wait for real chalk sample photos; do not synthesize SVG chalk textures.",
    sourceRefs: ["Prompts/17-chalk-drawing-ideas.md"],
  },
  {
    id: "guide-marker-drawing-ideas",
    category: "guide-media",
    difficulty: "n/a",
    assetRequirement: "Original ink swatch sheet (front), paper-back bleed-through photo, and two-color real marker fruit study",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["Owner-supplied marker swatch/bleed photos and exact paper/nib notes"],
    nextAction: "Wait for real marker test photos and paper specs before creating /guides/marker-drawing-ideas.",
    sourceRefs: ["Prompts/19-marker-drawing-ideas.md"],
  },
  {
    id: "guide-oil-pastel-drawing-ideas",
    category: "guide-media",
    difficulty: "n/a",
    assetRequirement: "Real oil pastel sunset study, layering order sequence, clean highlight close-up, and overblending mistake photo",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["Owner-supplied real oil pastel sunset photos and pastel/paper notes"],
    nextAction: "Wait for real pastel photography before creating /guides/oil-pastel-drawing-ideas.",
    sourceRefs: ["Prompts/20-oil-pastel-drawing-ideas.md"],
  },
  {
    id: "guide-canvas-drawing-ideas",
    category: "guide-media",
    difficulty: "n/a",
    assetRequirement: "Target-country sketch-vs-painting SERP validation + real woven canvas pencil layout, horizon, and negative-space photos",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["Intent validation (painting dominates general live SERP)", "Real primed canvas photography"],
    nextAction: "Keep deferred unless narrow underdrawing/layout intent is confirmed and real canvas photos are supplied.",
    sourceRefs: ["Prompts/21-canvas-drawing-ideas.md"],
  },
  {
    id: "route-hard-things-to-draw",
    category: "collection-gate",
    difficulty: "hard",
    assetRequirement: "Original hands, reflections, and foreshortening reference illustrations plus verified Hard-difficulty drawing records",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["0 verified hard drawings currently published (target: 12)", "Hands/reflections/foreshortening references"],
    nextAction: "Keep releaseReady: false until verified hard-difficulty records and original comparison art pass review.",
    sourceRefs: ["Prompts/22-hard-things-to-draw.md", "src/app/hard-things-to-draw/page.tsx"],
  },
  {
    id: "route-pencil-drawing-ideas",
    category: "collection-gate",
    difficulty: "medium",
    assetRequirement: "Original monochrome graphite shading/value studies matching pencil guide exercises",
    status: "blocked",
    priorityTier: "BLOCKED",
    dependencies: ["Verified monochrome pencil reference assets", "Editorial review"],
    nextAction: "Keep releaseReady: false until dedicated pencil reference artwork is approved.",
    sourceRefs: ["src/app/pencil-drawing-ideas/page.tsx"],
  },
];

function sha256(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, "utf8"));
}

function readWebpSize(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") {
    return null;
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return { width: buf.readUInt16LE(26) & 0x3fff, height: buf.readUInt16LE(28) & 0x3fff };
  }
  if (chunk === "VP8X") {
    return { width: buf.readUIntLE(24, 3) + 1, height: buf.readUIntLE(27, 3) + 1 };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
  }
  return null;
}

function buildAudit() {
  const published = [];
  const publishedById = new Map();
  const publishedHashes = new Map();
  const duplicatePublishedAssets = [];
  const missingPublishedImages = [];

  for (const cat of CATS) {
    const list = readJson(path.join(DRAWINGS_DIR, `${cat}.json`));
    for (const d of list) {
      published.push(d);
      publishedById.set(d.id, d);
      const abs = path.join(ROOT, "public", d.image.src.replace(/^\/+/, ""));
      if (!fs.existsSync(abs)) {
        missingPublishedImages.push({ id: d.id, src: d.image.src });
      } else {
        const hash = sha256(abs);
        if (publishedHashes.has(hash)) {
          duplicatePublishedAssets.push({ id: d.id, duplicateOf: publishedHashes.get(hash), sha256: hash.slice(0, 12) });
        } else {
          publishedHashes.set(hash, d.id);
        }
      }
    }
  }

  // Orphans in public/images/drawings/
  const orphanedPublicAssets = [];
  for (const cat of CATS) {
    const dir = path.join(PUBLIC_DRAWINGS_DIR, cat);
    if (!fs.existsSync(dir)) continue;
    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".webp")) continue;
      const id = f.replace(/\.webp$/, "");
      if (!publishedById.has(id)) {
        orphanedPublicAssets.push({ id, category: cat, path: `public/images/drawings/${cat}/${f}` });
      }
    }
  }

  // Staging reconciliation
  const stagedAwaitingReview = [];
  const stagedPromotedBackups = [];
  const stagedMissingWebp = [];
  const stagedOrphanWebp = [];

  for (const cat of CATS) {
    const dir = path.join(STAGING_DIR, cat);
    if (!fs.existsSync(dir)) continue;
    const recPath = path.join(dir, "staged-records.json");
    const recs = fs.existsSync(recPath) ? readJson(recPath) : [];
    const recIds = new Set(recs.map((r) => r.id));

    for (const r of recs) {
      const wp = path.join(dir, `${r.id}.webp`);
      if (!fs.existsSync(wp)) {
        stagedMissingWebp.push({ id: r.id, category: cat, expected: `staging/${cat}/${r.id}.webp` });
        continue;
      }
      const hash = sha256(wp);
      const dims = readWebpSize(wp);
      if (publishedById.has(r.id)) {
        stagedPromotedBackups.push({
          id: r.id,
          category: cat,
          path: `staging/${cat}/${r.id}.webp`,
          identicalToPublished: publishedHashes.has(hash),
          sha256: hash.slice(0, 12),
        });
      } else {
        stagedAwaitingReview.push({
          id: r.id,
          category: cat,
          difficulty: r.difficulty,
          title: r.title,
          status: r.status,
          path: `staging/${cat}/${r.id}.webp`,
          bytes: fs.statSync(wp).size,
          width: dims?.width ?? null,
          height: dims?.height ?? null,
          sha256: hash.slice(0, 12),
          reviewFlags: r.review,
        });
      }
    }

    for (const f of fs.readdirSync(dir)) {
      if (!f.endsWith(".webp")) continue;
      const id = f.replace(/\.webp$/, "");
      if (!recIds.has(id)) {
        stagedOrphanWebp.push({ id, category: cat, path: `staging/${cat}/${f}` });
      }
    }
  }

  // Editorial manifest
  const manifest = readJson(MANIFEST_PATH);
  const briefMap = new Map();
  const duplicateBriefIds = [];
  const briefCollisions = [];
  for (const b of manifest.pendingBriefs || []) {
    if (briefMap.has(b.briefId)) duplicateBriefIds.push(b.briefId);
    briefMap.set(b.briefId, b);
    if (publishedById.has(b.briefId)) briefCollisions.push(b.briefId);
  }

  // Orphaned reviewEvidence
  const stagedNewIds = new Set(stagedAwaitingReview.map((s) => s.id));
  const orphanedEvidence = [];
  for (const ev of manifest.reviewEvidence || []) {
    if (!publishedById.has(ev.drawingId) && !stagedNewIds.has(ev.drawingId)) {
      orphanedEvidence.push({ drawingId: ev.drawingId, check: ev.check });
    }
  }

  // Ideas written-only gap
  const ideasWrittenOnly = [];
  const ideasWithoutBrief = [];
  for (const cat of CATS) {
    const arr = readJson(path.join(IDEAS_DIR, `${cat}.json`));
    for (const idea of arr) {
      if (!publishedById.has(idea.id)) {
        ideasWrittenOnly.push({ id: idea.id, category: cat, difficulty: idea.difficulty, title: idea.title });
        if (!stagedNewIds.has(idea.id) && !briefMap.has(idea.briefId ?? idea.id)) {
          ideasWithoutBrief.push({ id: idea.id, category: cat, difficulty: idea.difficulty, title: idea.title });
        }
      }
    }
  }

  // Inline SVG guide diagrams
  const svgGuideComponents = fs.existsSync(GUIDES_COMPONENTS_DIR)
    ? fs.readdirSync(GUIDES_COMPONENTS_DIR).filter((f) => f.endsWith(".tsx")).sort()
    : [];

  // Coverage by category x difficulty
  const coverage = {};
  for (const cat of CATS) {
    const pub = published.filter((d) => d.category === cat);
    const st = stagedAwaitingReview.filter((s) => s.category === cat);
    const br = [...briefMap.values()].filter((b) => b.category === cat && !stagedNewIds.has(b.briefId));
    const io = ideasWithoutBrief.filter((i) => i.category === cat);
    const countDiff = (arr, field = "difficulty") => ({
      total: arr.length,
      easy: arr.filter((x) => x[field] === "easy").length,
      medium: arr.filter((x) => x[field] === "medium").length,
      hard: arr.filter((x) => x[field] === "hard").length,
    });
    coverage[cat] = {
      published: countDiff(pub),
      stagedAwaitingReview: countDiff(st),
      briefedAwaitingGeneration: countDiff(br, "targetDifficulty"),
      ideasWithoutBrief: countDiff(io),
      gapTo12IncludingStaged: Math.max(0, TARGET_MILESTONE_1 - pub.length - st.length),
      gapTo12PublishedOnly: Math.max(0, TARGET_MILESTONE_1 - pub.length),
    };
  }

  // Build prioritized resumable queue
  const queue = [];

  // P0: Completed WebPs in staging awaiting human review
  for (const s of stagedAwaitingReview) {
    queue.push({
      id: s.id,
      title: s.title,
      category: s.category,
      difficulty: s.difficulty,
      assetRequirement: `1200x1200 WebP complete (${s.path}); needs human editorial review only`,
      status: "awaiting_review",
      priorityTier: "P0_REVIEW",
      dependencies: ["Human review of illustration, instructions, difficulty, and time"],
      nextAction: `Inspect ${s.path}, record real reviewEvidence in editorial-manifest.json, then run: npm run import:batch -- --ids ${s.id} --dry-run`,
      sourceRefs: [s.path, `staging/${s.category}/staged-records.json`, "src/data/editorial-manifest.json"],
    });
  }

  // Order remaining briefed items toward Milestone 1 (12 per category), easy -> medium -> hard
  const catNeed = Object.fromEntries(
    CATS.map((c) => [c, coverage[c].gapTo12IncludingStaged]),
  );
  const diffRank = { easy: 0, medium: 1, hard: 2 };
  const pendingBriefsForGen = [...briefMap.values()]
    .filter((b) => !stagedNewIds.has(b.briefId))
    .sort((a, b) => {
      const catGapDiff = (catNeed[b.category] || 0) - (catNeed[a.category] || 0);
      if (catGapDiff !== 0) return catGapDiff;
      const dDiff = (diffRank[a.targetDifficulty] ?? 9) - (diffRank[b.targetDifficulty] ?? 9);
      if (dDiff !== 0) return dDiff;
      return a.briefId.localeCompare(b.briefId);
    });

  const catPickedForP1 = Object.fromEntries(CATS.map((c) => [c, 0]));
  for (const b of pendingBriefsForGen) {
    const need = catNeed[b.category] || 0;
    let tier = "P3_BRIEFED_BACKLOG";
    if (catPickedForP1[b.category] < need && b.targetDifficulty === "easy") {
      tier = "P1_MILESTONE_12";
      catPickedForP1[b.category] += 1;
    } else if (catPickedForP1[b.category] < need) {
      tier = "P1_MILESTONE_12";
      catPickedForP1[b.category] += 1;
    } else if (b.targetDifficulty === "hard") {
      tier = "P2_HARD_FOUNDATION";
    }
    queue.push({
      id: b.briefId,
      title: b.proposedTitle,
      category: b.category,
      difficulty: b.targetDifficulty,
      assetRequirement: `Original sketchbook-v1 1200x1200 WebP on #FFFFFF: ${b.poseBrief}`,
      status: "awaiting_generation",
      priorityTier: tier,
      dependencies: ["Image generator capacity available (batch 2-3 at a time)", "Approved category style references"],
      nextAction: `Generate 1 original illustration for ${b.briefId}, convert to centered 1200x1200 WebP at staging/${b.category}/${b.briefId}.webp, append draft record to staging/${b.category}/staged-records.json.`,
      sourceRefs: ["src/data/editorial-manifest.json"],
    });
  }

  // Sort P1 before P2 before P3
  const tierOrder = { P0_REVIEW: 0, P1_MILESTONE_12: 1, P2_HARD_FOUNDATION: 2, P3_BRIEFED_BACKLOG: 3, P4_NEEDS_BRIEF: 4, BLOCKED: 5 };

  // P4: Written ideas missing editorial brief
  for (const idea of ideasWithoutBrief) {
    queue.push({
      id: idea.id,
      title: idea.title,
      category: idea.category,
      difficulty: idea.difficulty,
      assetRequirement: "Editorial pose brief required before sketchbook-v1 illustration generation",
      status: "missing_brief",
      priorityTier: "P4_NEEDS_BRIEF",
      dependencies: ["Write poseBrief, targetCollections, and visual check notes"],
      nextAction: `Promote ${idea.id} from src/data/ideas/${idea.category}.json into src/data/editorial-manifest.json pendingBriefs with stage: "briefed".`,
      sourceRefs: [`src/data/ideas/${idea.category}.json`],
    });
  }

  for (const blk of BLOCKED_GUIDE_TASKS) {
    queue.push(blk);
  }

  queue.sort((a, b) => (tierOrder[a.priorityTier] ?? 9) - (tierOrder[b.priorityTier] ?? 9));

  const counts = {
    completedPublished: published.length,
    awaitingReviewStaged: stagedAwaitingReview.length,
    promotedStagingBackups: stagedPromotedBackups.length,
    awaitingGenerationBriefed: pendingBriefsForGen.length,
    missingBriefIdeaOnly: ideasWithoutBrief.length,
    blockedGuideAndGateTasks: BLOCKED_GUIDE_TASKS.length,
    writtenIdeasWithoutPublishedArt: ideasWrittenOnly.length,
    inlineSvgGuideComponents: svgGuideComponents.length,
    missingPublishedImages: missingPublishedImages.length,
    duplicatePublishedAssets: duplicatePublishedAssets.length,
    orphanedPublicAssets: orphanedPublicAssets.length,
    stagedMissingWebp: stagedMissingWebp.length,
    stagedOrphanWebp: stagedOrphanWebp.length,
    duplicateBriefIds: duplicateBriefIds.length,
    briefCollisions: briefCollisions.length,
    orphanedEvidence: orphanedEvidence.length,
  };

  return {
    generatedAt: new Date().toISOString(),
    targetMilestone1PerCategory: TARGET_MILESTONE_1,
    counts,
    coverage,
    stagedAwaitingReview,
    duplicatePublishedAssets,
    missingPublishedImages,
    orphanedPublicAssets,
    stagedMissingWebp,
    stagedOrphanWebp,
    duplicateBriefIds,
    briefCollisions,
    orphanedEvidence,
    svgGuideComponents,
    queue,
  };
}

function main() {
  const args = process.argv.slice(2);
  const writeQueue = args.includes("--write-queue");
  const jsonMode = args.includes("--json");
  const nextIdx = args.indexOf("--next");
  const nextLimit = nextIdx >= 0 && args[nextIdx + 1] ? Math.max(1, Number(args[nextIdx + 1])) : 10;

  const audit = buildAudit();

  if (writeQueue) {
    const payload = {
      schemaVersion: 1,
      generatedAt: audit.generatedAt,
      note: "Persistent resumable illustration production queue (internal only). Do not import into runtime pages.",
      targetMilestone1PerCategory: audit.targetMilestone1PerCategory,
      counts: audit.counts,
      coverage: audit.coverage,
      items: audit.queue,
    };
    fs.mkdirSync(path.dirname(QUEUE_OUT), { recursive: true });
    fs.writeFileSync(QUEUE_OUT, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  }

  if (jsonMode) {
    console.log(JSON.stringify(audit, null, 2));
    return;
  }

  console.log("Illustration Production Audit (read-only)");
  console.log(`  Completed & Published:      ${audit.counts.completedPublished}`);
  console.log(`  Staged Awaiting Review:     ${audit.counts.awaitingReviewStaged}`);
  console.log(`  Promoted Staging Backups:   ${audit.counts.promotedStagingBackups} (byte-identical copies in staging/)`);
  console.log(`  Briefed Awaiting Gen:       ${audit.counts.awaitingGenerationBriefed}`);
  console.log(`  Ideas Missing Brief:        ${audit.counts.missingBriefIdeaOnly}`);
  console.log(`  Blocked Guide/Gate Tasks:   ${audit.counts.blockedGuideAndGateTasks}`);
  console.log(`  Inline SVG Guide Files:     ${audit.counts.inlineSvgGuideComponents} (excluded from drawing counts)`);
  console.log(
    `  Integrity Issues:           missing=${audit.counts.missingPublishedImages}, dup=${audit.counts.duplicatePublishedAssets}, orphanPub=${audit.counts.orphanedPublicAssets}, stagedMissing=${audit.counts.stagedMissingWebp}, stagedOrphan=${audit.counts.stagedOrphanWebp}, briefDup=${audit.counts.duplicateBriefIds}, briefCollision=${audit.counts.briefCollisions}, orphanEv=${audit.counts.orphanedEvidence}`,
  );
  console.log("\n  Next resumable P1 generation items:");
  const nextGen = audit.queue.filter((x) => x.status === "awaiting_generation").slice(0, nextLimit);
  nextGen.forEach((item, idx) => {
    console.log(`    ${idx + 1}. [${item.priorityTier}] ${item.id} (${item.category}/${item.difficulty})`);
  });
  if (writeQueue) {
    console.log(`\n  Wrote persistent queue to: ${path.relative(ROOT, QUEUE_OUT)}`);
  }
}

main();
