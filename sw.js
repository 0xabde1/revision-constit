const CACHE = "constit-v1";
const FILES = [
  "./", "index.html", "manifest.webmanifest", "vendor/marked.min.js",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png",
  ...["s1", "s2", "s3", "s45", "s6", "s7", "s8", "s9"].map(s => "data/" + s + ".json"),
  ...["01", "02", "03", "04-05", "06", "07", "08", "09"].map(n => "fiches/seance-" + n + ".md")
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first (always fresh when online), cache fallback (works offline).
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok || r.type === "opaque") {
        const copy = r.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy));
      }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match("index.html")))
  );
});
