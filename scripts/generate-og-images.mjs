import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import satori from "satori";
import sharp from "sharp";
import ts from "typescript";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "public", "images", "og");
const FONTS_DIR = path.join(ROOT, "scripts", "assets", "fonts");
const WIDTH = 1200;
const HEIGHT = 630;
const SITE_DOMAIN = "thingstodrawtoday.com";

// Brand palette (matches src/styles/tokens.css)
const C = {
  paper: "#f9f7ef",
  paperMuted: "#efece2",
  surface: "#ffffff",
  ink: "#222849",
  inkSecondary: "#47536b",
  teal: "#14645d",
  tealDark: "#0f4e48",
  mint: "#d9f2e8",
  mintSoft: "#e9f7f1",
  yellow: "#ffcb59",
  yellowSoft: "#fff3d6",
  lavender: "#e6e6fe",
  lavenderSoft: "#f0f0ff",
  coral: "#ffad95",
  coralSoft: "#ffe9e2",
  slateSoft: "#edf1f7",
  border: "rgba(34, 40, 73, 0.12)",
  borderStrong: "rgba(34, 40, 73, 0.2)",
  shadow: "0 16px 34px rgba(34, 40, 73, 0.14), 0 3px 8px rgba(34, 40, 73, 0.06)",
  shadowSoft: "0 10px 24px rgba(34, 40, 73, 0.10), 0 2px 6px rgba(34, 40, 73, 0.04)",
};

const TINTS = {
  home: "linear-gradient(135deg, #f9f7ef 0%, #f9f7ef 58%, #e4f4ed 100%)",
  mint: "linear-gradient(135deg, #f9f7ef 0%, #f2faf6 52%, #d9f2e8 100%)",
  yellow: "linear-gradient(135deg, #f9f7ef 0%, #fffaf0 52%, #ffeec2 100%)",
  teal: "linear-gradient(135deg, #f9f7ef 0%, #eef8f5 52%, #cdebe2 100%)",
  coral: "linear-gradient(135deg, #f9f7ef 0%, #fff5f1 52%, #ffdcd1 100%)",
  lavender: "linear-gradient(135deg, #f9f7ef 0%, #f4f4ff 52%, #e6e6fe 100%)",
  space: "linear-gradient(135deg, #f9f7ef 0%, #eef1fc 52%, #dfe4fb 100%)",
  slate: "linear-gradient(135deg, #f9f7ef 0%, #f3f5f8 56%, #e3e8f0 100%)",
};

// Minimal hyperscript helper for Satori element trees
function h(type, styleOrProps, ...children) {
  const flatChildren = children
    .flat(Infinity)
    .filter((c) => c !== null && c !== undefined && c !== false);
  const props =
    styleOrProps && typeof styleOrProps === "object"
      ? "style" in styleOrProps || "src" in styleOrProps
        ? { ...styleOrProps }
        : { style: styleOrProps }
      : {};
  if (flatChildren.length === 1) {
    props.children = flatChildren[0];
  } else if (flatChildren.length > 1) {
    props.children = flatChildren;
  }
  return { type, props };
}

function loadRouteRegistry() {
  const filePath = path.join(ROOT, "src", "lib", "route-registry.ts");
  const code = fs.readFileSync(filePath, "utf8");
  const { outputText } = ts.transpileModule(code, {
    fileName: filePath,
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  });
  const mod = { exports: {} };
  const wrapped = vm.runInThisContext(
    `(function (exports, require, module, __filename, __dirname) { ${outputText}\n})`,
    { filename: filePath },
  );
  wrapped(mod.exports, require, mod, filePath, path.dirname(filePath));
  return mod.exports;
}

/**
 * Strictly loads ONLY published, illustration-approved drawings whose WebP
 * files exist inside `public/images/drawings/`. Draft or staged assets can
 * never enter any generated Open Graph image.
 */
function loadPublishedDrawings() {
  const drawingsDir = path.join(ROOT, "src", "data", "drawings");
  const files = fs
    .readdirSync(drawingsDir)
    .filter((f) => f.endsWith(".json"))
    .sort();
  const out = [];
  for (const file of files) {
    const records = JSON.parse(
      fs.readFileSync(path.join(drawingsDir, file), "utf8"),
    );
    for (const d of records) {
      if (d.status !== "published") continue;
      if (!d.review?.illustrationApproved) continue;
      const src = d.image?.src;
      if (typeof src !== "string" || !src.startsWith("/images/drawings/")) {
        continue;
      }
      const diskPath = path.join(ROOT, "public", src.replace(/^\/+/, ""));
      if (!fs.existsSync(diskPath)) continue;
      out.push({ ...d, _diskPath: diskPath });
    }
  }
  return out.sort(
    (a, b) =>
      (a.editorialOrder ?? 999) - (b.editorialOrder ?? 999) ||
      a.title.localeCompare(b.title),
  );
}

const dataUriCache = new Map();
async function drawingDataUri(drawing, size = 440) {
  const key = `${drawing.id}:${size}`;
  if (dataUriCache.has(key)) return dataUriCache.get(key);
  const pngBuf = await sharp(drawing._diskPath)
    .resize(size, size, {
      fit: "contain",
      background: { r: 255, g: 255, b: 255, alpha: 1 },
    })
    .png({ compressionLevel: 9 })
    .toBuffer();
  const uri = `data:image/png;base64,${pngBuf.toString("base64")}`;
  dataUriCache.set(key, uri);
  return uri;
}

function svgToDataUri(svg) {
  return `data:image/svg+xml;base64,${Buffer.from(svg, "utf8").toString("base64")}`;
}

function pickCategoryBalanced(items, limit, preferredIds = []) {
  const byId = new Map(items.map((d) => [d.id, d]));
  const seen = new Set();
  const picked = [];
  for (const id of preferredIds) {
    const found = byId.get(id);
    if (found && !seen.has(found.id)) {
      seen.add(found.id);
      picked.push(found);
      if (picked.length >= limit) return picked;
    }
  }
  const buckets = new Map();
  for (const d of items) {
    if (seen.has(d.id)) continue;
    if (!buckets.has(d.category)) buckets.set(d.category, []);
    buckets.get(d.category).push(d);
  }
  const usedCats = new Set(picked.map((d) => d.category));
  const keys = Array.from(buckets.keys()).sort();
  // First pass: prefer categories not yet represented
  for (const k of keys) {
    if (picked.length >= limit) break;
    if (usedCats.has(k)) continue;
    const item = buckets.get(k).shift();
    if (item) {
      picked.push(item);
      usedCats.add(k);
    }
  }
  // Round-robin remaining
  let progress = true;
  while (picked.length < limit && progress) {
    progress = false;
    for (const k of keys) {
      if (picked.length >= limit) break;
      const item = buckets.get(k).shift();
      if (item) {
        picked.push(item);
        progress = true;
      }
    }
  }
  return picked;
}

function filterByCollection(published, collection) {
  if (!collection) return [];
  const f = collection.filters || {};
  return published.filter((d) => {
    const explicitMember =
      Array.isArray(d.collections) && d.collections.includes(collection.id);
    let matchesFilter = true;
    if (f.difficulty && !f.difficulty.includes(d.difficulty)) {
      matchesFilter = false;
    }
    if (f.tags && !f.tags.some((t) => (d.tags || []).includes(t))) {
      matchesFilter = false;
    }
    if (f.moods && !f.moods.some((t) => (d.moods || []).includes(t))) {
      matchesFilter = false;
    }
    if (
      f.maxMinutes &&
      (!d.estimatedMinutes || d.estimatedMinutes > f.maxMinutes)
    ) {
      matchesFilter = false;
    }
    return matchesFilter || explicitMember;
  });
}

// Brand mark matching src/app/icon.svg
const LOGO_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36" fill="none">
  <rect x="2" y="2" width="32" height="32" rx="10" fill="#D9F2E8" stroke="#222849" stroke-width="2.4"/>
  <g transform="translate(18 18) rotate(-42)">
    <rect x="-9" y="-4" width="15" height="8" rx="2" fill="#FFCB59" stroke="#222849" stroke-width="2" stroke-linejoin="round"/>
    <path d="M6 -4L12 0L6 4Z" fill="#FFF3DB" stroke="#222849" stroke-width="2" stroke-linejoin="round"/>
    <path d="M9.7 -1.5L12 0L9.7 1.5Z" fill="#222849"/>
  </g>
</svg>`;

const SPARKLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40" fill="none">
  <path d="M20 2 L24 16 L38 20 L24 24 L20 38 L16 24 L2 20 L16 16 Z" fill="#FFCB59" stroke="#222849" stroke-width="2.2" stroke-linejoin="round"/>
</svg>`;

