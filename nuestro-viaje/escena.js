/** Capas de la pantalla. Los fondos son imágenes que solo se desplazan, así la gráfica hace el trabajo y no se repinta nada. */
(() => {
"use strict";
const { SC, U, TOP, TILE_H, VH, YO, img } = Pintura, $ = id => document.getElementById(id), st = $("stage"), mundo = $("mundo"), G = Art.G;
let s = 1, W = 800, sc = null, tema = "", far = null, road = null, wash = -1, frame = 0, modo = "", capas = new Map();
const px = v => (v * s).toFixed(2) + "px", caja = (e, x, y, w, h) => { e.style.left = px(x); e.style.top = px(y); e.style.width = px(w); e.style.height = px(h); };
const pega = (e, x, y, w, h, cls = "") => { e.className = "capa " + cls; e.draggable = false; caja(e, x, y, w, h); mundo.append(e); return e; };
/** Copia de una pintura al tamaño exacto de pantalla: queda lista en la gráfica y no se vuelve a descodificar. */
function lamina(im, w, h) { const c = document.createElement("canvas"), k = s * Math.min(devicePixelRatio || 1, 2), z = Math.min(1, im.width / (w * k)); c.width = Math.max(1, Math.round(w * k * z)); c.height = Math.max(1, Math.round(h * k * z)); const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; x.drawImage(im, 0, 0, c.width, c.height); return c; }
let tres = false, ch = null; const takos = c => { const r = c.recuerdos.find(m => m.rotulo); return r && Takos.local(r.rotulo); };
function monta(id, cap) {
  if (cap) ch = cap;
  tema = id; sc = SC[id]; const L = st.querySelector(".calle"); tres = !!sc && !!window.Calle && !!ch && Calle.monta(id, { ...img, oso: Lugares.img.oso, takos: takos(ch) }, ch); if (L) L.style.display = tres ? "" : "none"; st.querySelectorAll("canvas.capa").forEach(c => c.width = c.height = 0); mundo.textContent = ""; st.querySelectorAll(".suelta").forEach(e => e.remove()); capas.clear(); far = road = null; wash = -1; if (!sc) return; const im = img[sc.tile], top = TOP + (sc.dy || 0); if (!im || tres) return;
  if (sc.far && img[sc.far]) { const f = img[sc.far], w = Math.max(1390, W * 1.12), h = w * f.height / f.width; far = lamina(f, w, h); far.className = "capa suelta"; caja(far, 0, 372 - h * .93, w, h); far.dataset.w = w; st.insertBefore(far, mundo); }
  const w = im.width * U, h = im.height * U; for (let n = 0; n * w < sc.world; n++) { const e = pega(lamina(im, w, h), n * w - .6, top, w + 1.2, h); if (n % 2 && !sc.solo) e.style.transform = "scaleX(-1)"; }
  if (sc.road) { const y = top + TILE_H, r = Pintura.roadTex(); road = document.createElement("div"); road.className = "capa suelta"; caja(road, 0, y - 1, W + 520, 82); road.style.backgroundImage = `url(${r.toDataURL()})`; road.style.backgroundSize = `${px(512)} ${px(82)}`; st.insertBefore(road, mundo.nextSibling); for (let n = 0; n * 1250 < sc.world; n++) { const x = n % 2 ? n * 1250 + 461 : n * 1250 + 789, e = document.createElement("div"); e.style.background = "radial-gradient(closest-side,rgba(255,197,116,.42),rgba(255,197,116,.16) 40%,transparent)"; pega(e, x - 210, y + 26 - 34, 420, 68); } }
  $("wash").style.background = `rgb(${sc.wash[0]})`;
}
/** Coloca (una vez) una imagen en el mundo y la mantiene visible mientras se siga pidiendo cada fotograma. y: borde superior. */
function capa(k, hace, x, y, w, h, op = 1, tr = "") {
  if (tres) return;   let c = capas.get(k); if (!c) { const e = pega(hace(), x, y + YO, w, h); c = { e, x, w, op: 1, tr: "", on: true }; capas.set(k, c); }
  c.f = frame; if (!c.on) { c.on = true; c.e.style.visibility = "visible"; } if (Math.abs(op - c.op) > .012 || op === 1 && c.op !== 1) { c.e.style.willChange = "opacity"; c.e.style.opacity = c.op = op; } if (tr !== c.tr) { c.e.style.willChange = "transform"; c.e.style.transformOrigin = "50% 100%"; c.e.style.transform = c.tr = tr; }
}
const sombra = (k, x, w, b, a) => capa("s" + k, () => { const e = document.createElement("div"); e.style.background = `radial-gradient(closest-side,rgba(30,18,30,${a}) 30%,transparent)`; return e; }, x - w * .56, G - b + 2 - w * .028, w * 1.12, w * .056);
function mueve(cam) {
  if (tres) return;   mundo.style.transform = `translate3d(${(-cam * s).toFixed(2)}px,0,0)`; const u = Math.max(0, Math.min(1, cam / Math.max(1, sc.world - W)));
  if (far) far.style.transform = `translate3d(${(-(far.dataset.w - W) * u * s).toFixed(2)}px,0,0)`; if (road) road.style.transform = `translate3d(${(-(cam % 512) * s).toFixed(2)}px,0,0)`;
  const a = Math.round((sc.wash[1] + (sc.wash[2] - sc.wash[1]) * u) * 50) / 50; if (a !== wash) $("wash").style.opacity = wash = a;
}
/** Oculta lo que nadie ha pedido en este fotograma. */
function cierra(cam, W) { for (const c of capas.values()) if (c.f !== frame && c.on && c.x < cam + W && c.x + c.w > cam) { c.on = false; c.e.style.visibility = "hidden"; } frame++; }
/** juego: escenario · mesa: minijuego con fondo fijo · lienzo: todo lo pinta el lienzo principal. */
function pon(m, fijo) { if (m === modo) return; modo = m; document.body.dataset.capas = m; const f = $("fijo"); f.textContent = ""; if (m === "mesa" && fijo) f.append(fijo()); }
addEventListener("calle", () => { if (tema) monta(tema); });
window.Escena = { get tres() { return tres; }, monta, lamina, capa, sombra, mueve, cierra, pon, get modo() { return modo; }, talla(escala, ancho) { s = escala; W = ancho; modo = ""; if (tema && !(tres && Calle.activa)) monta(tema); } };
})();
