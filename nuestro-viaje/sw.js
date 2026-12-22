const CACHE = "nuestro-viaje-v15";
const ASSETS = ["./", "index.html", "style.css", "config.js", "art.js", "people.js", "pintura.js", "figuras3d.js", "retos.js", "escena.js", "lugares.js", "takos.js", "game.js", "manifest.webmanifest",
  "fonts/young-serif.woff2", "fonts/nunito.woff2", "pintura/madrid.webp", "pintura/noche.webp", "pintura/granada-lejos.webp", "pintura/granada-cerca.webp", "pintura/barrio.webp", "pintura/dolomitas.webp", "pintura/casa.webp", "mapa/madrid.webp", "mapa/moto.webp", "mapa/granada.webp", "mapa/legazpi.webp", "mapa/dolomitas.webp", "mapa/casa.webp", "lugares/oso.webp", "lugares/tocadiscos.webp", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match("index.html"))));
});