const SPARKLE_SMALL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 28 28" fill="none">
  <path d="M14 2 L16.8 11.2 L26 14 L16.8 16.8 L14 26 L11.2 16.8 L2 14 L11.2 11.2 Z" fill="#899DEC" stroke="#222849" stroke-width="1.8" stroke-linejoin="round"/>
</svg>`;

const DICE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
  <rect x="3" y="3" width="26" height="26" rx="7" fill="#FFFFFF" stroke="#222849" stroke-width="2.6"/>
  <circle cx="10.5" cy="10.5" r="2.3" fill="#222849"/>
  <circle cx="21.5" cy="10.5" r="2.3" fill="#222849"/>
  <circle cx="16" cy="16" r="2.3" fill="#14645D"/>
  <circle cx="10.5" cy="21.5" r="2.3" fill="#222849"/>
  <circle cx="21.5" cy="21.5" r="2.3" fill="#222849"/>
</svg>`;

const SWATCH_UNDERLINE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 18" fill="none">
  <path d="M4 12 C52 4, 124 4, 176 11" stroke="#FFCB59" stroke-width="6" stroke-linecap="round"/>
</svg>`;

// Branded fallback illustrations (used when a route has 0 published drawings or for editorial/policy graphics)
const FALLBACK_GRAPHICS = {
  pencil: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" fill="none">
    <rect x="28" y="36" width="304" height="288" rx="28" fill="#FFFFFF" stroke="#222849" stroke-width="4"/>
    <rect x="64" y="218" width="44" height="62" rx="8" fill="#222849"/>
    <rect x="116" y="218" width="44" height="62" rx="8" fill="#47536B"/>
    <rect x="168" y="218" width="44" height="62" rx="8" fill="#8E98AC"/>
    <rect x="220" y="218" width="44" height="62" rx="8" fill="#CFD4DE"/>
    <rect x="272" y="218" width="24" height="62" rx="8" fill="#F1EFE7" stroke="#222849" stroke-width="2.5"/>
    <g transform="translate(182 126) rotate(-26)">
      <rect x="-86" y="-22" width="136" height="44" rx="10" fill="#FFCB59" stroke="#222849" stroke-width="5"/>
      <line x1="-72" y1="-6" x2="40" y2="-6" stroke="#F3BC40" stroke-width="6"/>
      <rect x="-106" y="-22" width="28" height="44" rx="8" fill="#FFAD95" stroke="#222849" stroke-width="5"/>
      <path d="M50 -22 L98 0 L50 22 Z" fill="#FFF3DB" stroke="#222849" stroke-width="5" stroke-linejoin="round"/>
      <path d="M78 -9 L98 0 L78 9 Z" fill="#222849"/>
    </g>
    <path d="M64 178 C118 158, 178 192, 294 174" stroke="#6E788E" stroke-width="4" stroke-linecap="round" stroke-dasharray="6 8"/>
  </svg>`,
  perspective: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 360" fill="none">
    <rect x="28" y="36" width="304" height="288" rx="28" fill="#FFFFFF" stroke="#222849" stroke-width="4"/>
    <line x1="48" y1="128" x2="312" y2="128" stroke="#14645D" stroke-width="3" stroke-dasharray="8 8"/>
    <circle cx="80" cy="128" r="6" fill="#14645D"/>
    <circle cx="280" cy="128" r="6" fill="#14645D"/>
    <line x1="80" y1="128" x2="180" y2="186" stroke="#899DEC" stroke-width="2.5"/>
    <line x1="80" y1="128" x2="180" y2="278" stroke="#899DEC" stroke-width="2.5"/>
    <line x1="280" y1="128" x2="180" y2="186" stroke="#899DEC" stroke-width="2.5"/>
    <line x1="280" y1="128" x2="180" y2="278" stroke="#899DEC" stroke-width="2.5"/>
    <polygon points="180,152 246,186 180,220 114,186" fill="#D9F2E8" stroke="#222849" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="114,186 180,220 180,282 114,244" fill="#FFCB59" fill-opacity="0.72" stroke="#222849" stroke-width="4" stroke-linejoin="round"/>
    <polygon points="246,186 180,220 180,282 246,244" fill="#E6E6FE" stroke="#222849" stroke-width="4" stroke-linejoin="round"/>
  </svg>`,
  checklist: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" fill="none">
    <rect x="44" y="28" width="232" height="264" rx="28" fill="#FFFFFF" stroke="#222849" stroke-width="5"/>
    <rect x="78" y="68" width="164" height="18" rx="9" fill="#D9F2E8"/>
    <rect x="78" y="114" width="34" height="34" rx="10" fill="#14645D"/>
    <path d="M87 131 L93 137 L104 125" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="128" y="123" width="114" height="16" rx="8" fill="#222849" fill-opacity="0.16"/>
    <rect x="78" y="168" width="34" height="34" rx="10" fill="#14645D"/>
    <path d="M87 185 L93 191 L104 179" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="128" y="177" width="96" height="16" rx="8" fill="#222849" fill-opacity="0.16"/>
    <rect x="78" y="222" width="34" height="34" rx="10" fill="#FFCB59" stroke="#222849" stroke-width="3"/>
    <path d="M87 239 L93 245 L104 233" stroke="#222849" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <rect x="128" y="231" width="110" height="16" rx="8" fill="#222849" fill-opacity="0.16"/>
  </svg>`,
  shield: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" fill="none">
    <path d="M160 32 L262 72 V156 C262 222 218 266 160 288 C102 266 58 222 58 156 V72 Z" fill="#D9F2E8" stroke="#222849" stroke-width="6" stroke-linejoin="round"/>
    <path d="M160 62 L236 92 V152 C236 202 204 238 160 256 C116 238 84 202 84 152 V92 Z" fill="#FFFFFF" stroke="#222849" stroke-width="4" stroke-linejoin="round"/>
    <rect x="126" y="148" width="68" height="54" rx="12" fill="#FFCB59" stroke="#222849" stroke-width="5"/>
    <path d="M138 148 V130 C138 117 148 108 160 108 C172 108 182 117 182 130 V148" stroke="#222849" stroke-width="6" stroke-linecap="round"/>
    <circle cx="160" cy="175" r="7" fill="#222849"/>
  </svg>`,
  cookie: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" fill="none">
    <path d="M 206 58 A 112 112 0 1 0 264 134 A 34 34 0 0 1 206 58 Z" fill="#FFF3D6" stroke="#222849" stroke-width="6" stroke-linejoin="round"/>
    <circle cx="122" cy="116" r="14" fill="#14645D"/>
    <circle cx="180" cy="148" r="12" fill="#222849"/>
    <circle cx="116" cy="196" r="16" fill="#222849"/>
    <circle cx="192" cy="212" r="10" fill="#14645D"/>
    <circle cx="152" cy="170" r="8" fill="#FFAD95" stroke="#222849" stroke-width="3"/>
    <circle cx="162" cy="86" r="7" fill="#222849"/>
    <circle cx="242" cy="70" r="6" fill="#FFCB59" stroke="#222849" stroke-width="2.5"/>
    <circle cx="262" cy="98" r="4" fill="#222849"/>
  </svg>`,
  document: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 320" fill="none">
    <rect x="64" y="34" width="192" height="252" rx="26" fill="#FFFFFF" stroke="#222849" stroke-width="6"/>
    <rect x="96" y="76" width="84" height="18" rx="9" fill="#FFCB59"/>
    <rect x="96" y="116" width="128" height="13" rx="6.5" fill="#222849" fill-opacity="0.22"/>
    <rect x="96" y="146" width="114" height="13" rx="6.5" fill="#222849" fill-opacity="0.22"/>
    <rect x="96" y="176" width="128" height="13" rx="6.5" fill="#222849" fill-opacity="0.22"/>
    <rect x="96" y="206" width="88" height="13" rx="6.5" fill="#222849" fill-opacity="0.22"/>
    <circle cx="226" cy="236" r="32" fill="#D9F2E8" stroke="#222849" stroke-width="5"/>
    <path d="M214 236 L223 245 L240 227" stroke="#14645D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`,
  wheel: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 340" fill="none">
    <circle cx="170" cy="176" r="126" fill="#FFFFFF" stroke="#222849" stroke-width="6"/>
    <path d="M170 176 L170 50 A126 126 0 0 1 279 113 Z" fill="#D9F2E8" stroke="#222849" stroke-width="4"/>
    <path d="M170 176 L279 113 A126 126 0 0 1 279 239 Z" fill="#FFCB59" stroke="#222849" stroke-width="4"/>
    <path d="M170 176 L279 239 A126 126 0 0 1 170 302 Z" fill="#E6E6FE" stroke="#222849" stroke-width="4"/>
    <path d="M170 176 L170 302 A126 126 0 0 1 61 239 Z" fill="#FFAD95" stroke="#222849" stroke-width="4"/>
    <path d="M170 176 L61 239 A126 126 0 0 1 61 113 Z" fill="#FFF3D6" stroke="#222849" stroke-width="4"/>
    <path d="M170 176 L61 113 A126 126 0 0 1 170 50 Z" fill="#CDEBE2" stroke="#222849" stroke-width="4"/>
    <circle cx="170" cy="176" r="24" fill="#FFFFFF" stroke="#222849" stroke-width="5"/>
    <circle cx="170" cy="176" r="9" fill="#14645D"/>
    <polygon points="170,56 156,22 184,22" fill="#14645D" stroke="#222849" stroke-width="4" stroke-linejoin="round"/>
  </svg>`,
};

// Guide hero + 3-stage simplified construction SVG sets
const GUIDE_ART = {
  "how-to-draw-a-moon": {
    heroSvg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 220" fill="none">
      <path d="M 149 36 A 76 76 0 1 0 192 138 A 61 61 0 0 1 149 36 Z" fill="#FFCB59" stroke="#222849" stroke-width="5" stroke-linejoin="round"/>
      <path d="M 108 50 A 66 66 0 0 0 132 174" stroke="#FFB266" stroke-width="6" stroke-linecap="round" opacity="0.72"/>
      <ellipse cx="82" cy="112" rx="8" ry="11" transform="rotate(-14 82 112)" fill="#FFB266" fill-opacity="0.55" stroke="#222849" stroke-width="3"/>
      <circle cx="94" cy="146" r="6" fill="#FFB266" fill-opacity="0.55" stroke="#222849" stroke-width="2.6"/>
      <path d="M180 62 L183 71 L192 74 L183 77 L180 86 L177 77 L168 74 L177 71 Z" fill="#899DEC" stroke="#222849" stroke-width="2.4" stroke-linejoin="round"/>
      <circle cx="202" cy="108" r="3.6" fill="#222849"/>
    </svg>`,
    stages: [
      {
        label: "1. Circle",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><circle cx="58" cy="50" r="34" fill="#FFF3DB" stroke="#222849" stroke-width="3.5"/></svg>`,
      },
      {
        label: "2. Cutout",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><circle cx="56" cy="50" r="34" fill="#FFF3DB" stroke="#222849" stroke-width="3.5"/><circle cx="72" cy="42" r="27" fill="#FFFFFF" stroke="#14645D" stroke-width="2.8" stroke-dasharray="5 4"/></svg>`,
      },
      {
        label: "3. Finish",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M 68 18 A 34 34 0 1 0 88 64 A 27 27 0 0 1 68 18 Z" fill="#FFCB59" stroke="#222849" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
      },
    ],
  },
  "how-to-draw-a-star": {
    heroDrawingId: "five-point-star",
    stages: [
      {
        label: "1. Dots",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><circle cx="60" cy="52" r="34" stroke="#14645D" stroke-width="2.2" stroke-dasharray="5 4"/><circle cx="60" cy="18" r="4.5" fill="#FFCB59" stroke="#222849" stroke-width="2.2"/><circle cx="92" cy="42" r="4.5" fill="#FFCB59" stroke="#222849" stroke-width="2.2"/><circle cx="80" cy="80" r="4.5" fill="#FFCB59" stroke="#222849" stroke-width="2.2"/><circle cx="40" cy="80" r="4.5" fill="#FFCB59" stroke="#222849" stroke-width="2.2"/><circle cx="28" cy="42" r="4.5" fill="#FFCB59" stroke="#222849" stroke-width="2.2"/></svg>`,
      },
      {
        label: "2. Cross",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><circle cx="60" cy="52" r="34" stroke="#14645D" stroke-width="1.8" stroke-dasharray="4 4" opacity="0.5"/><path d="M60 18 L40 80 L92 42 L28 42 L80 80 Z" stroke="#222849" stroke-width="3" stroke-linejoin="round"/></svg>`,
      },
      {
        label: "3. Finish",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 18 L68 41 L92 42 L73 56 L80 80 L60 66 L40 80 L47 56 L28 42 L52 41 Z" fill="#FFCB59" stroke="#222849" stroke-width="3" stroke-linejoin="round"/></svg>`,
      },
    ],
  },
  "how-to-draw-cute-things": {
    heroDrawingId: "smiling-strawberry",
    stages: [
      {
        label: "1. Heart",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 26 C88 26 94 50 76 74 C66 86 54 86 44 74 C26 50 32 26 60 26 Z" fill="#FFE9E2" stroke="#222849" stroke-width="3.2" stroke-dasharray="5 4"/></svg>`,
      },
      {
        label: "2. Face",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 26 C88 26 94 50 76 74 C66 86 54 86 44 74 C26 50 32 26 60 26 Z" fill="#FFAD95" fill-opacity="0.55" stroke="#222849" stroke-width="3.2"/><circle cx="48" cy="54" r="3.5" fill="#222849"/><circle cx="72" cy="54" r="3.5" fill="#222849"/><path d="M54 61 Q60 67 66 61" stroke="#222849" stroke-width="3" stroke-linecap="round"/></svg>`,
      },
      {
        label: "3. Finish",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 28 C86 28 92 50 75 74 C66 86 54 86 45 74 C28 50 34 28 60 28 Z" fill="#F27666" stroke="#222849" stroke-width="3.2"/><path d="M44 30 L52 18 L60 28 L68 18 L76 30 Z" fill="#77B997" stroke="#222849" stroke-width="2.6" stroke-linejoin="round"/><circle cx="48" cy="55" r="3.2" fill="#222849"/><circle cx="72" cy="55" r="3.2" fill="#222849"/><path d="M55 62 Q60 67 65 62" stroke="#222849" stroke-width="2.6" stroke-linecap="round"/></svg>`,
      },
    ],
  },
  "drawing-with-shapes": {
    heroDrawingId: "sleepy-tabby-cat",
    stages: [
      {
        label: "1. Circle",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><circle cx="60" cy="50" r="30" fill="#D9F2E8" stroke="#222849" stroke-width="3.5"/></svg>`,
      },
      {
        label: "2. Oval",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><ellipse cx="60" cy="50" rx="40" ry="26" fill="#FFCB59" stroke="#222849" stroke-width="3.5"/></svg>`,
      },
      {
        label: "3. Triangle",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><polygon points="60,20 94,80 26,80" fill="#E6E6FE" stroke="#222849" stroke-width="3.5" stroke-linejoin="round"/></svg>`,
      },
    ],
  },
  "what-to-draw-in-a-sketchbook": {
    heroDrawingId: "short-yellow-pencil",
    stages: [
      {
        label: "1. Front",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M52 44 H104 V56 H92 V64 H84 V56 H76 V63 H68 V56 H52 A16 16 0 1 1 52 44 Z" fill="#FFF3DB" stroke="#222849" stroke-width="3.2" stroke-linejoin="round"/><circle cx="32" cy="50" r="6" fill="#FFFFFF" stroke="#222849" stroke-width="2.6"/></svg>`,
      },
      {
        label: "2. Tilt",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><g transform="translate(60 50) rotate(-18)"><path d="M-8 -5 H42 V7 H30 V14 H22 V7 H14 V13 H6 V7 H-8 Z" fill="#FFCB59" stroke="#222849" stroke-width="2.6" stroke-linejoin="round"/><ellipse cx="-24" cy="1" rx="12" ry="16" fill="#FFF3DB" stroke="#222849" stroke-width="3"/><ellipse cx="-26" cy="1" rx="4" ry="6" fill="#FFFFFF" stroke="#222849" stroke-width="2.2"/></g></svg>`,
      },
      {
        label: "3. Invent",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M26 45 H102 V55 H88 V64 H80 V55 H72 V62 H64 V55 H26 Z" fill="#E6E6FE" stroke="#222849" stroke-width="3" stroke-linejoin="round"/><path d="M46 26 C26 26 16 40 16 50 C16 60 26 74 46 74 C36 68 32 59 32 50 C32 41 36 32 46 26 Z" fill="#FFCB59" stroke="#222849" stroke-width="3" stroke-linejoin="round"/></svg>`,
      },
    ],
  },
  "birthday-card-drawing-ideas": {
    heroDrawingId: "open-envelope",
    stages: [
      {
        label: "1. Border",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="26" y="12" width="68" height="76" rx="8" fill="#FFFEFA" stroke="#222849" stroke-width="3"/><rect x="38" y="28" width="44" height="44" rx="4" fill="#FFFDF5" stroke="#14645D" stroke-width="1.8" stroke-dasharray="4 3"/><rect x="44" y="16" width="8" height="10" rx="2" fill="#FFAD95" stroke="#222849" stroke-width="1.8"/><rect x="56" y="16" width="8" height="10" rx="2" fill="#A8E6CF" stroke="#222849" stroke-width="1.8"/><rect x="68" y="16" width="8" height="10" rx="2" fill="#899DEC" stroke="#222849" stroke-width="1.8"/><rect x="44" y="74" width="8" height="10" rx="2" fill="#899DEC" stroke="#222849" stroke-width="1.8"/><rect x="56" y="74" width="8" height="10" rx="2" fill="#FFCB59" stroke="#222849" stroke-width="1.8"/><rect x="68" y="74" width="8" height="10" rx="2" fill="#FFAD95" stroke="#222849" stroke-width="1.8"/></svg>`,
      },
      {
        label: "2. Inside",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="14" y="20" width="92" height="60" rx="8" fill="#FFFEFA" stroke="#222849" stroke-width="3"/><line x1="60" y1="22" x2="60" y2="78" stroke="#222849" stroke-width="1.8" stroke-dasharray="3 3" opacity="0.4"/><line x1="68" y1="36" x2="96" y2="36" stroke="#14645D" stroke-width="1.6" stroke-dasharray="3 3"/><line x1="68" y1="48" x2="96" y2="48" stroke="#14645D" stroke-width="1.6" stroke-dasharray="3 3"/><rect x="28" y="56" width="8" height="14" rx="2" fill="#A8E6CF" stroke="#222849" stroke-width="1.8"/><rect x="76" y="60" width="6" height="12" rx="2" fill="#FFAD95" stroke="#222849" stroke-width="1.6"/><rect x="85" y="60" width="6" height="12" rx="2" fill="#FFCB59" stroke="#222849" stroke-width="1.6"/></svg>`,
      },
      {
        label: "3. Friend",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><polygon points="60,20 69,40 91,42 74,56 79,78 60,66 41,78 46,56 29,42 51,40" fill="#FFCB59" stroke="#222849" stroke-width="3" stroke-linejoin="round"/></svg>`,
      },
    ],
  },
  "valentines-day-drawing-ideas": {
    heroDrawingId: "twin-cherries",
    stages: [
      {
        label: "1. Guide",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><line x1="60" y1="14" x2="60" y2="88" stroke="#14645D" stroke-width="2" stroke-dasharray="5 5"/><circle cx="60" cy="34" r="4" fill="#14645D"/><circle cx="60" cy="78" r="3.5" fill="#14645D"/></svg>`,
      },
      {
        label: "2. Stems",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 34 C54 16 24 18 24 44 C24 64 42 74 60 82" stroke="#77B997" stroke-width="5" stroke-linecap="round"/><path d="M60 34 C66 16 96 18 96 44 C96 64 78 74 60 82" stroke="#77B997" stroke-width="5" stroke-linecap="round"/><path d="M60 34 C54 16 24 18 24 44 C24 64 42 74 60 82" stroke="#222849" stroke-width="2.2" stroke-linecap="round"/><path d="M60 34 C66 16 96 18 96 44 C96 64 78 74 60 82" stroke="#222849" stroke-width="2.2" stroke-linecap="round"/></svg>`,
      },
      {
        label: "3. Buds",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M44 82 Q60 54 76 28" stroke="#77B997" stroke-width="4.5" stroke-linecap="round"/><path d="M76 82 Q60 54 44 28" stroke="#77B997" stroke-width="4.5" stroke-linecap="round"/><circle cx="44" cy="28" r="10" fill="#FFCB59" stroke="#222849" stroke-width="2.4"/><circle cx="76" cy="28" r="10" fill="#899DEC" stroke="#222849" stroke-width="2.4"/></svg>`,
      },
    ],
  },
  "mothers-day-drawing-ideas": {
    heroDrawingId: "daisy-teacup",
    stages: [
      {
        label: "1. Mug",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M74 44 C90 40 90 68 74 68" stroke="#222849" stroke-width="5" stroke-linecap="round"/><rect x="34" y="34" width="42" height="44" rx="10" fill="#899DEC" stroke="#222849" stroke-width="3"/><ellipse cx="55" cy="34" rx="21" ry="6" fill="#FFF3DB" stroke="#222849" stroke-width="2.6"/></svg>`,
      },
      {
        label: "2. Tulip",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><path d="M60 80 V48" stroke="#77B997" stroke-width="4.5" stroke-linecap="round"/><path d="M44 46 C44 28 52 22 56 32 L60 22 L64 32 C68 22 76 28 76 46 C76 56 68 62 60 62 C52 62 44 56 44 46 Z" fill="#FF786A" stroke="#222849" stroke-width="2.6" stroke-linejoin="round"/></svg>`,
      },
      {
        label: "3. Border",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="20" y="14" width="80" height="72" rx="8" fill="#FFFEFA" stroke="#222849" stroke-width="2.8"/><rect x="34" y="28" width="52" height="44" rx="6" fill="none" stroke="#14645D" stroke-width="1.8" stroke-dasharray="4 3"/><circle cx="30" cy="24" r="3.5" fill="#FFCB59"/><circle cx="90" cy="24" r="3.5" fill="#A8E6CF"/><circle cx="30" cy="76" r="3.5" fill="#899DEC"/><circle cx="90" cy="76" r="3.5" fill="#FFAD95"/></svg>`,
      },
    ],
  },
  "whiteboard-drawing-ideas": {
    heroDrawingId: "short-yellow-pencil",
    stages: [
      {
        label: "1. Robot",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="44" y="22" width="32" height="20" fill="#FFF3DB" stroke="#222849" stroke-width="3"/><rect x="38" y="46" width="44" height="30" fill="#D9F2E8" stroke="#222849" stroke-width="3"/><line x1="38" y1="52" x2="22" y2="66" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="82" y1="52" x2="98" y2="66" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="50" y1="76" x2="50" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="76" x2="70" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/></svg>`,
      },
      {
        label: "2. Erase",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="44" y="22" width="32" height="20" fill="#FFF3DB" stroke="#222849" stroke-width="3"/><rect x="38" y="46" width="44" height="30" fill="#D9F2E8" stroke="#222849" stroke-width="3"/><line x1="38" y1="52" x2="22" y2="66" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="82" y1="52" x2="98" y2="66" stroke="#6E788E" stroke-width="2.4" stroke-dasharray="4 4" stroke-linecap="round"/><line x1="50" y1="76" x2="50" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="76" x2="70" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/></svg>`,
      },
      {
        label: "3. Wave",
        svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" fill="none"><rect x="44" y="22" width="32" height="20" fill="#FFF3DB" stroke="#222849" stroke-width="3"/><rect x="38" y="46" width="44" height="30" fill="#D9F2E8" stroke="#222849" stroke-width="3"/><line x1="38" y1="52" x2="22" y2="66" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="82" y1="52" x2="100" y2="30" stroke="#14645D" stroke-width="3.6" stroke-linecap="round"/><line x1="50" y1="76" x2="50" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/><line x1="70" y1="76" x2="70" y2="90" stroke="#222849" stroke-width="3" stroke-linecap="round"/></svg>`,
      },
    ],
  },
};

