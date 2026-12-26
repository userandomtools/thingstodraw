import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const DRAWINGS_DIR = path.join(ROOT, "src/data/drawings");
const CATEGORIES_FILE = path.join(ROOT, "src/data/categories.json");
const COLLECTIONS_FILE = path.join(ROOT, "src/data/collections.json");
const MANIFEST_FILE = path.join(ROOT, "src/data/editorial-manifest.json");
const PUBLIC_IMAGES_DIR = path.join(ROOT, "public/images/drawings");
const BACKUP_ROOT = path.join(ROOT, ".backups");

const REQUIRED_REVIEW_CHECKS = [
  "illustrationApproved",
  "instructionsApproved",
  "difficultyVerified",
  "timeVerified",
];

function parseArgs(argv) {
  const opts = {
    ids: [],
    stagingDir: path.join(ROOT, "staging"),
    apply: false,
    dryRun: true,
    rollbackDir: null,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--apply") {
      opts.apply = true;
      opts.dryRun = false;
    } else if (arg === "--dry-run") {
      opts.dryRun = true;
      opts.apply = false;
    } else if (arg === "--ids" && argv[i + 1]) {
      opts.ids = argv[i + 1]
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      i += 1;
    } else if (arg === "--staging" && argv[i + 1]) {
      opts.stagingDir = path.resolve(ROOT, argv[i + 1]);
      i += 1;
    } else if (arg === "--rollback" && argv[i + 1]) {
      opts.rollbackDir = path.resolve(ROOT, argv[i + 1]);
      i += 1;
    } else {
      throw new Error(`Unknown or incomplete flag: ${arg}`);
    }
  }

  return opts;
}

function readWebpDimensions(filePath) {
  const buf = fs.readFileSync(filePath);
  if (buf.length < 30 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") {
    throw new Error(`Not a valid WebP file: ${filePath}`);
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8 ") {
    return {
      width: buf.readUInt16LE(26) & 0x3fff,
      height: buf.readUInt16LE(28) & 0x3fff,
      bytes: buf.length,
      sha256: crypto.createHash("sha256").update(buf).digest("hex"),
    };
  }
  if (chunk === "VP8X") {
    return {
      width: buf.readUIntLE(24, 3) + 1,
      height: buf.readUIntLE(27, 3) + 1,
      bytes: buf.length,
      sha256: crypto.createHash("sha256").update(buf).digest("hex"),
    };
  }
  if (chunk === "VP8L") {
    const bits = buf.readUInt32LE(21);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >> 14) & 0x3fff) + 1,
      bytes: buf.length,
      sha256: crypto.createHash("sha256").update(buf).digest("hex"),
    };
  }
  throw new Error(`Unsupported WebP chunk "${chunk}" in ${filePath}`);
}

function sha256File(filePath) {
  return crypto.createHash("sha256").update(fs.readFileSync(filePath)).digest("hex");
}

function writeFileAtomic(targetPath, content) {
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  const tmpPath = `${targetPath}.${process.pid}.${Date.now()}.tmp`;
  fs.writeFileSync(tmpPath, content, "utf8");
  fs.renameSync(tmpPath, targetPath);
}

