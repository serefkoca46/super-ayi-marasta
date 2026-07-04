// Süper Ayı Maraş'ta — service worker: çevrimdışı oyun için cache-first
const KASA = "super-ayi-v1";
const VARLIKLAR = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png",
  "./apple-touch-icon.png",
  "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(KASA).then((k) => k.addAll(VARLIKLAR)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((adlar) => Promise.all(adlar.filter((a) => a !== KASA).map((a) => caches.delete(a))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((cevap) => {
      const ag = fetch(e.request)
        .then((taze) => {
          if (taze && taze.status === 200)
            caches.open(KASA).then((k) => k.put(e.request, taze.clone())).catch(() => {});
          return taze.clone();
        })
        .catch(() => cevap);
      return cevap || ag;
    })
  );
});