// Declarative page-specific visual configs (new routes automatically fall back by `route.kind`)
const PAGE_CONFIG = {
  home: {
    template: "homepage",
    tint: "home",
    headline: "Things to Draw Today",
    subtitle: "Easy ideas, random prompts, and simple starting shapes.",
    pill: "Roll a Drawing",
    preferredIds: ["sleepy-tabby-cat", "smiling-strawberry", "ringed-planet"],
  },
  explore: {
    template: "collection",
    tint: "teal",
    badge: "Complete Directory",
    headline: "Explore All Drawing Ideas",
    subtitle: "Six subjects, five collections, guides, and interactive tools.",
    preferredIds: ["loaf-rabbit", "daisy-teacup", "ringed-planet"],
  },
  guides: {
    template: "collection",
    tint: "yellow",
    badge: "Drawing Guides",
    headline: "Drawing Guides & Step-by-Step Tips",
    subtitle: "Simple shapes, cute proportions, moons, cards, and whiteboards.",
    preferredIds: ["smiling-strawberry", "short-yellow-pencil", "single-tulip"],
  },
  "random-things-to-draw": {
    template: "tool",
    toolMode: "random",
    tint: "mint",
    badge: "Interactive Tool",
    headline: "Random Drawing Generator",
    subtitle: "Filter by subject or mood and roll a fresh sketch idea.",
    preferredIds: ["pocket-dragon", "penguin-chick", "paper-airplane"],
  },
  "drawing-prompt-generator": {
    template: "tool",
    toolMode: "prompt",
    tint: "lavender",
    badge: "Interactive Tool",
    headline: "Drawing Prompt Generator",
    subtitle: "Mix subjects, settings, and playful twists into new scenes.",
    preferredIds: ["curled-fox"],
  },
  "what-to-draw-wheel": {
    template: "tool",
    toolMode: "wheel",
    tint: "yellow",
    badge: "Interactive Tool",
    headline: "What to Draw Wheel",
    subtitle: "Spin the sketchbook wheel for your next quick drawing idea.",
  },
  "easy-things-to-draw": {
    template: "collection",
    tint: "mint",
    badge: "Beginner Collection",
    headline: "Easy Things to Draw",
    subtitle: "Simple shapes and beginner-friendly sketch ideas.",
    collectionId: "easy-things-to-draw",
    preferredIds: ["sleepy-tabby-cat", "smiling-strawberry", "paper-airplane"],
  },
  "cute-things-to-draw": {
    template: "collection",
    tint: "coral",
    badge: "Drawing Collection",
    headline: "Cute Things to Draw",
    subtitle: "Tiny animals, smiling snacks, and playful doodles.",
    collectionId: "cute-things-to-draw",
    preferredIds: ["smiling-strawberry", "loaf-rabbit", "happy-ghost"],
  },
  "cool-things-to-draw": {
    template: "collection",
    tint: "lavender",
    badge: "Drawing Collection",
    headline: "Cool Things to Draw",
    subtitle: "Space sketches, dragons, and tricks for depth and motion.",
    collectionId: "cool-things-to-draw",
    preferredIds: ["ringed-planet", "pocket-dragon", "paper-airplane"],
  },
  "fun-things-to-draw": {
    template: "collection",
    tint: "yellow",
    badge: "Drawing Collection",
    headline: "Fun Things to Draw",
    subtitle: "Playful mashups, games, and creative drawing challenges.",
    collectionId: "fun-things-to-draw",
    preferredIds: ["sideways-crab", "fried-egg", "star-tipped-wand"],
  },
  "things-to-draw-when-bored": {
    template: "collection",
    tint: "teal",
    badge: "Quick Sketch Ideas",
    headline: "Things to Draw When Bored",
    subtitle: "Fast doodles and creative prompts for any free moment.",
    collectionId: "things-to-draw-when-bored",
    preferredIds: ["short-yellow-pencil", "spotted-mushroom", "penguin-chick"],
  },
  "animals-to-draw": {
    template: "collection",
    tint: "mint",
    badge: "Subject Guide",
    headline: "Animals to Draw",
    subtitle: "Pets, birds, and woodland creatures from simple shapes.",
    categoryId: "animals",
    preferredIds: ["sleepy-tabby-cat", "curled-fox", "penguin-chick"],
  },
  "objects-to-draw": {
    template: "collection",
    tint: "yellow",
    badge: "Subject Guide",
    headline: "Objects to Draw",
    subtitle: "Teacups, desk items, and everyday observational sketches.",
    categoryId: "objects",
    preferredIds: ["daisy-teacup", "short-yellow-pencil", "paper-airplane"],
  },
  "nature-drawing-ideas": {
    template: "collection",
    tint: "teal",
    badge: "Subject Guide",
    headline: "Nature Drawing Ideas",
    subtitle: "Leaves, flowers, mushrooms, and quiet outdoor details.",
    categoryId: "nature",
    preferredIds: ["spotted-mushroom", "single-tulip", "maple-leaf"],
  },
  "food-drawing-ideas": {
    template: "collection",
    tint: "coral",
    badge: "Subject Guide",
    headline: "Food Drawing Ideas",
    subtitle: "Fruit, bakery treats, drinks, and cute everyday snacks.",
    categoryId: "food",
    preferredIds: ["smiling-strawberry", "glazed-doughnut", "croissant"],
  },
  "space-drawing-ideas": {
    template: "collection",
    tint: "space",
    badge: "Subject Guide",
    headline: "Space Drawing Ideas",
    subtitle: "Planets, stars, moons, and simple cosmic silhouettes.",
    categoryId: "space",
    preferredIds: ["ringed-planet", "five-point-star"],
  },
  "fantasy-drawing-ideas": {
    template: "collection",
    tint: "lavender",
    badge: "Subject Guide",
    headline: "Fantasy Drawing Ideas",
    subtitle: "Pocket dragons, friendly ghosts, and magical objects.",
    categoryId: "fantasy",
    preferredIds: ["pocket-dragon", "happy-ghost", "star-tipped-wand"],
  },
  "pencil-drawing-ideas": {
    template: "collection",
    tint: "slate",
    badge: "Sketching Guide",
    headline: "Pencil Drawing Ideas",
    subtitle: "Outlines, tonal shading, texture, and light studies.",
    categoryId: "pencil-none",
    fallbackGraphic: "pencil",
  },
  "hard-things-to-draw": {
    template: "collection",
    tint: "space",
    badge: "Challenge Guide",
    headline: "Hard Things to Draw",
    subtitle: "Perspective, depth, texture, and moving subject studies.",
    categoryId: "hard-none",
    fallbackGraphic: "perspective",
  },
  "how-to-draw-cute-things": {
    template: "guide",
    tint: "coral",
    badge: "Step-by-Step Guide",
    headline: "How to Draw Cute Things",
    subtitle: "A smiling strawberry in four simple visual steps.",
  },
  "how-to-draw-a-moon": {
    template: "guide",
    tint: "space",
    badge: "Step-by-Step Guide",
    headline: "How to Draw a Moon",
    subtitle: "Crescent and full moon steps with two overlapping circles.",
  },
  "how-to-draw-a-star": {
    template: "guide",
    tint: "yellow",
    badge: "Step-by-Step Guide",
    headline: "How to Draw a Star",
    subtitle: "Even five-point stars and sparkles on a light guide circle.",
  },
  "drawing-with-shapes": {
    template: "guide",
    tint: "mint",
    badge: "Beginner Guide",
    headline: "Drawing With Basic Shapes",
    subtitle: "Turn circles, ovals, and triangles into clear sketches.",
  },
  "what-to-draw-in-a-sketchbook": {
    template: "guide",
    tint: "yellow",
    badge: "Sketchbook Spread",
    headline: "What to Draw in a Sketchbook",
    subtitle: "Three key angles on the left, three imaginary keys on the right.",
  },
  "birthday-card-drawing-ideas": {
    template: "guide",
    tint: "coral",
    badge: "Card Layout Guide",
    headline: "Birthday Card Drawing Ideas",
    subtitle: "Candle border front, open inside spread, and a friend swap.",
  },
  "valentines-day-drawing-ideas": {
    template: "guide",
    tint: "coral",
    badge: "Seasonal Guide",
    headline: "Valentine's Day Drawing Ideas",
    subtitle: "Curved heart stems, twin cherries, and a friendship flower swap.",
  },
  "mothers-day-drawing-ideas": {
    template: "guide",
    tint: "mint",
    badge: "Seasonal Guide",
    headline: "Mother's Day Drawing Ideas",
    subtitle: "Favorite mug, tucked flower, memory border, and caregiver swap.",
  },
  "whiteboard-drawing-ideas": {
    template: "guide",
    tint: "lavender",
    badge: "Dry-Erase Guide",
    headline: "Whiteboard Drawing Ideas",
    subtitle: "Single-line robot pose swap and pass-the-marker group relay.",
  },
  about: {
    template: "info",
    tint: "mint",
    badge: "About",
    headline: "About Things to Draw Today",
    subtitle: "Drawing ideas, simple starting shapes, and everyday practice.",
    infoArt: "trio",
    preferredIds: ["sleepy-tabby-cat", "daisy-teacup", "pocket-dragon"],
  },
  "editorial-approach": {
    template: "info",
    tint: "teal",
    badge: "Editorial Standards",
    headline: "Editorial Approach",
    subtitle: "How we pick subjects, review drawings, and handle updates.",
    infoArt: "checklist",
  },
  contact: {
    template: "info",
    tint: "yellow",
    badge: "Get in Touch",
    headline: "Contact Us",
    subtitle: "Suggest a drawing, report a fix, or ask about classroom use.",
    infoArt: "envelope",
    preferredIds: ["open-envelope"],
  },
  privacy: {
    template: "info",
    tint: "slate",
    badge: "Policy",
    headline: "Privacy Policy",
    subtitle: "How saved drawings, requests, and messages are handled.",
    infoArt: "shield",
  },
  "cookie-policy": {
    template: "info",
    tint: "yellow",
    badge: "Policy",
    headline: "Cookie Policy",
    subtitle: "How browser storage remembers your favorite sketches.",
    infoArt: "cookie",
  },
  terms: {
    template: "info",
    tint: "lavender",
    badge: "Policy",
    headline: "Terms of Use",
    subtitle: "Guidelines for using our drawing references and site.",
    infoArt: "document",
  },
};

