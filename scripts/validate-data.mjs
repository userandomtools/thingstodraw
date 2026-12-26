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

const CATEGORY_FILES = [
  "animals",
  "food",
  "nature",
  "objects",
  "fantasy",
  "space",
];

/**
 * Loads a TypeScript schema module from `src/schemas/` using the installed
 * TypeScript compiler so validation shares one schema source of truth.
 */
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

function checkImageAsset(image, ownerLabel, errors) {
  if (!image) return;
  const assetPath = path.join(PUBLIC_DIR, image.src.replace(/^\/+/, ""));
  if (!fs.existsSync(assetPath)) {
    errors.push(
      `${ownerLabel}: missing image asset "${image.src}" (expected at ${path.relative(ROOT, assetPath)})`,
    );
  }
}

function main() {
  const errors = [];
  const loadSchema = createSchemaLoader();

  const { drawingSchema } = loadSchema(path.join(ROOT, "src/schemas/drawing.schema.ts"));
  const { categorySchema } = loadSchema(path.join(ROOT, "src/schemas/category.schema.ts"));
  const { collectionSchema } = loadSchema(path.join(ROOT, "src/schemas/collection.schema.ts"));
  const { homepageSchema } = loadSchema(path.join(ROOT, "src/schemas/homepage.schema.ts"));
  const { challengeListSchema } = loadSchema(path.join(ROOT, "src/schemas/challenge.schema.ts"));
  const { miniGuideListSchema } = loadSchema(path.join(ROOT, "src/schemas/guide.schema.ts"));

  // 1. Validate drawings across category files
  const drawings = [];
  const seenDrawingIds = new Map();
  const seenDrawingSlugs = new Map();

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

      if (drawing.status === "published" || STRICT_ASSETS) {
        checkImageAsset(drawing.image, `Drawing "${drawing.id}"`, errors);
        checkImageAsset(
          drawing.outlineImage,
          `Drawing "${drawing.id}" (outlineImage)`,
          errors,
        );
        drawing.instructions.forEach((step) => {
          checkImageAsset(
            step.image,
            `Drawing "${drawing.id}" (step ${step.step})`,
            errors,
          );
        });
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
  const categoriesPath = path.join(DATA_DIR, "categories.json");
  const rawCategories = readJson(categoriesPath, errors);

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
  const collectionsPath = path.join(DATA_DIR, "collections.json");
  const rawCollections = readJson(collectionsPath, errors);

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

  // 4. Validate cross-file references
  const drawingIdSet = new Set(drawings.map((d) => d.id));
  const categoryIdSet = new Set(categories.map((c) => c.id));
  const collectionIdSet = new Set(collections.map((c) => c.id));

  for (const drawing of drawings) {
    if (!categoryIdSet.has(drawing.category)) {
      errors.push(
        `Drawing "${drawing.id}": broken category reference "${drawing.category}"`,
      );
    }
    for (const collectionId of drawing.collections) {
      if (!collectionIdSet.has(collectionId)) {
        errors.push(
          `Drawing "${drawing.id}": broken collection reference "${collectionId}"`,
        );
      }
    }
    for (const relatedId of drawing.relatedDrawingIds) {
      if (!drawingIdSet.has(relatedId)) {
        errors.push(
          `Drawing "${drawing.id}": invalid relatedDrawingId "${relatedId}"`,
        );
      }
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
      if (!drawingIdSet.has(coverId)) {
        errors.push(
          `Collection "${collection.id}": broken coverDrawingId "${coverId}"`,
        );
      }
    }
    for (const curatedId of collection.curatedDrawingIds) {
      if (!drawingIdSet.has(curatedId)) {
        errors.push(
          `Collection "${collection.id}": broken curatedDrawingId "${curatedId}"`,
        );
      }
    }
  }

  // 5. Validate homepage config and references
  const homepagePath = path.join(DATA_DIR, "homepage.json");
  const rawHomepage = readJson(homepagePath, errors);
  if (rawHomepage !== null) {
    const parsedHomepage = homepageSchema.safeParse(rawHomepage);
    if (!parsedHomepage.success) {
      errors.push(
        ...formatZodIssues("src/data/homepage.json", parsedHomepage.error.issues),
      );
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
      errors.push(
        ...formatZodIssues("src/data/challenges.json", parsedChallenges.error.issues),
      );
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
      errors.push(
        ...formatZodIssues("src/data/guides.json", parsedGuides.error.issues),
      );
    } else {
      guideCount = parsedGuides.data.length;
      const seenGuideIds = new Set();
      for (const guide of parsedGuides.data) {
        if (seenGuideIds.has(guide.id)) {
          errors.push(`guides.json: duplicate guide id "${guide.id}"`);
        }
        seenGuideIds.add(guide.id);
        if (!drawingIdSet.has(guide.illustrationDrawingId)) {
          errors.push(`guides.json "${guide.id}": missing illustration drawing "${guide.illustrationDrawingId}"`);
        }
        if (!drawingIdSet.has(guide.tryDrawingId)) {
          errors.push(`guides.json "${guide.id}": missing tryDrawingId "${guide.tryDrawingId}"`);
        }
      }
    }
  }

  // 7. Report results
  const draftCount = drawings.filter((d) => d.status === "draft").length;
  const reviewedCount = drawings.filter((d) => d.status === "reviewed").length;
  const publishedCount = drawings.filter((d) => d.status === "published").length;
  const indexableCollections = collections.filter(
    (c) => c.indexable && c.status === "published",
  ).length;

  if (errors.length > 0) {
    console.error(`Data validation failed with ${errors.length} error(s):\n`);
    for (const err of errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log("Data validation passed.");
  console.log(
    `  Drawings: ${drawings.length} (${draftCount} draft, ${reviewedCount} reviewed, ${publishedCount} published)`,
  );
  console.log(`  Categories: ${categories.length}`);
  console.log(
    `  Collections: ${collections.length} (${indexableCollections} indexable)`,
  );
  console.log(`  Challenges: ${challengeCount}`);
  console.log(`  Mini Guides: ${guideCount}`);
}

main();
