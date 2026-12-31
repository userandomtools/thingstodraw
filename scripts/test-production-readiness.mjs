import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import vm from "node:vm";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import ts from "typescript";
import { generateSyntheticCatalog } from "./fixtures/generate-synthetic-catalog.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BASE_URL = process.env.TEST_BASE_URL || null;
const TEST_CONTENT_MODE = process.env.TEST_CONTENT_MODE || "public";
const REQUIRE_PUBLIC_CONTENT = process.env.TEST_REQUIRE_PUBLIC_CONTENT === "1";

function createTsLoader() {
  const cache = new Map();

  function loadModule(absPath) {
    const resolved = path.resolve(absPath);
    if (cache.has(resolved)) return cache.get(resolved).exports;

    const code = fs.readFileSync(resolved, "utf8");
    const { outputText } = ts.transpileModule(code, {
      fileName: resolved,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
        resolveJsonModule: true,
      },
    });

    const mod = { exports: {} };
    cache.set(resolved, mod);

    const localRequire = (spec) => {
      if (spec.startsWith("@/")) {
        const sub = spec.slice(2);
        const base = path.join(ROOT, "src", sub);
        if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
        if (fs.existsSync(`${base}.ts`)) return loadModule(`${base}.ts`);
        return loadModule(base);
      }
      if (spec.startsWith(".")) {
        const base = path.resolve(path.dirname(resolved), spec);
        if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
        if (fs.existsSync(`${base}.ts`)) return loadModule(`${base}.ts`);
        return loadModule(base);
      }
      return require(spec);
    };

    const wrapped = vm.runInThisContext(
      `(function (exports, require, module, __filename, __dirname) { ${outputText}\n})`,
      { filename: resolved },
    );
    wrapped(mod.exports, localRequire, mod, resolved, path.dirname(resolved));
    return mod.exports;
  }

  return loadModule;
}

const failures = [];
let passed = 0;

function check(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
  }
}