// Shared chrome pieces
function brandHeader() {
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      gap: "14px",
    },
    h("img", {
      src: svgToDataUri(LOGO_SVG),
      width: 48,
      height: 48,
      style: { width: "48px", height: "48px" },
    }),
    h(
      "span",
      {
        fontSize: "26px",
        fontWeight: 800,
        color: C.ink,
        letterSpacing: "-0.02em",
      },
      "Things to Draw Today",
    ),
  );
}

function pillBadge(label, variant = "teal") {
  const styles =
    variant === "teal"
      ? { bg: C.teal, color: "#ffffff", border: "none" }
      : variant === "yellow"
        ? { bg: C.yellow, color: C.ink, border: "1.5px solid rgba(34,40,73,0.16)" }
        : variant === "lavender"
          ? { bg: C.lavender, color: C.ink, border: "1.5px solid rgba(34,40,73,0.14)" }
          : { bg: C.mint, color: C.tealDark, border: "1.5px solid rgba(20,100,93,0.22)" };
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      alignSelf: "flex-start",
      padding: "10px 22px",
      borderRadius: "9999px",
      backgroundColor: styles.bg,
      color: styles.color,
      border: styles.border,
      fontSize: "19px",
      fontWeight: 800,
      letterSpacing: "0.01em",
    },
    label,
  );
}

