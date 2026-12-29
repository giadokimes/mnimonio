/* Μνημόνιο Τσέπης — Service Worker (mnim-v20)
   v10: κατηγορία Ζώα — κωδικοποιημένο ν.4830/2021 έως ν.5270/2026,
        Εγκ. ΥΠΕΣ 23/67430/23.12.2025, 80 κάρτες.
   v15: αμφιβολίες πεδίου σε data/answers.js (24 κελιά / 96 απαντήσεις, funnel — ΟΧΙ κάρτες),
        πίνακες προστίμων/ποινών (data/penalties.js), +54 καταχωρήσεις στο legal.js.
   v16: ένα sticky topstack (κεφαλίδα+chips) — τέλος το μετρημένο top που άφηνε κενό
        και έριχνε τα chips πάνω στις κάρτες. Τίτλοι καρτών δεν κόβονται (min-width:0).
   v18: κανόνας ΟΧΙ EMOJI — assets/glyphs.js αντικαθιστά ★☆●◐○▸▾ με SVG και αφαιρεί τα υπόλοιπα.
   Διαχειρίζεται ΜΟΝΟ caches "mnim-*" — προστασία sibling apps στο ίδιο origin. */

const CACHE_VERSION = "mnim-v20";

const CORE = ["./", "./index.html"];

const DATA = [
  "./data/core.js",
  "./data/legal.js",
  "./data/penalties.js",
  "./data/domains/episodes.js",
  "./data/domains/noise.js",
  "./data/domains/dv.js",
  "./data/domains/animals.js",
  "./data/domains/shops.js",
  "./data/domains/minors.js",
  "./data/domains/kok.js",
  "./data/domains/planning.js",
  "./data/answers.js",
  "./assets/cards.js",
  "./assets/glyphs.js",
  "./assets/pedio.js",
  "./assets/amounts.js"
];

const OPTIONAL = [
  "./manifest.json",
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
      keys.filter((k) => k.indexOf("mnim-") === 0 && k !== CACHE_VERSION).map((k) => caches.delete(k))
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
        return (await caches.match("./index.html")) || (await caches.match("./")) || Response.error();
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
