import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "src", "data");
const DRAWINGS_DIR = path.join(DATA_DIR, "drawings");
const PUBLIC_DIR = path.join(ROOT, "public");
const CATEGORY_FILES = ["animals", "food", "nature", "objects", "fantasy", "space"];

function readJson(absPath) {
  return JSON.parse(fs.readFileSync(absPath, "utf8"));
}

function bump(map, key, bucket) {
  if (!map[key]) map[key] = { published: 0, staged: 0, total: 0 };
  map[key][bucket] += 1;
  map[key].total += 1;
}

function main() {
  const drawings = [];
  for (const cat of CATEGORY_FILES) {
    const list = readJson(path.join(DRAWINGS_DIR, `${cat}.json`));
    for (const d of list) drawings.push(d);
  }

  const collections = readJson(path.join(DATA_DIR, "collections.json"));
  const challenges = readJson(path.join(DATA_DIR, "challenges.json"));
  const guides = readJson(path.join(DATA_DIR, "guides.json"));

  const byCategory = {};
  const byCollection = {};
  const byDifficulty = {
    easy: { published: 0, staged: 0, total: 0 },
    medium: { published: 0, staged: 0, total: 0 },
    hard: { published: 0, staged: 0, total: 0 },
  };
  const byStyle = {};
  const verifiedTime = { verified: 0, unverified: 0 };
  const missingFiles = [];
  const styleWithoutImage = [];

  for (const c of collections) {
    byCollection[c.id] = { published: 0, staged: 0, total: 0 };
  }

  // Unique total (a drawing in 3 collections counts ONCE here)
  let publishedTotal = 0;
  let stagedTotal = 0;

  for (const d of drawings) {
    const bucket = d.status === "published" ? "published" : "staged";
    if (bucket === "published") publishedTotal += 1;
    else stagedTotal += 1;

    bump(byCategory, d.category, bucket);
    bump(byDifficulty, d.difficulty, bucket);

    for (const cid of new Set(d.collections)) {
      bump(byCollection, cid, bucket);
    }

    if (d.review?.timeVerified) verifiedTime.verified += 1;
    else verifiedTime.unverified += 1;

    const absImg = path.join(PUBLIC_DIR, d.image.src.replace(/^\/+/, ""));
    const imgExists = fs.existsSync(absImg);
    if (!imgExists) {
      missingFiles.push({ id: d.id, src: d.image.src });
      for (const s of d.styles) {
        styleWithoutImage.push({ id: d.id, style: s, src: d.image.src });
      }
    }

    for (const s of d.styles) {
      bump(byStyle, s, bucket);
    }
  }

  const report = {
    overallUnique: {
      published: publishedTotal,
      staged: stagedTotal,
      total: drawings.length,
    },
    byCategory,
    byCollection,
    byDifficulty,
    byStyle,
    verifiedTime,
    missingFiles,
    styleWithoutImage,
    challengesCount: challenges.length,
    miniGuidesCount: guides.length,
  };

  if (process.argv.includes("--json")) {
    console.log(JSON.stringify(report, null, 2));
    return;
  }

  console.log("Catalog Coverage Report (read-only)");
  console.log(
    `  Unique Drawings: ${report.overallUnique.total} (${publishedTotal} published, ${stagedTotal} staged)`,
  );
  console.log(`  Verified Time: ${verifiedTime.verified} verified, ${verifiedTime.unverified} unverified`);
  console.log(`  Missing Image Files: ${missingFiles.length}`);
  console.log(`  Styles Without Image: ${styleWithoutImage.length}`);
  console.log(`  Challenges: ${challenges.length} | Mini Guides: ${guides.length}`);

  console.log("\n  By Subject:");
  for (const [k, v] of Object.entries(byCategory)) {
    console.log(`    - ${k}: ${v.total} (${v.published} pub, ${v.staged} staged)`);
  }

  console.log("\n  By Collection (records may appear in multiple):");
  for (const [k, v] of Object.entries(byCollection)) {
    console.log(`    - ${k}: ${v.total} (${v.published} pub, ${v.staged} staged)`);
  }

  console.log("\n  By Difficulty:");
  for (const [k, v] of Object.entries(byDifficulty)) {
    console.log(`    - ${k}: ${v.total} (${v.published} pub, ${v.staged} staged)`);
  }

  console.log("\n  By Style:");
  for (const [k, v] of Object.entries(byStyle)) {
    console.log(`    - ${k}: ${v.total} (${v.published} pub, ${v.staged} staged)`);
  }
}

main();