function domainFooter() {
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      marginTop: "auto",
    },
    h("img", {
      src: svgToDataUri(SWATCH_UNDERLINE_SVG),
      width: 82,
      height: 10,
      style: { width: "82px", height: "10px" },
    }),
    h(
      "span",
      {
        fontSize: "19px",
        fontWeight: 600,
        color: C.inkSecondary,
        letterSpacing: "0.01em",
      },
      SITE_DOMAIN,
    ),
  );
}

function drawingCard(dataUri, size, rotateDeg = 0, extra = {}) {
  return h(
    "div",
    {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: `${size}px`,
      height: `${size}px`,
      padding: `${Math.round(size * 0.08)}px`,
      borderRadius: `${Math.round(size * 0.14)}px`,
      backgroundColor: C.surface,
      border: `2px solid ${C.border}`,
      boxShadow: C.shadow,
      transform: rotateDeg ? `rotate(${rotateDeg}deg)` : undefined,
      ...extra,
    },
    h("img", {
      src: dataUri,
      width: Math.round(size * 0.84),
      height: Math.round(size * 0.84),
      style: {
        width: `${Math.round(size * 0.84)}px`,
        height: `${Math.round(size * 0.84)}px`,
        objectFit: "contain",
      },
    }),
  );
}

function frameRoot(tintKey, leftContent, rightContent, leftWidth = 575) {
  return h(
    "div",
    {
      display: "flex",
      width: `${WIDTH}px`,
      height: `${HEIGHT}px`,
      background: TINTS[tintKey] || TINTS.home,
      fontFamily: "Nunito Sans",
      color: C.ink,
      position: "relative",
      overflow: "hidden",
    },
    // Subtle corner sparkle ornament
    h("img", {
      src: svgToDataUri(SPARKLE_SVG),
      width: 34,
      height: 34,
      style: {
        position: "absolute",
        top: "38px",
        right: "44px",
        width: "34px",
        height: "34px",
      },
    }),
    // Outer padded two-column canvas
    h(
      "div",
      {
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "50px 56px 46px 62px",
        gap: "30px",
      },
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          width: `${leftWidth}px`,
          height: "100%",
          justifyContent: "space-between",
        },
        leftContent,
      ),
      h(
        "div",
        {
          display: "flex",
          flex: 1,
          height: "100%",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
        },
        rightContent,
      ),
    ),
  );
}

