/* Μνημόνιο Τσέπης — Service Worker (mnim-v3)
   network-first για πλοήγηση, cache-first για στατικά.
   Μόνο caches "mnim-*" διαχειρίζεται — προστασία sibling apps στο ίδιο origin.
   v2: precache των εξωτερικών data/*.js ώστε να δουλεύει offline. */

const CACHE_VERSION = "mnim-v3";

const CORE = [
  "./",
  "./index.html"
];

const DATA = [
  "./data/core.js",
  "./data/legal.js",
  "./data/domains/episodes.js",
  "./data/domains/noise.js",
  "./data/domains/dv.js",
  "./data/domains/animals.js",
  "./data/domains/shops.js",
  "./data/domains/minors.js",
  "./data/domains/kok.js",
  "./data/domains/planning.js"
];

const OPTIONAL = [
  "./manifest.json",
  "./favicon.svg",
  "./icons.html",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(CORE);
    await Promise.all([...DATA, ...OPTIONAL].map((u) => cache.add(u).catch(() => {})));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((k) => k.indexOf("mnim-") === 0 && k !== CACHE_VERSION)
        .map((k) => caches.delete(k))
    );
    await self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    event.respondWith((async () => {
      try {
        const fresh = await fetch(req);
        const cache = await caches.open(CACHE_VERSION);
        cache.put("./index.html", fresh.clone());
        return fresh;
      } catch (e) {
        const cached =
          (await caches.match("./index.html")) ||
          (await caches.match("./"));
        return cached || Response.error();
      }
    })());
    return;
  }

  event.respondWith((async () => {
    const cached = await caches.match(req);
    if (cached) return cached;
    try {
      const res = await fetch(req);
      if (res && res.ok) {
        const cache = await caches.open(CACHE_VERSION);
        cache.put(req, res.clone());
      }
      return res;
    } catch (e) {
      return cached || Response.error();
    }
  })());
});

self.addEventListener("message", (event) => {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
});
