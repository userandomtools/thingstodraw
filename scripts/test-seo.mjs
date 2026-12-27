import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.TEST_BASE_URL || "http://127.0.0.1:3005").replace(/\/+$/, "");
const MODE = (process.env.TEST_CONTENT_MODE || "preview").trim().toLowerCase();
const REQUIRE_PUBLIC_CONTENT = process.env.TEST_REQUIRE_PUBLIC_CONTENT === "1";

const ORIGIN = "https://thingstodrawtoday.com";
const ROUTES = [
  { path: "/", releaseReady: true },
  { path: "/random-things-to-draw", releaseReady: true },
  { path: "/drawing-prompt-generator", releaseReady: false },
  { path: "/easy-things-to-draw", releaseReady: false },
  { path: "/cute-things-to-draw", releaseReady: false },
  { path: "/things-to-draw-when-bored", releaseReady: false },
  { path: "/cool-things-to-draw", releaseReady: false },
  { path: "/fun-things-to-draw", releaseReady: false },
  { path: "/how-to-draw-cute-things", releaseReady: false },
  { path: "/guides/how-to-draw-a-moon", releaseReady: false },
  { path: "/guides/how-to-draw-a-star", releaseReady: false },
  { path: "/guides/drawing-with-shapes", releaseReady: false },
  { path: "/pencil-drawing-ideas", releaseReady: false },
  { path: "/hard-things-to-draw", releaseReady: false },
  { path: "/objects-to-draw", releaseReady: false },
  { path: "/animals-to-draw", releaseReady: false },
  { path: "/nature-drawing-ideas", releaseReady: false },
  { path: "/space-drawing-ideas", releaseReady: false },
  { path: "/food-drawing-ideas", releaseReady: false },
  { path: "/fantasy-drawing-ideas", releaseReady: false },
  { path: "/about", releaseReady: false },
  { path: "/editorial-approach", releaseReady: false },
  { path: "/contact", releaseReady: false },
  { path: "/privacy", releaseReady: false },
  { path: "/cookie-policy", releaseReady: false },
  { path: "/terms", releaseReady: false },
];
const ALL_PATHS = new Set(ROUTES.map((r) => r.path));
const BANNED_SCHEMA_KEYS = [
  "SearchAction",
  "FAQPage",
  "HowTo",
  "AggregateRating",
  "Review",
  "Offer",
  "datePublished",
  "dateModified",
  "author",
  "license",
];

function decode(s) {
  return (s || "")
    .replace(/&amp;/g, "&")
    .replace(/&apos;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&ndash;/g, "–")
    .replace(/\s+/g, " ")
    .trim();
}

function getAllMeta(html, attr, key) {
  const re = new RegExp(
    `<meta[^>]+(?:${attr}=["']${key}["'][^>]+content=["']([^"']*)["']|content=["']([^"']*)["'][^>]+${attr}=["']${key}["'])`,
    "gi",
  );
  return [...html.matchAll(re)].map((m) => decode(m[1] ?? m[2] ?? ""));
}

