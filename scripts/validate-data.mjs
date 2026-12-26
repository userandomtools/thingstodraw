import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, "public");
const DATA_DIR = path.join(ROOT, "src", "data");
const DRAWINGS_DIR = path.join(DATA_DIR, "drawings");
const STRICT_ASSETS = process.argv.includes("--strict-assets");
const RELEASE_CHECK = process.argv.includes("--release");

const CATEGORY_FILES = [
  "animals",
  "food",
  "nature",
  "objects",
  "fantasy",
  "space",
];

const POSE_WORDS = new Set([
  "sleeping",
  "sleepy",
  "sitting",
  "standing",
  "walking",
  "running",
  "flying",
  "smiling",
  "happy",
  "sad",
  "curled",
  "tilted",
  "front",
  "side",
  "back",
  "mini",
  "tiny",
  "small",
  "baby",
  "little",
  "cute",
]);

function createSchemaLoader() {
  const cache = new Map();

  function loadTsModule(filePath) {
    const absPath = path.resolve(filePath);
    if (cache.has(absPath)) return cache.get(absPath).exports;

    const source = fs.readFileSync(absPath, "utf8");
    const { outputText } = ts.transpileModule(source, {
      fileName: absPath,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    });

    const mod = { exports: {} };
    cache.set(absPath, mod);

    const localRequire = (specifier) => {
      if (specifier.startsWith(".")) {
        const candidate = path.resolve(path.dirname(absPath), specifier);
        if (fs.existsSync(`${candidate}.ts`)) return loadTsModule(`${candidate}.ts`);
        return loadTsModule(candidate);
      }
      return require(specifier);
    };

    const wrapped = vm.runInThisContext(
      `(function (exports, require, module, __filename, __dirname) { ${outputText}\n})`,
      { filename: absPath },
    );
    wrapped(mod.exports, localRequire, mod, absPath, path.dirname(absPath));
    return mod.exports;
  }

  return loadTsModule;
}

function readJson(filePath, errors) {
  try {
    return JSON.parse(fs.readFileSync(filePath, "utf8"));
  } catch (err) {
    errors.push(`Failed to read/parse JSON at ${path.relative(ROOT, filePath)}: ${err.message}`);
    return null;
  }
}

function formatZodIssues(label, issues) {
  return issues.map((issue) => {
    const field = issue.path.length > 0 ? issue.path.join(".") : "(root)";
    return `${label} -> ${field}: ${issue.message}`;
  });
}

function parseWebpDimensions(buf) {
  if (buf.length < 30) return null;
  if (buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WEBP") {
    return null;
  }
  const chunk = buf.toString("ascii", 12, 16);
  if (chunk === "VP8X") {
    const width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
    const height = 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16));
    return { width, height };
  }
  if (chunk === "VP8L" && buf.length >= 25) {
    const b0 = buf[21];
    const b1 = buf[22];
    const b2 = buf[23];
    const b3 = buf[24];
    const width = 1 + (((b1 & 0x3f) << 8) | b0);
    const height = 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
    return { width, height };
  }
  if (chunk === "VP8 " && buf.length >= 30) {
    const width = buf.readUInt16LE(26) & 0x3fff;
    const height = buf.readUInt16LE(28) & 0x3fff;
    return { width, height };
  }
  return null;
}

function parsePngDimensions(buf) {
  if (buf.length < 24) return null;
  if (buf[0] !== 0x89 || buf.toString("ascii", 1, 4) !== "PNG") return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

function checkImageAsset(image, ownerLabel, errors, options = {}) {
  if (!image) return null;
  const { expectedPath, hashRegistry, drawingId } = options;
  if (expectedPath && image.src !== expectedPath) {
    errors.push(
      `${ownerLabel}: image path "${image.src}" does not match expected "${expectedPath}"`,
    );
  }
  const assetPath = path.join(PUBLIC_DIR, image.src.replace(/^\/+/, ""));
  if (!fs.existsSync(assetPath)) {
    errors.push(
      `${ownerLabel}: missing image asset "${image.src}" (expected at ${path.relative(ROOT, assetPath)})`,
    );
    return null;
  }

  const buf = fs.readFileSync(assetPath);
  const actualDims = assetPath.endsWith(".webp")
    ? parseWebpDimensions(buf)
    : assetPath.endsWith(".png")
      ? parsePngDimensions(buf)
      : null;

  if (actualDims) {
    if (actualDims.width !== image.width || actualDims.height !== image.height) {
      errors.push(
        `${ownerLabel}: declared dimensions ${image.width}x${image.height} do not match file ${actualDims.width}x${actualDims.height}`,
      );
    }
  }

  if (hashRegistry && drawingId) {
    const sha = crypto.createHash("sha256").update(buf).digest("hex");
    if (hashRegistry.has(sha) && hashRegistry.get(sha) !== drawingId) {
      errors.push(
        `${ownerLabel}: byte-identical art shared with "${hashRegistry.get(sha)}" (${image.src})`,
      );
    } else {
      hashRegistry.set(sha, drawingId);
    }
  }

  return assetPath;
}

function normalizeText(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s]+/g, " ").replace(/\s+/g, " ").trim();
}

