/** Monumentos y objetos de cada escenario, y lo que pasa al tocarlos. Las imágenes salen de modelos 3D propios (lugares/). */
(() => {
"use strict";
const G = Art.G, TAU = Math.PI * 2, img = {}, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = t => 1 - (1 - t) ** 3;
const F = ["oso", "tocadiscos"];
const ready = Promise.all(F.map(k => new Promise(r => { const i = new Image(); i.onload = () => { img[k] = i; r(); }; i.onerror = () => r(); i.src = `lugares/${k}.webp`; })));
let io, L = [], T = 0, extra = [];

// x: centro. w: ancho. b: altura de la base sobre la línea del suelo. m: dónde flota el aviso (respecto al centro y al suelo).
const pon = (k, x, w, b = 0, tr = "") => c => { const i = img[k]; if (i) { const h = w * i.height / i.width; Escena.capa(k, () => Escena.lamina(i, w, h), x - w / 2, G - b - h, w, h, c.globalAlpha, tr); } };
const suelo = (c, x, w, b, a = .4) => Escena.sombra(x, x, w, b, a);
const texto = (c, s, x, y, px, col, font = "800", fam = "Nunito,sans-serif") => { c.font = `${font} ${px}px ${fam}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, x, y); };
const nota = (f, dt, v = .1, len = .9, tipo = "triangle") => io.nota(f, dt, v, len, tipo);
const rayos = (c, x, y, r, col, a) => Art.glow(c, x, y, r, col, a);

const campana = (f, t) => { nota(f, t, .16, 2.6, "sine"); nota(f * 2.01, t, .07, 1.8, "sine"); nota(f * 2.76, t, .035, 1.1, "sine"); };
const cadena = (x, y, n, col) => { for (let i = 0; i < n; i++) io.chispa(x + (Math.random() - .5) * 60, y + (Math.random() - .5) * 30, col[i % col.length]); };

/** Punto de la calle, en metros (a lo largo, alto, hacia el fondo) → coordenadas del juego con la cámara actual. */
const Q = (x, y, d) => { const p = Calle.proj(x, y, d, vista[0], vista[1]); return [p.x, p.y]; }; let vista = [0, 1168];
const metro3d = (x, s) => ({ id: "metro", m: [x, 5.9 * s, 1.4], enc: "metro", label: "Boca de Metro", dibuja() {}, tap(it) { it.apaga = 2.4; for (let i = 0; i < 14; i++) nota(70 + (i % 2) * 14, i * .12, .1, .16, "sawtooth"); nota(659, 1.9, .1, .5); nota(523, 2.15, .1, .8); setTimeout(() => io.mapa(), 1500); } });

const ESC = {
  madrid: () => [
    metro3d(6.6, .82, 1),
    { id: "reloj", m: [13.5, 14.06, 38], label: "El reloj de la Puerta del Sol", dibuja(c, it) { const d = new Date(), k = it.t < 3.2 ? ease(clamp(it.t / 3)) * 12 : 0; Calle.manecillas(d.getHours() + d.getMinutes() / 60 + k, (d.getMinutes() + k * 60) % 60); if (it.on > .02) rayos(c, it.ax, it.ay, 130, "#ffe9a8", .6 * it.on); }, tap(it) { for (let i = 0; i < 4; i++) campana(i % 2 ? 392 : 523, i * .55); io.palomas(); for (let i = 0; i < 70; i++) io.confeti(it.ax + (Math.random() - .5) * 560, -90 - Math.random() * 60); it.apaga = 3.2; io.di("Son las " + new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }) + " en la Puerta del Sol"); } },
    { id: "oso", m: [22.4, 4.1, 2.7], label: "El Oso y el Madroño", dibuja() {}, tap() { for (let i = 0; i < 12; i++) { const [x, y] = Q(22.4 + Math.random() * 1.2, 3.2 + Math.random(), 2.5); extra.push({ x, y, vx: (Math.random() - .5) * 170, vy: -90 * Math.random(), r: 6 + Math.random() * 3, c: "#e0402c", life: 3.4, bota: 1 }); } nota(196, 0, .12, .4, "sawtooth"); nota(147, .16, .12, .6, "sawtooth"); io.di("¡Llueven madroños!"); } },
    { id: "metropolis", m: [45, 12.5, 31], label: "El edificio Metrópolis", dibuja(c, it) { if (it.on > .02) rayos(c, it.ax, it.ay, 240, "#ffd76a", .85 * it.on); }, tap(it) { it.apaga = 3; [523, 659, 784, 1046].forEach((f, i) => nota(f, i * .12, .1, 1)); for (let i = 0; i < 30; i++) io.chispa(it.ax + (Math.random() - .5) * 240, it.ay + (Math.random() - .5) * 110, "#ffd76a"); io.di("La Victoria alada, en lo alto de la cúpula"); } }
  ],
  moto: () => [
    { id: "alcala", m: [14.6, 7.4, 25], cerca: 1100, enc: "alcala", label: "Puerta de Alcalá", dibuja() {}, tap() { for (let k = 0; k < 7; k++) setTimeout(() => { const [x, y] = Q(6 + Math.random() * 17, 9.5 + Math.random() * 4, 34), col = ["#ffd65c", "#ff7a6e", "#8fd0ff", "#c9a4ff", "#9ff0b0"][k % 5]; for (let i = 0; i < 54; i++) { const a = i / 54 * TAU, v = 100 + Math.random() * 100; extra.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.6, c: col, life: 1.4, fu: 1 }); } nota(90, 0, .16, .5, "sine"); nota(1200 + Math.random() * 500, .05, .03, .5); }, k * 300); io.di("¡Fuegos artificiales en la Puerta de Alcalá!"); } },
    { id: "granvia", m: [50, 9.6, 26], cerca: 1100, enc: "granvia", label: "Gran Vía", dibuja(c, it) { const neon = (s, m, px, col, k) => { const on = it.luz, a = on * (Math.sin(T * 23 + k * 9) > -.93 ? 1 : .35) * (it.on > .1 ? .55 + .45 * Math.sign(Math.sin(T * 9 + k * 2)) : 1), [x, y] = Q(...m); if (on < .03) return; c.save(); c.globalAlpha = on; c.fillStyle = "rgba(14,12,40,.86)"; c.beginPath(); c.roundRect(x - 92, y - 29, 184, 58, 10); c.fill(); Art.glow(c, x, y, 130, col, .5 * a); texto(c, s, x, y, px, a > .3 ? "#fffaf0" : "#54507a", "400", '"Young Serif",serif'); c.strokeStyle = col; c.lineWidth = 1.6; c.strokeText(s, x, y); c.restore(); }; neon("GRAN VÍA", [44.2, 5.9, 20], 32, "#ff5a8a", 0); neon("TEATRO", [55.6, 5.9, 20], 34, "#5ad0ff", 1); }, tap(it) { it.apaga = 5; [330, 392, 494, 587, 659].forEach((f, i) => nota(f, i * .1, .07, .35, "square")); io.di("Luces, coches y neones: la Gran Vía de noche"); } }
  ],
  granada: () => [
    { id: "flores", m: [3.2, 3.3, 4.4], label: "La buganvilla", dibuja() {}, tap() { for (let i = 0; i < 60; i++) { const [x, y] = Q(1.6 + Math.random() * 3.2, 2 + Math.random() * 2.6, 4.3); extra.push({ x, y, vx: (Math.random() - .3) * 160, vy: -40 - Math.random() * 60, r: 3 + Math.random() * 3.5, c: ["#d9408c", "#ee6aa8", "#c23382"][i % 3], life: 3 + Math.random() * 2, pet: Math.random() * 6 }); } [784, 988, 1175].forEach((f, i) => nota(f, i * .1, .06, 1, "sine")); io.di("Una lluvia de flores"); } },
    { id: "telescopio", m: [20.6, 2.55, 2.6], label: "Mirar la Alhambra", dibuja() {}, tap(it) { io.mirador(it); }, tarde: 1 },
    { id: "fuente", m: [26.4, 3, 3], label: "La fuente del mirador", dibuja(c, it) { const n = 14 + it.on * 26 | 0, alto = .22 + it.on * 1.1; for (let i = 0; i < n; i++) { const u = (T * 1.25 + i / n) % 1, d = i % 2 ? 1 : -1, [x, y] = Q(26.4 + d * u * (.5 + (i * 7) % 30 * .008 * (.4 + it.on * 1.4)), 1.72 + Math.sin(u * Math.PI) * alto * (.7 + (i % 5) * .08) - u * u * 1.05, 2.9); c.fillStyle = `rgba(232,246,255,${.9 - u * .5})`; c.beginPath(); c.ellipse(x, y, 2.3, 4.6, d * u, 0, 7); c.fill(); } if (it.moneda > 0) { const u = 1 - it.moneda, [x, y] = Q(25 + u * 1.2, .9 + Math.sin(u * Math.PI) * 1.4, 2); c.fillStyle = "#ffd24a"; c.beginPath(); c.ellipse(x, y, 7 * Math.abs(Math.cos(u * 22)) + 1, 7, 0, 0, 7); c.fill(); } }, tap(it) { it.apaga = 4.5; it.moneda = 1; [880, 1174, 1568].forEach((f, i) => nota(f, .7 + i * .1, .07, .9, "sine")); io.di("Moneda dentro. Pedid un deseo"); }, sim(it, dt) { it.moneda = Math.max(0, (it.moneda || 0) - dt * 1.3); } }
  ],
  legazpi: () => [
    metro3d(3.6, .82, 1),
    { id: "matadero", m: [16.4, 7.3, 15.4], enc: "matadero", label: "Matadero Madrid", dibuja(c, it) { if (it.on < .01) return; const cols = ["#ff5a8a", "#ffd65c", "#5ad0ff", "#9ff0b0"]; c.save(); c.globalCompositeOperation = "lighter"; for (let i = 0; i < 4; i++) { const [x, y] = Q(9.6 + i * 4.5, .1, 15), a = Math.sin(T * 1.1 + i * 1.7) * .34, g = c.createLinearGradient(x, y, x + Math.sin(a) * 420, y - 440); g.addColorStop(0, Art.rgba(cols[i], .42 * it.on)); g.addColorStop(1, Art.rgba(cols[i], 0)); c.fillStyle = g; c.beginPath(); c.moveTo(x - 5, y); c.lineTo(x + Math.sin(a) * 470 - 60, y - 460); c.lineTo(x + Math.sin(a) * 470 + 60, y - 460); c.lineTo(x + 5, y); c.fill(); } c.restore(); }, tap(it) { it.apaga = 9; for (let i = 0; i < 12; i++) nota([110, 110, 147, 131][i % 4], i * .28, .13, .24, "sawtooth"); [440, 523, 587, 659, 587, 523].forEach((f, i) => nota(f, .56 + i * .42, .06, .4, "square")); io.di("Se encienden las naves de Matadero"); } },
    { id: "deposito", m: [29.8, 8.2, 25], label: "El depósito de agua", dibuja(c, it) { if (it.on > .02) for (let i = 0; i < 18; i++) { const u = (T * .9 + i / 18) % 1, [x, y] = Q(29.8 + ((i * 37) % 130 - 65) / 26, 9.4 - u * 9, 22.4); c.fillStyle = `rgba(210,238,255,${(1 - u) * .85 * it.on})`; c.beginPath(); c.ellipse(x, y, 2, 8, 0, 0, 7); c.fill(); } }, tap(it) { it.apaga = 3; for (let i = 0; i < 9; i++) nota(500 + Math.random() * 700, i * .13, .05, .18, "sine"); io.di("El viejo depósito, siempre vigilando el barrio"); } },
    { id: "portal", m: [42, 3.65, 5.8], enc: "portal", label: "El portal", dibuja() {}, tap(it) { it.apaga = 3; for (let i = 0; i < 10; i++) nota(i % 2 ? 233 : 220, i * .05, .1, .07, "square"); [523, 659, 784].forEach((f, i) => nota(f, .8 + i * .12, .09, .8)); io.di("¡Bzzz! Abierto"); } }
  ],
  casa: () => [
    { id: "tocadiscos", x: 345, w: 184, b: 6, my: G - 226, r: 90, label: "Poner un disco", dibuja(c, it) { suelo(c, 345, 190, 6); pon("tocadiscos", 345, 184, 6)(c); if (it.on > .05) for (let i = 0; i < 5; i++) { const u = (T * .4 + i / 5) % 1; c.globalAlpha = (1 - u) * it.on; texto(c, i % 2 ? "♪" : "♫", 330 + Math.sin(u * 5 + i) * 36, G - 140 - u * 150, 28, "#8a3a4a"); c.globalAlpha = 1; } }, tap(it) { it.apaga = 8; io.baila(8); io.calla(8); const ac = [[262, 330, 392, 494], [220, 262, 330, 415], [294, 349, 440, 523], [196, 247, 294, 349]]; ac.forEach((a, k) => { nota(a[0] / 2, k * 2, .13, 1.7, "sine"); for (let r = 0; r < 3; r++) a.forEach(f => nota(f, k * 2 + .5 + r * .5, .035, .32)); }); [659, 784, 880, 784, 659, 698, 880, 1046, 988, 784].forEach((f, i) => nota(f, i * .75 + .25, .06, .7, "sine")); io.di("Suena vuestro disco"); } },
    { id: "cuadros", x: 1000, my: G - 330, r: 120, ty: 40, label: "Los cuadros", dibuja(c, it) { if (it.on > .02) for (let i = 0; i < 3; i++) rayos(c, [965, 1153, 1155][i], G - [370, 395, 252][i], 120, "#ffe2a0", .6 * it.on); }, tap(it) { it.apaga = 3; [659, 784, 988].forEach((f, i) => nota(f, i * .14, .08, 1, "sine")); io.di("Los sitios por los que habéis pasado"); setTimeout(() => io.mapa(), 1300); } },
    { id: "ventana", x: 1760, my: G - 330, r: 110, label: "Hacer de noche", dibuja() {}, frente(c, it, x0, W) { if (it.on > .01) { c.fillStyle = `rgba(14,12,58,${.52 * it.on})`; c.fillRect(x0, -110, W, 700); for (const [x, y, r] of [[2110, G - 190, 330], [1760, G - 230, 210], [545, G - 230, 210]]) { c.save(); c.globalCompositeOperation = "lighter"; rayos(c, x, y, r, x === 2110 ? "#ffb55c" : "#6f8cff", .42 * it.on); c.restore(); } for (let i = 0; i < 40; i++) { const x = (i * 197) % 2500, y = -90 + (i * 53) % 230; c.fillStyle = `rgba(255,244,200,${it.on * (.35 + .45 * Math.sin(T * 2 + i * 1.7))})`; c.beginPath(); c.arc(x, y, 1.8, 0, 7); c.fill(); } } }, tap(it) { it.fijo = !it.fijo; it.apaga = it.fijo ? 1e9 : 0; (it.fijo ? [784, 659, 523] : [523, 659, 784]).forEach((f, i) => nota(f, i * .16, .08, 1.2, "sine")); io.di(it.fijo ? "Buenas noches" : "Buenos días"); } }
  ]
};
/** Prepara el escenario. api: nota, di, chispa, confeti, palomas, mapa, baila, calla, mirador, hallazgo, visto(id). */
function build(tema, ch, api) { io = Object.assign(api, { ch }); extra = []; L = (ESC[tema] ? ESC[tema]() : []).map(it => Object.assign({ x: it.m && it.m[0] * 126, r: 90, mx: 0, on: 0, luz: 0, t: 99, apaga: 0, a: 0, hecho: api.visto(it.id) }, it)); prepara(); }
/** Crea ya todas las capas para que no haya tirones al llegar a cada sitio. */
function prepara() { const c = document.createElement("canvas").getContext("2d"); for (const it of L) { if (it.m) { [it.ax, it.ay] = Q(...it.m); continue; } const o = it.on, z = it.luz; it.on = it.luz = 1; it.dibuja(c, it); it.on = o; it.luz = z; } }
function update(dt, px, jugando) {
  T += dt; for (const it of L) { it.t += dt; it.apaga = Math.max(0, it.apaga - dt); it.on = lerp(it.on, it.apaga > .5 ? 1 : 0, Math.min(1, dt * 4)); if (it.cerca) it.luz = lerp(it.luz, Math.abs(px - it.x) < it.cerca ? 1 : 0, Math.min(1, dt * 1.7)); it.a = lerp(it.a, jugando && Math.abs(px - it.x) < 430 ? 1 : 0, Math.min(1, dt * 6)); it.sim && it.sim(it, dt); if (it.enc) { const v = Math.round((it.cerca ? it.luz : it.on) * 50) / 50; if (v !== it.v0) Calle.enciende(it.enc, it.v0 = v); } }
  extra = extra.filter(q => { q.vy += (q.fu ? 70 : 620) * dt; if (q.fu) { q.vx *= 1 - dt * 1.4; q.vy *= 1 - dt * 1.4; } if (q.pet !== undefined) { q.vy = Math.min(q.vy, 90); q.vx += Math.sin(q.life * 5 + q.pet) * 6; } q.x += q.vx * dt; q.y += q.vy * dt; if (q.bota && q.y > G - q.r) { q.y = G - q.r; q.vy *= -.45; q.vx *= .7; } return (q.life -= dt) > 0; });
}
const visible = (x, w, cam, W) => x + w / 2 > cam - 60 && x - w / 2 < cam + W + 60;
function fondo(c, cam, W) { vista = [cam, W]; for (const it of L) if (it.m) { [it.ax, it.ay] = Q(...it.m); it.dibuja(c, it); } else if (visible(it.x, Math.max(it.w || 0, 620), cam, W)) it.dibuja(c, it); for (const q of extra) { c.globalAlpha = clamp(q.life * 1.8); c.fillStyle = q.c; c.beginPath(); c.arc(q.x, q.y, q.r, 0, 7); c.fill(); } c.globalAlpha = 1; }
const alto = it => Math.max(-28, it.m ? it.ay : it.my + (it.ty || 0)), ancla = it => it.m ? it.ax : it.x + it.mx;
/** Avisos: un punto que late sobre lo que se puede tocar, con su nombre al acercarse. */
function avisos(c, cam, W, px) {
  let near = null; for (const it of L) if (it.a > .4 && (!near || Math.abs(it.x - px) < Math.abs(near.x - px))) near = it;
  for (const it of L) { if (it.a < .02 || !visible(ancla(it), 300, cam, W)) continue; const x = ancla(it), y = alto(it) + Math.sin(T * 2.4) * 4, u = (T * .8) % 1; c.globalAlpha = it.a * (it.on > .3 ? .35 : 1); // un rombo de luz que late; al acercarse, su nombre
    if (!it.hecho) { c.strokeStyle = `rgba(255,230,170,${(1 - u) * .95})`; c.lineWidth = 2.5; c.beginPath(); c.arc(x, y, 9 + u * 26, 0, 7); c.stroke(); } const k = it.hecho ? 8 : 11; c.beginPath(); c.moveTo(x, y - k * 1.3); c.lineTo(x + k, y); c.lineTo(x, y + k * 1.3); c.lineTo(x - k, y); c.closePath(); c.lineJoin = "round"; c.strokeStyle = "rgba(14,8,30,.7)"; c.lineWidth = 7; c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); c.fillStyle = it.hecho ? "rgba(14,8,30,.55)" : "#ffc873"; c.fill();
    if (it === near) Art.rotulo(c, it.label, x, y + 38, 24, "#fff6e6"); c.globalAlpha = 1; }
}
function usa(it) { if (it.t < .8) return true; it.t = 0; it.tap(it); if (!it.tarde) halla(it); return true; }
function halla(it) { if (!it.hecho) { it.hecho = true; io.hallazgo(it, ancla(it), alto(it)); } }
function toca(x, y, px) { let b = null, bd = 1e9; for (const it of L) { const d = Math.min(Math.hypot(x - ancla(it), y - alto(it)), Math.hypot(x - ancla(it), y - alto(it) - 40)); if (d < Math.min(it.r, 74) && d < bd && Math.abs(px - it.x) < 640) { bd = d; b = it; } } return b ? usa(b) : false; }
function tecla(px) { let b = null; for (const it of L) if (Math.abs(it.x - px) < 260 && (!b || Math.abs(it.x - px) < Math.abs(b.x - px))) b = it; return b ? usa(b) : false; }
/** Lo que el botón de acción haría ahora mismo. */
const cerca = px => { let b = null; for (const it of L) if (Math.abs(it.x - px) < 260 && (!b || Math.abs(it.x - px) < Math.abs(b.x - px))) b = it; return b && b.label; };
const frente = (c, cam, W) => { for (const it of L) if (it.frente) it.frente(c, it, cam, W); };

// ───────────── Telescopio del mirador ─────────────
let ojo = null;
const mirador = {
  abre(it, fin) { ojo = { it, fin, x: .12, y: .62, vx: 0, vy: 0, t: 0, foco: 0, ya: false }; },
  mueve(dx, dy) { if (ojo) { ojo.x = clamp(ojo.x - dx, .08, .92); ojo.y = clamp(ojo.y - dy, .2, .84); } },
  update(dt, k) { T += dt; if (!ojo) return; ojo.t += dt; const v = dt * .22; if (k.ArrowLeft) ojo.x -= v; if (k.ArrowRight) ojo.x += v; if (k.ArrowUp) ojo.y -= v; if (k.ArrowDown) ojo.y += v; mirador.mueve(0, 0); const d = Math.hypot((ojo.x - META[0]) * 1.8, ojo.y - META[1]); ojo.foco = clamp(ojo.foco + (d < .075 ? dt : -dt) * 1.4); if (ojo.foco >= 1 && !ojo.ya) { ojo.ya = true; halla(ojo.it); [523, 659, 784, 1046].forEach((f, i) => nota(f, i * .12, .1, 1.2)); io.di("¡Encontrado! Un corazón escondido en la Alhambra"); } },
  dibuja(c, W, H) {
    const im = Pintura.img["granada-lejos"]; c.fillStyle = "#0b0716"; c.fillRect(0, 0, W, H); if (!ojo || !im) return; const R = H * .455, cx = W / 2, cy = H * .5, z = Math.max(1, 1.08 - ojo.t * .1), s = H * 2.15 / im.height * z, sx = Math.sin(T * 1.3) * 2.2, sy = Math.cos(T * 1.7) * 1.8, X = cx - ojo.x * im.width * s + sx, Y = cy - ojo.y * im.height * s + sy;
    c.save(); c.beginPath(); c.arc(cx, cy, R, 0, 7); c.clip(); c.imageSmoothingQuality = "high"; c.drawImage(im, X, Y, im.width * s, im.height * s); const hx = X + META[0] * im.width * s, hy = Y + META[1] * im.height * s, p = 1 + Math.sin(T * 5) * .12 + (ojo.ya ? .8 : 0); Art.glow(c, hx, hy, 60 * p, "#ff8f8f", ojo.ya ? .9 : .45); c.fillStyle = "#ff6a62"; c.globalAlpha = ojo.ya ? 1 : .8; c.save(); c.translate(hx, hy); c.scale(p, p); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-17, -3, -9, -15, 0, -5); c.bezierCurveTo(9, -15, 17, -3, 0, 9); c.fill(); c.restore(); c.globalAlpha = 1;
    c.strokeStyle = "rgba(255,246,220,.6)"; c.lineWidth = 1.5; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { c.beginPath(); c.moveTo(cx + a * 26, cy + b * 26); c.lineTo(cx + a * 46, cy + b * 46); c.stroke(); } if (ojo.foco > .02 && !ojo.ya) { c.strokeStyle = "#ffd65c"; c.lineWidth = 5; c.beginPath(); c.arc(cx, cy, 58, -TAU / 4, -TAU / 4 + TAU * ojo.foco); c.stroke(); }
    const v = c.createRadialGradient(cx, cy, R * .72, cx, cy, R); v.addColorStop(0, "rgba(8,4,16,0)"); v.addColorStop(1, "rgba(8,4,16,.85)"); c.fillStyle = v; c.fillRect(cx - R, cy - R, R * 2, R * 2); c.restore(); c.strokeStyle = "#c99a3e"; c.lineWidth = 7; c.beginPath(); c.arc(cx, cy, R + 3, 0, 7); c.stroke(); c.strokeStyle = "#2a2018"; c.lineWidth = 12; c.beginPath(); c.arc(cx, cy, R + 13, 0, 7); c.stroke();
  }
};
const META = [.665, .45];
window.Lugares = { ready, img, prepara, cerca, build, update, fondo, avisos, frente, toca, tecla, mirador, get hechos() { return L.filter(i => i.hecho).length; }, get total() { return L.length; }, dbg: () => L.map(i => ({ id: i.id, x: i.x, ax: ancla(i), y: alto(i), hecho: i.hecho, on: i.on })), ojo: () => ojo };
})();
