#!/usr/bin/env node
/**
 * Zero-dependency ESM builder for @pascal-dx/core v2.2.0 (Pre-Scale v6.2 Mobile/PWA Architecture)
 * - Uses Node built-in `module.stripTypeScriptTypes` to emit pure browser / WebView / Capacitor ESM.
 * - Uses `JSON.parse("...")` for data modules (2-3x faster parse & ~50% lower peak JSC AST RAM on iOS Safari).
 * - Never ships the monolithic `cube_seed_v2.js` into `apps/pascal-clinico/core/` (PWA runs 100% sharded!).
 * - Emits `.json.gz` pre-compressed shards for gzip-aware static servers / CDNs.
 */

import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { stripTypeScriptTypes } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const SRC_DIR = path.join(ROOT, "packages", "core", "src");
const DIST_DIR = path.join(ROOT, "packages", "core", "dist");
const APP_CORE_DIR = path.join(ROOT, "apps", "pascal-clinico", "core");
const SHARDS_SRC_DIR = path.join(ROOT, "data", "shards");
const APP_SHARDS_DIR = path.join(ROOT, "apps", "pascal-clinico", "data", "shards");

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.mkdirSync(APP_CORE_DIR, { recursive: true });

function emitJsonParseEsm(comment, minJson) {
  return `// ${comment}\nconst data = JSON.parse(${JSON.stringify(minJson)});\nexport default data;\n`;
}

// 1. Emit lightweight rx_contract_v21.js (~35 KB) & semiology_dictionary_v1.js to BOTH dist/ and apps/pascal-clinico/core/
const rxContractPath = path.join(SRC_DIR, "rx_contract_v21.json");
const rxMin = JSON.stringify(JSON.parse(fs.readFileSync(rxContractPath, "utf-8")));
const rxJsContent = emitJsonParseEsm("Auto-generated from packages/core/src/rx_contract_v21.json", rxMin);
fs.writeFileSync(path.join(DIST_DIR, "rx_contract_v21.js"), rxJsContent, "utf-8");
fs.writeFileSync(path.join(APP_CORE_DIR, "rx_contract_v21.js"), rxJsContent, "utf-8");

const semDictPath = path.join(SRC_DIR, "semiology_dictionary_v1.json");
if (fs.existsSync(semDictPath)) {
  const semMin = JSON.stringify(JSON.parse(fs.readFileSync(semDictPath, "utf-8")));
  const semJsContent = emitJsonParseEsm("Auto-generated from packages/core/src/semiology_dictionary_v1.json", semMin);
  fs.writeFileSync(path.join(DIST_DIR, "semiology_dictionary_v1.js"), semJsContent, "utf-8");
  fs.writeFileSync(path.join(APP_CORE_DIR, "semiology_dictionary_v1.js"), semJsContent, "utf-8");
}

// 1a. Emit cube_seed_v2.js ONLY into packages/core/dist/ (Node/library consumers); NEVER bloat PWA!
const cubeJsonPath = path.join(SRC_DIR, "cube_seed_v2.json");
const cubeJsonMin = JSON.stringify(JSON.parse(fs.readFileSync(cubeJsonPath, "utf-8")));
const cubeJsContent = emitJsonParseEsm("Auto-generated minified from packages/core/src/cube_seed_v2.json", cubeJsonMin);
fs.writeFileSync(path.join(DIST_DIR, "cube_seed_v2.js"), cubeJsContent, "utf-8");
const staleAppCubeJs = path.join(APP_CORE_DIR, "cube_seed_v2.js");
if (fs.existsSync(staleAppCubeJs)) fs.unlinkSync(staleAppCubeJs);