function stemWithoutPoseWords(title) {
  const words = normalizeText(title).split(" ").filter((w) => w && !POSE_WORDS.has(w));
  return words.join(" ");
}

function main() {
  const errors = [];
  const warnings = [];
  const loadSchema = createSchemaLoader();

  const { drawingSchema } = loadSchema(path.join(ROOT, "src/schemas/drawing.schema.ts"));
  const { categorySchema } = loadSchema(path.join(ROOT, "src/schemas/category.schema.ts"));
  const { collectionSchema } = loadSchema(path.join(ROOT, "src/schemas/collection.schema.ts"));
  const { homepageSchema } = loadSchema(path.join(ROOT, "src/schemas/homepage.schema.ts"));
  const { challengeListSchema } = loadSchema(path.join(ROOT, "src/schemas/challenge.schema.ts"));
  const { miniGuideListSchema } = loadSchema(path.join(ROOT, "src/schemas/guide.schema.ts"));
  const { editorialManifestSchema } = loadSchema(path.join(ROOT, "src/schemas/editorial-manifest.schema.ts"));
  const { GUIDE_REGISTRY } = loadSchema(path.join(ROOT, "src/lib/guide-registry.ts"));
  const validGuideIds = new Set(GUIDE_REGISTRY.map((g) => g.id));

  // 1. Validate drawings across category files
  const drawings = [];
  const seenDrawingIds = new Map();
  const seenDrawingSlugs = new Map();
  const artHashes = new Map();
  const instructionTextOwner = new Map();
  const poseStemByCategory = new Map();

  for (const fileCategory of CATEGORY_FILES) {
    const filePath = path.join(DRAWINGS_DIR, `${fileCategory}.json`);
    const relPath = path.relative(ROOT, filePath);
    const rawList = readJson(filePath, errors);
    if (!rawList) continue;

    if (!Array.isArray(rawList)) {
      errors.push(`${relPath}: expected a JSON array of drawings`);
      continue;
    }

    rawList.forEach((rawItem, index) => {
      const label = `${relPath}[${index}]`;
      const parsed = drawingSchema.safeParse(rawItem);

      if (!parsed.success) {
        errors.push(...formatZodIssues(label, parsed.error.issues));
        return;
      }

      const drawing = parsed.data;
      if (drawing.category !== fileCategory) {
        errors.push(
          `${label}: drawing "${drawing.id}" has category "${drawing.category}" but lives in ${fileCategory}.json`,
        );
      }

      if (seenDrawingIds.has(drawing.id)) {
        errors.push(
          `${label}: duplicate drawing id "${drawing.id}" (already defined in ${seenDrawingIds.get(drawing.id)})`,
        );
      } else {
        seenDrawingIds.set(drawing.id, relPath);
      }

      if (seenDrawingSlugs.has(drawing.slug)) {
        errors.push(
          `${label}: duplicate drawing slug "${drawing.slug}" (already defined in ${seenDrawingSlugs.get(drawing.slug)})`,
        );
      } else {
        seenDrawingSlugs.set(drawing.slug, relPath);
      }

      // Check image asset for published records, preview-eligible approved drafts, or --strict-assets
      const needsAssetCheck =
        drawing.status === "published" ||
        drawing.review.illustrationApproved ||
        STRICT_ASSETS;

      if (needsAssetCheck) {
        const expectedPath = `/images/drawings/${drawing.category}/${drawing.id}.webp`;
        const assetPath = checkImageAsset(drawing.image, `Drawing "${drawing.id}"`, errors, {
          expectedPath,
          hashRegistry: artHashes,
          drawingId: drawing.id,
        });
        if (!assetPath && drawing.styles.length > 0) {
          errors.push(
            `Drawing "${drawing.id}": styles [${drawing.styles.join(", ")}] cannot be verified without an available image`,
          );
        }
        checkImageAsset(drawing.outlineImage, `Drawing "${drawing.id}" (outlineImage)`, errors);
        drawing.instructions.forEach((step) => {
          checkImageAsset(step.image, `Drawing "${drawing.id}" (step ${step.step})`, errors);
        });
      }

      // Duplicate instruction text check
      const localSteps = new Set();
      for (const step of drawing.instructions) {
        const norm = normalizeText(step.description);
        if (localSteps.has(norm)) {
          errors.push(`Drawing "${drawing.id}": duplicate instruction text inside record ("${step.title}")`);
        } else {
          localSteps.add(norm);
        }
        const prevOwner = instructionTextOwner.get(norm);
        if (prevOwner && prevOwner !== drawing.id) {
          errors.push(
            `Drawing "${drawing.id}": instruction text duplicates "${prevOwner}" ("${step.title}")`,
          );
        } else {
          instructionTextOwner.set(norm, drawing.id);
        }
      }

      // Suspicious pose variant warning
      const stem = stemWithoutPoseWords(drawing.title);
      if (stem) {
        const stemKey = `${drawing.category}:${stem}`;
        const existingPose = poseStemByCategory.get(stemKey);
        if (existingPose && existingPose !== drawing.id) {
          warnings.push(
            `Possible pose variant: "${drawing.id}" and "${existingPose}" share stem "${stem}" in ${drawing.category}`,
          );
        } else {
          poseStemByCategory.set(stemKey, drawing.id);
        }
      }

      drawings.push(drawing);
    });
  }

  // Flag unexpected JSON files in src/data/drawings
  for (const entry of fs.readdirSync(DRAWINGS_DIR)) {
    if (!entry.endsWith(".json")) continue;
    const base = entry.replace(/\.json$/, "");
    if (!CATEGORY_FILES.includes(base)) {
      errors.push(`Unexpected drawing file src/data/drawings/${entry} (not in supported categories)`);
    }
  }

  // 2. Validate categories
  const categories = [];
  const seenCategoryIds = new Set();
  const seenCategorySlugs = new Set();
  const rawCategories = readJson(path.join(DATA_DIR, "categories.json"), errors);

  if (Array.isArray(rawCategories)) {
    rawCategories.forEach((rawItem, index) => {
      const label = `src/data/categories.json[${index}]`;
      const parsed = categorySchema.safeParse(rawItem);
      if (!parsed.success) {
        errors.push(...formatZodIssues(label, parsed.error.issues));
        return;
      }

      const category = parsed.data;
      if (seenCategoryIds.has(category.id)) {
        errors.push(`${label}: duplicate category id "${category.id}"`);
      }
      seenCategoryIds.add(category.id);

      if (seenCategorySlugs.has(category.slug)) {
        errors.push(`${label}: duplicate category slug "${category.slug}"`);
      }
      seenCategorySlugs.add(category.slug);

      categories.push(category);
    });
  } else if (rawCategories !== null) {
    errors.push("src/data/categories.json: expected a JSON array");
  }

  // 3. Validate collections
  const collections = [];
  const seenCollectionIds = new Set();
  const seenCollectionSlugs = new Set();
  const rawCollections = readJson(path.join(DATA_DIR, "collections.json"), errors);

  if (Array.isArray(rawCollections)) {
    rawCollections.forEach((rawItem, index) => {
      const label = `src/data/collections.json[${index}]`;
      const parsed = collectionSchema.safeParse(rawItem);
      if (!parsed.success) {
        errors.push(...formatZodIssues(label, parsed.error.issues));
        return;
      }

      const collection = parsed.data;
      if (seenCollectionIds.has(collection.id)) {
        errors.push(`${label}: duplicate collection id "${collection.id}"`);
      }
      seenCollectionIds.add(collection.id);

      if (seenCollectionSlugs.has(collection.slug)) {
        errors.push(`${label}: duplicate collection slug "${collection.slug}"`);
      }
      seenCollectionSlugs.add(collection.slug);

      collections.push(collection);
    });
  } else if (rawCollections !== null) {
    errors.push("src/data/collections.json: expected a JSON array");
  }

  // 4. Validate cross-file references + pin/cover membership
  const drawingById = new Map(drawings.map((d) => [d.id, d]));
  const drawingIdSet = new Set(drawingById.keys());
  const categoryIdSet = new Set(categories.map((c) => c.id));
  const collectionIdSet = new Set(collections.map((c) => c.id));

  for (const drawing of drawings) {
    if (!categoryIdSet.has(drawing.category)) {
      errors.push(`Drawing "${drawing.id}": broken category reference "${drawing.category}"`);
    }
    for (const collectionId of drawing.collections) {
      if (!collectionIdSet.has(collectionId)) {
        errors.push(`Drawing "${drawing.id}": broken collection reference "${collectionId}"`);
      }
    }
    for (const relatedId of drawing.relatedDrawingIds) {
      if (!drawingIdSet.has(relatedId)) {
        errors.push(`Drawing "${drawing.id}": invalid relatedDrawingId "${relatedId}"`);
      }
    }
    if (drawing.guideSlug !== null && !validGuideIds.has(drawing.guideSlug)) {
      errors.push(
        `Drawing "${drawing.id}": unknown guideSlug "${drawing.guideSlug}" (not in GUIDE_REGISTRY)`,
      );
    }
  }

  for (const category of categories) {
    if (!drawingIdSet.has(category.thumbnailDrawingId)) {
      errors.push(
        `Category "${category.id}": broken thumbnailDrawingId "${category.thumbnailDrawingId}"`,
      );
    }
  }

  for (const collection of collections) {
    for (const coverId of collection.coverDrawingIds) {
      const target = drawingById.get(coverId);
      if (!target) {
        errors.push(`Collection "${collection.id}": broken coverDrawingId "${coverId}"`);
      } else {
        if (!target.collections.includes(collection.id)) {
          errors.push(
            `Collection "${collection.id}": cover "${coverId}" does not list "${collection.id}" in drawing.collections`,
          );
        }
        if (collection.status === "published" && target.status !== "published") {
          errors.push(
            `Published collection "${collection.id}": cover "${coverId}" is not published`,
          );
        }
      }
    }
    for (const curatedId of collection.curatedDrawingIds) {
      const target = drawingById.get(curatedId);
      if (!target) {
        errors.push(`Collection "${collection.id}": broken curatedDrawingId "${curatedId}"`);
      } else {
        if (!target.collections.includes(collection.id)) {
          errors.push(
            `Collection "${collection.id}": pin "${curatedId}" does not list "${collection.id}" in drawing.collections`,
          );
        }
        if (collection.status === "published" && target.status !== "published") {
          errors.push(
            `Published collection "${collection.id}": pin "${curatedId}" is not published`,
          );
        }
      }
    }
  }

  // 5. Validate homepage config and references
  const rawHomepage = readJson(path.join(DATA_DIR, "homepage.json"), errors);
  if (rawHomepage !== null) {
    const parsedHomepage = homepageSchema.safeParse(rawHomepage);
    if (!parsedHomepage.success) {
      errors.push(...formatZodIssues("src/data/homepage.json", parsedHomepage.error.issues));
    } else {
      const hp = parsedHomepage.data;
      for (const id of hp.hero.featuredDrawingIds) {
        if (!drawingIdSet.has(id)) {
          errors.push(`homepage.json hero.featuredDrawingIds: missing drawing "${id}"`);
        }
      }
      for (const id of hp.starterDrawingIds) {
        if (!drawingIdSet.has(id)) {
          errors.push(`homepage.json starterDrawingIds: missing drawing "${id}"`);
        }
      }
      for (const id of hp.featuredCategoryIds) {
        if (!categoryIdSet.has(id)) {
          errors.push(`homepage.json featuredCategoryIds: missing category "${id}"`);
        }
      }
      for (const id of hp.featuredCollectionIds) {
        if (!collectionIdSet.has(id)) {
          errors.push(`homepage.json featuredCollectionIds: missing collection "${id}"`);
        }
      }
    }
  }

  // 6. Validate curated challenges and mini guides
  const challengesRaw = readJson(path.join(DATA_DIR, "challenges.json"), errors);
  let challengeCount = 0;
  if (challengesRaw !== null) {
    const parsedChallenges = challengeListSchema.safeParse(challengesRaw);
    if (!parsedChallenges.success) {
      errors.push(...formatZodIssues("src/data/challenges.json", parsedChallenges.error.issues));
    } else {
      challengeCount = parsedChallenges.data.length;
      const seenChallengeIds = new Set();
      for (const ch of parsedChallenges.data) {
        if (seenChallengeIds.has(ch.id)) {
          errors.push(`challenges.json: duplicate challenge id "${ch.id}"`);
        }
        seenChallengeIds.add(ch.id);
        if (!drawingIdSet.has(ch.drawingId)) {
          errors.push(`challenges.json "${ch.id}": missing drawing "${ch.drawingId}"`);
        }
      }
    }
  }

  const guidesRaw = readJson(path.join(DATA_DIR, "guides.json"), errors);
  let guideCount = 0;
  if (guidesRaw !== null) {
    const parsedGuides = miniGuideListSchema.safeParse(guidesRaw);
    if (!parsedGuides.success) {
      errors.push(...formatZodIssues("src/data/guides.json", parsedGuides.error.issues));
    } else {
      guideCount = parsedGuides.data.length;
      const seenGuideIds = new Set();
      for (const guide of parsedGuides.data) {
        if (seenGuideIds.has(guide.id)) {
          errors.push(`guides.json: duplicate guide id "${guide.id}"`);
        }
        seenGuideIds.add(guide.id);
        if (!drawingIdSet.has(guide.illustrationDrawingId)) {
          errors.push(
            `guides.json "${guide.id}": missing illustration drawing "${guide.illustrationDrawingId}"`,
          );
        }
        if (!drawingIdSet.has(guide.tryDrawingId)) {
          errors.push(`guides.json "${guide.id}": missing tryDrawingId "${guide.tryDrawingId}"`);
        }
      }
    }
  }

  // 7. Validate separate editorial manifest (never cast to Drawing[])
  const manifestPath = path.join(DATA_DIR, "editorial-manifest.json");
  let pendingBriefCount = 0;
  let evidenceCount = 0;
  if (fs.existsSync(manifestPath)) {
    const manifestRaw = readJson(manifestPath, errors);
    if (manifestRaw !== null) {
      const parsedManifest = editorialManifestSchema.safeParse(manifestRaw);
      if (!parsedManifest.success) {
        errors.push(
          ...formatZodIssues("src/data/editorial-manifest.json", parsedManifest.error.issues),
        );
      } else {
        pendingBriefCount = parsedManifest.data.pendingBriefs.length;
        evidenceCount = parsedManifest.data.reviewEvidence.length;
        const seenBriefs = new Set();
        for (const brief of parsedManifest.data.pendingBriefs) {
          if (seenBriefs.has(brief.briefId)) {
            errors.push(`editorial-manifest.json: duplicate briefId "${brief.briefId}"`);
          }
          seenBriefs.add(brief.briefId);
          for (const cid of brief.targetCollections) {
            if (!collectionIdSet.has(cid)) {
              errors.push(
                `editorial-manifest.json brief "${brief.briefId}": unknown collection "${cid}"`,
              );
            }
          }
        }
        for (const ev of parsedManifest.data.reviewEvidence) {
          if (!drawingIdSet.has(ev.drawingId)) {
            errors.push(
              `editorial-manifest.json reviewEvidence: unknown drawingId "${ev.drawingId}"`,
            );
          }
        }
      }
    }
  }

  // 8. Report results
  const illustrationApprovedCount = drawings.filter(
    (d) => d.review.illustrationApproved,
  ).length;
  const draftCount = drawings.filter((d) => d.status === "draft").length;
  const reviewedCount = drawings.filter((d) => d.status === "reviewed").length;
  const publishedCount = drawings.filter((d) => d.status === "published").length;
  const indexableCollections = collections.filter(
    (c) => c.indexable && c.status === "published",
  ).length;

  if (RELEASE_CHECK && publishedCount === 0) {
    errors.push(
      "Release check failed: 0 published drawings exist in public inventory. Complete editorial reviews before deploying publicly.",
    );
  }

  if (warnings.length > 0) {
    console.warn(`Validation warnings (${warnings.length}):`);
    for (const w of warnings) console.warn(`  ! ${w}`);
  }

  if (errors.length > 0) {
    console.error(`Data validation failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log("Data validation passed.");
  console.log(
    `  Drawings: ${drawings.length} (${draftCount} draft, ${reviewedCount} reviewed, ${publishedCount} published, ${illustrationApprovedCount} illustration-approved)`,
  );
  console.log(`  Categories: ${categories.length}`);
  console.log(`  Collections: ${collections.length} (${indexableCollections} indexable)`);
  console.log(`  Challenges: ${challengeCount}`);
  console.log(`  Mini Guides: ${guideCount}`);
  console.log(`  Editorial Manifest: ${pendingBriefCount} pending briefs, ${evidenceCount} review evidence entries`);
}

main();