function headlineSize(text, base = 62) {
  const len = text.length;
  if (len <= 16) return base + 6;
  if (len <= 24) return base;
  if (len <= 32) return base - 8;
  return base - 14;
}

// ---------- Template 1: Homepage ----------
async function renderHomepage(cfg) {
  const uris = await Promise.all(cfg.drawings.map((d) => drawingDataUri(d, 420)));
  const right = h(
    "div",
    {
      display: "flex",
      width: "520px",
      height: "520px",
      position: "relative",
    },
    uris[2] &&
      drawingCard(uris[2], 198, 8, {
        position: "absolute",
        top: "14px",
        right: "0px",
      }),
    uris[1] &&
      drawingCard(uris[1], 196, -8, {
        position: "absolute",
        bottom: "12px",
        left: "0px",
      }),
    uris[0] &&
      drawingCard(uris[0], 226, -2, {
        position: "absolute",
        top: "148px",
        left: "146px",
      }),
    h("img", {
      src: svgToDataUri(SPARKLE_SMALL_SVG),
      width: 28,
      height: 28,
      style: {
        position: "absolute",
        bottom: "68px",
        right: "52px",
        width: "28px",
        height: "28px",
      },
    }),
  );

  const left = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      height: "100%",
    },
    brandHeader(),
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        gap: "20px",
        marginTop: "52px",
      },
      h(
        "div",
        {
          fontSize: "68px",
          fontWeight: 800,
          lineHeight: 1.04,
          letterSpacing: "-0.03em",
          color: C.ink,
        },
        cfg.headline,
      ),
      h(
        "div",
        {
          fontSize: "26px",
          fontWeight: 600,
          lineHeight: 1.35,
          color: C.inkSecondary,
          maxWidth: "510px",
        },
        cfg.subtitle,
      ),
      h(
        "div",
        { display: "flex", marginTop: "8px" },
        pillBadge(cfg.pill, "teal"),
      ),
    ),
    domainFooter(),
  );

  return frameRoot(cfg.tint, left, right, 555);
}

// ---------- Template 2: Category & Collection Pages ----------
async function renderCollection(cfg) {
  let right;
  if (cfg.drawings.length >= 3) {
    const uris = await Promise.all(
      cfg.drawings.slice(0, 3).map((d) => drawingDataUri(d, 400)),
    );
    right = h(
      "div",
      {
        display: "flex",
        width: "520px",
        height: "520px",
        position: "relative",
      },
      drawingCard(uris[2], 192, 8, {
        position: "absolute",
        top: "16px",
        right: "2px",
      }),
      drawingCard(uris[1], 190, -8, {
        position: "absolute",
        bottom: "16px",
        left: "0px",
      }),
      drawingCard(uris[0], 222, -2, {
        position: "absolute",
        top: "148px",
        left: "148px",
      }),
    );
  } else if (cfg.drawings.length === 2) {
    const uris = await Promise.all(
      cfg.drawings.map((d) => drawingDataUri(d, 420)),
    );
    right = h(
      "div",
      {
        display: "flex",
        width: "510px",
        height: "520px",
        position: "relative",
      },
      drawingCard(uris[1], 228, 7, {
        position: "absolute",
        top: "52px",
        right: "18px",
      }),
      drawingCard(uris[0], 246, -5, {
        position: "absolute",
        bottom: "58px",
        left: "26px",
      }),
    );
  } else if (cfg.drawings.length === 1) {
    const uri = await drawingDataUri(cfg.drawings[0], 460);
    right = h(
      "div",
      { display: "flex", alignItems: "center", justifyContent: "center" },
      drawingCard(uri, 340, -3),
    );
  } else {
    const fallbackSvg =
      FALLBACK_GRAPHICS[cfg.fallbackGraphic] || FALLBACK_GRAPHICS.pencil;
    right = h(
      "div",
      {
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      },
      h("img", {
        src: svgToDataUri(fallbackSvg),
        width: 390,
        height: 390,
        style: { width: "390px", height: "390px" },
      }),
    );
  }

  const left = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      height: "100%",
    },
    brandHeader(),
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        marginTop: "48px",
      },
      pillBadge(cfg.badge, "teal"),
      h(
        "div",
        {
          fontSize: `${headlineSize(cfg.headline, 62)}px`,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: "-0.025em",
          color: C.ink,
        },
        cfg.headline,
      ),
      h(
        "div",
        {
          fontSize: "25px",
          fontWeight: 600,
          lineHeight: 1.36,
          color: C.inkSecondary,
          maxWidth: "510px",
        },
        cfg.subtitle,
      ),
    ),
    domainFooter(),
  );

  return frameRoot(cfg.tint, left, right, 555);
}

