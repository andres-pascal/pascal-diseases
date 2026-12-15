/**
 * Pascal Clínico v2.2.0 — Offline-First PWA Service Worker
 * Pre-caches the entire @pascal-dx/core v2.2.0 ESM engine and clinical cube so the app
 * runs 100% offline on Android Chrome, iOS Safari, and Desktop WebViews.
 * Returns structured JSON 503 (never HTML!) when a /data/* or .json request fails offline.
 */

const CACHE_NAME = "pascal-clinico-v2.5.1-narrative";

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=2.5.1",
  "./app.js?v=2.5.1",
  "./pascal_mascot.js",
  "./manifest.json",
  "./icons/pascal-icon.svg",
  "./core/index.js",
  "./core/constants.js",
  "./core/types.js",
  "./core/sha256.js",
  "./core/validator.js",
  "./core/maturity.js",
  "./core/diagnosis.js",
  "./core/explorer.js",
  "./core/criteria.js",
  "./core/concomitant_bridge.js",
  "./core/cube.js",
  "./core/narrative.js",
  "./core/shards.js",
  "./core/engine_core_v3.js",
  "./core/manifest_v3.js",
  "./core/cube_seed_v2.js",
  "./data/shards/manifest_v3.json",
  "./data/shards/engine_core_v3.json",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_ASSETS.map((asset) =>
            fetch(new Request(asset, { cache: "no-cache" })).then((resp) => {
              if (resp && resp.ok) return cache.put(asset, resp);
            }),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isDataRequest = url.pathname.includes("/data/") || url.pathname.endsWith(".json");

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response && response.status === 200 && response.type === "basic") {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        }
        return response;
      })
      .catch(() =>
        caches.match(event.request).then((cached) => {
          if (cached) return cached;
          if (isDataRequest) {
            return new Response(
              JSON.stringify({ offline: true, error: "resource_unavailable_offline", path: url.pathname }),
              { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
            );
          }
          return caches.match("./index.html");
        }),
      ),
  );
});
