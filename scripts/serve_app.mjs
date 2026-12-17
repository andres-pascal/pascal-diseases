#!/usr/bin/env node
/**
 * Zero-dependency local static HTTP server for apps/pascal-clinico/ with pre-compressed gzip support.
 * Usage: node scripts/serve_app.mjs [port]
 */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const APP_DIR = path.resolve(HERE, "..", "apps", "pascal-clinico");
const PORT = Number(process.argv[2] ?? process.env.PORT ?? 4173);

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
};

const COMPRESSIBLE = new Set([".html", ".js", ".mjs", ".css", ".json", ".svg"]);

const server = http.createServer((req, res) => {
  const urlPath = (req.url || "/").split("?")[0];
  const rel = urlPath === "/" ? "/index.html" : urlPath;
  const fullPath = path.normalize(path.join(APP_DIR, rel));
  if (!fullPath.startsWith(APP_DIR)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }
  if (!fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404);
    res.end("Not Found");
    return;
  }
  const ext = path.extname(fullPath).toLowerCase();
  const mime = MIME[ext] || "application/octet-stream";
  const acceptGzip = /\bgzip\b/i.test(String(req.headers["accept-encoding"] ?? ""));

  if (acceptGzip && COMPRESSIBLE.has(ext)) {
    const gzPath = fullPath + ".gz";
    if (fs.existsSync(gzPath)) {
      res.writeHead(200, { "Content-Type": mime, "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
      fs.createReadStream(gzPath).pipe(res);
      return;
    }
    res.writeHead(200, { "Content-Type": mime, "Content-Encoding": "gzip", Vary: "Accept-Encoding" });
    fs.createReadStream(fullPath).pipe(zlib.createGzip()).pipe(res);
    return;
  }

  res.writeHead(200, { "Content-Type": mime });
  fs.createReadStream(fullPath).pipe(res);
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Pascal Clínico offline app running at http://127.0.0.1:${PORT}/ (gzip enabled)`);
});