// ---------- Template 3: Drawing Guides ----------
async function renderGuide(cfg) {
  const art = GUIDE_ART[cfg.route.id];
  let heroSrc;
  if (art?.heroDrawingId && cfg.drawingById.has(art.heroDrawingId)) {
    heroSrc = await drawingDataUri(cfg.drawingById.get(art.heroDrawingId), 440);
  } else if (art?.heroSvg) {
    heroSrc = svgToDataUri(art.heroSvg);
  } else if (cfg.drawings[0]) {
    heroSrc = await drawingDataUri(cfg.drawings[0], 440);
  } else {
    heroSrc = svgToDataUri(FALLBACK_GRAPHICS.document);
  }

  const stageStrip = art?.stages
    ? h(
        "div",
        {
          display: "flex",
          flexDirection: "row",
          gap: "14px",
          alignItems: "center",
          justifyContent: "center",
        },
        ...art.stages.map((st) =>
          h(
            "div",
            {
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: "6px",
              width: "136px",
              padding: "10px 8px 9px 8px",
              borderRadius: "20px",
              backgroundColor: C.surface,
              border: `2px solid ${C.border}`,
              boxShadow: C.shadowSoft,
            },
            h("img", {
              src: svgToDataUri(st.svg),
              width: 96,
              height: 76,
              style: { width: "96px", height: "76px" },
            }),
            h(
              "span",
              {
                fontSize: "16px",
                fontWeight: 800,
                color: C.ink,
              },
              st.label,
            ),
          ),
        ),
      )
    : null;

  const right = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: "20px",
      width: "490px",
    },
    drawingCard(heroSrc, 286, -2),
    stageStrip,
  );

  const left = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      height: "100%",
    },
    brandHeader(),
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        marginTop: "48px",
      },
      pillBadge(cfg.badge, "yellow"),
      h(
        "div",
        {
          fontSize: `${headlineSize(cfg.headline, 60)}px`,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: "-0.025em",
          color: C.ink,
        },
        cfg.headline,
      ),
      h(
        "div",
        {
          fontSize: "25px",
          fontWeight: 600,
          lineHeight: 1.36,
          color: C.inkSecondary,
          maxWidth: "510px",
        },
        cfg.subtitle,
      ),
    ),
    domainFooter(),
  );

  return frameRoot(cfg.tint, left, right, 555);
}

// ---------- Template 4: Interactive Tools ----------
async function renderTool(cfg) {
  let right;
  if (cfg.toolMode === "prompt") {
    const foxUri = cfg.drawings[0]
      ? await drawingDataUri(cfg.drawings[0], 340)
      : svgToDataUri(FALLBACK_GRAPHICS.document);
    const chip = (k, v, bg) =>
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          width: "288px",
          padding: "14px 20px",
          borderRadius: "20px",
          backgroundColor: bg,
          border: `2px solid ${C.border}`,
          boxShadow: C.shadowSoft,
        },
        h(
          "span",
          {
            fontSize: "15px",
            fontWeight: 800,
            color: C.tealDark,
            letterSpacing: "0.06em",
          },
          k,
        ),
        h(
          "span",
          {
            fontSize: "24px",
            fontWeight: 800,
            color: C.ink,
            marginTop: "2px",
          },
          v,
        ),
      );
    right = h(
      "div",
      {
        display: "flex",
        width: "510px",
        height: "520px",
        position: "relative",
        alignItems: "center",
      },
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          gap: "14px",
          position: "absolute",
          top: "42px",
          left: "2px",
        },
        chip("SUBJECT", "Curled Fox", C.mint),
        chip("SETTING", "Lantern Garden", C.yellowSoft),
        chip("TWIST", "Warm Pencil Shade", C.lavender),
      ),
      drawingCard(foxUri, 198, 6, {
        position: "absolute",
        bottom: "42px",
        right: "2px",
      }),
    );
  } else if (cfg.toolMode === "wheel") {
    right = h(
      "div",
      { display: "flex", alignItems: "center", justifyContent: "center" },
      h("img", {
        src: svgToDataUri(FALLBACK_GRAPHICS.wheel),
        width: 390,
        height: 390,
        style: { width: "390px", height: "390px" },
      }),
    );
  } else {
    // Random Drawing Generator card preview
    const uris = await Promise.all(
      cfg.drawings.slice(0, 3).map((d) => drawingDataUri(d, 420)),
    );
    right = h(
      "div",
      {
        display: "flex",
        width: "520px",
        height: "520px",
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
      },
      uris[2] &&
        drawingCard(uris[2], 168, 13, {
          position: "absolute",
          top: "38px",
          right: "-2px",
        }),
      uris[1] &&
        drawingCard(uris[1], 168, -13, {
          position: "absolute",
          top: "46px",
          left: "-2px",
        }),
      h(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "18px",
          width: "286px",
          padding: "22px 22px 20px 22px",
          borderRadius: "28px",
          backgroundColor: C.surface,
          border: `2.5px solid ${C.border}`,
          boxShadow: C.shadow,
          position: "relative",
          marginTop: "60px",
        },
        uris[0] &&
          h("img", {
            src: uris[0],
            width: 222,
            height: 222,
            style: { width: "222px", height: "222px", objectFit: "contain" },
          }),
        h(
          "div",
          {
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "12px",
            width: "100%",
            padding: "13px 20px",
            borderRadius: "16px",
            backgroundColor: C.teal,
            color: "#ffffff",
            fontSize: "22px",
            fontWeight: 800,
          },
          h("img", {
            src: svgToDataUri(DICE_SVG),
            width: 28,
            height: 28,
            style: { width: "28px", height: "28px" },
          }),
          "Roll Again",
        ),
      ),
    );
  }

  const left = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      height: "100%",
    },
    brandHeader(),
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        marginTop: "48px",
      },
      pillBadge(cfg.badge, cfg.toolMode === "prompt" ? "lavender" : "teal"),
      h(
        "div",
        {
          fontSize: `${headlineSize(cfg.headline, 60)}px`,
          fontWeight: 800,
          lineHeight: 1.06,
          letterSpacing: "-0.025em",
          color: C.ink,
        },
        cfg.headline,
      ),
      h(
        "div",
        {
          fontSize: "25px",
          fontWeight: 600,
          lineHeight: 1.36,
          color: C.inkSecondary,
          maxWidth: "510px",
        },
        cfg.subtitle,
      ),
    ),
    domainFooter(),
  );

  return frameRoot(cfg.tint, left, right, 555);
}

// ---------- Template 5: Informational & Policy Pages ----------
async function renderInfo(cfg) {
  let right;
  if (cfg.infoArt === "trio" && cfg.drawings.length >= 3) {
    const uris = await Promise.all(
      cfg.drawings.slice(0, 3).map((d) => drawingDataUri(d, 380)),
    );
    right = h(
      "div",
      {
        display: "flex",
        width: "480px",
        height: "500px",
        position: "relative",
      },
      drawingCard(uris[2], 178, 8, {
        position: "absolute",
        top: "16px",
        right: "4px",
      }),
      drawingCard(uris[1], 178, -8, {
        position: "absolute",
        bottom: "18px",
        left: "4px",
      }),
      drawingCard(uris[0], 208, -2, {
        position: "absolute",
        top: "146px",
        left: "136px",
      }),
    );
  } else if (cfg.infoArt === "envelope" && cfg.drawings[0]) {
    const uri = await drawingDataUri(cfg.drawings[0], 460);
    right = h(
      "div",
      { display: "flex", alignItems: "center", justifyContent: "center" },
      drawingCard(uri, 344, -3),
    );
  } else {
    const svg =
      FALLBACK_GRAPHICS[cfg.infoArt] || FALLBACK_GRAPHICS.document;
    right = h(
      "div",
      { display: "flex", alignItems: "center", justifyContent: "center" },
      h("img", {
        src: svgToDataUri(svg),
        width: 340,
        height: 340,
        style: { width: "340px", height: "340px" },
      }),
    );
  }

  const left = h(
    "div",
    {
      display: "flex",
      flexDirection: "column",
      height: "100%",
    },
    brandHeader(),
    h(
      "div",
      {
        display: "flex",
        flexDirection: "column",
        gap: "18px",
        marginTop: "56px",
      },
      pillBadge(cfg.badge, "mint"),
      h(
        "div",
        {
          fontSize: `${headlineSize(cfg.headline, 62)}px`,
          fontWeight: 800,
          lineHeight: 1.07,
          letterSpacing: "-0.025em",
          color: C.ink,
        },
        cfg.headline,
      ),
      h(
        "div",
        {
          fontSize: "25px",
          fontWeight: 600,
          lineHeight: 1.38,
          color: C.inkSecondary,
          maxWidth: "540px",
        },
        cfg.subtitle,
      ),
    ),
    domainFooter(),
  );

  return frameRoot(cfg.tint, left, right, 600);
}

