#!/usr/bin/env node
/**
 * Zero-dependency ESM builder for @pascal-dx/core v2.0.0
 * Uses Node >= 24 built-in `module.stripTypeScriptTypes` to emit pure browser / WebView / Capacitor / React Native
 * compatible ES Modules in packages/core/dist/ and syncs them into apps/pascal-clinico/core/.
 */

import fs from "node:fs";
import path from "node:path";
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

// 1. Emit minified cube_seed_v2.js (~40% smaller payload, universal ESM for WebViews/Safari)
const cubeJsonPath = path.join(SRC_DIR, "cube_seed_v2.json");
const cubeJsonMin = JSON.stringify(JSON.parse(fs.readFileSync(cubeJsonPath, "utf-8")));
const cubeJsContent = `// Auto-generated minified from packages/core/src/cube_seed_v2.json\nconst cube = ${cubeJsonMin};\nexport default cube;\n`;
fs.writeFileSync(path.join(DIST_DIR, "cube_seed_v2.js"), cubeJsContent, "utf-8");
fs.writeFileSync(path.join(APP_CORE_DIR, "cube_seed_v2.js"), cubeJsContent, "utf-8");

// 1b. Sync ICD-11 Chapter Shards & Compact Engine Core v3 into apps/pascal-clinico/data/shards/
let syncedShards = 0;
if (fs.existsSync(SHARDS_SRC_DIR)) {
  fs.mkdirSync(APP_SHARDS_DIR, { recursive: true });
  for (const oldF of fs.readdirSync(APP_SHARDS_DIR)) {
    if (oldF.endsWith(".json")) fs.unlinkSync(path.join(APP_SHARDS_DIR, oldF));
  }
  for (const f of fs.readdirSync(SHARDS_SRC_DIR).filter((x) => x.endsWith(".json")).sort()) {
    fs.copyFileSync(path.join(SHARDS_SRC_DIR, f), path.join(APP_SHARDS_DIR, f));
    syncedShards += 1;
  }
  // Emit ESM engine_core_v3.js & manifest_v3.js for zero-fetch offline hydration
  const ecPath = path.join(SHARDS_SRC_DIR, "engine_core_v3.json");
  const mfPath = path.join(SHARDS_SRC_DIR, "manifest_v3.json");
  if (fs.existsSync(ecPath)) {
    const ecJs = `// Auto-generated from data/shards/engine_core_v3.json\nconst engineCore = ${fs.readFileSync(ecPath, "utf-8").trim()};\nexport default engineCore;\n`;
    fs.writeFileSync(path.join(DIST_DIR, "engine_core_v3.js"), ecJs, "utf-8");
    fs.writeFileSync(path.join(APP_CORE_DIR, "engine_core_v3.js"), ecJs, "utf-8");
  }
  if (fs.existsSync(mfPath)) {
    const mfJs = `// Auto-generated from data/shards/manifest_v3.json\nconst manifest = ${fs.readFileSync(mfPath, "utf-8").trim()};\nexport default manifest;\n`;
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

  // Rewrite JSON import with attributes to universal cube_seed_v2.js import
  js = js.replace(
    /from\s+["']\.\/cube_seed_v2\.json["']\s+with\s*\{\s*type\s*:\s*["']json["']\s*\}/g,
    'from "./cube_seed_v2.js"',
  );
  // Rewrite relative .ts imports/exports to .js
  js = js.replace(/(from\s+["']\.\/[^"']+)\.ts(["'])/g, "$1.js$2");
  // Drop pure type-only barrel export (types.ts compiles to empty module, safe to keep or skip)
  const outName = file.replace(/\.ts$/, ".js");
  fs.writeFileSync(path.join(DIST_DIR, outName), js, "utf-8");
  fs.writeFileSync(path.join(APP_CORE_DIR, outName), js, "utf-8");
  emitted += 1;
}

console.log(`Built @pascal-dx/core ESM (${emitted} modules + minified cube_seed_v2.js + ${syncedShards} shard files) -> packages/core/dist/ & apps/pascal-clinico/core/`);
