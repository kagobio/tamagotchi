const CACHE = "nuestro-viaje-v31";
const TEMAS = ["madrid", "tribunal", "moto", "prosperidad", "granada", "legazpi", "dolomitas", "boda", "casa"], ESCENAS = [...[...TEMAS, "ruta", "puerto"].map(t => `escenas/${t}.js`), ...["f001", "f003", "f005", "f011", "f017", "m002", "m004", "m009", "m024"].map(t => `escenas/gente/${t}.webp`)];
const ASSETS = ["./", "style.css", "config.js", "art.js", "people.js", "pintura.js", "figuras3d.js", "retos.js", "escena.js", "lugares.js", "takos.js", "concierto.js", "game.js", "manifest.webmanifest",
  "fonts/young-serif.woff2", "fonts/nunito.woff2", "fonts/caveat.woff2", "fonts/rotulador.woff2", "pintura/madrid.webp", "pintura/noche.webp", "pintura/granada-lejos.webp", "pintura/granada-cerca.webp", "pintura/barrio.webp", "pintura/dolomitas.webp", "pintura/casa.webp", "pintura/barra.webp", "pintura/sala.webp", "pintura/concierto.webp", "pintura/publico-lejos.webp", "pintura/publico-medio.webp", "pintura/publico-cerca.webp", ...TEMAS.map(t => `mapa/${t}.webp`), "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS))); self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
// Los escenarios pesan más: se guardan de uno en uno cuando el juego ya lleva un rato abierto.
self.addEventListener("message", e => { if (e.data && e.data.guarda) e.waitUntil(caches.open(CACHE).then(async c => { for (const u of [...e.data.guarda, ...ESCENAS]) if (!await c.match(u)) await c.add(u).catch(() => {}); })); });
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Entrar al juego es siempre "./": hay alojamientos que redirigen index.html y Safari no admite servir esa redirección.
  const entra = e.request.mode === "navigate";
  e.respondWith((entra ? caches.match("./") : caches.match(e.request)).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && !res.redirected) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return res;
  }).catch(() => caches.match("./"))));
});
