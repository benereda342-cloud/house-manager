const files = ["./", "pwa.js", "manifest.json", "icon.svg",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css",
  "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js"];
self.addEventListener("install", e => e.waitUntil(caches.open("app").then(c => c.addAll(files))));
self.addEventListener("fetch", e => {
  const host = new URL(e.request.url).host;
  if (host !== location.host && host !== "cdnjs.cloudflare.com") return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open("app").then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
