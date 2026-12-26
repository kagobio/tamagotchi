// Escenarios pintados y figuras animadas por piezas.
// personajes/ no está en git: si falta, el juego usa las figuras dibujadas de people.js.
(() => {
"use strict";
const VH = 540, YO = 104, U = 1250 / 1920, TOP = -90, TILE_H = 967 * U, img = {};
const load = (k, src) => new Promise(r => { const i = new Image(); i.onload = () => { img[k] = i; r(); }; i.onerror = () => r(); i.src = (window.ROTULOS || {})[k] || src; });
const ready = Promise.all([...["madrid", "noche", "granada-lejos", "granada-cerca", "barrio", "dolomitas", "casa", "barra", "sala"].map(k => load(k, `pintura/${k}.webp`)), ...["tronco", "zapato", "retrato", "rubio", "lola", "rubio3d", "lola3d", "rotulo-1", "rotulo-2", "rotulo-3"].map(k => load(k, `personajes/${k}.webp`))]);
// wash: velo de luz al empezar y al acabar el capítulo. tint: luz de la escena sobre las figuras.
const SC = {
  madrid: { tile: "madrid", world: 6400, wash: ["255,190,110", 0, .16], tint: ["#ffb870", .05] },
  moto: { tile: "noche", world: 6400, dy: -76, road: true, wash: ["20,10,50", 0, .12], tint: ["#1c2a6e", .3] },
  granada: { tile: "granada-cerca", far: "granada-lejos", world: 6400, wash: ["255,150,80", 0, .14], tint: ["#ffa860", .09] },
  legazpi: { tile: "barrio", world: 6400, wash: ["90,30,90", 0, .16], tint: ["#c25a80", .16] },
  dolomitas: { tile: "dolomitas", world: 5000, dy: 90, wash: ["255,190,150", 0, .1], tint: ["#ffd9a8", .06] },
tribunal: { tile: "noche", world: 6400, dy: -76, road: true, wash: ["20,10,50", 0, .12], tint: ["#2a2050", .26] },
  prosperidad: { tile: "madrid", world: 6400, wash: ["255,210,140", 0, .1], tint: ["#ffe0b0", .05] },
  boda: { tile: "barrio", world: 6400, wash: ["90,30,90", 0, .2], tint: ["#8a5a90", .2] },
  casa: { tile: "casa", world: 2500, solo: true, wash: ["255,190,120", 0, 0], tint: ["#ffab66", .1] }
};
/** Repite la pintura alternando el reflejo para que las juntas no se vean. */
function tiles(c, im, cam, W, top, solo) {
  const w = im.width * U, h = im.height * U;
  for (let n = Math.max(0, Math.floor(cam / w)); n * w < cam + W; n++) { const x = n * w - cam; if (n % 2 && !solo) { c.save(); c.translate(x + w, 0); c.scale(-1, 1); c.drawImage(im, -.4, top, w + .8, h); c.restore(); } else c.drawImage(im, x - .4, top, w + .8, h); }
}
let road;
function roadTex() {
  const r = document.createElement("canvas"); r.width = 1024; r.height = 160; const c = r.getContext("2d"), rnd = Art.mk(8), g = c.createLinearGradient(0, 0, 0, 160); g.addColorStop(0, "#1b2148"); g.addColorStop(1, "#0d1130"); c.fillStyle = g; c.fillRect(0, 0, 1024, 160);
  for (let i = 0; i < 1700; i++) { c.fillStyle = `rgba(${rnd() > .5 ? "130,140,200" : "4,6,24"},${rnd() * .1})`; c.fillRect(rnd() * 1024, rnd() * 160, 10 + rnd() * 50, 1 + rnd() * 2); }
  c.fillStyle = "rgba(214,208,196,.5)"; for (let x = 60; x < 1024; x += 256) { c.beginPath(); c.moveTo(x, 118); c.lineTo(x + 118, 118); c.lineTo(x + 112, 127); c.lineTo(x - 8, 127); c.fill(); } return r;
}
function back(c, id, cam, W, t) {
  const s = SC[id], top = TOP + (s.dy || 0), im = img[s.tile]; if (!im) return; c.fillStyle = "#1a1430"; c.fillRect(0, 0, W, VH);
  if (s.far && img[s.far]) { const f = img[s.far], w = Math.max(1390, W * 1.12), h = w * f.height / f.width, k = clamp(cam / Math.max(1, s.world - W)); c.drawImage(f, -(w - W) * k, 372 - h * .93, w, h); }
  tiles(c, im, cam, W, top, s.solo);
  if (s.road) { road = road || roadTex(); const y = top + TILE_H, off = cam % 512; for (let x = -off; x < W; x += 512) c.drawImage(road, x, y - 1, 512.5, 82); for (let n = Math.floor(cam / 1250) - 1; n * 1250 < cam + W + 400; n++) { const x = (n % 2 ? n * 1250 + 1250 - 789 : n * 1250 + 789) - cam; c.save(); c.translate(x, y + 26); c.scale(1, .16); Art.glow(c, 0, 0, 210, "#ffc574", .42); c.restore(); } }
  const [col, a, b] = s.wash, k = a + (b - a) * clamp(cam / Math.max(1, s.world - W)); if (k > .004) { c.fillStyle = `rgba(${col},${k})`; c.fillRect(0, 0, W, VH); }
}
const clamp = v => Math.max(0, Math.min(1, v));

// ───── figuras: medidas en píxeles del dibujo original (él mide 450) ─────
const K = .38, HIM = { hx: 293, hy: 262, l1: 91, l2: 87, wt: 33, wk: 29, wb: 29, col: "#2c2a2b", far: "#211f22", ink: "#141213" }, HER = { hx: 152, hy: 284, l1: 79, l2: 76, wt: 27, wk: 25, wb: 27, col: "#8798b2", far: "#74859f", ink: "#56637a" };
const FLOOR = 470, ANK = 32;
function leg(c, B, hx, hy, fx, fy, ang, far) {
  let dx = fx - hx, dy = fy - hy, d = Math.hypot(dx, dy), L = B.l1 + B.l2 - .5; if (d > L) { fx = hx + dx * L / d; fy = hy + dy * L / d; dx = fx - hx; dy = fy - hy; d = L; }
  const a = Math.atan2(dy, dx), q = Math.acos(Math.max(-1, Math.min(1, (B.l1 ** 2 + d * d - B.l2 ** 2) / (2 * B.l1 * d)))), kx = hx + Math.cos(a - q) * B.l1, ky = hy + Math.sin(a - q) * B.l1;
  c.save(); c.translate(fx, fy); c.rotate(ang); c.drawImage(img.zapato, -36, -35); c.restore();
  const n = (x0, y0, x1, y1) => { const l = Math.hypot(x1 - x0, y1 - y0) || 1; return [-(y1 - y0) / l, (x1 - x0) / l]; }, n1 = n(hx, hy, kx, ky), n2 = n(kx, ky, fx, fy), nk = [(n1[0] + n2[0]) / 2, (n1[1] + n2[1]) / 2], ex = fx + (fx - kx) / B.l2 * 5, ey = fy + (fy - ky) / B.l2 * 5;
  c.fillStyle = far ? B.far : B.col; c.beginPath(); c.arc(hx, hy, B.wt, 0, 7); c.fill();
  c.beginPath(); c.moveTo(hx + n1[0] * B.wt, hy + n1[1] * B.wt); c.quadraticCurveTo(kx + nk[0] * B.wk * 1.04, ky + nk[1] * B.wk * 1.04, ex + n2[0] * B.wb, ey + n2[1] * B.wb); c.quadraticCurveTo(ex + (fx - kx) * .03, ey + 5, ex - n2[0] * B.wb, ey - n2[1] * B.wb); c.quadraticCurveTo(kx - nk[0] * B.wk * 1.3, ky - nk[1] * B.wk * 1.3, hx - n1[0] * B.wt, hy - n1[1] * B.wt); c.closePath();
  c.fillStyle = far ? B.far : B.col; c.fill(); c.strokeStyle = B.ink; c.lineWidth = 1.8; c.lineJoin = "round"; c.stroke();
}
/** Pie durante el ciclo: apoyado avanza hacia atrás a la misma velocidad que el suelo; luego se levanta y vuelve. */
function step(u, S, duty, lift) { u = ((u % 1) + 1) % 1; if (u < duty) { const k = u / duty; return [S - 2 * S * k, 0, k < .16 ? -.32 * (1 - k / .16) : k > .72 ? (k - .72) * 1.5 : 0]; } const k = (u - duty) / (1 - duty), e = k * k * (3 - 2 * k); return [-S + 2 * S * e, -Math.sin(k * Math.PI) * lift, .42 * (1 - k) ** 2 - .32 * k * k]; }
const gait = run => ({ S: 78 + run * 22, duty: .56 - run * .12, lift: 24 + run * 26 });
/** Fracción de ciclo que se avanza por unidad de mundo: evita que los pies patinen. */
const cadence = run => { const g = gait(run); return g.duty / (2 * g.S * K); };
function couple(c, p) {
  const w = p.walk, g = gait(p.run), sq = p.squash || 0; c.save(); c.translate(p.x, p.y); c.scale(K * p.flip, K); c.scale(1 + sq * .12, 1 - sq * .14); c.translate(-222, -FLOOR);
  const bob = (Math.cos(p.ph * 4 * Math.PI + .5) * (4 + p.run * 5) + 7) * w, br = Math.sin(p.t * 2) * 1.1 * (1 - w), lean = (.012 + p.run * .05) * w;
  const legs = (B, off, rest) => { const hy = B.hy + bob; for (const s of [1, 0]) { let f = step(p.ph + off + s * .5, g.S * (B === HER ? .92 : 1), g.duty, g.lift), r = s ? rest : -rest; let fx = B.hx + r * (1 - w) + f[0] * w, fy = FLOOR - ANK + f[1] * w, a = f[2] * w; if (p.air) { fx = B.hx + (s ? 40 : -34); fy = FLOOR - ANK - (s ? 34 : 14); a = s ? -.1 : .5; } leg(c, B, B.hx + (s ? 7 : -5), hy + 14, fx, fy, a, s); }
    c.fillStyle = B.col; c.beginPath(); if (B === HIM) { c.moveTo(268, 232 + bob); c.lineTo(330, 232 + bob); c.lineTo(327, 284 + bob); c.lineTo(264, 284 + bob); } else { c.moveTo(118, 262 + bob); c.lineTo(178, 226 + bob); c.lineTo(191, 226 + bob); c.lineTo(186, 300 + bob); c.lineTo(122, 300 + bob); } c.fill(); };
  legs(HIM, 0, 13); legs(HER, .07, 9);
  c.translate(222, 270); c.rotate(lean); c.translate(-222, -270 + bob + br); c.drawImage(img.tronco, 0, 0); c.restore();
}
// ───── moto ─────
const INK = "#2a1a1c";
const P = (c, f, d, w = 2.6) => { c.beginPath(); d(c); if (f) { c.fillStyle = f; c.fill(); } if (w) { c.strokeStyle = INK; c.lineWidth = w; c.lineJoin = c.lineCap = "round"; c.stroke(); } };
const stroke = (c, col, w, d) => { c.lineJoin = c.lineCap = "round"; c.strokeStyle = INK; c.lineWidth = w + 5; c.beginPath(); d(c); c.stroke(); c.strokeStyle = col; c.lineWidth = w; c.beginPath(); d(c); c.stroke(); };
function helmet(c, x, y, s, col, band) {
  c.save(); c.translate(x, y); c.scale(s, s); P(c, col, c => { c.moveTo(31, -8); c.bezierCurveTo(27, -48, -40, -52, -42, -4); c.bezierCurveTo(-42, 18, -34, 32, -20, 36); c.quadraticCurveTo(-4, 38, -2, 26); c.quadraticCurveTo(-1, 4, 10, -5); c.quadraticCurveTo(20, -10, 31, -8); }); P(c, null, c => { c.moveTo(-41, -8); c.quadraticCurveTo(-10, -30, 27, -22); }, 0); c.strokeStyle = band; c.lineWidth = 6; c.stroke();
  c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.ellipse(-12, -32, 14, 5, -.15, 0, 7); c.fill(); c.restore();
}
function moto(c, p) {
  const v = Math.sin(p.dist * .09) * 1.6 * p.walk, tilt = -p.lift * .1; c.save(); c.translate(p.x, p.y); c.scale(K * p.flip, K); c.rotate(tilt);
  const R = 66, wh = [-170, 172], spin = p.dist / (R * K);
  wh.forEach(x => { P(c, "#17151c", c => c.arc(x, -R, R, 0, 7)); P(c, "#8b90a0", c => c.arc(x, -R, R - 17, 0, 7), 2); P(c, "#23212b", c => c.arc(x, -R, R - 22, 0, 7), 0); c.strokeStyle = "#a9aebb"; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 6; i++) { const a = spin + i * Math.PI / 3; c.moveTo(x, -R); c.lineTo(x + Math.cos(a) * (R - 19), -R + Math.sin(a) * (R - 19)); } c.stroke(); P(c, "#c9ccd6", c => c.arc(x, -R, 12, 0, 7), 2); });
  c.translate(0, v);
  stroke(c, "#4a4652", 13, c => { c.moveTo(-170, -R); c.lineTo(-30, -82); }); stroke(c, "#9a9fae", 12, c => { c.moveTo(172, -R); c.lineTo(112, -252); });
  P(c, "#3a3742", c => c.roundRect(-52, -150, 122, 92, 16)); c.strokeStyle = "#7a7785"; c.lineWidth = 4; c.beginPath(); for (let i = 0; i < 5; i++) { c.moveTo(-10, -140 + i * 13); c.lineTo(58, -140 + i * 13); } c.stroke(); P(c, "#565260", c => c.arc(-22, -92, 24, 0, 7));
  stroke(c, "#c3c7d2", 13, c => { c.moveTo(48, -72); c.quadraticCurveTo(-20, -34, -90, -54); c.lineTo(-206, -74); });
  // ella, detrás
  const her = far => leg(c, HER, -96 + (far ? 6 : 0), -226, -44 + (far ? 10 : 0), -112, .05, far), him = far => leg(c, HIM, -6 + (far ? 6 : 0), -232, 34 + (far ? 10 : 0), -96, .05, far);
  her(1); him(1);
  P(c, "#85858b", c => { c.moveTo(-190, -212); c.quadraticCurveTo(-120, -196, -60, -196); c.lineTo(-56, -160); c.lineTo(-128, -168); c.quadraticCurveTo(-180, -178, -190, -212); });
  P(c, "#85858b", c => { c.moveTo(-34, -196); c.quadraticCurveTo(0, -262, 74, -256); c.quadraticCurveTo(122, -250, 116, -212); c.quadraticCurveTo(76, -168, -30, -170); c.closePath(); }); P(c, "#b4b4ba", c => { c.moveTo(20, -238); c.quadraticCurveTo(48, -250, 88, -244); c.quadraticCurveTo(56, -236, 20, -228); }, 0);
  P(c, "#241f26", c => { c.moveTo(-196, -226); c.quadraticCurveTo(-120, -212, -70, -212); c.quadraticCurveTo(-34, -210, -12, -222); c.quadraticCurveTo(-14, -192, -40, -192); c.lineTo(-180, -204); c.closePath(); });
  P(c, "#ff5b4a", c => c.roundRect(-206, -214, 16, 18, 5), 2);
  P(c, "#85858b", c => { c.moveTo(98, -128); c.quadraticCurveTo(170, -176, 244, -106); c.quadraticCurveTo(176, -148, 104, -112); c.closePath(); });
  stroke(c, "#b9bdc9", 8, c => { c.moveTo(112, -252); c.lineTo(104, -284); c.lineTo(82, -290); }); P(c, "#2c2933", c => c.ellipse(132, -240, 24, 26, 0, 0, 7)); P(c, "#fff0b8", c => c.ellipse(146, -240, 11, 21, 0, 0, 7), 2);
  const br = Math.sin(p.t * 2) * .006, part = (hx, hy, B, rot, clip) => { c.save(); c.translate(hx, hy); c.rotate(rot + br); c.translate(-B.hx, -B.hy); c.beginPath(); clip.forEach(([x, y]) => c.lineTo(x, y)); c.clip(); c.drawImage(img.tronco, 0, 0); };
  her(0); part(-98, -232, HER, .06, [[60, 0], [222, 0], [214, 240], [204, 262], [196, 330], [60, 330]]); c.restore();
  c.save(); c.translate(-98, -232); c.rotate(.06); c.translate(-HER.hx, -HER.hy); helmet(c, 166, 88, .98, "#f3e7d3", "#85858b"); c.restore();
  him(0); part(-6, -240, HIM, .17, [[262, 0], [345, 0], [345, 285], [252, 285], [246, 236], [250, 170], [236, 120], [258, 92]]); c.restore();
  c.save(); c.translate(-6, -240); c.rotate(.17); c.translate(-HIM.hx, -HIM.hy); helmet(c, 310, 53, 1, "#85858b", "#f3e7d3"); c.restore();
  // brazo al manillar
  const s = [-6 - 2, -372], e = [44, -300], h = [86, -290]; stroke(c, "#e6b48c", 17, c => { c.moveTo(...e); c.lineTo(...h); }); stroke(c, "#dfb9b3", 32, c => { c.moveTo(...s); c.quadraticCurveTo(14, -326, 40, -304); }); c.strokeStyle = "rgba(176,72,76,.5)"; c.lineWidth = 1.8; [-9, -3, 3, 9].forEach(o => { c.beginPath(); c.moveTo(s[0] + o, s[1] + 4 - o * .4); c.quadraticCurveTo(14 + o, -326 - o * .5, 40 + o * .5, -304 - o); c.stroke(); }); P(c, "#e6b48c", c => c.ellipse(90, -290, 13, 11, 0, 0, 7), 2);
  c.restore();
}
// ───── gatos ─────
// Hojas 3D (personajes/*3d.webp, seis columnas): andar, sentado, tumbado y busto. [y, ancho, alto, nº, cm de alto, cm del centro al borde izquierdo]
const HOJA = { walk: [0, 343, 260, 12, 50, 37], sit: [520, 274, 230, 12, 42, 29], loaf: [980, 323, 156, 6, 28, 32] }, BUSTO = [1136, 520, 480], GU = 1.75;
function gato(c, kind, pose, x, y, dir, ph, t, happy) {
  const im = img[kind + "3d"]; if (!im) return false; const [oy, w, h, n, cm, cx] = HOJA[pose], k = GU * cm / h, u = pose === "walk" ? ph : pose === "sit" ? t / 3.4 : t / 4.2, i = Math.floor((u % 1 + 1) % 1 * n);
  c.save(); c.translate(x, y); c.scale(dir < 0 ? -k : k, k); if (happy > 0) c.rotate(Math.sin(t * 15) * .02); c.drawImage(im, i % 6 * w, oy + (i / 6 | 0) * h, w, h, -cx * h / cm, -h + 2 * h / cm, w, h); c.restore(); return true;
}
function cat(c, kind, x, y, up, t, happy) { // asoma desde y hacia arriba; up 0..1
  const b = img[kind + "3d"]; if (b) { if (up < .02) return; const [oy, w, h] = BUSTO, e = 74 / h; c.save(); c.beginPath(); c.rect(x - 90, y - 160, 180, 160); c.clip(); c.translate(x, y + 74 * (1 - up) + 8); c.rotate(Math.sin(t * 1.4 + (kind === "lola" ? 2 : 0)) * .025 + (happy > 0 ? Math.sin(t * 16) * .05 : 0)); c.scale(e, e * (1 + Math.sin(t * 2.2) * .012)); c.drawImage(b, 0, oy, w, h, -w / 2, -h, w, h); c.restore(); return; }
  const im = img[kind], s = .165, w = im.width * s, h = im.height * s; if (up < .02) return; c.save(); c.beginPath(); c.rect(x - 90, y - 160, 180, 160); c.clip(); c.translate(x, y + h * (1 - up) + 1); c.rotate(Math.sin(t * 1.4 + (kind === "lola" ? 2 : 0)) * .025 + (happy > 0 ? Math.sin(t * 16) * .05 : 0)); c.scale(1, 1 + Math.sin(t * 2.2) * .012); c.drawImage(im, kind === "rubio" ? -w * .66 : -w * .4, -h, w, h); c.restore();
}
/** Imagen a sangre, recortada para llenar la pantalla. */
function cover(c, im, W, t) {
  const z = 1.03 + Math.sin(t * .12) * .018, k = VH / im.height * z, w = im.width * k, h = im.height * k; c.fillStyle = "#120b1c"; c.fillRect(0, 0, W, VH); c.drawImage(im, 0, (VH - h) * .12, w, h);
  const x = Math.min(w, W), a = x * .62, g = c.createLinearGradient(a, 0, x * .99, 0); g.addColorStop(0, "rgba(18,11,28,0)"); g.addColorStop(.55, "rgba(18,11,28,.72)"); g.addColorStop(1, "#120b1c"); c.fillStyle = g; c.fillRect(a, 0, W, VH);
}
window.Pintura = { U, TOP, TILE_H, roadTex, VH, YO, SC, K, img, ready, back, couple, moto, cat, gato, cover, cadence, get figuras() { return !!(img.tronco && img.zapato); } };
})();