function buildConfigForRoute(route, seoMap, published, collectionsById) {
  const override = PAGE_CONFIG[route.id] || {};
  const seo = seoMap[route.id] || {};
  const template =
    override.template ||
    (route.kind === "core"
      ? "homepage"
      : route.kind === "collection"
        ? "collection"
        : route.kind === "guide"
          ? "guide"
          : route.kind === "tool"
            ? "tool"
            : "info");

  let pool = [];
  if (override.categoryId) {
    pool = published.filter((d) => d.category === override.categoryId);
  } else if (override.collectionId) {
    pool = filterByCollection(published, collectionsById.get(override.collectionId));
  } else if (template === "info" && override.preferredIds) {
    pool = published;
  } else if (template === "homepage" || template === "tool" || template === "guide") {
    pool = published;
  } else {
    pool = published;
  }

  let drawings = [];
  if (template === "homepage") {
    drawings = pickCategoryBalanced(published, 3, override.preferredIds || []);
  } else if (template === "collection") {
    drawings =
      override.categoryId && pool.length === 0
        ? []
        : pickCategoryBalanced(pool, 3, override.preferredIds || []);
  } else if (template === "guide") {
    const art = GUIDE_ART[route.id];
    if (art?.heroDrawingId) {
      const hero = published.find((d) => d.id === art.heroDrawingId);
      drawings = hero ? [hero] : [];
    } else if (art?.heroSvg) {
      drawings = [];
    } else {
      drawings = pickCategoryBalanced(published, 1, override.preferredIds || []);
    }
  } else if (template === "tool") {
    if (override.toolMode === "prompt") {
      drawings = pickCategoryBalanced(published, 1, override.preferredIds || []);
    } else if (override.toolMode === "wheel") {
      drawings = [];
    } else {
      drawings = pickCategoryBalanced(published, 3, override.preferredIds || []);
    }
  } else if (template === "info") {
    if (override.infoArt === "trio") {
      drawings = pickCategoryBalanced(published, 3, override.preferredIds || []);
    } else if (override.infoArt === "envelope") {
      drawings = pickCategoryBalanced(published, 1, override.preferredIds || []);
    } else {
      drawings = [];
    }
  }

  const defaultTint =
    template === "guide"
      ? "yellow"
      : template === "tool"
        ? "lavender"
        : template === "info"
          ? "slate"
          : "mint";

  const shortFallbackSub = (seo.description || "Original drawing ideas and starting shapes.")
    .split(".")[0]
    .trim();

  return {
    route,
    template,
    tint: override.tint || defaultTint,
    badge:
      override.badge ||
      (template === "guide"
        ? "Step-by-Step Guide"
        : template === "tool"
          ? "Interactive Tool"
          : template === "info"
            ? "Things to Draw Today"
            : "Drawing Ideas"),
    pill: override.pill || "Roll a Drawing",
    headline: override.headline || route.label,
    subtitle: override.subtitle || `${shortFallbackSub}.`,
    toolMode: override.toolMode || "random",
    infoArt: override.infoArt || "document",
    fallbackGraphic: override.fallbackGraphic || "pencil",
    drawings,
    drawingById: new Map(published.map((d) => [d.id, d])),
  };
}

async function generateContactSheet(entries, sheetPath) {
  const cols = 4;
  const thumbW = 360;
  const thumbH = 189;
  const pad = 20;
  const labelH = 34;
  const rows = Math.ceil(entries.length / cols);
  const sheetW = cols * thumbW + (cols + 1) * pad;
  const sheetH = rows * (thumbH + labelH) + (rows + 1) * pad + 64;

  const esc = (s) =>
    String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");

  const bgSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="${sheetW}" height="${sheetH}">
    <rect width="${sheetW}" height="${sheetH}" fill="#EFECE2"/>
    <text x="${pad}" y="42" font-family="sans-serif" font-size="24" font-weight="700" fill="#222849">ThingsToDrawToday.com — Open Graph Preview Contact Sheet (${entries.length} routes · 1200×630)</text>
    ${entries
      .map((e, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const x = pad + col * (thumbW + pad);
        const y = 64 + pad + row * (thumbH + labelH + pad);
        return `<rect x="${x - 1}" y="${y - 1}" width="${thumbW + 2}" height="${thumbH + 2}" rx="8" fill="#FFFFFF" stroke="#222849" stroke-opacity="0.18"/>
          <text x="${x}" y="${y + thumbH + 22}" font-family="sans-serif" font-size="14" font-weight="700" fill="#222849">${esc(e.id)}</text>
          <text x="${x + thumbW}" y="${y + thumbH + 22}" font-family="sans-serif" font-size="12" text-anchor="end" fill="#47536B">${esc(e.template)} · ${esc(e.kb)}KB</text>`;
      })
      .join("\n")}
  </svg>`;

  const composites = await Promise.all(
    entries.map(async (e, i) => {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const x = pad + col * (thumbW + pad);
      const y = 64 + pad + row * (thumbH + labelH + pad);
      const buf = await sharp(e.outPath)
        .resize(thumbW, thumbH, { fit: "cover" })
        .png()
        .toBuffer();
      return { input: buf, left: x, top: y };
    }),
  );

  await sharp(Buffer.from(bgSvg, "utf8"))
    .composite(composites)
    .png({ compressionLevel: 9 })
    .toFile(sheetPath);
}

async function main() {
  const args = process.argv.slice(2);
  const sheetIdx = args.indexOf("--contact-sheet");
  const sheetPath = sheetIdx >= 0 ? args[sheetIdx + 1] : null;

  fs.mkdirSync(OUT_DIR, { recursive: true });

  const semiBoldFont = fs.readFileSync(path.join(FONTS_DIR, "NunitoSans-SemiBold.ttf"));
  const extraBoldFont = fs.readFileSync(path.join(FONTS_DIR, "NunitoSans-ExtraBold.ttf"));
  const fonts = [
    { name: "Nunito Sans", data: semiBoldFont, weight: 600, style: "normal" },
    { name: "Nunito Sans", data: extraBoldFont, weight: 800, style: "normal" },
  ];

  const { ROUTE_REGISTRY } = loadRouteRegistry();
  const seoMap = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src", "data", "seo.json"), "utf8"),
  );
  const collections = JSON.parse(
    fs.readFileSync(path.join(ROOT, "src", "data", "collections.json"), "utf8"),
  );
  const collectionsById = new Map(collections.map((c) => [c.id, c]));
  const published = loadPublishedDrawings();

  const summary = [];
  for (const route of ROUTE_REGISTRY) {
    const cfg = buildConfigForRoute(route, seoMap, published, collectionsById);
    const tree =
      cfg.template === "homepage"
        ? await renderHomepage(cfg)
        : cfg.template === "collection"
          ? await renderCollection(cfg)
          : cfg.template === "guide"
            ? await renderGuide(cfg)
            : cfg.template === "tool"
              ? await renderTool(cfg)
              : await renderInfo(cfg);

    const svg = await satori(tree, {
      width: WIDTH,
      height: HEIGHT,
      fonts,
    });

    const outPath = path.join(OUT_DIR, `${route.id}.png`);
    const pngBuf = await sharp(Buffer.from(svg, "utf8"))
      .resize(WIDTH, HEIGHT)
      .png({ compressionLevel: 9 })
      .toBuffer();

    fs.writeFileSync(outPath, pngBuf);
    const kb = Math.round(pngBuf.length / 1024);
    const usedIds = cfg.drawings.map((d) => d.id);
    summary.push({
      id: route.id,
      path: route.path,
      template: cfg.template,
      outPath,
      kb,
      usedIds,
    });
    console.log(
      `[og] ${route.id.padEnd(28)} ${cfg.template.padEnd(10)} ${String(kb).padStart(4)}KB  [${usedIds.join(", ") || "svg-fallback"}]`,
    );
  }

  if (sheetPath) {
    fs.mkdirSync(path.dirname(sheetPath), { recursive: true });
    await generateContactSheet(summary, sheetPath);
    console.log(`[og] Contact sheet written to ${sheetPath}`);
  }

  console.log(
    `Generated ${summary.length} Open Graph images (${WIDTH}x${HEIGHT} PNG) using ${published.length} published drawings.`,
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
