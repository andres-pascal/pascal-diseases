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

fs.mkdirSync(DIST_DIR, { recursive: true });
fs.mkdirSync(APP_CORE_DIR, { recursive: true });

// 1. Emit cube_seed_v2.js (universal ESM without requiring import attributes in older WebViews)
const cubeJsonPath = path.join(SRC_DIR, "cube_seed_v2.json");
const cubeJsonRaw = fs.readFileSync(cubeJsonPath, "utf-8").trim();
const cubeJsContent = `// Auto-generated from packages/core/src/cube_seed_v2.json\nconst cube = ${cubeJsonRaw};\nexport default cube;\n`;
fs.writeFileSync(path.join(DIST_DIR, "cube_seed_v2.js"), cubeJsContent, "utf-8");
fs.writeFileSync(path.join(APP_CORE_DIR, "cube_seed_v2.js"), cubeJsContent, "utf-8");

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

console.log(`Built @pascal-dx/core ESM (${emitted} modules + cube_seed_v2.js) -> packages/core/dist/ & apps/pascal-clinico/core/`);