// 1b. Sync ICD-11 Chapter Shards & Compact Engine Core v3 into apps/pascal-clinico/data/shards/ (+ .gz!)
let syncedShards = 0;
if (fs.existsSync(SHARDS_SRC_DIR)) {
  fs.mkdirSync(APP_SHARDS_DIR, { recursive: true });
  for (const oldF of fs.readdirSync(APP_SHARDS_DIR)) {
    if (oldF.endsWith(".json") || oldF.endsWith(".json.gz")) {
      fs.unlinkSync(path.join(APP_SHARDS_DIR, oldF));
    }
  }
  for (const f of fs.readdirSync(SHARDS_SRC_DIR).filter((x) => x.endsWith(".json")).sort()) {
    const srcPath = path.join(SHARDS_SRC_DIR, f);
    const dstPath = path.join(APP_SHARDS_DIR, f);
    const buf = fs.readFileSync(srcPath);
    fs.writeFileSync(dstPath, buf);
    fs.writeFileSync(dstPath + ".gz", zlib.gzipSync(buf, { level: 9 }));
    syncedShards += 1;
  }
  // Emit JSON.parse()-wrapped ESM engine_core_v3.js & manifest_v3.js for fast low-RAM iOS Safari boot
  const ecPath = path.join(SHARDS_SRC_DIR, "engine_core_v3.json");
  const mfPath = path.join(SHARDS_SRC_DIR, "manifest_v3.json");
  if (fs.existsSync(ecPath)) {
    const ecJs = emitJsonParseEsm("Auto-generated from data/shards/engine_core_v3.json", fs.readFileSync(ecPath, "utf-8").trim());
    fs.writeFileSync(path.join(DIST_DIR, "engine_core_v3.js"), ecJs, "utf-8");
    fs.writeFileSync(path.join(APP_CORE_DIR, "engine_core_v3.js"), ecJs, "utf-8");
  }
  if (fs.existsSync(mfPath)) {
    const mfJs = emitJsonParseEsm("Auto-generated from data/shards/manifest_v3.json", fs.readFileSync(mfPath, "utf-8").trim());
    fs.writeFileSync(path.join(DIST_DIR, "manifest_v3.js"), mfJs, "utf-8");
    fs.writeFileSync(path.join(APP_CORE_DIR, "manifest_v3.js"), mfJs, "utf-8");
  }
}

// 2. Strip TypeScript types from every .ts file and rewrite relative imports to .js
const files = fs.readdirSync(SRC_DIR).filter((f) => f.endsWith(".ts")).sort();
let emitted = 0;

for (const file of files) {
  const fullPath = path.join(SRC_DIR, file);
  const src = fs.readFileSync(fullPath, "utf-8");
  let js = stripTypeScriptTypes(src, { mode: "transform", sourceUrl: file });

  js = js.replace(
    /from\s+["']\.\/cube_seed_v2\.json["']\s+with\s*\{\s*type\s*:\s*["']json["']\s*\}/g,
    'from "./cube_seed_v2.js"',
  );
  js = js.replace(
    /from\s+["']\.\/rx_contract_v21\.json["']\s+with\s*\{\s*type\s*:\s*["']json["']\s*\}/g,
    'from "./rx_contract_v21.js"',
  );
  js = js.replace(
    /from\s+["']\.\/semiology_dictionary_v1\.json["']\s+with\s*\{\s*type\s*:\s*["']json["']\s*\}/g,
    'from "./semiology_dictionary_v1.js"',
  );
  js = js.replace(/(from\s+["']\.\/[^"']+)\.ts(["'])/g, "$1.js$2");

  const outName = file.replace(/\.ts$/, ".js");
  fs.writeFileSync(path.join(DIST_DIR, outName), js, "utf-8");
  // Keep monolithic cube.js & index.js out of PWA precache surface? Keep index.js only in dist; app uses runtime.js!
  if (outName !== "cube.js") {
    fs.writeFileSync(path.join(APP_CORE_DIR, outName), js, "utf-8");
  }
  emitted += 1;
}
const staleAppCubeMod = path.join(APP_CORE_DIR, "cube.js");
if (fs.existsSync(staleAppCubeMod)) fs.unlinkSync(staleAppCubeMod);

console.log(`Built @pascal-dx/core ESM (${emitted} modules, JSON.parse sharded PWA, 0 monolith in app + ${syncedShards} gzip shards) -> packages/core/dist/ & apps/pascal-clinico/core/`);