function loadStagedRecords(stagingDir) {
  const records = new Map();
  if (!fs.existsSync(stagingDir)) return records;

  for (const entry of fs.readdirSync(stagingDir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const catDir = path.join(stagingDir, entry.name);
    const jsonFile = path.join(catDir, "staged-records.json");
    if (!fs.existsSync(jsonFile)) continue;
    const list = JSON.parse(fs.readFileSync(jsonFile, "utf8"));
    for (const record of list) {
      records.set(record.id, {
        record,
        webpPath: path.join(catDir, `${record.id}.webp`),
        sourceJson: jsonFile,
      });
    }
  }
  return records;
}

function runRollback(backupDir) {
  const metaPath = path.join(backupDir, "backup-manifest.json");
  if (!fs.existsSync(metaPath)) {
    throw new Error(`Missing backup manifest: ${metaPath}`);
  }
  const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
  for (const fileInfo of meta.jsonSnapshots) {
    const original = path.join(backupDir, fileInfo.snapshotName);
    writeFileAtomic(fileInfo.targetPath, fs.readFileSync(original, "utf8"));
  }
  for (const imgPath of meta.addedImages) {
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }
  console.log(`Rollback complete from ${backupDir}`);
  console.log(`  Restored JSON files: ${meta.jsonSnapshots.length}`);
  console.log(`  Removed added images: ${meta.addedImages.length}`);
}

function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.rollbackDir) {
    runRollback(opts.rollbackDir);
    return;
  }

  if (opts.ids.length === 0) {
    console.error("Usage: node scripts/import-reviewed-batch.mjs --ids id1,id2 [--dry-run|--apply] [--staging dir] | --rollback <backupDir>");
    process.exitCode = 1;
    return;
  }

  const uniqueRequestedIds = Array.from(new Set(opts.ids));
  const categories = new Set(JSON.parse(fs.readFileSync(CATEGORIES_FILE, "utf8")).map((c) => c.id));
  const collections = new Set(JSON.parse(fs.readFileSync(COLLECTIONS_FILE, "utf8")).map((c) => c.id));
  const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, "utf8"));

  const evidenceByDrawing = new Map();
  for (const entry of manifest.reviewEvidence || []) {
    if (!entry.passed) continue;
    const set = evidenceByDrawing.get(entry.drawingId) || new Set();
    set.add(entry.check);
    evidenceByDrawing.set(entry.drawingId, set);
  }

  // Load existing catalog + image hashes
  const existingByCategory = new Map();
  const existingIds = new Set();
  const existingSlugs = new Set();
  const existingTitles = new Set();
  const existingShortTitles = new Set();
  const existingImageHashes = new Set();

  for (const file of fs.readdirSync(DRAWINGS_DIR)) {
    if (!file.endsWith(".json")) continue;
    const cat = file.replace(/\.json$/, "");
    const abs = path.join(DRAWINGS_DIR, file);
    const list = JSON.parse(fs.readFileSync(abs, "utf8"));
    existingByCategory.set(cat, { abs, list });
    for (const d of list) {
      existingIds.add(d.id);
      existingSlugs.add(d.slug);
      existingTitles.add(d.title.toLowerCase());
      existingShortTitles.add(d.shortTitle.toLowerCase());
    }
  }

  if (fs.existsSync(PUBLIC_IMAGES_DIR)) {
    for (const catEntry of fs.readdirSync(PUBLIC_IMAGES_DIR, { withFileTypes: true })) {
      if (!catEntry.isDirectory()) continue;
      const catDir = path.join(PUBLIC_IMAGES_DIR, catEntry.name);
      for (const file of fs.readdirSync(catDir)) {
        if (!file.endsWith(".webp") && !file.endsWith(".png")) continue;
        existingImageHashes.add(sha256File(path.join(catDir, file)));
      }
    }
  }

  const stagedMap = loadStagedRecords(opts.stagingDir);
  const errors = [];
  const accepted = [];
  const seenBatchHashes = new Set();

  for (const id of uniqueRequestedIds) {
    const staged = stagedMap.get(id);
    if (!staged) {
      errors.push(`[${id}] Not found in staging directory (${opts.stagingDir}).`);
      continue;
    }

    const { record, webpPath } = staged;
    if (existingIds.has(record.id)) errors.push(`[${id}] ID collision with existing catalog.`);
    if (existingSlugs.has(record.slug)) errors.push(`[${id}] Slug collision with existing catalog.`);
    if (existingTitles.has(record.title.toLowerCase())) errors.push(`[${id}] Title collision: "${record.title}".`);
    if (existingShortTitles.has(record.shortTitle.toLowerCase())) errors.push(`[${id}] shortTitle collision: "${record.shortTitle}".`);
    if (!categories.has(record.category)) errors.push(`[${id}] Unknown category "${record.category}".`);
    for (const col of record.collections) {
      if (!collections.has(col)) errors.push(`[${id}] Unknown collection "${col}".`);
    }

    const expectedSrc = `/images/drawings/${record.category}/${record.id}.webp`;
    if (record.image?.src !== expectedSrc) {
      errors.push(`[${id}] Expected image.src "${expectedSrc}", got "${record.image?.src}".`);
    }

    // Strict review evidence enforcement: never fabricate or bypass approvals.
    const passedChecks = evidenceByDrawing.get(id) || new Set();
    const missingChecks = REQUIRED_REVIEW_CHECKS.filter((check) => !passedChecks.has(check));
    if (missingChecks.length > 0) {
      errors.push(`[${id}] Missing passed reviewEvidence in editorial-manifest.json: ${missingChecks.join(", ")}.`);
    }

    if (!fs.existsSync(webpPath)) {
      errors.push(`[${id}] Missing staged WebP asset at ${webpPath}.`);
    } else {
      try {
        const info = readWebpDimensions(webpPath);
        if (info.width !== 1200 || info.height !== 1200) {
          errors.push(`[${id}] Expected 1200x1200 WebP, got ${info.width}x${info.height}.`);
        }
        if (existingImageHashes.has(info.sha256) || seenBatchHashes.has(info.sha256)) {
          errors.push(`[${id}] Duplicate image bytes detected (SHA-256 ${info.sha256.slice(0, 12)}).`);
        }
        seenBatchHashes.add(info.sha256);
      } catch (err) {
        errors.push(`[${id}] Invalid WebP asset: ${err.message}`);
      }
    }

    accepted.push({ record, webpPath });
  }

  const byCategoryCounts = accepted.reduce((acc, item) => {
    acc[item.record.category] = (acc[item.record.category] || 0) + 1;
    return acc;
  }, {});

  console.log(`Batch import ${opts.apply ? "APPLY" : "DRY-RUN"} summary:`);
  console.log(`  Requested IDs: ${uniqueRequestedIds.length}`);
  console.log(`  Existing catalog drawings: ${existingIds.size}`);
  console.log(`  Eligible to promote: ${errors.length === 0 ? accepted.length : 0}`);
  console.log(`  By category: ${JSON.stringify(byCategoryCounts)}`);
  console.log(`  Blockers / errors: ${errors.length}`);

  if (errors.length > 0) {
    for (const msg of errors) console.error(`  - ${msg}`);
    process.exitCode = 1;
    return;
  }

  if (opts.dryRun) {
    console.log("Dry-run passed with 0 errors. Re-run with --apply to publish atomically.");
    return;
  }

  // Atomic publish with backup + automatic rollback on validation failure
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(BACKUP_ROOT, `import-${stamp}`);
  fs.mkdirSync(backupDir, { recursive: true });

  const jsonSnapshots = [];
  const addedImages = [];
  const touchedCategories = new Set(accepted.map((a) => a.record.category));

  // Snapshot category JSONs and editorial manifest
  const manifestSnap = "editorial-manifest.json";
  fs.copyFileSync(MANIFEST_FILE, path.join(backupDir, manifestSnap));
  jsonSnapshots.push({ targetPath: MANIFEST_FILE, snapshotName: manifestSnap });

  for (const cat of touchedCategories) {
    const entry = existingByCategory.get(cat);
    const targetPath = entry ? entry.abs : path.join(DRAWINGS_DIR, `${cat}.json`);
    if (fs.existsSync(targetPath)) {
      const snapName = `drawings-${cat}.json`;
      fs.copyFileSync(targetPath, path.join(backupDir, snapName));
      jsonSnapshots.push({ targetPath, snapshotName: snapName });
    }
  }

  fs.writeFileSync(
    path.join(backupDir, "backup-manifest.json"),
    JSON.stringify({ createdAt: new Date().toISOString(), jsonSnapshots, addedImages }, null, 2),
    "utf8",
  );

  try {
    // 1. Copy verified WebPs into public/images/drawings/{category}/
    for (const { record, webpPath } of accepted) {
      const dest = path.join(PUBLIC_IMAGES_DIR, record.category, `${record.id}.webp`);
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(webpPath, dest);
      addedImages.push(dest);
    }

    // Save updated manifest with addedImages before mutating JSON
    fs.writeFileSync(
      path.join(backupDir, "backup-manifest.json"),
      JSON.stringify({ createdAt: new Date().toISOString(), jsonSnapshots, addedImages }, null, 2),
      "utf8",
    );

    // 2. Append promoted published records atomically per category JSON
    for (const cat of touchedCategories) {
      const entry = existingByCategory.get(cat);
      const targetPath = entry ? entry.abs : path.join(DRAWINGS_DIR, `${cat}.json`);
      const nextList = entry ? [...entry.list] : [];
      for (const { record } of accepted) {
        if (record.category !== cat) continue;
        nextList.push({
          ...record,
          status: "published",
          review: {
            illustrationApproved: true,
            instructionsApproved: true,
            difficultyVerified: true,
            timeVerified: true,
          },
        });
      }
      writeFileAtomic(targetPath, `${JSON.stringify(nextList, null, 2)}\n`);
    }

    // 3. Remove promoted briefs from pendingBriefs in editorial-manifest.json
    const promotedSet = new Set(accepted.map((a) => a.record.id));
    const nextManifest = {
      ...manifest,
      pendingBriefs: manifest.pendingBriefs.filter((b) => !promotedSet.has(b.briefId)),
    };
    writeFileAtomic(MANIFEST_FILE, `${JSON.stringify(nextManifest, null, 2)}\n`);

    // 4. Validate the updated catalog strictly; rollback immediately on failure
    const check = spawnSync(
      process.execPath,
      [path.join(ROOT, "scripts/validate-data.mjs"), "--strict-assets"],
      { encoding: "utf8" },
    );
    if (check.status !== 0) {
      throw new Error(`Post-import validation failed:\n${check.stderr || check.stdout}`);
    }

    console.log(`Published ${accepted.length} reviewed drawings atomically.`);
    console.log(`Backup saved for rollback: ${backupDir}`);
  } catch (err) {
    console.error(`Import failed, rolling back automatically: ${err.message}`);
    runRollback(backupDir);
    process.exitCode = 1;
  }
}

main();
