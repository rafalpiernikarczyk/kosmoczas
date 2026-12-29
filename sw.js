const CACHE_NAME = "wehikul-czasu-v7";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./manifest.webmanifest?v=7",
  "./favicon.png",
  "./icon-192.png",
  "./icon-512.png"
];
const MEDIA_ASSETS = ['./deepspace.mp3', './droga_mleczna.jpg', './ic1396.jpg', './ic1805.jpg', './ic1805_ic1848.jpg', './ic1848.jpg', './ic405.jpg', './lancuch_markariana.jpg', './m13.jpg', './m31-ha.jpg', './m31.jpg', './m33.jpg', './m38.jpg', './m44.jpg', './m45.jpg', './m81.jpg', './ngc1491.jpg', './ngc1499.jpg', './ngc281.jpg', './ngc7000.jpg', './ngc7635.jpg', './ngc869_ngc884.jpg', './triplet_lwa.jpg'];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  if (event.request.mode === "navigate" || url.pathname.endsWith(".html") || url.pathname.endsWith(".webmanifest")) {
    event.respondWith(
      fetch(event.request, { cache: "no-store" })
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => caches.match(event.request).then((r) => r || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      });
    })
  );
});
