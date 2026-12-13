/* Μνημόνιο Τσέπης — Service Worker
   Στρατηγική: network-first για πλοήγηση (φρέσκο περιεχόμενο όταν υπάρχει δίκτυο,
   cache όταν offline), cache-first για στατικά αρχεία.
   Μόνο caches "mnim-*" διαχειρίζεται — προστασία των sibling apps στο ίδιο origin. */

const CACHE_VERSION = "mnim-v1";

/* Απαραίτητος πυρήνας — πρέπει να επιτύχει */
const CORE = [
  "./",
  "./index.html"
];

/* Προαιρετικά — αν λείπουν, η εγκατάσταση ΔΕΝ αποτυγχάνει */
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
  /* Τα data/*.js προστίθενται εδώ κατά την εξαγωγή, με bump του CACHE_VERSION */
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_VERSION);
    await cache.addAll(CORE);
    await Promise.all(OPTIONAL.map((u) => cache.add(u).catch(() => {})));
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

  /* Πλοήγηση: network-first, fallback στην cached εφαρμογή */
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

  /* Στατικά: cache-first, μετά network και αποθήκευση */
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