async function main() {
  const failures = [];
  let checks = 0;
  const pass = (ok, msg) => {
    checks += 1;
    if (!ok) failures.push(msg);
  };

  // 1. Validate local JSON data inventory alignment
  const drawingsDir = path.join(process.cwd(), "src/data/drawings");
  let publishedCount = 0;
  for (const file of fs.readdirSync(drawingsDir).filter((f) => f.endsWith(".json"))) {
    const list = JSON.parse(fs.readFileSync(path.join(drawingsDir, file), "utf8"));
    for (const d of list) if (d.status === "published") publishedCount += 1;
  }
  if (REQUIRE_PUBLIC_CONTENT) {
    pass(
      publishedCount > 0,
      `Public release requires >=1 published drawing, found ${publishedCount}.`,
    );
  }

  // 2. robots.txt + sitemap.xml checks
  const robotsTxt = await (await fetch(`${BASE}/robots.txt`)).text();
  pass(/Allow:\s*\//i.test(robotsTxt), "robots.txt must Allow: /");
  if (MODE === "preview") {
    pass(!/Sitemap:/i.test(robotsTxt), "preview robots.txt must omit Sitemap directive");
  } else {
    pass(
      robotsTxt.includes(`Sitemap: ${ORIGIN}/sitemap.xml`),
      "public robots.txt must reference production sitemap.xml",
    );
  }

  const sitemapXml = await (await fetch(`${BASE}/sitemap.xml`)).text();
  const sitemapUrls = [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  if (MODE === "preview") {
    pass(sitemapUrls.length === 0, `preview sitemap.xml must be empty, got ${sitemapUrls.length}`);
  } else {
    const expected = ROUTES.filter((r) => r.releaseReady).map((r) =>
      r.path === "/" ? ORIGIN : `${ORIGIN}${r.path}`,
    );
    pass(
      JSON.stringify([...sitemapUrls].sort()) === JSON.stringify([...expected].sort()),
      `public sitemap mismatch: got ${JSON.stringify(sitemapUrls)} expected ${JSON.stringify(expected)}`,
    );
  }

  // 3. 404 check
  const notFound = await fetch(`${BASE}/seo-nonexistent-check-404`);
  pass(notFound.status === 404, `Expected 404 for unknown route, got ${notFound.status}`);

  // 4. Per-route HTML checks across all 25 routes
  const seenTitles = new Map();
  const seenDescs = new Map();
  const seenCanonicals = new Map();
  const uniqueImgSrcs = new Set();

  for (const route of ROUTES) {
    const res = await fetch(`${BASE}${route.path}`, { redirect: "manual" });
    pass(res.status === 200, `${route.path}: expected HTTP 200, got ${res.status}`);
    const html = await res.text();

    const expectedCanon = route.path === "/" ? ORIGIN : `${ORIGIN}${route.path}`;
    const title = decode(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
    const descs = getAllMeta(html, "name", "description");
    const keywords = getAllMeta(html, "name", "keywords");
    const robots = getAllMeta(html, "name", "robots");
    const canonicals = [...html.matchAll(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']*)["']/gi)].map(
      (m) => m[1],
    );
    const ogTitle = getAllMeta(html, "property", "og:title")[0] || "";
    const ogDesc = getAllMeta(html, "property", "og:description")[0] || "";
    const ogUrl = getAllMeta(html, "property", "og:url")[0] || "";
    const ogImage = getAllMeta(html, "property", "og:image")[0] || "";
    const twCard = getAllMeta(html, "name", "twitter:card")[0] || "";
    const twTitle = getAllMeta(html, "name", "twitter:title")[0] || "";
    const twDesc = getAllMeta(html, "name", "twitter:description")[0] || "";
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)];
    const xRobots = res.headers.get("x-robots-tag") || "";

    pass(Boolean(title), `${route.path}: missing <title>`);
    pass(descs.length === 1 && Boolean(descs[0]), `${route.path}: expected 1 non-empty description`);
    pass(keywords.length === 0, `${route.path}: unexpected <meta name="keywords">`);
    pass(canonicals.length === 1 && canonicals[0] === expectedCanon, `${route.path}: bad canonical ${canonicals}`);
    pass(h1s.length === 1, `${route.path}: expected exactly 1 <h1>, got ${h1s.length}`);
    pass(ogTitle === title && ogDesc === descs[0] && ogUrl === expectedCanon, `${route.path}: OG tag mismatch`);
    pass(ogImage.startsWith(`${ORIGIN}/`), `${route.path}: bad og:image origin "${ogImage}"`);
    pass(twCard === "summary_large_image" && twTitle === title && twDesc === descs[0], `${route.path}: Twitter mismatch`);

    if (MODE === "preview") {
      pass(robots[0] === "noindex, nofollow", `${route.path}: preview robots must be noindex, nofollow`);
      pass(xRobots === "noindex, nofollow", `${route.path}: preview X-Robots-Tag must be noindex, nofollow`);
    } else if (route.releaseReady) {
      pass(robots[0] === "index, follow", `${route.path}: public releaseReady robots must be index, follow`);
    } else {
      pass(robots[0] === "noindex, follow", `${route.path}: public unreleased robots must be noindex, follow`);
    }

    // JSON-LD @graph check
    const scripts = [...html.matchAll(/<script[^>]+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    pass(scripts.length === 1, `${route.path}: expected 1 JSON-LD script, got ${scripts.length}`);
    if (scripts.length === 1) {
      try {
        const data = JSON.parse(scripts[0][1]);
        const raw = JSON.stringify(data);
        pass(data["@context"] === "https://schema.org" && Array.isArray(data["@graph"]), `${route.path}: invalid JSON-LD graph`);
        for (const banned of BANNED_SCHEMA_KEYS) {
          pass(!raw.includes(`"${banned}"`), `${route.path}: banned schema key "${banned}"`);
        }
        const ids = new Set();
        for (const node of data["@graph"] || []) {
          pass(Boolean(node["@id"]) && !ids.has(node["@id"]), `${route.path}: missing/duplicate @id ${node["@id"]}`);
          ids.add(node["@id"]);
        }
      } catch (err) {
        pass(false, `${route.path}: invalid JSON-LD syntax (${err.message})`);
      }
    }

    // Images & links inside <main>
    const mainHtml = html.match(/<main[\s\S]*?<\/main>/i)?.[0] || "";
    for (const m of mainHtml.matchAll(/<img\b([^>]*)>/gi)) {
      const attrs = m[1];
      const alt = attrs.match(/\balt=["']([^"']*)["']/i)?.[1];
      const src = attrs.match(/\bsrc=["']([^"']*)["']/i)?.[1];
      pass(typeof alt === "string" && alt.trim().length > 0, `${route.path}: missing/empty alt on ${src}`);
      if (src && !src.startsWith("/_next/image") && src.startsWith("/")) uniqueImgSrcs.add(src);
    }
    for (const m of mainHtml.matchAll(/<a\b[^>]*href=["'](\/[^"'#?]*)[^"']*["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const target = m[1] === "/" ? "/" : m[1].replace(/\/+$/, "");
      pass(ALL_PATHS.has(target), `${route.path}: broken internal link "${target}"`);
      const label = m[2].replace(/<[^>]+>/g, " ").trim();
      pass(Boolean(label) || /aria-label=/i.test(m[0]), `${route.path}: empty anchor to "${target}"`);
    }

    if (MODE === "public") {
      pass(!/\bstaging\//i.test(html), `${route.path}: leaked staging path in public HTML`);
      pass(!/\blorem ipsum\b/i.test(mainHtml), `${route.path}: placeholder copy found`);
    }

    seenTitles.set(title, [...(seenTitles.get(title) || []), route.path]);
    seenDescs.set(descs[0], [...(seenDescs.get(descs[0]) || []), route.path]);
    seenCanonicals.set(canonicalUrlOrEmpty(canonicals[0]), [...(seenCanonicals.get(canonicalUrlOrEmpty(canonicals[0])) || []), route.path]);
  }

  for (const [t, list] of seenTitles) pass(list.length === 1, `Duplicate title "${t}": ${list.join(", ")}`);
  for (const [, list] of seenDescs) pass(list.length === 1, `Duplicate description: ${list.join(", ")}`);
  for (const [c, list] of seenCanonicals) pass(list.length === 1, `Duplicate canonical "${c}": ${list.join(", ")}`);

  // Verify OG image asset & any unproxied image assets return 200
  uniqueImgSrcs.add("/images/branding/og-image.png");
  for (const src of uniqueImgSrcs) {
    const r = await fetch(`${BASE}${src}`);
    pass(r.status === 200, `Asset ${src} returned HTTP ${r.status}`);
  }

  if (failures.length > 0) {
    console.error(`SEO test suite FAILED (${failures.length} failure(s) across ${checks} checks [${MODE}]):`);
    for (const f of failures) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`SEO test suite passed (${checks} checks across ${ROUTES.length} routes [${MODE}]).`);
}

function canonicalUrlOrEmpty(v) {
  return v || "";
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