async function checkAsync(name, fn) {
  try {
    await fn();
    passed += 1;
  } catch (err) {
    failures.push(`${name}: ${err.message}`);
  }
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

function cloneDrawing(base, patch) {
  return {
    ...base,
    collections: [...base.collections],
    styles: [...base.styles],
    moods: [...base.moods],
    tags: [...base.tags],
    aliases: [...base.aliases],
    startingShapes: [...base.startingShapes],
    instructions: base.instructions.map((s) => ({ ...s })),
    variations: [...base.variations],
    relatedDrawingIds: [...base.relatedDrawingIds],
    review: { ...base.review },
    ...patch,
  };
}

function makePublished(base, patch = {}) {
  return cloneDrawing(base, {
    status: "published",
    review: {
      illustrationApproved: true,
      instructionsApproved: true,
      difficultyVerified: true,
      timeVerified: true,
    },
    ...patch,
  });
}

function makeUnapprovedDraft(base, id = "unapproved-sketch") {
  return cloneDrawing(base, {
    id,
    slug: id,
    title: "Unapproved Secret Sketch",
    shortTitle: "Secret Sketch",
    aliases: ["secret alias xyz"],
    status: "draft",
    review: {
      illustrationApproved: false,
      instructionsApproved: false,
      difficultyVerified: false,
      timeVerified: false,
    },
  });
}

function cloneCollection(base, patch) {
  return {
    ...base,
    coverDrawingIds: [...base.coverDrawingIds],
    curatedDrawingIds: [...base.curatedDrawingIds],
    filters: { ...base.filters },
    seo: { ...base.seo },
    ...patch,
  };
}

async function main() {
  const load = createTsLoader();
  const contentMode = load(path.join(ROOT, "src/lib/content-mode.ts"));
  const routeRegistry = load(path.join(ROOT, "src/lib/route-registry.ts"));
  const navigation = load(path.join(ROOT, "src/lib/navigation.ts"));
  const drawingSchemaMod = load(path.join(ROOT, "src/schemas/drawing.schema.ts"));
  const manifestSchemaMod = load(path.join(ROOT, "src/schemas/editorial-manifest.schema.ts"));
  const drawings = load(path.join(ROOT, "src/lib/drawings.ts"));
  const categories = load(path.join(ROOT, "src/lib/categories.ts"));
  const collections = load(path.join(ROOT, "src/lib/collections.ts"));
  const challenges = load(path.join(ROOT, "src/lib/challenges.ts"));
  const guides = load(path.join(ROOT, "src/lib/guides.ts"));
  const generator = load(path.join(ROOT, "src/lib/generator.ts"));
  const wheelMod = load(path.join(ROOT, "src/lib/wheel.ts"));
  const search = load(path.join(ROOT, "src/lib/search.ts"));
  const saved = load(path.join(ROOT, "src/lib/saved-drawings.ts"));
  const analytics = load(path.join(ROOT, "src/lib/analytics.ts"));
  const shelves = load(path.join(ROOT, "src/lib/homepage-shelves.ts"));
  const guideRegistry = load(path.join(ROOT, "src/lib/guide-registry.ts"));
  const relatedMod = load(path.join(ROOT, "src/lib/related-drawings.ts"));
  const easyGroupsMod = load(path.join(ROOT, "src/lib/easy-groups.ts"));
  const cuteGroupsMod = load(path.join(ROOT, "src/lib/cute-groups.ts"));
  const boredMod = load(path.join(ROOT, "src/lib/bored-activities.ts"));
  const coolGroupsMod = load(path.join(ROOT, "src/lib/cool-groups.ts"));
  const funGamesMod = load(path.join(ROOT, "src/lib/fun-games.ts"));
  const paginationMod = load(path.join(ROOT, "src/lib/pagination.ts"));
  const promptComposerSchemaMod = load(
    path.join(ROOT, "src/schemas/prompt-composer.schema.ts"),
  );
  const promptComposerMod = load(path.join(ROOT, "src/lib/prompt-composer.ts"));
  const promptVocabRaw = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src/data/prompt-vocabulary.json"), "utf8"),
  );
  const objectsGroupsMod = load(path.join(ROOT, "src/lib/objects-groups.ts"));
  const animalsGroupsMod = load(path.join(ROOT, "src/lib/animals-groups.ts"));
  const natureGroupsMod = load(path.join(ROOT, "src/lib/nature-groups.ts"));
  const spaceGroupsMod = load(path.join(ROOT, "src/lib/space-groups.ts"));
  const foodGroupsMod = load(path.join(ROOT, "src/lib/food-groups.ts"));
  const fantasyGroupsMod = load(path.join(ROOT, "src/lib/fantasy-groups.ts"));
  const contactFormMod = load(path.join(ROOT, "src/lib/contact-form.ts"));
  const db = load(path.join(ROOT, "src/lib/validate-database.ts"));

  const allRawDrawings = drawings.getAllDrawings();
  const allRawCollections = collections.getAllCollections();
  const allCategories = categories.getEnabledCategories();
  const snapshot = JSON.parse(
    fs.readFileSync(
      path.join(ROOT, "scripts/fixtures/nine-record-demo-snapshot.json"),
      "utf8",
    ),
  );

  // 1. Database integrity & invalid ID handling
  check("database integrity valid", () => {
    const report = db.validateDatabaseIntegrity();
    assert(report.valid, report.errors.join("; "));
  });

  check("invalid drawing ID returns undefined", () => {
    assert(drawings.getDrawingById("does-not-exist") === undefined, "expected undefined");
    assert(drawings.getDrawingBySlug("does-not-exist") === undefined, "expected undefined");
  });

  // 2. Content mode & Vercel environment resolution (never relies on NODE_ENV alone)
  check("content mode handles preview, release candidate, Vercel preview, and live launch", () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevMode = process.env.TTD_CONTENT_MODE;
    const prevVercel = process.env.VERCEL_ENV;
    try {
      delete process.env.TTD_CONTENT_MODE;
      delete process.env.VERCEL_ENV;
      process.env.NODE_ENV = "production";
      assert(contentMode.resolveContentMode() === "public", "prod default must fail closed to public");
      assert(contentMode.isPublicMode() === true, "expected isPublicMode true");
      assert(contentMode.resolveContentMode("preview") === "preview", "explicit preview override");

      // Vercel preview runs with NODE_ENV=production; must STILL resolve to preview!
      process.env.VERCEL_ENV = "preview";
      assert(contentMode.resolveDeploymentEnvironment() === "preview", "VERCEL_ENV=preview must detect preview");
      assert(contentMode.resolveContentMode() === "preview", "VERCEL_ENV=preview must override NODE_ENV=production");

      // Real Vercel production launch must resolve to public (never accidentally noindex!)
      process.env.VERCEL_ENV = "production";
      assert(contentMode.resolveDeploymentEnvironment() === "production", "VERCEL_ENV=production");
      assert(contentMode.resolveContentMode() === "public", "VERCEL_ENV=production must resolve public");

      // Release-candidate explicit flag overrides VERCEL_ENV=preview
      process.env.VERCEL_ENV = "preview";
      process.env.TTD_CONTENT_MODE = "public";
      assert(contentMode.resolveContentMode() === "public", "explicit TTD_CONTENT_MODE=public");

      // Explicit preview flag overrides VERCEL_ENV=production
      process.env.VERCEL_ENV = "production";
      process.env.TTD_CONTENT_MODE = "preview";
      assert(contentMode.resolveContentMode() === "preview", "explicit TTD_CONTENT_MODE=preview");

      delete process.env.TTD_CONTENT_MODE;
      delete process.env.VERCEL_ENV;
      process.env.NODE_ENV = "development";
      assert(contentMode.resolveContentMode() === "preview", "dev default should be preview");
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      if (prevMode === undefined) delete process.env.TTD_CONTENT_MODE;
      else process.env.TTD_CONTENT_MODE = prevMode;
      if (prevVercel === undefined) delete process.env.VERCEL_ENV;
      else process.env.VERCEL_ENV = prevVercel;
    }
  });

  // 2b. Route registry inventory matches every `page.tsx` on disk (24 routes, no trailing slashes)
  check("route registry matches all page.tsx files with no forbidden state routes", () => {
    const appDir = path.join(ROOT, "src/app");
    const discoveredPaths = [];
    function walk(dir, prefix) {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        if (entry.isDirectory()) {
          walk(path.join(dir, entry.name), `${prefix}/${entry.name}`);
        } else if (entry.name === "page.tsx") {
          discoveredPaths.push(prefix === "" ? "/" : prefix);
        }
      }
    }
    walk(appDir, "");

    const registryPaths = routeRegistry.ROUTE_REGISTRY.map((r) => r.path);
    assert(registryPaths.length === discoveredPaths.length, `registry has ${registryPaths.length}, disk has ${discoveredPaths.length}`);
    assert(new Set(registryPaths).size === registryPaths.length, "duplicate paths in registry");
    for (const p of discoveredPaths) {
      assert(registryPaths.includes(p), `unregistered page.tsx route: ${p}`);
    }
    for (const p of registryPaths) {
      assert(p === "/" || !p.endsWith("/"), `trailing slash found in route: ${p}`);
      assert(!/\/(search|saved|filter|dialog|result)\b/.test(p), `forbidden state route registered: ${p}`);
    }
    assert(!routeRegistry.isHrefEnabled("/search", "public"), "search state must not be enabled");
    assert(!routeRegistry.isHrefEnabled("/saved", "public"), "saved state must not be enabled");
    assert(!routeRegistry.isHrefEnabled("/?difficulty=easy", "public"), "filter query must not be enabled");
  });

  // 2c. Flipping Easy to releaseReady updates links, robots, and sitemap together
  check("route registry fixture: flipping Easy to ready updates nav, links, robots, and sitemap together", () => {
    const gatedRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "easy-things-to-draw" ? { ...r, releaseReady: false } : r,
    );
    const baselinePublicSitemap = routeRegistry.getSitemapRoutes("public", gatedRegistry).map((r) => r.path);
    assert(!baselinePublicSitemap.includes("/easy-things-to-draw"), "Easy must start gated off");
    assert(
      !navigation.getActiveNavItems("public", gatedRegistry).some((item) => item.id === "easy"),
      "Easy nav link must be hidden in public while not ready",
    );
    assert(
      navigation.getActiveNavItems("preview", gatedRegistry).some((item) => item.id === "easy"),
      "Easy nav link must stay visible in preview",
    );

    const flippedRegistry = gatedRegistry.map((r) =>
      r.id === "easy-things-to-draw" ? { ...r, releaseReady: true } : r,
    );
    const easyFlipped = routeRegistry.getRouteDefinition("easy-things-to-draw", flippedRegistry);

    assert(
      routeRegistry.getSitemapRoutes("public", flippedRegistry).some((r) => r.path === "/easy-things-to-draw"),
      "Easy missing from sitemap after flip",
    );
    assert(
      routeRegistry.getSitemapRoutes("preview", flippedRegistry).length === 0,
      "preview sitemap must remain empty even after flip",
    );
    assert(
      navigation.getActiveNavItems("public", flippedRegistry).some((item) => item.id === "easy"),
      "Easy nav link missing after flip",
    );
    assert(
      routeRegistry.isHrefEnabled("/easy-things-to-draw", "public", flippedRegistry) === true,
      "Easy href must be enabled after flip",
    );
    assert(
      routeRegistry.getEnabledCollectionRouteMap("public", flippedRegistry)["easy-things-to-draw"] === "/easy-things-to-draw",
      "Easy collection route map missing after flip",
    );

    const pubRobots = routeRegistry.buildRouteRobots(easyFlipped, "public");
    assert(pubRobots.index === true && pubRobots.googleBot.index === true, "public robots must agree on index:true");
    const prevRobots = routeRegistry.buildRouteRobots(easyFlipped, "preview");
    assert(prevRobots.index === false && prevRobots.googleBot.index === false, "preview robots must override to noindex");
  });

  check("production public mode blocks draft override in filterDrawings", () => {
    const prevNodeEnv = process.env.NODE_ENV;
    const prevMode = process.env.TTD_CONTENT_MODE;
    try {
      process.env.NODE_ENV = "production";
      delete process.env.TTD_CONTENT_MODE;
      const expectedPub = drawings.getPublishedDrawings().length;
      assert(
        drawings.filterDrawings({ includeDrafts: true }).length === expectedPub,
        "drafts leaked when includeDrafts=true in production public mode",
      );
    } finally {
      process.env.NODE_ENV = prevNodeEnv;
      if (prevMode === undefined) delete process.env.TTD_CONTENT_MODE;
      else process.env.TTD_CONTENT_MODE = prevMode;
    }
  });

  // 3. Isolated fixture tests: zero, one, mixed, all published drawings
  const unapproved = makeUnapprovedDraft(allRawDrawings[0]);

  check("drawings fixture: zero published", () => {
    const fixture = [
      ...allRawDrawings.map((d) => cloneDrawing(d, { status: "draft", review: { ...d.review, illustrationApproved: true } })),
      unapproved,
    ];
    const preview = drawings.selectVisibleDrawings(fixture, "preview");
    const pub = drawings.selectVisibleDrawings(fixture, "public");
    assert(preview.length === allRawDrawings.length, `expected ${allRawDrawings.length} in preview, got ${preview.length}`);
    assert(!preview.some((d) => d.id === unapproved.id), "unapproved draft leaked into preview");
    assert(pub.length === 0, `expected 0 in public, got ${pub.length}`);
    assert(drawings.resolveDefaultDrawingId(pub, ["sleepy-tabby-cat"]) === "", "expected empty default ID");
  });

  check("drawings fixture: one published does NOT shrink preview and isolates public", () => {
    const oneId = "smiling-strawberry";
    const fixture = [
      ...allRawDrawings.map((d) =>
        d.id === oneId
          ? makePublished(d)
          : cloneDrawing(d, { status: "draft", review: { ...d.review, illustrationApproved: true } }),
      ),
      // Duplicate ID where draft appears alongside published; published must win and dedupe
      cloneDrawing(allRawDrawings.find((d) => d.id === oneId), {
        status: "draft",
        title: "Stale Duplicate Draft",
      }),
      unapproved,
    ];

    const preview = drawings.selectVisibleDrawings(fixture, "preview");
    const pub = drawings.selectVisibleDrawings(fixture, "public");
    assert(preview.length === allRawDrawings.length, `expected ${allRawDrawings.length} in preview (no shrink!), got ${preview.length}`);
    assert(
      preview.find((d) => d.id === oneId)?.status === "published",
      "published version should win deduplication in preview",
    );
    assert(pub.length === 1 && pub[0].id === oneId, `expected strictly [${oneId}] in public`);
    assert(!pub.some((d) => d.status !== "published"), "draft leaked into public");
    assert(
      drawings.resolveDefaultDrawingId(pub, ["sleepy-tabby-cat"]) === oneId,
      "missing featured subject should fall back to valid published drawing",
    );
  });

  check("drawings fixture: mixed published strips draft related IDs, collections, search, challenges, guides", () => {
    const publishedIds = new Set(["ringed-planet", "paper-airplane"]);
    const fixtureDrawings = [
      ...allRawDrawings.map((d) =>
        publishedIds.has(d.id)
          ? makePublished(d)
          : cloneDrawing(d, { status: "draft", review: { ...d.review, illustrationApproved: true } }),
      ),
      unapproved,
    ];
    const pubDrawings = drawings.selectVisibleDrawings(fixtureDrawings, "public");
    const pubDrawingIds = new Set(pubDrawings.map((d) => d.id));
    const pubCollectionIds = new Set(["cool-things-to-draw"]);

    const details = drawings.toPublicDrawingDetails(pubDrawings, pubCollectionIds);
    for (const detail of details) {
      assert(!("review" in detail) && !("status" in detail) && !("assetSource" in detail), "leaked internal fields");
      assert(detail.verifiedMinutes === detail.estimatedMinutes, "published timeVerified should expose verifiedMinutes");
      for (const rid of detail.relatedDrawingIds) {
        assert(pubDrawingIds.has(rid), `unpublished relatedDrawingId leaked: ${rid}`);
      }
      for (const cid of detail.collections) {
        assert(pubCollectionIds.has(cid), `unpublished collection leaked: ${cid}`);
      }
    }

    assert(search.searchDrawings(details, allCategories, "Sleepy Tabby Cat").length === 0, "draft title searchable in public");
    assert(search.searchDrawings(details, allCategories, "secret alias xyz").length === 0, "unapproved alias searchable in public");
    assert(search.searchDrawings(details, allCategories, "glider")[0]?.id === "paper-airplane", "published alias missing");

    const visibleChallenges = challenges.filterVisibleChallenges(challenges.getAllChallenges(), pubDrawingIds);
    assert(visibleChallenges.every((c) => pubDrawingIds.has(c.drawingId)), "challenge leaked draft drawing");

    const visibleGuides = guides.filterVisibleMiniGuides(guides.getAllMiniGuides(), pubDrawingIds);
    assert(
      visibleGuides.every(
        (g) => pubDrawingIds.has(g.illustrationDrawingId) && pubDrawingIds.has(g.tryDrawingId),
      ),
      "guide leaked draft drawing",
    );
  });

  check("drawings fixture: all published", () => {
    const fixture = allRawDrawings.map((d) => makePublished(d));
    const preview = drawings.selectVisibleDrawings(fixture, "preview");
    const pub = drawings.selectVisibleDrawings(fixture, "public");
    assert(preview.length === allRawDrawings.length, "preview count mismatch");
    assert(pub.length === allRawDrawings.length, "public count mismatch");
    const details = drawings.toPublicDrawingDetails(pub);
    assert(details.every((d) => d.verifiedMinutes === d.estimatedMinutes), "expected verifiedMinutes on all published");
  });

  // 4. Isolated fixture tests: collections zero, one, mixed, all published + cover fallback
  check("collections fixture: zero, one, mixed, all published", () => {
    const drafts = allRawCollections.map((c) => cloneCollection(c, { status: "draft" }));
    assert(collections.selectVisibleCollections(drafts, "preview").length === drafts.length, "zero: preview mismatch");
    assert(collections.selectVisibleCollections(drafts, "public").length === 0, "zero: public should be 0");

    const onePub = drafts.map((c, idx) =>
      idx === 0 ? cloneCollection(c, { status: "published" }) : c,
    );
    assert(collections.selectVisibleCollections(onePub, "preview").length === drafts.length, "one: preview shrank!");
    assert(collections.selectVisibleCollections(onePub, "public").length === 1, "one: public should be 1");

    const mixed = drafts.map((c, idx) =>
      idx < 2 ? cloneCollection(c, { status: "published" }) : c,
    );
    assert(collections.selectVisibleCollections(mixed, "public").length === 2, "mixed: public should be 2");

    const allPub = drafts.map((c) => cloneCollection(c, { status: "published" }));
    assert(collections.selectVisibleCollections(allPub, "public").length === drafts.length, "all: public mismatch");

    // Cover fallback when coverDrawingIds point to unpublished drawings
    const easyCol = allRawCollections.find((c) => c.id === "easy-things-to-draw");
    const fallbackMember = allRawDrawings.find((d) => d.id === "paper-airplane");
    const resolved = collections.resolveVisibleCollectionMembers(easyCol, [fallbackMember]);
    assert(resolved.coverDrawings.length === 1 && resolved.coverDrawings[0].id === "paper-airplane", "cover fallback failed");
  });

  // 5. Visual regression fixture for the 9-record preview demo
  const previewDrawings = drawings.getVisibleDrawings("preview");
  const previewCards = drawings.toPublicDrawingCards(previewDrawings);
  const previewDetails = drawings.toPublicDrawingDetails(previewDrawings);

  check("catalog contains all baseline demo drawings and default hero/random subjects", () => {
    assert(previewDrawings.length >= snapshot.drawingIds.length, `expected >= ${snapshot.drawingIds.length}, got ${previewDrawings.length}`);
    for (const id of snapshot.drawingIds) {
      assert(previewDrawings.some((d) => d.id === id), `missing demo drawing ${id}`);
    }
    const counts = {};
    for (const d of previewDrawings) counts[d.category] = (counts[d.category] ?? 0) + 1;
    for (const [cat, expected] of Object.entries(snapshot.categoryCounts)) {
      assert((counts[cat] ?? 0) >= expected, `category ${cat}: expected >= ${expected}, got ${counts[cat]}`);
    }
    assert(
      drawings.resolveDefaultDrawingId(previewDrawings, [snapshot.heroDefaultId]) === snapshot.heroDefaultId,
      "hero default drawing missing",
    );
    assert(
      drawings.resolveDefaultDrawingId(previewDrawings, [snapshot.randomDefaultId]) === snapshot.randomDefaultId,
      "random default drawing missing",
    );
  });

  // 6. Generator, search, saved drawings, and release gate
  check("catalog reconciles unique IDs across difficulties, collections, challenges, and guides", () => {
    const easyCount = allRawDrawings.filter((d) => d.difficulty === "easy").length;
    const medCount = allRawDrawings.filter((d) => d.difficulty === "medium").length;
    const hardCount = allRawDrawings.filter((d) => d.difficulty === "hard").length;
    assert(allRawDrawings.length >= 9, `expected >= 9 unique drawings, got ${allRawDrawings.length}`);
    assert(easyCount + medCount + hardCount === allRawDrawings.length, "difficulty counts must sum to total drawings");
    assert(allRawCollections.length === 5, `expected 5 collections, got ${allRawCollections.length}`);
    assert(challenges.getAllChallenges().length === 5, "expected 5 challenges");
    assert(guides.getAllMiniGuides().length === 3, "expected 3 mini guides");
    // Sleepy Tabby Cat belongs to 3 collections, still counts once in overall total
    const cat = allRawDrawings.find((d) => d.id === "sleepy-tabby-cat");
    assert(cat && cat.collections.length === 3, "expected cat in 3 collections");
    const uniqueIds = new Set(allRawDrawings.map((d) => d.id));
    assert(uniqueIds.size === allRawDrawings.length, `expected ${allRawDrawings.length} unique overall IDs`);
  });

  check("schema rejects invalid paths, missing approvals, self-refs, non-contiguous steps, and non-slug tags", () => {
    const base = allRawDrawings[0];
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, { image: { ...base.image, src: "/images/../secret.webp" } }),
      ).success,
      "traversal path should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, { image: { ...base.image, src: "https://example.com/cat.webp" } }),
      ).success,
      "external image path should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, {
          status: "published",
          review: {
            illustrationApproved: true,
            instructionsApproved: false,
            difficultyVerified: true,
            timeVerified: true,
          },
        }),
      ).success,
      "missing review approval on published should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, { relatedDrawingIds: [base.id] }),
      ).success,
      "self-referencing relatedDrawingIds should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, {
          instructions: [
            { step: 1, title: "A", description: "One", image: null },
            { step: 3, title: "C", description: "Three", image: null },
          ],
        }),
      ).success,
      "non-contiguous instruction steps should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, { tags: ["Not A Slug"] }),
      ).success,
      "non-slug tag should fail",
    );
    assert(
      !drawingSchemaMod.drawingSchema.safeParse(
        cloneDrawing(base, { styles: ["doodle", "doodle"] }),
      ).success,
      "duplicate styles should fail",
    );
  });

  check("collection membership derives strictly from drawing.collections and ignores mismatched pins/covers", () => {
    const col = cloneCollection(allRawCollections.find((c) => c.id === "cool-things-to-draw"), {
      curatedDrawingIds: ["sleepy-tabby-cat", "ringed-planet"], // cat is NOT in cool!
      coverDrawingIds: ["sleepy-tabby-cat", "ringed-planet"],
    });
    const resolved = collections.resolveVisibleCollectionMembers(col, allRawDrawings);
    assert(!resolved.memberDrawings.some((d) => d.id === "sleepy-tabby-cat"), "mismatched pin leaked into collection");
    assert(!resolved.coverDrawings.some((d) => d.id === "sleepy-tabby-cat"), "mismatched cover leaked into collection");
    assert(resolved.memberDrawings[0]?.id === "ringed-planet", "valid pin should remain first");
  });

  check("unverified drawing times are excluded from public filters", () => {
    const unverifiedRaw = allRawDrawings.map((d) =>
      cloneDrawing(d, { review: { ...d.review, timeVerified: false } }),
    );
    const unverifiedCards = drawings.toPublicDrawingCards(unverifiedRaw);
    assert(
      generator.getAvailableFilterOptions(unverifiedCards, { requireVerifiedTime: true }).timeOptions.length === 0,
      "unverified times should produce no public timeOptions",
    );
    assert(
      generator.filterGeneratorDrawings(
        unverifiedCards,
        { ...generator.EMPTY_GENERATOR_FILTERS, maxMinutes: 5 },
        { requireVerifiedTime: true },
      ).length === 0,
      "unverified drawings must not match public maxMinutes filter",
    );
    const oneVerified = cloneDrawing(unverifiedRaw.find((d) => d.id === "paper-airplane"), {
      review: { ...unverifiedRaw[0].review, timeVerified: true },
    });
    const mixedCards = drawings.toPublicDrawingCards([oneVerified, unverifiedRaw[0]]);
    assert(
      generator.filterGeneratorDrawings(
        mixedCards,
        { ...generator.EMPTY_GENERATOR_FILTERS, maxMinutes: 5 },
        { requireVerifiedTime: true },
      ).length === 1,
      "only verified drawing should match public maxMinutes filter",
    );
  });

  check("editorial manifest schema rejects invalid draft casts separately from Drawing[]", () => {
    const rawManifest = JSON.parse(
      fs.readFileSync(path.join(ROOT, "src/data/editorial-manifest.json"), "utf8"),
    );
    assert(manifestSchemaMod.editorialManifestSchema.safeParse(rawManifest).success, "editorial-manifest.json invalid");
    assert(!drawingSchemaMod.drawingSchema.safeParse(rawManifest).success, "manifest must not satisfy drawingSchema");
  });

  check("synthetic scale fixtures validate and perform cleanly at 120 and 600 items", () => {
    for (const size of [120, 600]) {
      const synth = generateSyntheticCatalog(size);
      const parsed = drawingSchemaMod.drawingListSchema.safeParse(synth);
      assert(parsed.success, `synthetic ${size} failed schema validation`);

      const preview = drawings.selectVisibleDrawings(parsed.data, "preview");
      const pub = drawings.selectVisibleDrawings(parsed.data, "public");
      assert(pub.length > 0 && pub.length < size, `synthetic ${size} expected mixed published/staged`);
      assert(preview.length >= pub.length && preview.length <= size, `synthetic ${size} preview count invalid`);

      // Records belong to 2-3 collections each; overall unique count must stay exact
      assert(new Set(pub.map((d) => d.id)).size === pub.length, `synthetic ${size} duplicate public IDs`);

      const pubCards = drawings.toPublicDrawingCards(pub);
      const easyCol = allRawCollections.find((c) => c.id === "easy-things-to-draw");
      const resolvedCol = collections.resolveVisibleCollectionMembers(easyCol, pubCards);
      assert(
        resolvedCol.memberDrawings.every((d) => d.collections.includes(easyCol.id)),
        `synthetic ${size} collection leaked non-member`,
      );

      const hits = search.searchDrawings(pubCards, allCategories, "animals");
      assert(hits.length > 0, `synthetic ${size} search returned 0`);

      let st = generator.createInitialGeneratorState(pubCards[0].id);
      st = generator.rollNextDrawing(st, pubCards, generator.EMPTY_GENERATOR_FILTERS, () => 0.4, {
        requireVerifiedTime: true,
      });
      assert(st.currentId !== pubCards[0].id, `synthetic ${size} roll repeated immediately`);
    }
  });

  check("generator covers full pool without immediate repeat", () => {
    let seed = 7;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    let st = generator.createInitialGeneratorState("sleepy-tabby-cat");
    const seen = new Set([st.currentId]);
    for (let i = 0; i < previewCards.length - 1; i += 1) {
      const prev = st.currentId;
      st = generator.rollNextDrawing(st, previewCards, generator.EMPTY_GENERATOR_FILTERS, rng);
      assert(st.currentId !== prev, "repeated immediately");
      seen.add(st.currentId);
    }
    assert(seen.size === previewCards.length, `expected ${previewCards.length}, got ${seen.size}`);
  });

  check("generator AND filter + reset + history cap", () => {
    const match = generator.filterGeneratorDrawings(previewCards, {
      category: "objects",
      difficulty: "easy",
      style: "line-art",
      mood: null,
      maxMinutes: 5,
    });
    assert(match.some((d) => d.id === "paper-airplane"), "expected paper-airplane in match");
    assert(match.every((d) => d.category === "objects" && d.difficulty === "easy" && d.styles.includes("line-art") && d.estimatedMinutes <= 5), "filter leak");
    assert(generator.filterGeneratorDrawings(previewCards, generator.EMPTY_GENERATOR_FILTERS).length === previewCards.length, "reset failed");
    let st = generator.createInitialGeneratorState("sleepy-tabby-cat");
    for (let i = 0; i < 14; i += 1) {
      st = generator.rollNextDrawing(st, previewCards, generator.EMPTY_GENERATOR_FILTERS, () => 0.1);
    }
    assert(st.history.length === 10, `expected history cap 10, got ${st.history.length}`);
  });

  check("search prioritizes title, handles aliases, case, and zero matches", () => {
    assert(search.searchDrawings(previewDetails, allCategories, "  sleepy tabby cat ")[0].id === "sleepy-tabby-cat", "title");
    assert(search.searchDrawings(previewDetails, allCategories, "glider")[0].id === "paper-airplane", "alias");
    const foodResults = search.searchDrawings(previewDetails, allCategories, "FOOD");
    assert(foodResults.length > 0 && foodResults.some((d) => d.id === "smiling-strawberry") && foodResults.every((d) => d.category === "food" || d.tags.includes("food") || d.title.toLowerCase().includes("food")), "category");
    assert(search.searchDrawings(previewDetails, allCategories, "nope-xyz").length === 0, "zero results");
  });

  check("saved drawings SSR read is safe and empty", () => {
    const res = saved.readSavedDrawingIds();
    assert(Array.isArray(res.ids) && res.ids.length === 0, "expected empty array on SSR");
  });

  check("release validation fails when zero published drawings exist", () => {
    const pubCount = drawings.getPublishedDrawings().length;
    const res = spawnSync(
      process.execPath,
      [path.join(ROOT, "scripts/validate-data.mjs"), "--strict-assets", "--release"],
      { encoding: "utf8" },
    );
    if (pubCount === 0) {
      assert(res.status !== 0, "expected --release to fail with 0 published drawings");
    } else {
      assert(res.status === 0, `expected --release to pass with ${pubCount} published drawings: ${res.stderr}`);
    }
  });

  // 6b. Prompt 13 acceptance: 12/subject (72) & 20/subject (120) fixtures + shelves + importer gate
  check("homepage shelves & generator verify 72 (12/subject) and 120 (20/subject) unique pools", () => {
    const featuredCollections = allRawCollections.filter((c) =>
      ["cute-things-to-draw", "cool-things-to-draw", "things-to-draw-when-bored", "fun-things-to-draw"].includes(c.id),
    );
    const makeExactBatch = (perSubject) => {
      const total = perSubject * allCategories.length;
      return generateSyntheticCatalog(total).map((item, idx) => ({
        ...item,
        difficulty: idx % 2 === 0 ? "easy" : item.difficulty,
        status: "published",
        review: {
          illustrationApproved: true,
          instructionsApproved: true,
          difficultyVerified: true,
          timeVerified: true,
        },
      }));
    };

    for (const perSubject of [12, 20]) {
      const expectedTotal = perSubject * allCategories.length; // 72 or 120
      const batch = makeExactBatch(perSubject);
      const cards = drawings.toPublicDrawingCards(batch);
      assert(cards.length === expectedTotal, `expected ${expectedTotal} cards, got ${cards.length}`);

      // Verify generator visits ALL unique choices without immediate repeat
      let seed = 42;
      const rng = () => {
        seed = (seed * 1664525 + 1013904223) % 4294967296;
        return seed / 4294967296;
      };
      let st = generator.createInitialGeneratorState(cards[0].id);
      const visited = new Set([st.currentId]);
      for (let i = 0; i < expectedTotal - 1; i += 1) {
        const prev = st.currentId;
        st = generator.rollNextDrawing(st, cards, generator.EMPTY_GENERATOR_FILTERS, rng, {
          requireVerifiedTime: true,
        });
        assert(st.currentId !== prev, `repeated ${prev} immediately at size ${expectedTotal}`);
        visited.add(st.currentId);
      }
      assert(visited.size === expectedTotal, `roll visited ${visited.size}/${expectedTotal}`);

      // Verify each subject group has exact full count, 12 initial, complete access with 0 duplicates
      for (const cat of allCategories) {
        const group = shelves.dedupeById(cards.filter((d) => d.category === cat.id));
        assert(group.length === perSubject, `${cat.id}: expected ${perSubject}, got ${group.length}`);
        const page1 = group.slice(0, shelves.SUBJECT_PAGE_SIZE);
        assert(page1.length === 12, `${cat.id}: expected 12 initial, got ${page1.length}`);
        const combined = [...page1, ...group.slice(shelves.SUBJECT_PAGE_SIZE)];
        assert(new Set(combined.map((d) => d.id)).size === perSubject, `${cat.id}: duplicate in paged view`);
      }

      // Verify curated easy shelf returns 12 unique items and row 1 avoids hero & category thumbnails
      const thumbIds = allCategories.map((cat) => cards.find((d) => d.category === cat.id).id);
      const heroId = cards[0].id;
      const easyShelf = shelves.selectCuratedEasyShelf({
        easyDrawings: cards.filter((d) => d.difficulty === "easy"),
        heroDrawingId: heroId,
        categoryThumbnailIds: thumbIds,
        limit: 12,
      });
      assert(easyShelf.length === 12, `expected 12 easy shelf items, got ${easyShelf.length}`);
      assert(new Set(easyShelf.map((d) => d.id)).size === 12, "duplicates inside easy shelf");
      const avoidSet = new Set([heroId, ...thumbIds]);
      for (const card of easyShelf.slice(0, 4)) {
        assert(!avoidSet.has(card.id), `easy shelf row 1 overlapped hero/thumbnail: ${card.id}`);
      }

      // Verify featured collections receive distinct representative covers (4 x 3 = 12 unique)
      const colItems = shelves.assignDistinctCollectionCovers(featuredCollections, cards, 3);
      const allCoverIds = colItems.flatMap((ci) => ci.coverDrawings.map((c) => c.id));
      assert(allCoverIds.length === 12, `expected 12 covers, got ${allCoverIds.length}`);
      assert(new Set(allCoverIds).size === 12, `expected 12 distinct covers across collections, got ${new Set(allCoverIds).size}`);
    }

    // Partial batch & missing covers safety
    const partialCards = drawings.toPublicDrawingCards(
      allRawDrawings.filter((d) => d.category === "animals" || d.category === "food"),
    );
    const partialColItems = shelves.assignDistinctCollectionCovers(featuredCollections, partialCards, 3);
    assert(partialColItems.every((ci) => new Set(ci.coverDrawings.map((c) => c.id)).size === ci.coverDrawings.length), "duplicate cover in partial batch");
    const emptyCol = cloneCollection(featuredCollections[0], { coverDrawingIds: ["missing-id-a", "missing-id-b"] });
    const missingResolved = shelves.assignDistinctCollectionCovers([emptyCol], [], 3);
    assert(missingResolved[0].coverDrawings.length === 0, "missing covers should resolve cleanly to empty array");
  });

  check("category-balanced selector handles 5, 29, 100, 500 drawings, uneven/missing/new/dominated catalogs deterministically", () => {
    // 1. Live 29-drawing catalog (25 easy) -> 2-2-2-2-2-2 with 0 consecutive repeats
    const liveEasy = drawings.toPublicDrawingCards(drawings.getPublishedDrawings()).filter((d) => d.difficulty === "easy");
    const categoryOrder = allCategories.map((c) => c.id);
    const thumbIds = allCategories.map((c) => c.thumbnailDrawingId);
    const liveShelf = shelves.selectCuratedEasyShelf({
      easyDrawings: liveEasy,
      heroDrawingId: "sleepy-tabby-cat",
      categoryThumbnailIds: thumbIds,
      categoryOrder,
      limit: 12,
    });
    assert(liveShelf.length === 12, `expected 12 easy cards, got ${liveShelf.length}`);
    assert(new Set(liveShelf.map((d) => d.id)).size === 12, "duplicate IDs in live easy shelf");
    assert(shelves.countConsecutiveCategoryRepeats(liveShelf) === 0, "consecutive category repeat in live easy shelf");
    const liveDist = {};
    for (const d of liveShelf) liveDist[d.category] = (liveDist[d.category] ?? 0) + 1;
    assert(Object.keys(liveDist).length === 6, `expected 6 categories represented, got ${Object.keys(liveDist).length}`);
    assert(Object.values(liveDist).every((n) => n === 2), `expected balanced 2 per category, got ${JSON.stringify(liveDist)}`);

    // Determinism check (same inputs -> identical order)
    const liveShelf2 = shelves.selectCuratedEasyShelf({
      easyDrawings: liveEasy,
      heroDrawingId: "sleepy-tabby-cat",
      categoryThumbnailIds: thumbIds,
      categoryOrder,
      limit: 12,
    });
    assert(
      liveShelf.every((d, i) => d.id === liveShelf2[i].id),
      "shelf selection must be deterministic without Math.random()",
    );

    // Seeded rotation check (same seed -> identical; different seed -> rotated)
    const seedA1 = shelves.selectCategoryBalancedDrawings({ items: liveEasy, limit: 12, categoryOrder, seed: "week-a" });
    const seedA2 = shelves.selectCategoryBalancedDrawings({ items: liveEasy, limit: 12, categoryOrder, seed: "week-a" });
    const seedB = shelves.selectCategoryBalancedDrawings({ items: liveEasy, limit: 12, categoryOrder, seed: "week-b" });
    assert(seedA1.every((d, i) => d.id === seedA2[i].id), "seeded selection must be deterministic");
    assert(shelves.countConsecutiveCategoryRepeats(seedA1) === 0 && shelves.countConsecutiveCategoryRepeats(seedB) === 0, "seeded shelf had consecutive repeat");

    // Live featured collections: 4 x 3 unique covers, 3/3 distinct categories each
    const liveCards = drawings.toPublicDrawingCards(drawings.getPublishedDrawings());
    const liveFeatured = allRawCollections.filter((c) => c.id !== "easy-things-to-draw");
    const liveCols = shelves.assignDistinctCollectionCovers(liveFeatured, liveCards, 3, {
      categoryOrder,
      deprioritizedIds: ["sleepy-tabby-cat", ...thumbIds, ...liveShelf.map((d) => d.id)],
    });
    const liveCovers = liveCols.flatMap((ci) => ci.coverDrawings.map((c) => c.id));
    assert(new Set(liveCovers).size === liveCovers.length, "duplicate cover across live featured collections");
    for (const ci of liveCols) {
      assert(new Set(ci.coverDrawings.map((c) => c.category)).size === ci.coverDrawings.length, `repeated category in ${ci.collection.id} covers`);
    }

    // 2. Simulated catalogs of 5, 29, 100, and 500 drawings
    for (const size of [5, 29, 100, 500]) {
      const synth = generateSyntheticCatalog(size).map((d) => ({ ...d, difficulty: "easy", status: "published" }));
      const picked = shelves.selectCategoryBalancedDrawings({ items: synth, limit: 12, categoryOrder });
      const expectedLen = Math.min(12, size);
      assert(picked.length === expectedLen, `size ${size}: expected ${expectedLen}, got ${picked.length}`);
      assert(new Set(picked.map((d) => d.id)).size === expectedLen, `size ${size}: duplicate IDs`);
      if (new Set(synth.map((d) => d.category)).size >= 2) {
        assert(shelves.countConsecutiveCategoryRepeats(picked) === 0, `size ${size}: unexpected consecutive repeat`);
      }
    }

    // 3. Uneven distribution & single-subject-dominated catalog (20 food, 2 animals, 2 objects)
    const dominated = [
      ...Array.from({ length: 20 }, (_, i) => ({ id: `food-${i}`, category: "food", difficulty: "easy" })),
      { id: "ani-1", category: "animals", difficulty: "easy" },
      { id: "ani-2", category: "animals", difficulty: "easy" },
      { id: "obj-1", category: "objects", difficulty: "easy" },
      { id: "obj-2", category: "objects", difficulty: "easy" },
    ];
    const domPicked = shelves.selectCategoryBalancedDrawings({ items: dominated, limit: 12 });
    assert(domPicked.length === 12 && new Set(domPicked.map((d) => d.id)).size === 12, "dominated catalog length/dupes");
    assert(domPicked.filter((d) => d.category === "animals").length === 2, "dominated catalog dropped animals");
    assert(domPicked.filter((d) => d.category === "objects").length === 2, "dominated catalog dropped objects");
    assert(domPicked.filter((d) => d.category === "food").length === 8, "dominated catalog wrong food fill count");

    // 4. Empty, single-category, and brand-new dynamic categories ("vehicles", "architecture")
    assert(shelves.selectCategoryBalancedDrawings({ items: [], limit: 12 }).length === 0, "empty must return []");
    const onlyOneCat = [{ id: "a", category: "space" }, { id: "b", category: "space" }];
    assert(shelves.selectCategoryBalancedDrawings({ items: onlyOneCat, limit: 12 }).length === 2, "single category must still fill");
    const withNewCats = [
      { id: "v1", category: "vehicles" },
      { id: "a1", category: "architecture" },
      { id: "f1", category: "food" },
      { id: "v2", category: "vehicles" },
      { id: "a2", category: "architecture" },
      { id: "f2", category: "food" },
    ];
    const newPicked = shelves.selectCategoryBalancedDrawings({ items: withNewCats, limit: 6, categoryOrder });
    assert(new Set(newPicked.map((d) => d.category)).size === 3, "new dynamic categories not discovered");
    assert(shelves.countConsecutiveCategoryRepeats(newPicked) === 0, "new dynamic categories had consecutive repeats");

    // 5. Draft/unpublished records never leak into public selection
    const mixedStatus = [
      ...liveEasy,
      { id: "unpub-secret", category: "space", difficulty: "easy", status: "draft", review: { illustrationApproved: false } },
    ];
    const pubOnly = drawings.selectVisibleDrawings(mixedStatus, "public");
    const pubShelf = shelves.selectCuratedEasyShelf({ easyDrawings: pubOnly, limit: 12 });
    assert(!pubShelf.some((d) => d.id === "unpub-secret"), "unpublished draft leaked into public balanced shelf");
  });

  check("generator collapses identical time buckets by matching drawing IDs", () => {
    const sample = [
      { id: "a", category: "animals", difficulty: "easy", styles: ["doodle"], moods: ["cozy"], estimatedMinutes: 5, verifiedMinutes: 4 },
      { id: "b", category: "objects", difficulty: "easy", styles: ["doodle"], moods: ["calm"], estimatedMinutes: 8, verifiedMinutes: 8 },
    ];
    // <= 10 and <= 20 return identical IDs ["a","b"], so 20 must collapse away
    const collapsed = generator.getAvailableFilterOptions(sample, { requireVerifiedTime: true });
    assert(
      JSON.stringify(collapsed.timeOptions) === JSON.stringify([5, 10]),
      `expected [5, 10], got ${JSON.stringify(collapsed.timeOptions)}`,
    );

    const allQuick = [
      { id: "a", category: "animals", difficulty: "easy", styles: ["doodle"], moods: ["cozy"], estimatedMinutes: 3, verifiedMinutes: 3 },
      { id: "b", category: "objects", difficulty: "easy", styles: ["doodle"], moods: ["calm"], estimatedMinutes: 5, verifiedMinutes: 5 },
    ];
    const collapsedOne = generator.getAvailableFilterOptions(allQuick, { requireVerifiedTime: true });
    assert(
      JSON.stringify(collapsedOne.timeOptions) === JSON.stringify([5]),
      `expected [5], got ${JSON.stringify(collapsedOne.timeOptions)}`,
    );

    const unverified = [
      { id: "a", category: "animals", difficulty: "easy", styles: ["doodle"], moods: ["cozy"], estimatedMinutes: 5, verifiedMinutes: null },
    ];
    const collapsedNone = generator.getAvailableFilterOptions(unverified, { requireVerifiedTime: true });
    assert(
      collapsedNone.timeOptions.length === 0,
      `expected [], got ${JSON.stringify(collapsedNone.timeOptions)}`,
    );
  });

  check("wheel engine handles 0, 1, 6, 12 entries, long titles, exact landing angle, and published-only defaults", () => {
    // 0 entries
    assert(wheelMod.pickWheelWinner(0) === null, "0 items must return null");
    assert(wheelMod.buildDefaultWheelShortlist([]).length === 0, "empty pool must yield []");
    assert(wheelMod.computeWheelTargetRotation(42, 0, 0) === 42, "0 items must preserve rotation");

    // 1 entry
    assert(wheelMod.pickWheelWinner(1, () => 0.99) === 0, "1 item must always pick index 0");

    // Many entries (6 and 12): verify exact landing center aligns under top pointer (0° mod 360°)
    for (const count of [2, 3, 6, 12]) {
      for (let winnerIdx = 0; winnerIdx < count; winnerIdx += 1) {
        const currentRot = winnerIdx * 37.5;
        const nextRot = wheelMod.computeWheelTargetRotation(currentRot, winnerIdx, count, 5);
        assert(nextRot > currentRot + 360, `rotation must advance clockwise forward (count=${count}, winner=${winnerIdx})`);
        const slice = 360 / count;
        const winnerCenter = winnerIdx * slice + slice / 2;
        const landedMod = (((winnerCenter + nextRot) % 360) + 360) % 360;
        assert(
          Math.abs(landedMod) < 0.001 || Math.abs(landedMod - 360) < 0.001,
          `winner center drifted from 12 o'clock (count=${count}, winner=${winnerIdx}, mod=${landedMod})`,
        );
      }
    }

    // Long title truncation keeps trailing ellipsis and respects maxChars
    const truncated = wheelMod.truncateWheelLabel("Very Long Enchanted Dragon Teacup Drawing", 13);
    assert(truncated.length <= 13 && truncated.endsWith("…"), `bad truncation: "${truncated}"`);
    assert(wheelMod.truncateWheelLabel("Star", 13) === "Star", "short title must stay intact");

    // Default shortlist only pulls from provided catalogIndex (never leaks unlisted drafts)
    const pubEntries = [
      { id: "sleepy-tabby-cat", category: "animals" },
      { id: "daisy-teacup", category: "objects" },
      { id: "spotted-mushroom", category: "nature" },
    ];
    const defaults = wheelMod.buildDefaultWheelShortlist(pubEntries, 6);
    assert(defaults.length === 3 && new Set(defaults).size === 3, "default shortlist must dedupe and cap to available");
    assert(!defaults.includes("unapproved-draft-id"), "unlisted draft must never appear");
  });

  check("batch importer rejects unreviewed staged assets without reviewEvidence", () => {
    const tmpStaging = path.join(os.tmpdir(), `ttd-unreviewed-${process.pid}`);
    const tmpCat = path.join(tmpStaging, "objects");
    fs.mkdirSync(tmpCat, { recursive: true });
    try {
      fs.copyFileSync(
        path.join(ROOT, "public/images/drawings/objects/paper-airplane.webp"),
        path.join(tmpCat, "unreviewed-test-item.webp"),
      );
      const base = allRawDrawings.find((d) => d.id === "paper-airplane");
      fs.writeFileSync(
        path.join(tmpCat, "staged-records.json"),
        JSON.stringify([{
          ...base,
          id: "unreviewed-test-item",
          slug: "unreviewed-test-item",
          title: "Unreviewed Test Item",
          shortTitle: "Unreviewed Test",
          image: { ...base.image, src: "/images/drawings/objects/unreviewed-test-item.webp" },
          status: "draft",
          review: { illustrationApproved: false, instructionsApproved: false, difficultyVerified: false, timeVerified: false },
        }]),
      );
      const res = spawnSync(
        process.execPath,
        [path.join(ROOT, "scripts/import-reviewed-batch.mjs"), "--ids", "unreviewed-test-item", "--staging", tmpStaging, "--dry-run"],
        { encoding: "utf8" },
      );
      assert(res.status !== 0, "importer must reject unreviewed asset without reviewEvidence");
      assert(
        (res.stderr || res.stdout).includes("reviewEvidence"),
        "importer error should explain missing reviewEvidence",
      );
    } finally {
      fs.rmSync(tmpStaging, { recursive: true, force: true });
    }
  });

  // 6c. Prompt 14 acceptance: verified guide registry & related drawing repair
  check("guide registry maps strawberry to root /how-to-draw-cute-things and never /guides/...", () => {
    const previewLink = guideRegistry.resolveGuideLink(
      "how-to-draw-cute-things",
      "smiling-strawberry",
      "preview",
    );
    assert(previewLink !== null, "expected preview link for strawberry");
    assert(previewLink.href === "/how-to-draw-cute-things", `unexpected href: ${previewLink.href}`);
    assert(!previewLink.href.startsWith("/guides/"), "must never emit broken /guides/how-to-draw-cute-things");
    assert(previewLink.relation === "exact", "expected exact tutorial relation for strawberry");

    // In public mode with a gated fixture (releaseReady: false) -> no CTA
    const gatedRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "how-to-draw-cute-things" ? { ...r, releaseReady: false } : r,
    );
    assert(
      guideRegistry.resolveGuideLink("how-to-draw-cute-things", "smiling-strawberry", "public", { routeRegistry: gatedRegistry }) === null,
      "unreleased guide must show no CTA in public mode",
    );

    // Ready fixture in public mode -> resolves canonical root path
    const readyRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "how-to-draw-cute-things" ? { ...r, releaseReady: true } : r,
    );
    const readyLink = guideRegistry.resolveGuideLink(
      "how-to-draw-cute-things",
      "smiling-strawberry",
      "public",
      { routeRegistry: readyRegistry },
    );
    assert(readyLink?.href === "/how-to-draw-cute-things", "ready fixture should resolve root path");

    // Different subject referencing same guide -> clearly labeled as related technique
    const techLink = guideRegistry.resolveGuideLink(
      "how-to-draw-cute-things",
      "daisy-teacup",
      "preview",
    );
    assert(techLink?.relation === "technique", "expected technique relation for non-berry subject");
    assert(techLink?.label.startsWith("Related technique:"), `expected clear technique label, got "${techLink?.label}"`);

    // Missing/unknown/null guide ID -> no CTA
    assert(guideRegistry.resolveGuideLink(null, "sleepy-tabby-cat", "preview") === null, "null guide must return null");
    assert(guideRegistry.resolveGuideLink("nonexistent-lesson", "sleepy-tabby-cat", "preview") === null, "unknown guide must return null");
  });

  check("selectRelatedDrawingIds repairs missing IDs with 3 varied approved neighbors", () => {
    const source = {
      ...allRawDrawings.find((d) => d.id === "sleepy-tabby-cat"),
      relatedDrawingIds: ["deleted-missing-id", "sleepy-tabby-cat"],
    };
    const repaired = relatedMod.selectRelatedDrawingIds(source, allRawDrawings, 3);
    assert(repaired.length === 3, `expected 3 repaired neighbors, got ${repaired.length}`);
    assert(!repaired.includes("sleepy-tabby-cat"), "must not self-reference");
    assert(!repaired.includes("deleted-missing-id"), "must drop missing ID");
    assert(new Set(repaired).size === 3, "must return unique neighbors");
  });

  // 6d. Prompt 15 acceptance: snapshot history (0, 1, 2, 120), Surprise Me restore, presets & invalid fragments
  check("generator snapshot history handles 0, 1, 2, 120 records, filter restore, Surprise Me, and invalid fragments", () => {
    // 0 records
    const emptyState = generator.rollNextDrawing(
      generator.createInitialGeneratorState(""),
      [],
      generator.EMPTY_GENERATOR_FILTERS,
    );
    assert(emptyState.bagIds.length === 0 && emptyState.history.length === 0, "0 records must stay empty");

    // 1 record
    const onePool = [previewCards[0]];
    const oneState = generator.rollNextDrawing(
      generator.createInitialGeneratorState(onePool[0].id),
      onePool,
      generator.EMPTY_GENERATOR_FILTERS,
    );
    assert(oneState.currentId === onePool[0].id, "1 record stays on that record");

    // 2 records (no immediate repeat)
    const twoPool = previewCards.slice(0, 2);
    let twoState = generator.createInitialGeneratorState(twoPool[0].id);
    for (let i = 0; i < 6; i += 1) {
      const prev = twoState.currentId;
      twoState = generator.rollNextDrawing(twoState, twoPool, generator.EMPTY_GENERATOR_FILTERS, () => 0.25);
      assert(twoState.currentId !== prev, "2-record pool repeated immediately");
    }

    // Filter history + Surprise Me snapshot restore
    const objFilter = { ...generator.EMPTY_GENERATOR_FILTERS, category: "objects" };
    let st = generator.createInitialGeneratorState("sleepy-tabby-cat", generator.EMPTY_GENERATOR_FILTERS);
    st = generator.rollNextDrawing(st, previewCards, objFilter, () => 0.2);
    assert(st.filters.category === "objects", "committed objects filter missing");
    assert(st.history.length === 1 && st.history[0].filters.category === null, "first snapshot should keep initial filters");

    st = generator.rollSurpriseDrawing(st, previewCards, objFilter, () => 0.0);
    assert(st.isSurprise === true, "expected surprise state");
    const back1 = generator.stepBackHistory(st);
    assert(back1.isSurprise === false && back1.filters.category === "objects", "stepBack did not restore objects filter & non-surprise flag");
    const back2 = generator.stepBackHistory(back1);
    assert(back2.currentId === "sleepy-tabby-cat" && back2.filters.category === null, "stepBack did not restore initial drawing & filters");

    // Presets & invalid fragment safety
    const unverifiedPreviewCards = drawings.toPublicDrawingCards(
      allRawDrawings.map((d) =>
        cloneDrawing(d, { review: { ...d.review, timeVerified: false } }),
      ),
    );
    const optsWithTime = generator.getAvailableFilterOptions(previewCards, { requireVerifiedTime: false });
    const optsNoTime = generator.getAvailableFilterOptions(unverifiedPreviewCards, { requireVerifiedTime: true });
    assert(generator.parsePresetFragment("#preset=objects", optsWithTime)?.id === "objects", "objects preset failed");
    assert(generator.parsePresetFragment("#preset=easy", optsWithTime)?.id === "easy", "easy preset failed");
    assert(generator.parsePresetFragment("#preset=quick", optsWithTime)?.id === "quick", "quick preset failed in preview");
    assert(generator.parsePresetFragment("#preset=quick", optsNoTime) === null, "unverified quick preset leaked into public options");
    assert(generator.parsePresetFragment("#preset=../../etc", optsWithTime) === null, "invalid fragment must return null");
    assert(generator.parsePresetFragment("#unknown=1", optsWithTime) === null, "unknown fragment must return null");
    assert(generator.parsePresetFragment("", optsWithTime) === null, "empty fragment must return null");

    // 120-record no-repeat pool check + 10-entry snapshot cap
    const synth120 = drawings.toPublicDrawingCards(generateSyntheticCatalog(120));
    let s120 = generator.createInitialGeneratorState(synth120[0].id);
    const seen120 = new Set([s120.currentId]);
    for (let i = 0; i < 119; i += 1) {
      const prev = s120.currentId;
      s120 = generator.rollNextDrawing(s120, synth120, generator.EMPTY_GENERATOR_FILTERS, () => 0.37);
      assert(s120.currentId !== prev, "120-record pool repeated immediately");
      seen120.add(s120.currentId);
    }
    assert(seen120.size === 120, `expected 120 unique rolls, got ${seen120.size}`);
    assert(s120.history.length === 10, `expected snapshot cap 10, got ${s120.history.length}`);
  });

  // 6e. Prompt 16 acceptance: dynamic Easy shape groups with zero duplicates & zero TSX edits
  check("buildEasyShapeGroups deduplicates across sibling sections and auto-places new easy records", () => {
    const shapesMap = new Map(allRawDrawings.map((d) => [d.id, d.startingShapes]));
    const demoRes = easyGroupsMod.buildEasyShapeGroups(previewCards, shapesMap);
    const seenIds = demoRes.groups.flatMap((g) => g.drawings.map((d) => d.id));
    const expectedEasyTotal = previewCards.filter((d) => d.difficulty === "easy").length;
    assert(seenIds.length === expectedEasyTotal, `expected ${expectedEasyTotal} easy cards across groups, got ${seenIds.length}`);
    assert(new Set(seenIds).size === expectedEasyTotal, "duplicate drawing ID across sibling Easy shape groups");
    assert(demoRes.coverage.totalEasy === expectedEasyTotal, `expected coverage.totalEasy=${expectedEasyTotal}, got ${demoRes.coverage.totalEasy}`);
    assert(demoRes.coverage.categoryCount === 6, `expected 6 categories covered, got ${demoRes.coverage.categoryCount}`);

    // Synthetic 120-item fixture: new easy records flow cleanly with zero duplicates
    const synth120 = generateSyntheticCatalog(120);
    const synthCards = drawings.toPublicDrawingCards(synth120);
    const synthShapes = new Map(synth120.map((d) => [d.id, d.startingShapes]));
    const synthRes = easyGroupsMod.buildEasyShapeGroups(synthCards, synthShapes);
    const synthAssigned = synthRes.groups.flatMap((g) => g.drawings.map((d) => d.id));
    const expectedEasyCount = synth120.filter((d) => d.difficulty === "easy").length;
    assert(synthAssigned.length === expectedEasyCount, `expected ${expectedEasyCount} assigned, got ${synthAssigned.length}`);
    assert(new Set(synthAssigned).size === expectedEasyCount, "duplicate easy ID across synthetic sibling groups");
  });

  // 6f. Prompt 17 acceptance: Cute groups derive strictly from curated membership (never auto-tag all food)
  check("buildCuteGroups uses explicit cute-things-to-draw membership and never auto-tags all food", () => {
    const res = cuteGroupsMod.buildCuteGroups(previewCards);
    const ids = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(ids.length === res.coverage.totalCute, "group total mismatch");
    assert(new Set(ids).size === ids.length, "duplicate drawing ID across sibling Cute groups");

    // Non-cute food card must NOT be auto-included
    const nonCuteFood = {
      ...previewCards.find((c) => c.id === "smiling-strawberry"),
      id: "plain-pear-test",
      collections: ["easy-things-to-draw"],
    };
    const res2 = cuteGroupsMod.buildCuteGroups([...previewCards, nonCuteFood]);
    assert(
      !res2.groups.flatMap((g) => g.drawings.map((d) => d.id)).includes("plain-pear-test"),
      "non-cute food was auto-included in Cute groups",
    );
  });

  // 6g. Prompt 18 acceptance: 12+ distinct solo Bored exercises distinguishing exercises vs unique references
  check("buildBoredExercises provides 12 unique exercises with first marks, finish conditions, and distinct ref count", () => {
    const visibleIds = new Set(previewCards.map((c) => c.id));
    const res = boredMod.buildBoredExercises(visibleIds, challenges.getAllChallenges());
    assert(res.totalExercises === 12, `expected 12 exercises, got ${res.totalExercises}`);
    assert(new Set(res.exercises.map((e) => e.id)).size === 12, "duplicate exercise ID");
    assert(res.exercises.every((e) => e.firstMark.length > 0 && e.finishCondition.length > 0), "missing firstMark or finishCondition");
    assert(res.uniqueReferenceCount < res.totalExercises, "exercise count should be distinct from unique drawing reference count");
    // Empty visible set strips linked drawing IDs safely while preserving screen-free exercises
    const emptyRes = boredMod.buildBoredExercises(new Set(), []);
    assert(emptyRes.totalExercises === 12 && emptyRes.uniqueReferenceCount === 0, "empty visible set should keep 12 screen-free exercises with 0 refs");
  });

  // 6h. Prompt 20 acceptance: Cool groups derive strictly from cool-things-to-draw with zero duplicates
  check("buildCoolGroups uses explicit cool-things-to-draw membership with zero duplicates", () => {
    const res = coolGroupsMod.buildCoolGroups(previewCards);
    const ids = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(ids.length === res.coverage.totalCool, "cool total mismatch");
    assert(new Set(ids).size === ids.length, "duplicate drawing ID across sibling Cool groups");
  });

  // 6i. Prompt 21 acceptance: 6 distinct Fun games with rules, participants, stop & worked result
  check("FUN_GAMES defines 6 distinct solo and two-player games including fold-and-pass and hat swap", () => {
    const games = funGamesMod.FUN_GAMES;
    assert(games.length === 6, `expected 6 fun games, got ${games.length}`);
    assert(new Set(games.map((g) => g.id)).size === 6, "duplicate fun game ID");
    assert(games.some((g) => g.id === "fold-and-pass-creature" && g.mode === "two-player"), "missing two-player fold-and-pass creature");
    assert(games.some((g) => g.id === "hat-swap-doodles" && g.mode === "two-player"), "missing hat swap game");
    assert(
      games.every((g) => g.rules && g.participants && g.stoppingPoint && g.workedResult),
      "fun game missing rules, participants, stoppingPoint, or workedResult",
    );
  });

  // 6j. Prompt 28 acceptance: pagination resolver (20, 24, 25, 100, 108), 120 exclusive subjects & allowlist
  check("pagination resolver handles 20, 24, 25, 100, and 108-item fixtures with zero gaps or repeats", () => {
    const sizes = [
      { count: 20, pages: 1 },
      { count: 24, pages: 1 },
      { count: 25, pages: 2 },
      { count: 100, pages: 5 },
      { count: 108, pages: 5 },
    ];

    for (const { count, pages } of sizes) {
      const synth = generateSyntheticCatalog(count).reverse(); // intentionally unsorted
      const seen = [];
      for (let p = 1; p <= pages; p += 1) {
        const res = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/easy-things-to-draw",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(res.status === "ok", `${count}-item page ${p} failed: ${res.status}`);
        assert(res.totalPages === pages, `${count}-item expected ${pages} pages, got ${res.totalPages}`);
        assert(res.prevHref === (p === 1 ? null : p === 2 ? "/easy-things-to-draw" : `/easy-things-to-draw/page/${p - 1}`), `bad prevHref on ${count} p${p}`);
        assert(res.nextHref === (p === pages ? null : `/easy-things-to-draw/page/${p + 1}`), `bad nextHref on ${count} p${p}`);
        seen.push(...res.items.map((d) => d.id));
      }
      assert(seen.length === count, `${count}-item total sliced ${seen.length} != ${count}`);
      assert(new Set(seen).size === count, `${count}-item had duplicate IDs across pages`);

      // Verify deterministic editorialOrder + ASCII id tie-break
      const tied = [
        { id: "zebra", editorialOrder: 5 },
        { id: "alpha", editorialOrder: 5 },
        { id: "middle", editorialOrder: 1 },
      ];
      const sorted = paginationMod.sortByEditorialOrder(tied);
      assert(
        sorted.map((x) => x.id).join(",") === "middle,alpha,zebra",
        `tie-break sort mismatch: ${sorted.map((x) => x.id).join(",")}`,
      );

      // Redirect /page/1 -> basePath
      const redir = paginationMod.resolvePaginatedSlice(synth, "1", {
        basePath: "/easy-things-to-draw",
        pageSize: 24,
        isPagedSegment: true,
      });
      assert(redir.status === "redirect" && redir.redirectTo === "/easy-things-to-draw", "page 1 must redirect to base");

      // Invalid page numbers -> invalid (404)
      for (const bad of ["0", "-1", "01", "1.5", "abc", "", String(pages + 1)]) {
        const inv = paginationMod.resolvePaginatedSlice(synth, bad, {
          basePath: "/easy-things-to-draw",
          pageSize: 24,
          isPagedSegment: true,
        });
        assert(inv.status === "invalid", `expected invalid for bad page "${bad}" on ${count}-item fixture`);
      }
    }

    // Metadata canonical & page-specific title
    const meta1 = paginationMod.buildPagedRouteMetadata({
      baseTitle: "Animals to Draw",
      baseDescription: "Browse animal sketches.",
      basePath: "/animals-to-draw",
      page: 1,
      totalPages: 2,
      releaseReady: true,
      mode: "public",
    });
    const meta2 = paginationMod.buildPagedRouteMetadata({
      baseTitle: "Animals to Draw",
      baseDescription: "Browse animal sketches.",
      basePath: "/animals-to-draw",
      page: 2,
      totalPages: 2,
      releaseReady: true,
      mode: "public",
    });
    assert(meta1.alternates.canonical === `${routeRegistry.SITE_ORIGIN}/animals-to-draw`, "page 1 canonical mismatch");
    assert(meta2.alternates.canonical === `${routeRegistry.SITE_ORIGIN}/animals-to-draw/page/2`, "page 2 canonical mismatch");
    assert(meta1.title !== meta2.title && meta2.title.includes("Page 2"), "page 2 title must be page-specific");
  });

  check("subject hub resolver enforces static allowlist, collection reuse, and 120 exclusive subject sum", () => {
    const synth120 = generateSyntheticCatalog(120);
    const catIds = allCategories.map((c) => c.id);
    const counts = paginationMod.countByExclusivePrimarySubject(synth120, catIds);
    assert(counts.total === 120, `expected 120 total across 6 primary subjects, got ${counts.total}`);
    const sum = Object.values(counts.byCategory).reduce((a, b) => a + b, 0);
    assert(sum === 120, `exclusive subject sum ${sum} !== 120`);

    // Unapproved landingPage in JSON must be rejected when not in the allowlist
    const unapprovedCat = { ...allCategories[0], landingPage: "/animals-to-draw" };
    assert(
      Object.keys(routeRegistry.getEnabledSubjectHubRouteMap([unapprovedCat], "public", {})).length === 0,
      "unapproved landingPage leaked in public mode",
    );
    assert(
      paginationMod.resolveSubjectHubData({
        category: unapprovedCat,
        visibleDrawings: synth120,
        rawPage: 1,
        allowlist: {},
      }).status === "invalid",
      "subject hub resolver accepted unallowlisted path",
    );

    // Explicitly allowlisted fixture with real drawings resolves cleanly
    const fixtureAllowlist = { animals: "/animals-to-draw" };
    const hubOk = paginationMod.resolveSubjectHubData({
      category: unapprovedCat,
      visibleDrawings: synth120,
      rawPage: 1,
      allowlist: fixtureAllowlist,
    });
    assert(hubOk.status === "ok" && hubOk.paged.totalItems === counts.byCategory.animals, "allowlisted subject hub count mismatch");

    // Empty subject never resolves
    assert(
      paginationMod.resolveSubjectHubData({
        category: unapprovedCat,
        visibleDrawings: [],
        rawPage: 1,
        allowlist: fixtureAllowlist,
      }).status === "invalid",
      "empty subject hub must return invalid",
    );

    // Large collection hub reuses same resolver
    const colHub = paginationMod.resolveCollectionHubData({
      collectionId: "easy-things-to-draw",
      basePath: "/easy-things-to-draw",
      visibleDrawings: synth120,
      rawPage: 1,
      pageSize: 24,
    });
    assert(colHub.status === "ok" && colHub.items.length <= 24, "collection hub resolver failed");
  });

  // 6k. Prompt 29 acceptance: scene prompt vocabulary, all 8 lock states, no-match, and 50 rapid rolls
  check("prompt composer validates 12/8/6 vocabulary, default scene, all 8 lock states, no-match, and 50 rapid rolls", () => {
    const vocab = promptComposerSchemaMod.promptVocabularySchema.parse(promptVocabRaw);
    assert(vocab.subjects.length === 12, `expected 12 subjects, got ${vocab.subjects.length}`);
    assert(vocab.settings.length === 8, `expected 8 settings, got ${vocab.settings.length}`);
    assert(vocab.constraints.length === 6, `expected 6 constraints, got ${vocab.constraints.length}`);
    assert(vocab.staticPrompts.length === 6, `expected 6 static prompts, got ${vocab.staticPrompts.length}`);

    for (const grp of ["story", "observation", "shape"]) {
      assert(
        vocab.staticPrompts.filter((p) => p.group === grp).length === 2,
        `expected 2 static prompts in group "${grp}"`,
      );
    }

    const existingDrawingIds = new Set(allRawDrawings.map((d) => d.id));
    for (const subj of vocab.subjects) {
      if (subj.exampleId !== null) {
        assert(existingDrawingIds.has(subj.exampleId), `unknown exampleId on subject "${subj.subjectId}": ${subj.exampleId}`);
      }
    }
    const staticExampleIds = vocab.staticPrompts.map((p) => p.exampleId).filter(Boolean);
    assert(
      new Set(staticExampleIds).size === staticExampleIds.length,
      "duplicate exampleId across static starter prompts",
    );

    const initial = promptComposerMod.createInitialComposerState(vocab);
    const initParts = promptComposerMod.resolveSelectionParts(vocab, initial.selection);
    const initText = promptComposerMod.composePromptText(
      initParts.subject,
      initParts.setting,
      initParts.constraint,
    );
    assert(
      initText === "A tiny dragon guarding a teacup on a rainy windowsill. Use only curved lines.",
      `unexpected default prompt: ${initText}`,
    );

    // All 8 lock combinations
    for (let mask = 0; mask < 8; mask += 1) {
      const locks = {
        subject: Boolean(mask & 1),
        setting: Boolean(mask & 2),
        constraint: Boolean(mask & 4),
      };
      const lockedState = { ...initial, locks };
      const res = promptComposerMod.rollPromptComposer(lockedState, vocab, () => 0.42);
      assert(res.status === "ok", `lock mask ${mask} unexpectedly returned ${res.status}`);
      if (locks.subject) assert(res.state.selection.subjectId === initial.selection.subjectId, `mask ${mask} mutated locked subject`);
      if (locks.setting) assert(res.state.selection.settingId === initial.selection.settingId, `mask ${mask} mutated locked setting`);
      if (locks.constraint) assert(res.state.selection.constraintId === initial.selection.constraintId, `mask ${mask} mutated locked constraint`);
      const parts = promptComposerMod.resolveSelectionParts(vocab, res.state.selection);
      assert(
        promptComposerMod.isCompatibleCombination(parts.subject, parts.setting, parts.constraint),
        `mask ${mask} produced incompatible combination`,
      );
    }

    // Incompatible locked pair -> explicit no-match without mutating state
    const badState = {
      selection: {
        subjectId: "paper-glider",
        settingId: "coral-reef",
        constraintId: "curved-lines",
      },
      locks: { subject: true, setting: true, constraint: false },
      rollCount: 0,
    };
    const noMatch = promptComposerMod.rollPromptComposer(badState, vocab, () => 0.5);
    assert(noMatch.status === "no-match" && noMatch.eligibleCount === 0, "impossible locked pair must return no-match");
    assert(
      noMatch.state.selection.subjectId === "paper-glider" &&
        noMatch.state.selection.settingId === "coral-reef",
      "no-match must preserve locks and selection",
    );

    // 50 rapid consecutive rolls: always compatible, never repeating previous triple
    let rolling = promptComposerMod.createInitialComposerState(vocab);
    let seed = 1337;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    for (let i = 0; i < 50; i += 1) {
      const prevKey = promptComposerMod.selectionKey(rolling.selection);
      const next = promptComposerMod.rollPromptComposer(rolling, vocab, rng);
      assert(next.status === "ok", `rapid roll #${i} failed`);
      assert(promptComposerMod.selectionKey(next.state.selection) !== prevKey, `rapid roll #${i} repeated previous scene`);
      const p = promptComposerMod.resolveSelectionParts(vocab, next.state.selection);
      assert(
        promptComposerMod.isCompatibleCombination(p.subject, p.setting, p.constraint),
        `rapid roll #${i} produced incompatible scene`,
      );
      rolling = next.state;
    }

    const route = routeRegistry.getRouteDefinition("drawing-prompt-generator");
    assert(route.path === "/drawing-prompt-generator" && route.releaseReady === true, "drawing-prompt-generator should be releaseReady: true");
  });

  // 6l. Prompt 30 acceptance: Objects groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildObjectGroups avoids duplicate IDs and blank H2s, auto-places new subjects, and gates release", () => {
    const objCards = previewCards.filter((d) => d.category === "objects");
    const res = objectsGroupsMod.buildObjectGroups(objCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling object groups");
    assert(seen.length + res.unassigned.length === objCards.length, "object grouping dropped or duplicated a card");

    // Auto-places new music & moving-parts items without TSX edits
    const expanded = [
      ...objCards,
      { id: "violin-and-bow", category: "objects", tags: ["violin", "music"] },
      { id: "open-scissors", category: "objects", tags: ["scissors", "desk"] },
    ];
    const expandedRes = objectsGroupsMod.buildObjectGroups(expanded);
    const groupIds = new Set(expandedRes.groups.map((g) => g.id));
    assert(groupIds.has("music") && groupIds.has("moving-parts"), "failed to auto-place music and moving-parts objects");

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `obj-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/objects-to-draw",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `objects ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `objects ${count} paging gap or duplicate`);
    }

    const objRoute = routeRegistry.getRouteDefinition("objects-to-draw");
    assert(objRoute.path === "/objects-to-draw" && objRoute.releaseReady === true, "objects-to-draw should be releaseReady: true");
    const objCat = categories.getCategoryById("objects");
    assert(objCat.landingPage === "/objects-to-draw", "objects landingPage should match /objects-to-draw");
  });

  // 6m. Prompt 31 acceptance: Animals groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildAnimalGroups avoids duplicate IDs and blank H2s, auto-places all 5 groups, and gates release", () => {
    const animalCards = previewCards.filter((d) => d.category === "animals");
    const res = animalsGroupsMod.buildAnimalGroups(animalCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling animal groups");
    assert(seen.length + res.unassigned.length === animalCards.length, "animal grouping dropped or duplicated a card");

    // Auto-places all 5 semantic groups without TSX edits
    const expanded = [
      ...animalCards,
      { id: "round-turtle", category: "animals", tags: ["turtle", "garden"] },
      { id: "heron-taking-off", category: "animals", tags: ["bird", "heron"] },
      { id: "octopus-reaching-up", category: "animals", tags: ["ocean", "octopus"] },
      { id: "loping-horse", category: "animals", tags: ["horse", "wildlife"] },
    ];
    const expRes = animalsGroupsMod.buildAnimalGroups(expanded);
    const groupIds = new Set(expRes.groups.map((g) => g.id));
    for (const needed of ["pets", "garden-visitors", "birds", "ocean-animals", "wildlife"]) {
      assert(groupIds.has(needed), `missing auto-placed animal group: ${needed}`);
    }

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `ani-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/animals-to-draw",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `animals ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `animals ${count} paging gap or duplicate`);
    }

    const aniRoute = routeRegistry.getRouteDefinition("animals-to-draw");
    assert(aniRoute.path === "/animals-to-draw" && aniRoute.releaseReady === true, "animals-to-draw should be releaseReady: true");
    const aniCat = categories.getCategoryById("animals");
    assert(aniCat.landingPage === "/animals-to-draw", "animals landingPage should match /animals-to-draw");
  });

  // 6n. Prompt 32 acceptance: Nature groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildNatureGroups avoids duplicate IDs and blank H2s, auto-places all 5 groups, and gates release", () => {
    const natureCards = previewCards.filter((d) => d.category === "nature");
    const res = natureGroupsMod.buildNatureGroups(natureCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling nature groups");
    assert(seen.length + res.unassigned.length === natureCards.length, "nature grouping dropped or duplicated a card");

    // Auto-places all 5 semantic groups without TSX edits
    const expanded = [
      ...natureCards,
      { id: "maple-leaf", category: "nature", tags: ["leaf", "maple"] },
      { id: "rose-in-bloom", category: "nature", tags: ["flower", "rose"] },
      { id: "rolling-ocean-wave", category: "nature", tags: ["wave", "ocean"] },
      { id: "mountain-lake", category: "nature", tags: ["mountain", "lake"] },
    ];
    const expRes = natureGroupsMod.buildNatureGroups(expanded);
    const groupIds = new Set(expRes.groups.map((g) => g.id));
    for (const needed of ["leaves", "flowers", "weather", "landscapes", "natural-textures"]) {
      assert(groupIds.has(needed), `missing auto-placed nature group: ${needed}`);
    }

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `nat-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/nature-drawing-ideas",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `nature ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `nature ${count} paging gap or duplicate`);
    }

    const natRoute = routeRegistry.getRouteDefinition("nature-drawing-ideas");
    assert(natRoute.path === "/nature-drawing-ideas" && natRoute.releaseReady === true, "nature-drawing-ideas should be releaseReady: true");
    const natCat = categories.getCategoryById("nature");
    assert(natCat.landingPage === "/nature-drawing-ideas", "nature landingPage should match /nature-drawing-ideas");
  });

  // 6o. Prompt 33 acceptance: Space groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildSpaceGroups avoids duplicate IDs and blank H2s, auto-places all 5 groups, and gates release", () => {
    const spaceCards = previewCards.filter((d) => d.category === "space");
    const res = spaceGroupsMod.buildSpaceGroups(spaceCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling space groups");
    assert(seen.length + res.unassigned.length === spaceCards.length, "space grouping dropped or duplicated a card");

    // Auto-places all 5 semantic groups without TSX edits
    const expanded = [
      ...spaceCards,
      { id: "crescent-moon", category: "space", tags: ["moon", "crescent"] },
      { id: "five-point-star", category: "space", tags: ["star"] },
      { id: "launching-rocket", category: "space", tags: ["rocket"] },
      { id: "telescope-on-tripod", category: "space", tags: ["telescope"] },
    ];
    const expRes = spaceGroupsMod.buildSpaceGroups(expanded);
    const groupIds = new Set(expRes.groups.map((g) => g.id));
    for (const needed of ["moon-phases", "star-shapes", "planets", "spacecraft", "observing-the-sky"]) {
      assert(groupIds.has(needed), `missing auto-placed space group: ${needed}`);
    }

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `spc-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/space-drawing-ideas",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `space ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `space ${count} paging gap or duplicate`);
    }

    const spcRoute = routeRegistry.getRouteDefinition("space-drawing-ideas");
    assert(spcRoute.path === "/space-drawing-ideas" && spcRoute.releaseReady === true, "space-drawing-ideas should be releaseReady: true");
    const spcCat = categories.getCategoryById("space");
    assert(spcCat.landingPage === "/space-drawing-ideas", "space landingPage should match /space-drawing-ideas");
  });

  // 6p. Prompt 34 acceptance: Food groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildFoodGroups avoids duplicate IDs and blank H2s, auto-places all 5 groups, and gates release", () => {
    const foodCards = previewCards.filter((d) => d.category === "food");
    const res = foodGroupsMod.buildFoodGroups(foodCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling food groups");
    assert(seen.length + res.unassigned.length === foodCards.length, "food grouping dropped or duplicated a card");

    // Auto-places all 5 semantic groups without TSX edits
    const expanded = [
      ...foodCards,
      { id: "croissant", category: "food", tags: ["snack", "pastry"] },
      { id: "glazed-doughnut", category: "food", tags: ["dessert", "doughnut"] },
      { id: "pizza-slice", category: "food", tags: ["meal", "pizza"] },
      { id: "bubble-tea", category: "food", tags: ["drink", "boba"] },
    ];
    const expRes = foodGroupsMod.buildFoodGroups(expanded);
    const groupIds = new Set(expRes.groups.map((g) => g.id));
    for (const needed of ["fruit", "snacks", "desserts", "meals", "drinks"]) {
      assert(groupIds.has(needed), `missing auto-placed food group: ${needed}`);
    }

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `food-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/food-drawing-ideas",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `food ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `food ${count} paging gap or duplicate`);
    }

    const fdRoute = routeRegistry.getRouteDefinition("food-drawing-ideas");
    assert(fdRoute.path === "/food-drawing-ideas" && fdRoute.releaseReady === true, "food-drawing-ideas should be releaseReady: true");
    const fdCat = categories.getCategoryById("food");
    assert(fdCat.landingPage === "/food-drawing-ideas", "food landingPage should match /food-drawing-ideas");
  });

  // 6q. Prompt 35 acceptance: Fantasy groups (no duplicates, no blank H2s), 20 & 108-item paging
  check("buildFantasyGroups avoids duplicate IDs and blank H2s, auto-places all 4 groups, and gates release", () => {
    const fanCards = previewCards.filter((d) => d.category === "fantasy");
    const res = fantasyGroupsMod.buildFantasyGroups(fanCards);
    assert(res.groups.every((g) => g.drawings.length > 0), "blank H2 group emitted");
    const seen = res.groups.flatMap((g) => g.drawings.map((d) => d.id));
    assert(new Set(seen).size === seen.length, "duplicate drawing ID across sibling fantasy groups");
    assert(seen.length + res.unassigned.length === fanCards.length, "fantasy grouping dropped or duplicated a card");

    // Auto-places all 4 semantic groups without TSX edits
    const expanded = [
      ...fanCards,
      { id: "star-tipped-wand", category: "fantasy", tags: ["wand"] },
      { id: "mushroom-cottage", category: "fantasy", tags: ["cottage"] },
      { id: "floating-island", category: "fantasy", tags: ["island", "scene"] },
    ];
    const expRes = fantasyGroupsMod.buildFantasyGroups(expanded);
    const groupIds = new Set(expRes.groups.map((g) => g.id));
    for (const needed of ["friendly-creatures", "magic-objects", "enchanted-buildings", "story-scenes"]) {
      assert(groupIds.has(needed), `missing auto-placed fantasy group: ${needed}`);
    }

    // 20 and 108-item paging fixtures
    for (const [count, expectedPages] of [[20, 1], [108, 5]]) {
      const synth = Array.from({ length: count }, (_, i) => ({
        id: `fan-${String(i + 1).padStart(3, "0")}`,
        editorialOrder: i + 1,
      }));
      const sliced = [];
      for (let p = 1; p <= expectedPages; p += 1) {
        const pageRes = paginationMod.resolvePaginatedSlice(synth, p, {
          basePath: "/fantasy-drawing-ideas",
          pageSize: 24,
          isPagedSegment: p > 1,
        });
        assert(pageRes.status === "ok" && pageRes.totalPages === expectedPages, `fantasy ${count} p${p} failed`);
        sliced.push(...pageRes.items.map((x) => x.id));
      }
      assert(sliced.length === count && new Set(sliced).size === count, `fantasy ${count} paging gap or duplicate`);
    }

    const fanRoute = routeRegistry.getRouteDefinition("fantasy-drawing-ideas");
    assert(fanRoute.path === "/fantasy-drawing-ideas" && fanRoute.releaseReady === true, "fantasy-drawing-ideas should be releaseReady: true");
    const fanCat = categories.getCategoryById("fantasy");
    assert(fanCat.landingPage === "/fantasy-drawing-ideas", "fantasy landingPage should match /fantasy-drawing-ideas");
  });

  // 6r. Prompt 36 acceptance: Moon guide registry ownership & release gate
  check("guide registry maps crescent-moon and cratered-full-moon to /guides/how-to-draw-a-moon", () => {
    const gatedMoonRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "how-to-draw-a-moon" ? { ...r, releaseReady: false } : r,
    );
    for (const moonId of ["crescent-moon", "cratered-full-moon"]) {
      const previewLink = guideRegistry.resolveGuideLink("how-to-draw-a-moon", moonId, "preview");
      assert(
        previewLink?.href === "/guides/how-to-draw-a-moon" && previewLink.relation === "exact",
        `expected exact moon guide link for ${moonId}`,
      );
      assert(
        guideRegistry.resolveGuideLink("how-to-draw-a-moon", moonId, "public", { routeRegistry: gatedMoonRegistry }) === null,
        `unreleased moon guide leaked in public mode for ${moonId}`,
      );
    }
    const moonRoute = routeRegistry.getRouteDefinition("how-to-draw-a-moon");
    assert(moonRoute.path === "/guides/how-to-draw-a-moon" && moonRoute.releaseReady === true, "moon guide should be releaseReady: true");
  });

  // 6s. Prompt 37 acceptance: Star guide registry ownership & release gate
  check("guide registry maps five-point-star and small-constellation to /guides/how-to-draw-a-star", () => {
    const gatedStarRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "how-to-draw-a-star" ? { ...r, releaseReady: false } : r,
    );
    for (const starId of ["five-point-star", "small-constellation"]) {
      const previewLink = guideRegistry.resolveGuideLink("how-to-draw-a-star", starId, "preview");
      assert(
        previewLink?.href === "/guides/how-to-draw-a-star" && previewLink.relation === "exact",
        `expected exact star guide link for ${starId}`,
      );
      assert(
        guideRegistry.resolveGuideLink("how-to-draw-a-star", starId, "public", { routeRegistry: gatedStarRegistry }) === null,
        `unreleased star guide leaked in public mode for ${starId}`,
      );
    }
    const starRoute = routeRegistry.getRouteDefinition("how-to-draw-a-star");
    assert(starRoute.path === "/guides/how-to-draw-a-star" && starRoute.releaseReady === true, "star guide should be releaseReady: true");
  });

  // 6t. Prompt 38 acceptance: Basic shapes guide resolves existing mini-guide ID cleanly
  check("guide registry maps drawing-with-basic-shapes to /guides/drawing-with-shapes", () => {
    const gatedShapesRegistry = routeRegistry.ROUTE_REGISTRY.map((r) =>
      r.id === "drawing-with-shapes" ? { ...r, releaseReady: false } : r,
    );
    for (const id of ["sleepy-tabby-cat", "paper-airplane", "spotted-mushroom"]) {
      const previewLink = guideRegistry.resolveGuideLink("drawing-with-basic-shapes", id, "preview");
      assert(
        previewLink?.href === "/guides/drawing-with-shapes" && previewLink.relation === "exact",
        `expected exact shapes guide link for ${id}`,
      );
      assert(
        guideRegistry.resolveGuideLink("drawing-with-basic-shapes", id, "public", { routeRegistry: gatedShapesRegistry }) === null,
        `unreleased shapes guide leaked in public mode for ${id}`,
      );
    }
    const shapesRoute = routeRegistry.getRouteDefinition("drawing-with-shapes");
    assert(shapesRoute.path === "/guides/drawing-with-shapes" && shapesRoute.releaseReady === true, "shapes guide should be releaseReady: true");
  });

  // 6u. Prompt 39 acceptance: Pencil drawing hub stays held in noindex preview until 12 graphite scans exist
  check("pencil-drawing-ideas stays releaseReady: false while 0 graphite scans exist", () => {
    const pencilRoute = routeRegistry.getRouteDefinition("pencil-drawing-ideas");
    assert(
      pencilRoute.path === "/pencil-drawing-ideas" && pencilRoute.releaseReady === false,
      "pencil-drawing-ideas must stay releaseReady: false until 12 real graphite references exist",
    );
  });

  // 6v. Prompt 40 acceptance: Hard drawing hub stays held in noindex preview until 12 verified Hard exercises exist
  check("hard-things-to-draw stays releaseReady: false and never promotes non-hard records", () => {
    const hardRoute = routeRegistry.getRouteDefinition("hard-things-to-draw");
    assert(
      hardRoute.path === "/hard-things-to-draw" && hardRoute.releaseReady === false,
      "hard-things-to-draw must stay releaseReady: false until 12 verified Hard exercises exist",
    );
    const activeHard = allRawDrawings.filter((d) => d.difficulty === "hard");
    assert(
      activeHard.length < 12 && activeHard.every((d) => d.review?.difficultyVerified === true),
      `expected fewer than 12 verified hard drawings while hard-things-to-draw is gated, got ${activeHard.length}`,
    );
  });

  // 6w. Prompt 42 acceptance: contact form mock-sink validation, zero placeholders, trust routes stay gated
  await checkAsync("contact form validates locally with mock sink and trust pages stay releaseReady: false", async () => {
    const captured = [];
    const okSink = async (payload) => {
      captured.push(payload);
      return { ok: true };
    };
    const failSink = async () => ({ ok: false, error: "Temporary delivery failure." });

    const valid = await contactFormMod.submitContactWithSink(
      {
        name: "Sam Reader",
        email: "sam@example.org",
        drawingId: "sleepy-tabby-cat",
        message: "The ear step looks slightly reversed in step 3.",
      },
      okSink,
    );
    assert(valid.status === "sent" && captured.length === 1 && captured[0].drawingId === "sleepy-tabby-cat", "expected valid submission through mock sink");

    const badEmail = await contactFormMod.submitContactWithSink(
      { name: "Sam", email: "not-an-email", drawingId: "", message: "Valid message text here." },
      okSink,
    );
    assert(badEmail.status === "invalid" && Boolean(badEmail.errors.email), "expected invalid email error");

    const badSlug = await contactFormMod.submitContactWithSink(
      { name: "Sam", email: "sam@example.org", drawingId: "Bad Slug!", message: "Valid message text here." },
      okSink,
    );
    assert(badSlug.status === "invalid" && Boolean(badSlug.errors.drawingId), "expected invalid drawingId error");

    const shortMsg = await contactFormMod.submitContactWithSink(
      { name: "Sam", email: "sam@example.org", drawingId: "", message: "Too short" },
      okSink,
    );
    assert(shortMsg.status === "invalid" && Boolean(shortMsg.errors.message), "expected short message error");

    const sinkErr = await contactFormMod.submitContactWithSink(
      { name: "Sam", email: "sam@example.org", drawingId: "", message: "Testing error path safely." },
      failSink,
    );
    assert(sinkErr.status === "error" && sinkErr.error === "Temporary delivery failure.", "expected sink error passthrough");

    // Unconfigured default runtime must report false
    assert(contactFormMod.isContactChannelConfigured() === false, "contact must stay unconfigured without CONTACT_ENDPOINT_URL");

    // All 6 trust/policy routes are live and contain zero placeholder notes
    for (const id of ["about", "editorial-approach", "contact", "privacy", "cookie-policy", "terms"]) {
      assert(routeRegistry.getRouteDefinition(id).releaseReady === true, `${id} should be releaseReady: true`);
      const src = fs.readFileSync(path.join(ROOT, "src/app", id, "page.tsx"), "utf8");
      for (const banned of ["Setup Required Before Launch", "you@example.com", "Pending Owner Details", "Legal Review Required", "Draft ·"]) {
        assert(!src.includes(banned), `${id}/page.tsx contains placeholder text: "${banned}"`);
      }
    }
  });

  // 7. Analytics privacy, disabled default, and deduplication
  check("analytics disabled by default and deduplicates when enabled", () => {
    analytics.resetAnalyticsStateForTests();
    const prevEnv = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
    const received = [];
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = "false";
    analytics.registerAnalyticsAdapter((event, payload) => received.push({ event, payload }));
    assert(analytics.trackEvent("roll_request", { surface: "hero", hasFilters: false }, { now: 1000 }) === false, "should block when disabled");
    assert(received.length === 0, "should not emit when disabled");

    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = "true";
    analytics.setAnalyticsConsent(true);
    assert(analytics.trackEvent("search_complete", { queryLength: 6, resultCount: 1, hasMatches: true }, { now: 2000 }) === true, "should emit when enabled + consented");
    assert(analytics.trackEvent("search_complete", { queryLength: 6, resultCount: 1, hasMatches: true }, { now: 2200 }) === false, "should dedupe within 1500ms");
    assert(analytics.trackEvent("search_complete", { queryLength: 6, resultCount: 1, hasMatches: true }, { now: 4000 }) === true, "should emit after window");

    // Distinct deliberate rolls within 1500ms MUST NOT be suppressed when given per-roll dedupeKeys
    assert(
      analytics.trackEvent("roll_request", { surface: "hero", hasFilters: false }, { now: 5000, dedupeKey: "roll_request:hero:1" }) === true,
      "first deliberate roll should emit",
    );
    assert(
      analytics.trackEvent("roll_request", { surface: "hero", hasFilters: false }, { now: 5200, dedupeKey: "roll_request:hero:2" }) === true,
      "second rapid deliberate roll with distinct dedupeKey must NOT be suppressed",
    );
    assert(
      analytics.trackEvent("roll_request", { surface: "hero", hasFilters: false }, { now: 5250, dedupeKey: "roll_request:hero:2" }) === false,
      "accidental duplicate fire with identical dedupeKey should still be suppressed",
    );

    // Ensure all 14 event types are wired across src/components
    const requiredImports = [
      "src/components/home/home-hero.tsx",
      "src/components/generator/expanded-generator.tsx",
      "src/components/home/category-explorer.tsx",
      "src/components/drawings/drawing-dialog-provider.tsx",
      "src/components/home/see-how-it-starts.tsx",
      "src/components/search/search-dialog.tsx",
      "src/components/drawings/saved-drawings-provider.tsx",
      "src/components/home/five-minute-challenge.tsx",
      "src/components/home/drawing-guides-section.tsx",
    ];
    for (const rel of requiredImports) {
      const src = fs.readFileSync(path.join(ROOT, rel), "utf8");
      assert(src.includes('from "@/lib/analytics"'), `${rel} missing analytics import`);
    }

    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = prevEnv;
    analytics.resetAnalyticsStateForTests();
  });

  // 8. Live HTTP route matrix derived directly from ROUTE_REGISTRY
  if (BASE_URL) {
    const isPreviewRun = TEST_CONTENT_MODE === "preview";
    const seenTitles = new Set();
    const seenDescriptions = new Set();

    const extractDirective = (metaName, headHtml) => {
      const m = headHtml.match(new RegExp(`<meta name="${metaName}" content="([^"]+)"`, "i"));
      return m ? m[1].toLowerCase() : "";
    };

    const hasNoindex = (val) => /\bnoindex\b/.test(val);
    const hasIndex = (val) => /(^|[,\s])index([,\s]|$)/.test(val);

    for (const route of routeRegistry.ROUTE_REGISTRY) {
      await checkAsync(`HTTP 200 + SEO matrix ${route.path} (${TEST_CONTENT_MODE})`, async () => {
        const res = await fetch(`${BASE_URL}${route.path}`);
        assert(res.status === 200, `expected 200, got ${res.status}`);
        const xRobots = (res.headers.get("x-robots-tag") || "").toLowerCase();
        const html = await res.text();
        const head = html.split("</head>")[0];
        const h1Count = (html.match(/<h1\b/g) || []).length;
        assert(h1Count === 1, `expected 1 <h1>, got ${h1Count}`);
        const title = head.match(/<title>(.*?)<\/title>/)?.[1];
        const desc = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
        const robots = extractDirective("robots", head);
        const googlebot = extractDirective("googlebot", head);
        const canonical = head.match(/<link rel="canonical" href="([^"]+)"/)?.[1] || "";

        assert(title && !seenTitles.has(title), `duplicate or missing title: ${title}`);
        assert(desc && !seenDescriptions.has(desc), `duplicate or missing description: ${desc}`);
        seenTitles.add(title);
        seenDescriptions.add(desc);

        const expectedCanonical = routeRegistry.getCanonicalUrl(route);
        assert(canonical === expectedCanonical, `canonical mismatch: expected ${expectedCanonical}, got ${canonical}`);

        const expectedIndexable = routeRegistry.isRouteIndexable(route, TEST_CONTENT_MODE);
        if (isPreviewRun) {
          assert(hasNoindex(xRobots), `preview X-Robots-Tag must include noindex, got "${xRobots}"`);
          assert(hasNoindex(robots) && !hasIndex(robots), `conflicting preview robots meta: "${robots}"`);
          assert(hasNoindex(googlebot) && !hasIndex(googlebot), `conflicting preview googlebot meta: "${googlebot}"`);
        } else if (expectedIndexable) {
          assert(!hasNoindex(xRobots), `public indexable route must not emit X-Robots-Tag noindex: "${xRobots}"`);
          assert(hasIndex(robots) && !hasNoindex(robots), `expected indexable robots meta, got "${robots}"`);
          assert(hasIndex(googlebot) && !hasNoindex(googlebot), `expected indexable googlebot meta, got "${googlebot}"`);
        } else {
          assert(hasNoindex(robots) && !hasIndex(robots), `expected noindex robots meta, got "${robots}"`);
          assert(hasNoindex(googlebot) && !hasIndex(googlebot), `expected noindex googlebot meta, got "${googlebot}"`);
        }
      });
    }

    await checkAsync(`query param cannot enable preview (${TEST_CONTENT_MODE})`, async () => {
      const res = await fetch(`${BASE_URL}/?preview=true&mode=preview&draft=1`);
      assert(res.status === 200, `expected 200, got ${res.status}`);
      if (!isPreviewRun && drawings.getPublishedDrawings().length === 0) {
        const html = await res.text();
        assert(
          !html.includes("Sleepy Tabby Cat") && !html.includes("Smiling Strawberry"),
          "URL query parameter leaked draft drawings in public mode",
        );
      }
    });

    await checkAsync("custom 404 returns HTTP 404", async () => {
      const res = await fetch(`${BASE_URL}/this-route-does-not-exist`);
      assert(res.status === 404, `expected 404, got ${res.status}`);
    });

    await checkAsync(`robots.txt valid (${TEST_CONTENT_MODE})`, async () => {
      const res = await fetch(`${BASE_URL}/robots.txt`);
      assert(res.status === 200, `expected 200, got ${res.status}`);
      const text = await res.text();
      if (isPreviewRun) {
        assert(text.includes("Allow: /"), "preview robots.txt must allow crawling so noindex is observable");
        assert(!text.includes("Disallow: /"), "preview robots.txt must NOT block crawlers from seeing noindex");
        assert(!/^Sitemap:/m.test(text), "preview robots.txt must omit production sitemap submission");
      } else {
        assert(text.includes(`Sitemap: ${routeRegistry.SITE_ORIGIN}/sitemap.xml`), "missing sitemap directive");
      }
    });

    await checkAsync(`sitemap.xml matches route registry exactly (${TEST_CONTENT_MODE})`, async () => {
      const res = await fetch(`${BASE_URL}/sitemap.xml`);
      assert(res.status === 200, `expected 200, got ${res.status}`);
      const xml = await res.text();
      const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
      const expectedLocs = routeRegistry
        .getSitemapRoutes(TEST_CONTENT_MODE)
        .map((r) => routeRegistry.getCanonicalUrl(r));
      assert(locs.length === expectedLocs.length, `sitemap count mismatch: expected ${expectedLocs.length}, got ${locs.length}`);
      for (const expectedUrl of expectedLocs) {
        assert(locs.includes(expectedUrl), `sitemap missing ${expectedUrl}`);
      }
      for (const loc of locs) {
        assert(!/\/(search|saved|filter|dialog|result)\b/.test(loc), `forbidden state in sitemap: ${loc}`);
      }
    });

    if (!isPreviewRun) {
      await checkAsync("public sitemap HTML, metadata, labels, and JSON-LD contain zero production notes", async () => {
        const prohibitedPatterns = [
          { name: "artwork pending", re: /artwork\s+pending/i },
          { name: "final webp/image pending", re: /final\s+(?:webp|image|artwork)\s+pending/i },
          { name: "registered step reference", re: /registered\s+step\s+reference/i },
          { name: "coming soon", re: /coming\s+soon/i },
          { name: "TODO/FIXME marker", re: /\b(?:TODO|FIXME)\b/ },
          { name: "awaiting review", re: /awaiting\s+(?:editorial\s+)?review/i },
          { name: "pending editorial review", re: /pending\s+(?:editorial\s+)?review/i },
          { name: "image generation pending", re: /image\s+generation\s+pending/i },
          { name: "pending owner", re: /pending\s+owner/i },
          { name: "draft mini lesson", re: /draft\s+mini\s+lesson/i },
          { name: "not yet published", re: /not\s+yet\s+published/i },
          { name: "lorem ipsum", re: /lorem\s+ipsum/i },
          { name: "placeholder email", re: /you@example\.com/i },
          { name: "unresolved template", re: /\{\{[^}]+\}\}/ },
          { name: "object coercion bug", re: /\[object\s+[A-Z]/ },
        ];
        const filenameInCopyRe = /\.(?:webp|png|jpe?g|avif|svg)\b/i;

        const decodeEntities = (input) =>
          input
            .replace(/&nbsp;/gi, " ")
            .replace(/&amp;/gi, "&")
            .replace(/&lt;/gi, "<")
            .replace(/&gt;/gi, ">")
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'");

        const collectJsonStrings = (val, out, keyName = "") => {
          if (typeof val === "string") {
            out.push({ key: keyName, text: val });
          } else if (Array.isArray(val)) {
            for (const item of val) collectJsonStrings(item, out, keyName);
          } else if (val && typeof val === "object") {
            for (const [k, v] of Object.entries(val)) collectJsonStrings(v, out, k);
          }
        };

        const sitemapRes = await fetch(`${BASE_URL}/sitemap.xml`);
        assert(sitemapRes.status === 200, `expected 200 for /sitemap.xml, got ${sitemapRes.status}`);
        const xml = await sitemapRes.text();
        const locs = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]);
        assert(locs.length > 0, "sitemap must contain at least 1 URL");

        const findings = [];
        for (const loc of locs) {
          const urlPath = new URL(loc).pathname;
          const res = await fetch(`${BASE_URL}${urlPath}`);
          assert(res.status === 200, `sitemap URL ${urlPath} returned HTTP ${res.status}`);
          const html = await res.text();

          const surfaces = [];
          const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
          if (titleMatch) surfaces.push({ surface: "title", text: decodeEntities(titleMatch[1]) });

          for (const m of html.matchAll(/<meta\b[^>]*\b(?:name|property)="(?:description|og:[^"]+|twitter:[^"]+)"[^>]*\bcontent="([^"]*)"/gi)) {
            surfaces.push({ surface: "meta", text: decodeEntities(m[1]) });
          }
          for (const m of html.matchAll(/\b(?:alt|aria-label|title)="([^"]*)"/gi)) {
            const val = decodeEntities(m[1]);
            surfaces.push({ surface: "attr", text: val });
            if (filenameInCopyRe.test(val)) {
              findings.push(`${urlPath} [attr filename]: "${val.slice(0, 90)}"`);
            }
          }
          for (const m of html.matchAll(/<figcaption\b[^>]*>([\s\S]*?)<\/figcaption>/gi)) {
            const text = decodeEntities(m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim());
            surfaces.push({ surface: "figcaption", text });
            if (filenameInCopyRe.test(text)) {
              findings.push(`${urlPath} [figcaption filename]: "${text.slice(0, 90)}"`);
            }
          }
          for (const m of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
            try {
              const parsed = JSON.parse(m[1]);
              const jsonStrings = [];
              collectJsonStrings(parsed, jsonStrings);
              for (const item of jsonStrings) {
                surfaces.push({ surface: `json-ld:${item.key}`, text: item.text });
              }
            } catch (err) {
              findings.push(`${urlPath} [json-ld parse error]: ${err.message}`);
            }
          }

          const visibleBody = decodeEntities(
            html
              .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
              .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
              .replace(/<!--[\s\S]*?-->/g, " ")
              .replace(/<[^>]+>/g, " ")
              .replace(/\s+/g, " ")
              .trim(),
          );
          surfaces.push({ surface: "body", text: visibleBody });

          for (const { surface, text } of surfaces) {
            for (const pat of prohibitedPatterns) {
              const match = text.match(pat.re);
              if (match) {
                const start = Math.max(0, (match.index || 0) - 25);
                const snippet = text.slice(start, (match.index || 0) + match[0].length + 25).trim();
                findings.push(`${urlPath} [${surface} / ${pat.name}]: "...${snippet}..."`);
              }
            }
          }
        }

        assert(findings.length === 0, `found ${findings.length} production-note leak(s):\n    ${findings.join("\n    ")}`);
      });
    }

    if (isPreviewRun) {
      await checkAsync("preview homepage restores complete 9-drawing demo experience with noindex", async () => {
        const res = await fetch(`${BASE_URL}/`);
        const html = await res.text();
        assert(!html.includes("No published drawings are available right now."), "preview homepage must NOT show empty-state message");
        const visiblePreview = drawings.getVisibleDrawings("preview");
        assert(visiblePreview.length >= 9, `expected >= 9 preview drawings, got ${visiblePreview.length}`);
        for (const heading of snapshot.homeSectionHeadings) {
          assert(html.includes(heading), `missing preview heading: ${heading}`);
        }
        assert(html.includes("Sleepy Tabby Cat"), "missing Sleepy Tabby Cat on preview home");
        assert(html.includes("Roll a Drawing"), "missing Roll a Drawing CTA on preview home");
        assert(html.includes("Surprise Me"), "missing Surprise Me control on preview home");
        assert(html.includes("Browse Ideas"), "missing Browse Ideas link on preview home");
        for (const cat of ["Animals", "Objects", "Nature", "Food", "Space", "Fantasy"]) {
          assert(html.includes(cat), `missing category ${cat} on preview home`);
        }
        assert(/<img\b/i.test(html), "preview homepage must render server-side illustration <img>");
        // Verify all 9 expected drawing IDs resolve cleanly via the cached detail endpoint
        const requiredIds = [
          "sleepy-tabby-cat",
          "smiling-strawberry",
          "ringed-planet",
          "pocket-dragon",
          "spotted-mushroom",
          "daisy-teacup",
          "short-yellow-pencil",
          "happy-ghost",
          "paper-airplane",
        ];
        for (const id of requiredIds) {
          const apiRes = await fetch(`${BASE_URL}/api/drawings/${id}`);
          assert(apiRes.status === 200, `expected 200 for /api/drawings/${id}, got ${apiRes.status}`);
          const detail = await apiRes.json();
          assert(detail.id === id && detail.image?.src, `invalid payload for ${id}`);
        }
      });
    } else if (REQUIRE_PUBLIC_CONTENT) {
      await checkAsync("strict public release readiness requires published drawings and live homepage", async () => {
        const pubDrawings = drawings.getPublishedDrawings();
        assert(pubDrawings.length > 0, `Public release FAILED: ${pubDrawings.length} published drawings exist (at least 1 required).`);
        const res = await fetch(`${BASE_URL}/`);
        const html = await res.text();
        assert(!html.includes("No published drawings are available right now."), "public release must not display empty inventory message");
        assert(html.includes("Roll a Drawing"), "public release missing Roll a Drawing control");
        assert(html.includes("Explore by Subject") || html.includes("Easy Things to Draw"), "public release missing drawing gallery");
        const imgSrcs = [...html.matchAll(/src="([^"]*(?:\/images\/|%2Fimages%2F)[^"]+)"/gi)].map((m) =>
          m[1].replace(/&amp;/g, "&"),
        );
        assert(imgSrcs.length > 0, "public release missing hero/gallery illustration URLs");
        for (const src of imgSrcs.slice(0, 6)) {
          const imgRes = await fetch(src.startsWith("http") ? src : `${BASE_URL}${src}`);
          assert(imgRes.status === 200, `broken public illustration URL ${src}: HTTP ${imgRes.status}`);
        }
        const draftIds = drawings.getAllDrawings().filter((d) => d.status !== "published").map((d) => d.id);
        for (const id of draftIds) {
          assert(!html.includes(`/images/drawings/${id}`), `draft drawing leaked in public HTML: ${id}`);
        }
      });
    } else if (drawings.getPublishedDrawings().length === 0) {
      await checkAsync("public empty-state edge case renders honestly without drafts or unfinished links", async () => {
        const res = await fetch(`${BASE_URL}/`);
        const html = await res.text();
        assert(
          html.includes("No published drawings are available right now."),
          "missing honest empty state on public home",
        );
        for (const route of routeRegistry.ROUTE_REGISTRY) {
          if (!route.releaseReady) {
            assert(
              !html.includes(`href="${route.path}"`),
              `unfinished route ${route.path} leaked as a link on public homepage`,
            );
          }
        }
      });
    }
  }

  if (failures.length > 0) {
    console.error(`Production readiness tests FAILED (${failures.length} failure(s)):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log(
    `Production readiness tests passed (${passed} checks${BASE_URL ? ` including live HTTP matrix [${TEST_CONTENT_MODE}]` : ", unit/fixture mode"}).`,
  );
}

main();
