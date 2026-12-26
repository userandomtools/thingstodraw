import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { createRequire } from "node:module";
import ts from "typescript";
import { generateSyntheticCatalog } from "./fixtures/generate-synthetic-catalog.mjs";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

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
        const base = path.join(ROOT, "src", spec.slice(2));
        if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
        return loadModule(fs.existsSync(`${base}.ts`) ? `${base}.ts` : base);
      }
      if (spec.startsWith(".")) {
        const base = path.resolve(path.dirname(resolved), spec);
        if (base.endsWith(".json")) return JSON.parse(fs.readFileSync(base, "utf8"));
        return loadModule(fs.existsSync(`${base}.ts`) ? `${base}.ts` : base);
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

const load = createTsLoader();
const drawingsMod = load(path.join(ROOT, "src/lib/drawings.ts"));

function kb(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

function measureSet(label, rawRecords) {
  const fullDetailsBytes = Buffer.byteLength(
    JSON.stringify(drawingsMod.toPublicDrawingDetails(rawRecords)),
    "utf8",
  );
  const fullCardsBytes = Buffer.byteLength(
    JSON.stringify(drawingsMod.toPublicDrawingCards(rawRecords)),
    "utf8",
  );
  const indexBytes = Buffer.byteLength(
    JSON.stringify(drawingsMod.toCatalogIndexEntries(rawRecords)),
    "utf8",
  );
  const singleDetailBytes = Buffer.byteLength(
    JSON.stringify(drawingsMod.toPublicDrawingDetail(rawRecords[0])),
    "utf8",
  );
  const initialClientBytes = indexBytes + singleDetailBytes;
  const savedPct = (((fullDetailsBytes - initialClientBytes) / fullDetailsBytes) * 100).toFixed(1);

  console.log(
    `${label.padEnd(10)} | Full Details: ${kb(fullDetailsBytes).padStart(9)} | Full Cards: ${kb(fullCardsBytes).padStart(9)} | Index + 1 Detail: ${kb(initialClientBytes).padStart(9)} (${savedPct}% smaller)`,
  );
}

console.log("Serialized Client Payload Comparison (JSON UTF-8 bytes, uncompressed):");
measureSet("9 real", drawingsMod.getAllDrawings());
measureSet("120 synth", generateSyntheticCatalog(120));
measureSet("600 synth", generateSyntheticCatalog(600));
