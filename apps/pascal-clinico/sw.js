/**
 * Pascal Clínico v6.2 — Offline-First PWA Service Worker (Compact Core + LRU Chapter Shards)
 * Pre-caches ONLY the slim @pascal-dx/core runtime + compact engine_core_v3 + manifest_v3 (<2.5 MB)
 * so iOS Safari (50 MB quota) and Android WebViews stay fast and well within memory bounds at N=1,211+.
 * Full chapter prose shards (ch01..ch26.json) are cached on-demand with an LRU cap of 8 chapters.
 * Returns structured JSON 503 (never HTML!) when a /data/* or .json request fails offline.
 */

const CACHE_NAME = "pascal-clinico-v10.1.0-1211L4";
const SHARD_CACHE_NAME = "pascal-clinico-shards-v10.1.0";
const MAX_CACHED_CHAPTER_SHARDS = 8;

const PRECACHE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css?v=10.1.0",
  "./app.js?v=10.1.0",
  "./pascal_mascot.js",
  "./manifest.json",
  "./icons/pascal-icon.svg",
  "./core/runtime.js",
  "./core/rx_contract_v21.js",
  "./core/semiology_dictionary.js",
  "./core/semiology_dictionary_v1.js",
  "./core/constants.js",
  "./core/types.js",
  "./core/sha256.js",
  "./core/validator.js",
  "./core/maturity.js",
  "./core/diagnosis.js",
  "./core/explorer.js",
  "./core/criteria.js",
  "./core/concomitant_bridge.js",
  "./core/narrative.js",
  "./core/shards.js",
  "./core/engine_core_v3.js",
  "./core/manifest_v3.js",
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
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k !== CACHE_NAME && k !== SHARD_CACHE_NAME)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function putShardWithLru(request, response) {
  const cache = await caches.open(SHARD_CACHE_NAME);
  await cache.delete(request);
  await cache.put(request, response);
  const keys = await cache.keys();
  if (keys.length > MAX_CACHED_CHAPTER_SHARDS) {
    const excess = keys.length - MAX_CACHED_CHAPTER_SHARDS;
    for (let i = 0; i < excess; i += 1) {
      await cache.delete(keys[i]);
    }
  }
}

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  const isChapterShard = /\/data\/shards\/ch[^/]+\.json$/i.test(url.pathname);
  const isDataRequest = url.pathname.includes("/data/") || url.pathname.endsWith(".json");
  const isVersionedCore = url.pathname.includes("/core/");

  if (isChapterShard) {
    event.respondWith(
      caches.open(SHARD_CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request)
            .then((response) => {
              if (response && response.status === 200 && response.type === "basic") {
                putShardWithLru(event.request, response.clone()).catch(() => {});
              }
              return response;
            })
            .catch(
              () =>
                new Response(
                  JSON.stringify({ offline: true, error: "resource_unavailable_offline", path: url.pathname }),
                  { status: 503, headers: { "Content-Type": "application/json; charset=utf-8" } },
                ),
            );
        }),
      ),
    );
    return;
  }

  if (isVersionedCore) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(event.request).then((cached) => {
          if (cached) return cached;
          return fetch(event.request).then((response) => {
            if (response && response.status === 200 && response.type === "basic") {
              cache.put(event.request, response.clone());
            }
            return response;
          });
        }),
      ),
    );
    return;
  }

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
