const CACHE = "nuestro-viaje-v13";
const ASSETS = ["./", "index.html", "style.css", "config.js", "art.js", "people.js", "pintura.js", "figuras3d.js", "puzzles.js", "escena.js", "lugares.js", "takos.js", "game.js", "manifest.webmanifest",
  "fonts/young-serif.woff2", "fonts/nunito.woff2", "pintura/madrid.webp", "pintura/noche.webp", "pintura/granada-lejos.webp", "pintura/granada-cerca.webp", "pintura/barrio.webp", "pintura/casa.webp", "lugares/alcala-n.webp", "lugares/alcala-o.webp", "lugares/correos.webp", "lugares/deposito-d.webp", "lugares/fuente.webp", "lugares/guitarra.webp", "lugares/matadero-d.webp", "lugares/matadero-l.webp", "lugares/metro-d.webp", "lugares/metro.webp", "lugares/metropolis-n.webp", "lugares/metropolis.webp", "lugares/oso.webp", "lugares/portal-d.webp", "lugares/telescopio.webp", "lugares/tocadiscos.webp", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return res;
  }).catch(() => caches.match("index.html"))));
});
