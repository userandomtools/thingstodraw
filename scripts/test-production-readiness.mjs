import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const BASE_URL = process.env.TEST_BASE_URL || null;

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

async function main() {
  const load = createTsLoader();
  const drawings = load(path.join(ROOT, "src/lib/drawings.ts"));
  const categories = load(path.join(ROOT, "src/lib/categories.ts"));
  const collections = load(path.join(ROOT, "src/lib/collections.ts"));
  const generator = load(path.join(ROOT, "src/lib/generator.ts"));
  const search = load(path.join(ROOT, "src/lib/search.ts"));
  const saved = load(path.join(ROOT, "src/lib/saved-drawings.ts"));
  const analytics = load(path.join(ROOT, "src/lib/analytics.ts"));
  const db = load(path.join(ROOT, "src/lib/validate-database.ts"));

  // 1. Database integrity & invalid ID handling
  check("database integrity valid", () => {
    const report = db.validateDatabaseIntegrity();
    assert(report.valid, report.errors.join("; "));
  });

  check("invalid drawing ID returns undefined", () => {
    assert(drawings.getDrawingById("does-not-exist") === undefined, "expected undefined");
    assert(drawings.getDrawingBySlug("does-not-exist") === undefined, "expected undefined");
  });

  // 2. Production draft gating on public getters
  check("production blocks drafts in filterDrawings", () => {
    const prev = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      assert(drawings.filterDrawings({ includeDrafts: true }).length === 0, "expected 0 drafts in prod");
      assert(collections.getIndexableCollections().length === 0, "expected 0 indexable collections");
    } finally {
      process.env.NODE_ENV = prev;
    }
  });

  // 3. Generator & filters
  const seedCards = drawings.getHomepageSeedDrawings().map(drawings.toPublicDrawingCard);
  const seedDetails = drawings.getHomepageSeedDrawings().map(drawings.toPublicDrawingDetail);
  const allCategories = categories.getEnabledCategories();

  check("generator covers full pool without immediate repeat", () => {
    let seed = 7;
    const rng = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };
    let st = generator.createInitialGeneratorState("sleepy-tabby-cat");
    const seen = new Set([st.currentId]);
    for (let i = 0; i < seedCards.length - 1; i += 1) {
      const prev = st.currentId;
      st = generator.rollNextDrawing(st, seedCards, generator.EMPTY_GENERATOR_FILTERS, rng);
      assert(st.currentId !== prev, "repeated immediately");
      seen.add(st.currentId);
    }
    assert(seen.size === seedCards.length, `expected ${seedCards.length}, got ${seen.size}`);
  });

  check("generator AND filter + reset + history cap", () => {
    const match = generator.filterGeneratorDrawings(seedCards, {
      category: "objects",
      difficulty: "easy",
      style: "line-art",
      mood: null,
      maxMinutes: 5,
    });
    assert(match.length === 1 && match[0].id === "paper-airplane", "unexpected match");
    assert(generator.filterGeneratorDrawings(seedCards, generator.EMPTY_GENERATOR_FILTERS).length === 9, "reset failed");
    let st = generator.createInitialGeneratorState("sleepy-tabby-cat");
    for (let i = 0; i < 14; i += 1) {
      st = generator.rollNextDrawing(st, seedCards, generator.EMPTY_GENERATOR_FILTERS, () => 0.1);
    }
    assert(st.history.length === 10, `expected history cap 10, got ${st.history.length}`);
  });

  check("related drawings resolve cleanly", () => {
    const cat = drawings.getDrawingById("sleepy-tabby-cat", { includeDrafts: true });
    assert(cat && cat.relatedDrawingIds.length === 3, "expected 3 related IDs on cat");
    for (const rid of cat.relatedDrawingIds) {
      assert(seedDetails.some((d) => d.id === rid), `missing related ${rid}`);
    }
  });

  // 4. Search relevance & empty states
  check("search prioritizes title, handles aliases, case, and zero matches", () => {
    assert(search.searchDrawings(seedDetails, allCategories, "  sleepy tabby cat ")[0].id === "sleepy-tabby-cat", "title");
    assert(search.searchDrawings(seedDetails, allCategories, "glider")[0].id === "paper-airplane", "alias");
    assert(search.searchDrawings(seedDetails, allCategories, "FOOD")[0].id === "smiling-strawberry", "category");
    assert(search.searchDrawings(seedDetails, allCategories, "nope-xyz").length === 0, "zero results");
  });

  // 5. Saved drawings SSR-safe fallback
  check("saved drawings SSR read is safe and empty", () => {
    const res = saved.readSavedDrawingIds();
    assert(Array.isArray(res.ids) && res.ids.length === 0, "expected empty array on SSR");
  });

  // 6. Public DTO strips internal editorial metadata & unverified times
  check("public DTO hides editorial metadata and unverified times", () => {
    const detail = seedDetails[0];
    assert(!("review" in detail) && !("status" in detail) && !("assetSource" in detail), "leaked internal fields");
    assert(detail.verifiedMinutes === null, "expected null verifiedMinutes for draft");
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
    process.env.NEXT_PUBLIC_ANALYTICS_ENABLED = prevEnv;
    analytics.resetAnalyticsStateForTests();
  });

  // 8. Live HTTP route matrix (optional, when TEST_BASE_URL is set)
  if (BASE_URL) {
    const expectedIndexable = ["/", "/random-things-to-draw"];
    const expectedNoindex = [
      "/easy-things-to-draw",
      "/cute-things-to-draw",
      "/things-to-draw-when-bored",
      "/how-to-draw-cute-things",
      "/cool-things-to-draw",
      "/fun-things-to-draw",
      "/about",
      "/editorial-approach",
      "/contact",
      "/privacy",
      "/terms",
    ];
    const seenTitles = new Set();
    const seenDescriptions = new Set();

    for (const route of [...expectedIndexable, ...expectedNoindex]) {
      await checkAsync(`HTTP 200 + SEO ${route}`, async () => {
        const res = await fetch(`${BASE_URL}${route}`);
        assert(res.status === 200, `expected 200, got ${res.status}`);
        const html = await res.text();
        const head = html.split("</head>")[0];
        const h1Count = (html.match(/<h1\b/g) || []).length;
        assert(h1Count === 1, `expected 1 <h1>, got ${h1Count}`);
        const title = head.match(/<title>(.*?)<\/title>/)?.[1];
        const desc = head.match(/<meta name="description" content="([^"]+)"/)?.[1];
        const robots = head.match(/<meta name="robots" content="([^"]+)"/)?.[1] || "";
        assert(title && !seenTitles.has(title), `duplicate or missing title: ${title}`);
        assert(desc && !seenDescriptions.has(desc), `duplicate or missing description: ${desc}`);
        seenTitles.add(title);
        seenDescriptions.add(desc);
        assert(/<link rel="canonical"/.test(head), "missing canonical");
        if (expectedIndexable.includes(route)) {
          assert(robots.includes("index") && !robots.includes("noindex"), `expected indexable, got ${robots}`);
        } else {
          assert(robots.includes("noindex"), `expected noindex, got ${robots}`);
        }
      });
    }

    await checkAsync("custom 404 returns HTTP 404", async () => {
      const res = await fetch(`${BASE_URL}/this-route-does-not-exist`);
      assert(res.status === 404, `expected 404, got ${res.status}`);
    });

    await checkAsync("robots.txt valid", async () => {
      const res = await fetch(`${BASE_URL}/robots.txt`);
      assert(res.status === 200, `expected 200, got ${res.status}`);
      const text = await res.text();
      assert(text.includes("Sitemap: https://thingstodrawtoday.com/sitemap.xml"), "missing sitemap directive");
    });

    await checkAsync("sitemap.xml contains strictly indexable routes", async () => {
      const res = await fetch(`${BASE_URL}/sitemap.xml`);
      assert(res.status === 200, `expected 200, got ${res.status}`);
      const xml = await res.text();
      assert(xml.includes("https://thingstodrawtoday.com/random-things-to-draw"), "missing random page");
      assert(!xml.includes("easy-things-to-draw"), "draft easy page leaked into sitemap");
      assert(!xml.includes("cute-things-to-draw"), "draft cute page leaked into sitemap");
      assert(!xml.includes("privacy"), "draft privacy page leaked into sitemap");
    });
  }

  if (failures.length > 0) {
    console.error(`Production readiness tests FAILED (${failures.length} failure(s)):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }

  console.log(
    `Production readiness tests passed (${passed} checks${BASE_URL ? " including live HTTP matrix" : ", unit/integrity mode"}).`,
  );
}

main();
