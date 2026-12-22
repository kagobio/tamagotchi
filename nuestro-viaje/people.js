// Los protagonistas: él, ella y los dos gatos. Ilustración vectorial con esqueleto (cinemática inversa).
// Coordenadas locales: pies en y=0, mirando a la derecha, unos 125 de alto.
(() => {
"use strict";
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const SKIN = "#eebb98", SKIN_D = "#d99a78", SKIN_HER = "#f3c6a8", SKIN_HER_D = "#dfa485", HAIR = "#1f1a1d", HAIR_L = "#453a42";

// Vestuario por capítulo, tomado de las fotos
const JEANS = "#7d9db8", WHITE = "#fbf8f2";
const OUTFITS = {
  madrid:    { el: { top: "blue", pants: "#26262d", hat: "cap", bag: true }, ella: { top: "tank", moto: true, pants: "#5f7f98", glasses: true, shoe: WHITE } },
  moto:      { el: { top: "blue", pants: "#26262d", hat: "helmet" }, ella: { top: "tank", moto: true, pants: "#5f7f98", hat: "helmet", shoe: WHITE } },
  granada:   { el: { top: "plaid", pants: "#2c2d35", shades: true }, ella: { top: "cream", pants: "#8fb0c8", shades: true, bag: true, shoe: WHITE } },
  legazpi:   { el: { top: "sport", pants: "#3c3f49", hat: "cap" }, ella: { top: "tank", pants: "#8b8a72", cargo: true, glasses: true, shoe: WHITE } },
  dolomitas: { el: { top: "plaid", pants: "#2c2d35" }, ella: { top: "cream", pants: "#8fb0c8", glasses: true, shoe: WHITE } },
  casa:      { el: { top: "stripe", pants: "#26262d" }, ella: { top: "cream", pants: "#6f7560", cargo: true, glasses: true, shoe: WHITE } },
  estrellas: { el: { top: "stripe", pants: "#26262d" }, ella: { top: "blazer", pants: JEANS, shoe: WHITE } }
};

function ik(ax, ay, bx, by, l1, l2, bend) {
  const dx = bx - ax, dy = by - ay, d = clamp(Math.hypot(dx, dy), 1, l1 + l2 - .05), a = Math.atan2(dy, dx);
  const j = a + bend * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1));
  return [ax + Math.cos(j) * l1, ay + Math.sin(j) * l1, ax + Math.cos(a) * d, ay + Math.sin(a) * d];
}
const path = (c, col, f) => { c.fillStyle = col; c.beginPath(); f(c); c.fill(); };
const line = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); f(c); c.stroke(); };
const dot = (c, col, x, y, rx, ry = rx, rot = 0) => path(c, col, c => c.ellipse(x, y, rx, ry, rot, 0, TAU));
const shade = (hex, k) => { const n = parseInt(hex.slice(1), 16), t = k < 0 ? 0 : 255, m = Math.abs(k), f = v => Math.round(v + (t - v) * m); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; };

// ───────── piernas y brazos ─────────
function leg(c, hx, hy, fx, fy, tilt, col, wTop, wBot, shoe, o = {}) {
  const [kx, ky, ex, ey] = ik(hx, hy, fx, fy, 25, 25, -1);
  c.save(); c.translate(ex, ey); c.rotate(tilt);
  path(c, shoe, c => { c.moveTo(-6, -3); c.quadraticCurveTo(-7, 5, -5, 5); c.lineTo(11, 5); c.quadraticCurveTo(12, 0, 5, -2); c.lineTo(3, -5); c.lineTo(-5, -5); });
  if (o.shoe) { path(c, "#ffffff", c => c.roundRect(-7.5, 2, 20, 4.4, 2)); path(c, "#cfc8c4", c => c.rect(-7, 5.2, 19, 1.1)); } else path(c, "#f3efe8", c => c.rect(-6, 3.6, 17, 1.9)); c.restore();
  // pernera como polígono que sigue la rodilla
  const n = (ax, ay, bx, by) => { const d = Math.hypot(bx - ax, by - ay) || 1; return [-(by - ay) / d, (bx - ax) / d]; };
  const a = n(hx, hy, kx, ky), b = n(kx, ky, ex, ey), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], wm = (wTop + wBot) / 2;
  path(c, col, c => {
    c.moveTo(hx + a[0] * wTop, hy + a[1] * wTop); c.quadraticCurveTo(kx + m[0] * wm, ky + m[1] * wm, ex + b[0] * wBot, ey + b[1] * wBot);
    c.lineTo(ex - b[0] * wBot, ey - b[1] * wBot); c.quadraticCurveTo(kx - m[0] * wm, ky - m[1] * wm, hx - a[0] * wTop, hy - a[1] * wTop);
  });
  if (o.cargo) { c.save(); c.translate(kx - 1, ky - 2); c.rotate(Math.atan2(ey - hy, ex - hx) - Math.PI / 2); path(c, "rgba(40,36,30,.26)", c => c.roundRect(-5, -6, 10, 12, 1.6)); path(c, "rgba(255,255,240,.20)", c => c.roundRect(-5, -6, 10, 3.6, 1.4)); c.restore(); }
  else if (o.shoe) line(c, "rgba(255,255,255,.28)", 1, c => { c.moveTo(hx + 1, hy + 8); c.quadraticCurveTo(kx + 1, ky, ex + 1, ey - 6); });
}
function arm(c, sx, sy, hx, hy, sleeve, w, skin, o = {}) {
  const [ex, ey, wx, wy] = ik(sx, sy, hx, hy, 19, 19, 1);
  const cut = o.short ? .45 : .86;
  line(c, skin, w * .62, c => { c.moveTo(ex, ey); c.lineTo(wx, wy); });
  if (o.bare) line(c, skin, w * .7, c => { c.moveTo(sx, sy); c.lineTo(ex, ey); c.lineTo(wx, wy); });
  else {
    const tr = c => { c.moveTo(sx, sy); if (o.short) c.lineTo(sx + (ex - sx) * .8, sy + (ey - sy) * .8); else { c.lineTo(ex, ey); c.lineTo(ex + (wx - ex) * cut, ey + (wy - ey) * cut); } };
    line(c, sleeve, w, tr);
    if (o.rings) { c.setLineDash([1.1, 2.9]); c.lineCap = "butt"; c.strokeStyle = o.rings; c.lineWidth = w; c.beginPath(); tr(c); c.stroke(); c.setLineDash([]); }
  }
  dot(c, skin, wx, wy, 3.7, 3.4);
  if (o.ring) dot(c, "#d9dde4", wx + 1.4, wy + 1.6, 1);
}

// ───────── cabezas ─────────
function eye(c, x, y, w, blink, lash) {
  if (blink) { line(c, "#2a1a18", 1.3, c => { c.moveTo(x - w, y); c.quadraticCurveTo(x, y + 1.4, x + w, y); }); return; }
  dot(c, "#fffaf4", x, y, w, w * 1.05); dot(c, "#5e4630", x + .5, y + .1, w * .66, w * .86); dot(c, "#1a1112", x + .6, y + .1, w * .36, w * .5); dot(c, "#fff", x + 1, y - .8, w * .24);
  line(c, "#2a1a18", lash ? 1.1 : 1, c => { c.moveTo(x - w - .2, y - .6); c.quadraticCurveTo(x, y - w * 1.35, x + w + .2, y - .5); if (lash) { c.moveTo(x - w, y - .6); c.lineTo(x - w - 1, y - 1.1); } });
}
function helmet(c, col, stripe) { // casco abierto
  path(c, col, c => { c.moveTo(-15.6, 5); c.bezierCurveTo(-21, -26, 13, -31, 15, -8); c.quadraticCurveTo(4, -11.4, -4, -8.4); c.quadraticCurveTo(-6.6, -2, -5.6, 5.4); c.quadraticCurveTo(-10, 8, -15.6, 5); });
  path(c, stripe, c => { c.moveTo(-17, -8); c.quadraticCurveTo(-14, -24, 0, -24.6); c.quadraticCurveTo(10, -24, 13.6, -14); c.quadraticCurveTo(4, -21, -4, -18); c.quadraticCurveTo(-13, -14, -16.8, -2); });
  line(c, "rgba(255,255,255,.5)", 1.6, c => { c.moveTo(-9, -20); c.quadraticCurveTo(-3, -23.4, 4, -22.6); }); line(c, "#2a2530", 1.5, c => { c.moveTo(-8, 6); c.quadraticCurveTo(-4, 15, 3, 16.4); });
}
function headHim(c, o, t, blink, sway) {
  // rizos cortos que asoman en la nuca
  const mane = [[-11.4, -3.6, 3.4], [-12.6, .4, 3.1], [-11.6, 4, 3], [-12.4, 7.4, 2.6], [-9.6, 9, 2.5]];
  const mx = (x, y) => x - sway * .55 * Math.max(0, (y + 3) / 24);
  mane.forEach(([x, y, r]) => dot(c, HAIR, mx(x, y), y, r));
  line(c, HAIR_L, 1.1, c => mane.forEach(([x, y, r], i) => { const a = 2.6 + (i % 3) * .6; c.moveTo(mx(x, y) + Math.cos(a) * r * .5, y + Math.sin(a) * r * .5); c.arc(mx(x, y), y, r * .5, a, a + 1.9); }));
  // cuello y cadena
  path(c, SKIN_D, c => { c.moveTo(-7, 6); c.quadraticCurveTo(-5, 14, -7.4, 20); c.quadraticCurveTo(1, 26, 8, 20); c.quadraticCurveTo(5.4, 16, 6, 11); });
  // pelo rapado de los lados
  path(c, "#3a2c2c", c => { c.moveTo(-13, 3); c.quadraticCurveTo(-16, -9, -9, -16); c.lineTo(2, -14); c.lineTo(-7, 3); });
  // cara
  const face = c => { c.moveTo(-9, -10); c.quadraticCurveTo(0, -17, 11, -11); c.quadraticCurveTo(13.6, -6, 13, -1); c.quadraticCurveTo(14, 5, 11.6, 11); c.quadraticCurveTo(9.5, 16.6, 5, 16.6); c.quadraticCurveTo(-4, 15, -9, 6); c.closePath(); };
  path(c, SKIN, face);
  c.save(); c.beginPath(); face(c); c.clip();
  // perilla (sin sombra de barba)
  path(c, "#5b3526", c => { c.moveTo(3.4, 12.6); c.quadraticCurveTo(8, 11.6, 12, 12.6); c.quadraticCurveTo(11.6, 18, 6.5, 18); c.quadraticCurveTo(3.4, 17, 3.4, 12.6); });
  dot(c, "rgba(232,110,90,.14)", 0, 4, 4.4, 3); c.restore();
  // bigote y boca
  line(c, "#b0584f", 1.7, c => { c.moveTo(4.4, 10.2); c.quadraticCurveTo(8, 12.4, 11.6, 9.9); });
  path(c, "#3f2620", c => { c.moveTo(2.6, 10.2); c.quadraticCurveTo(4, 6.6, 8, 7.2); c.quadraticCurveTo(12, 6.4, 13, 9.8); c.quadraticCurveTo(10, 8.8, 8, 9.2); c.quadraticCurveTo(5.4, 9, 2.6, 10.2); });
  // nariz
  line(c, SKIN_D, 1.4, c => { c.moveTo(8.6, -2); c.quadraticCurveTo(11.6, 3, 10.8, 4.6); c.quadraticCurveTo(9.5, 5.9, 7, 5); });
  eye(c, 2.6, -1.6, 2.1, blink); eye(c, 10.4, -1.6, 1.7, blink);
  line(c, "#241a1b", 2.1, c => { c.moveTo(-.8, -5.4); c.quadraticCurveTo(2.4, -7.3, 5.4, -5.7); c.moveTo(8.6, -5.9); c.quadraticCurveTo(10.8, -7, 12.6, -5.4); });
  // oreja con dos aros de plata
  dot(c, SKIN, -9.4, 1, 3.2, 4.4, -.15); line(c, SKIN_D, 1, c => c.arc(-9.2, .6, 1.8, 1.8, 5.4));
  line(c, "#e9edf2", 1.1, c => { c.moveTo(-8.2, 6.6); c.arc(-9.9, 6.6, 1.7, 0, TAU); c.moveTo(-6, 5.6); c.arc(-7.5, 5.6, 1.4, 0, TAU); });
  if (o.shades) {
    path(c, "rgba(42,40,44,.92)", c => { c.roundRect(-2.4, -5, 8, 6.8, 2.2); c.roundRect(7.2, -5, 6.8, 6.8, 2.2); });
    line(c, "#b8a488", 1.2, c => { c.roundRect(-2.4, -5, 8, 6.8, 2.2); c.roundRect(7.2, -5, 6.8, 6.8, 2.2); c.moveTo(-2.4, -3); c.lineTo(-9, -2); });
    line(c, "rgba(255,255,255,.55)", 1, c => { c.moveTo(-.4, -1); c.lineTo(2.2, -3.8); c.moveTo(9, -1); c.lineTo(11.2, -3.8); });
  }
  if (o.hat === "helmet") helmet(c, "#2f3440", "#9cbde6");
  else if (o.hat === "cap") {
    path(c, HAIR, c => { c.moveTo(-13, 1); c.lineTo(-14, -6); c.lineTo(-7, -6); c.lineTo(-8, 1); });
    path(c, "#66748f", c => { c.moveTo(-15, -5); c.quadraticCurveTo(-16, -22, 0, -22.5); c.quadraticCurveTo(13, -22, 14, -8.5); c.quadraticCurveTo(0, -11, -15, -5); });
    path(c, "#7f8da8", c => { c.moveTo(1, -22.4); c.quadraticCurveTo(13, -22, 14, -8.5); c.quadraticCurveTo(8, -9.8, 3, -9.2); c.quadraticCurveTo(5, -16, 1, -22.4); });
    line(c, "#e6ebf3", .9, c => { c.moveTo(1, -22.2); c.quadraticCurveTo(5, -16, 3, -9.4); });
    path(c, "#4c5872", c => { c.moveTo(1, -9.4); c.quadraticCurveTo(12, -12, 24, -5.6); c.quadraticCurveTo(24.5, -3.8, 22, -4); c.quadraticCurveTo(12, -8, 1, -7); });
  } else { // rizos
    const curls = [[-11.5, -7, 4], [-13, -12, 4.4], [-10, -17, 5], [-4.5, -20.5, 5.2], [2, -22, 5.4], [8.2, -20.4, 5], [12.6, -16, 4.4], [13.4, -11.4, 3.4], [9.4, -11.6, 3.6], [5, -12.6, 3.8], [.6, -11.8, 3.6], [-3.6, -12, 3.8], [-7.6, -10.4, 3.6], [-3, -16, 5], [4, -17, 5]];
    curls.forEach(([x, y, r], i) => dot(c, HAIR, x + Math.sin(t * 1.6 + i) * .25, y, r));
    line(c, HAIR_L, 1.1, c => curls.forEach(([x, y, r], i) => { const a = 3.5 + (i % 3) * .5; c.moveTo(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55); c.arc(x, y, r * .55, a, a + 1.9); }));
  }
}
function hairBackHer(c, sway) {
  path(c, "#18141a", c => { c.moveTo(-10, -14); c.quadraticCurveTo(-17, -4, -15.6 - sway * .6, 12); c.lineTo(-15 - sway, 27); c.quadraticCurveTo(-2, 30, 11 - sway * .5, 26); c.lineTo(13.5, 6); c.lineTo(10, -12); });
}
function headHer(c, o, t, blink, sway) {
  path(c, SKIN_HER_D, c => { c.moveTo(-4.6, 6); c.quadraticCurveTo(-3, 14, -5.4, 21); c.quadraticCurveTo(1, 27, 7, 21); c.quadraticCurveTo(4, 17, 4.6, 11); });
  path(c, SKIN_HER, c => { c.moveTo(-9, -9); c.quadraticCurveTo(0, -17, 10.4, -10.5); c.quadraticCurveTo(12.8, -5, 12.2, -1); c.quadraticCurveTo(13, 5, 10, 10.6); c.quadraticCurveTo(7.6, 15.4, 4.8, 15.2); c.quadraticCurveTo(-3, 13.4, -8.6, 5); });
  dot(c, SKIN_HER, 5, -9, 7.4, 7.4);
  dot(c, "rgba(238,110,110,.22)", .4, 5, 4, 2.6); dot(c, "rgba(238,110,110,.24)", 11, 5, 2, 2.4);
  line(c, SKIN_HER_D, 1.2, c => { c.moveTo(8.2, -1); c.quadraticCurveTo(10.8, 3, 10, 4.4); c.quadraticCurveTo(9, 5.4, 7, 4.8); });
  path(c, "#c65b62", c => { c.moveTo(4.2, 9.2); c.quadraticCurveTo(6.4, 7.9, 7.6, 8.5); c.quadraticCurveTo(9, 7.9, 10.6, 9); c.quadraticCurveTo(8, 11.8, 4.2, 9.2); });
  line(c, "#9c3f49", .7, c => { c.moveTo(3.4, 8.5); c.quadraticCurveTo(7.6, 10.8, 11, 8.2); });
  dot(c, "#8a5a48", 1.6, 7, .55); // lunar
  eye(c, 2.4, -1, 2.3, blink, true); eye(c, 9.8, -1, 1.8, blink, true);
  line(c, "#2a1d20", 1.4, c => { c.moveTo(-1.4, -5.9); c.quadraticCurveTo(1.6, -8.1, 5, -6.9); c.moveTo(8, -7); c.quadraticCurveTo(10, -8, 11.6, -6.4); });
  if (o.glasses) {
    path(c, "rgba(255,255,255,.20)", c => { c.roundRect(-1.8, -3.8, 8, 6, 1.8); c.roundRect(7.4, -3.8, 6, 6, 1.8); });
    line(c, "#f4e6dc", .95, c => { c.roundRect(-1.8, -3.8, 8, 6, 1.8); c.roundRect(7.4, -3.8, 6, 6, 1.8); c.moveTo(-1.8, -2.4); c.lineTo(-8, -1.6); });
  }
  if (o.shades) {
    dot(c, "#17151b", 2.2, -1, 4.6, 3.1, .06); dot(c, "#17151b", 10.4, -1, 3.5, 3, -.04);
    line(c, "#17151b", 1.3, c => { c.moveTo(-2, -1.6); c.lineTo(-9, -2); c.moveTo(6, -1.4); c.lineTo(8, -1.4); });
    line(c, "rgba(255,255,255,.5)", .9, c => { c.moveTo(.6, -.4); c.lineTo(2.4, -2.6); c.moveTo(9.4, -.4); c.lineTo(10.8, -2.4); });
  }
  // melena lisa con raya al medio
  path(c, HAIR, c => { c.moveTo(-6, -12); c.quadraticCurveTo(-4, -19.4, 4, -19); c.quadraticCurveTo(12, -18.4, 12.6, -8); c.quadraticCurveTo(9.6, -12.8, 5.6, -14); c.quadraticCurveTo(0, -12.6, -3, -7); });
  line(c, "#6b5862", .7, c => { c.moveTo(4.6, -19); c.lineTo(5.6, -14.6); });
  path(c, HAIR, c => { c.moveTo(6, -14.6); c.quadraticCurveTo(-3, -11, -5.4, -1); c.quadraticCurveTo(-5.6, 12, -5 - sway * .7, 26); c.lineTo(-15.4 - sway, 26.6); c.quadraticCurveTo(-15, 10, -14.6, -2); c.quadraticCurveTo(-14, -18.6, 2, -18.8); c.quadraticCurveTo(6, -18, 6, -14.6); });
  path(c, HAIR, c => { c.moveTo(4.6, -18.4); c.quadraticCurveTo(13.8, -17, 14, -5); c.lineTo(13.6 - sway * .3, 22); c.quadraticCurveTo(11.4, 24, 10.8 - sway * .3, 22); c.quadraticCurveTo(13, 6, 11.4, -4); c.quadraticCurveTo(10, -12, 5.4, -15); });
  line(c, "rgba(150,130,160,.5)", 1.3, c => { c.moveTo(-11.6, -6); c.quadraticCurveTo(-9.6, -14, -2, -16); c.moveTo(-11.8, 2); c.quadraticCurveTo(-12, 12, -12.2 - sway, 21); });
  if (!o.hat) line(c, "#f0c35c", 1.2, c => c.arc(-5.6, 9.6, 3.1, 0, TAU)); // aro dorado
  if (o.hat === "helmet") helmet(c, "#efe3cd", "#d9724e");
}

// ───────── torsos ─────────
function torsoHim(c, o) {
  const body = c => { c.moveTo(-10, -89); c.quadraticCurveTo(2, -93, 12, -88); c.quadraticCurveTo(15, -80, 13, -66); c.lineTo(12, -47); c.lineTo(-11, -47); c.quadraticCurveTo(-14, -70, -13, -82); c.quadraticCurveTo(-13, -87, -10, -89); };
  if (o.top === "sport") {
    path(c, "#2a2831", body); path(c, "#393642", c => { c.moveTo(3, -90); c.lineTo(12, -88); c.quadraticCurveTo(15, -80, 13, -66); c.lineTo(12, -47); c.lineTo(5, -47); });
    line(c, "#cfd5dd", 1.2, c => { c.moveTo(-4, -90); c.quadraticCurveTo(3, -84, 9, -89); }); return;
  }
  path(c, "#f6f3ee", body); path(c, "#dfdcd9", c => { c.moveTo(1, -66); c.quadraticCurveTo(7, -62, 11, -64); c.lineTo(11, -50); c.lineTo(1, -50); });
  path(c, "#17161a", c => c.rect(-9, -50, 21, 3.4)); dot(c, "#cfd3da", 7, -48.3, 1.8, 1.4);
  const col = { blue: "#9cbde6", stripe: "#f4ead9", plaid: "#a89a84" }[o.top], dark = { blue: "#7c9fce", stripe: "#ddceb8", plaid: "#8a7c68" }[o.top];
  const back = c => { c.moveTo(-10, -89.6); c.quadraticCurveTo(-5, -92, -2, -91); c.quadraticCurveTo(2, -80, 2.4, -66); c.lineTo(2, -41); c.quadraticCurveTo(-7, -38.5, -14.5, -41); c.quadraticCurveTo(-15.4, -66, -14.4, -82); c.quadraticCurveTo(-14, -87, -10, -89.6); };
  const front = c => { c.moveTo(8, -90.4); c.quadraticCurveTo(13, -89, 14, -85); c.quadraticCurveTo(16.4, -70, 14.6, -41.5); c.lineTo(9.6, -41); c.quadraticCurveTo(10.6, -70, 8, -90.4); };
  path(c, col, back); path(c, dark, front);
  c.save(); c.beginPath(); back(c); front(c); c.clip();
  if (o.top === "stripe") line(c, "#c23b45", 1.05, c => { for (let x = -16; x < 18; x += 3.1) { c.moveTo(x, -94); c.quadraticCurveTo(x - 1.4, -66, x, -36); } });
  if (o.top === "plaid") { line(c, "rgba(60,48,40,.55)", 1, c => { for (let x = -16; x < 18; x += 4) { c.moveTo(x, -94); c.lineTo(x, -36); } for (let y = -92; y < -36; y += 4.4) { c.moveTo(-18, y); c.lineTo(18, y); } }); line(c, "rgba(255,248,230,.45)", .8, c => { for (let x = -14; x < 18; x += 8) { c.moveTo(x, -94); c.lineTo(x, -36); } for (let y = -90; y < -36; y += 8.8) { c.moveTo(-18, y); c.lineTo(18, y); } }); }
  if (o.top === "blue") { line(c, "#7c9fce", 1, c => { c.moveTo(-9, -76); c.lineTo(-1, -76); c.lineTo(-1, -66); c.moveTo(-6, -58); c.quadraticCurveTo(-10, -52, -9, -44); }); for (let y = -82; y < -44; y += 9) dot(c, "#3d4c66", 1, y, .8); }
  c.restore();
  path(c, col, c => { c.moveTo(-6, -92); c.lineTo(-3, -94); c.lineTo(3.4, -85); c.lineTo(-3, -82); }); path(c, dark, c => { c.moveTo(9, -92); c.lineTo(11.6, -90); c.lineTo(12, -83); c.lineTo(8, -86); });
  line(c, "#d5dae2", 1.1, c => { c.moveTo(-1, -91); c.quadraticCurveTo(4, -84.5, 9, -90); });
  if (o.bag) line(c, "#1c1b20", 3.4, c => { c.moveTo(-10, -88); c.lineTo(13, -54); });
}
function torsoHer(c, o) {
  const body = c => { c.moveTo(-8.6, -86); c.quadraticCurveTo(1, -89, 9.4, -85); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(8.6, -58); c.quadraticCurveTo(10, -53, 10.6, -47); c.lineTo(-10.4, -47); c.quadraticCurveTo(-10, -53, -8.4, -59); c.quadraticCurveTo(-11.4, -76, -8.6, -86); };
  const neck = c => { c.moveTo(-3.6, -89); c.quadraticCurveTo(2, -77, 7.6, -88.4); };
  if (o.top === "tank") {
    path(c, SKIN_HER, body);
    path(c, "#1d1b21", c => { c.moveTo(-6.8, -87); c.lineTo(-3.8, -87.6); c.quadraticCurveTo(2, -75, 7, -87); c.lineTo(9, -85.6); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(8.8, -60); c.quadraticCurveTo(0, -57.6, -8.6, -60); c.quadraticCurveTo(-11.6, -74, -6.8, -87); });
    path(c, "#34313b", c => { c.moveTo(8, -86); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(8.8, -60); c.lineTo(4.6, -59); c.quadraticCurveTo(8, -72, 8, -86); });
  } else if (o.top === "cream") {
    path(c, SKIN_HER, body); path(c, "#fdfbf7", c => { c.moveTo(-8.6, -86); c.quadraticCurveTo(1, -89, 9.4, -85); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(9, -60); c.lineTo(-8.8, -60); c.quadraticCurveTo(-11.4, -76, -8.6, -86); }); path(c, "#efe3cd", c => { c.moveTo(-6, -87); c.lineTo(-3, -87.6); c.quadraticCurveTo(2, -73, 7, -87); c.lineTo(9, -84); c.quadraticCurveTo(12, -74, 9, -58.6); c.quadraticCurveTo(0, -56.6, -8.6, -58.6); c.quadraticCurveTo(-8, -74, -6, -87); });
    line(c, "rgba(190,168,130,.5)", .6, c => { for (let x = -7; x < 10; x += 2.4) { c.moveTo(x, -73); c.lineTo(x, -59); } });
  } else if (o.top === "blazer") {
    path(c, SKIN_HER, body);
    path(c, "#fbf9f6", c => { c.moveTo(-5, -84); c.quadraticCurveTo(2, -76, 8, -84); c.lineTo(9, -61); c.lineTo(-6, -61); });
    path(c, "#25242c", c => { c.moveTo(-11, -86.4); c.lineTo(-4, -89.4); c.quadraticCurveTo(-1.6, -78, -1, -62); c.lineTo(-2, -36); c.lineTo(-14.4, -36.6); c.quadraticCurveTo(-14, -70, -11, -86.4); });
    path(c, "#1d1c23", c => { c.moveTo(7.6, -89); c.lineTo(12, -85.6); c.quadraticCurveTo(15, -68, 13.6, -36.6); c.lineTo(8, -36); c.quadraticCurveTo(9.4, -66, 7.6, -89); });
    path(c, "#403e4a", c => { c.moveTo(-4.4, -89.6); c.lineTo(-.8, -66); c.lineTo(-5, -73); c.lineTo(-7.6, -85); }); path(c, "#403e4a", c => { c.moveTo(7.6, -89); c.lineTo(9, -68); c.lineTo(11.6, -76); c.lineTo(11.4, -86); });
    dot(c, "#c9a44c", -3.4, -56, 1); dot(c, "#c9a44c", -3.6, -49, 1);
  } else { path(c, SKIN_HER, body); path(c, "#26242c", c => { c.moveTo(-8.6, -86); c.quadraticCurveTo(1, -90, 9.4, -85); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(9, -57); c.lineTo(-8.8, -57); c.quadraticCurveTo(-11.4, -76, -8.6, -86); }); path(c, "#36333e", c => { c.moveTo(4, -88); c.lineTo(9.4, -85); c.quadraticCurveTo(12.6, -76, 10, -66); c.lineTo(9, -57); c.lineTo(5, -57); }); }
  if (o.moto) { // cazadora de cuero corta, abierta
    path(c, "#2a2028", c => { c.moveTo(-10.6, -86.6); c.lineTo(-4.4, -89.4); c.quadraticCurveTo(-3, -74, -3.4, -57.6); c.lineTo(-11.6, -57); c.quadraticCurveTo(-13, -74, -10.6, -86.6); }); path(c, "#1f171e", c => { c.moveTo(7.6, -89); c.lineTo(11.4, -85.6); c.quadraticCurveTo(14, -72, 12, -57); c.lineTo(8, -57.4); c.quadraticCurveTo(9, -74, 7.6, -89); });
    path(c, "#4a3b45", c => { c.moveTo(-4.4, -89.6); c.lineTo(-1.6, -76); c.lineTo(-7.4, -79); }); line(c, "#c9ced8", .8, c => { c.moveTo(-3.6, -76); c.lineTo(-3.8, -58.4); c.moveTo(-9.6, -68); c.lineTo(-5.6, -66); }); line(c, "rgba(255,255,255,.22)", 1.2, c => { c.moveTo(-10, -82); c.quadraticCurveTo(-11, -72, -10.4, -62); });
  }
  if (o.top !== "sport") { line(c, "#efc15a", .9, c => { neck(c); c.moveTo(-2.4, -89); c.quadraticCurveTo(2.2, -82, 6.6, -88.6); }); dot(c, "#efc15a", 2.1, -82.6, 1.4, 1.8); }
  if (o.bag) line(c, "#141318", 2.6, c => { c.moveTo(-7, -87); c.lineTo(10, -52); });
}

/** Los dos en la moto. El origen es el punto medio entre las ruedas. */
function moto(c, p) {
  const { x, y, dir, t } = p, spin = p.dist / 20, b = p.walk * Math.sin(t * 31) * .5, W = [-41, 43], base = { ...p, s: 1, walk: 0, ph: 0, ride: true };
  c.save(); c.translate(x, y); c.scale(dir, 1); c.rotate(p.air ? -.09 : 0);
  W.forEach(wx => { dot(c, "#1d1b22", wx, -20, 20); dot(c, "#8d929d", wx, -20, 13); dot(c, "#2b2932", wx, -20, 11.4); line(c, "#a9aeb8", 1.3, c => { for (let i = 0; i < 6; i++) { const a = spin + i * TAU / 6; c.moveTo(wx, -20); c.lineTo(wx + Math.cos(a) * 12, -20 + Math.sin(a) * 12); } }); dot(c, "#c9ced8", wx, -20, 3.4); });
  c.translate(0, b); line(c, "#9aa0ac", 4, c => { c.moveTo(43, -20); c.lineTo(31, -62); }); line(c, "#4a4652", 4.6, c => { c.moveTo(-41, -20); c.lineTo(-8, -26); c.lineTo(-20, -46); });
  path(c, "#3b3843", c => c.roundRect(-16, -42, 32, 26, 6)); line(c, "#6b6874", 1.5, c => { for (let i = 0; i < 4; i++) { c.moveTo(-9, -38 + i * 5); c.lineTo(11, -38 + i * 5); } }); line(c, "#c4c9d3", 5, c => { c.moveTo(4, -18); c.quadraticCurveTo(-14, -12, -52, -17); });
  path(c, "#d9574a", c => { c.moveTo(-6, -50); c.quadraticCurveTo(4, -64, 24, -62); c.quadraticCurveTo(33, -60, 30, -49); c.quadraticCurveTo(14, -42, -6, -46); }); path(c, "#f08a72", c => { c.moveTo(4, -55); c.quadraticCurveTo(12, -61, 24, -59); c.quadraticCurveTo(14, -57, 5, -53); });
  path(c, "#26232c", c => { c.moveTo(-46, -53); c.quadraticCurveTo(-22, -50, -4, -50); c.quadraticCurveTo(-2, -44, -8, -44); c.lineTo(-42, -47); c.quadraticCurveTo(-50, -49, -46, -53); }); path(c, "#d9574a", c => { c.moveTo(-46, -48); c.lineTo(-26, -46); c.lineTo(-34, -38); }); dot(c, "#ff6a5a", -48, -48, 3, 2.4);
  line(c, "#c4c9d3", 2.6, c => { c.moveTo(31, -62); c.lineTo(28, -73); c.lineTo(21, -74); }); dot(c, "#3b3843", 36, -58, 6.4, 7); dot(c, "#fff2c0", 40, -58, 3.4, 6); path(c, "#d9574a", c => { c.moveTo(24, -36); c.quadraticCurveTo(42, -52, 62, -34); c.quadraticCurveTo(44, -44, 26, -32); });
  c.restore(); const at = (lx, ly) => ({ x: x + dir * lx, y: y + ly });
  person(c, "ella", { ...base, x: x - dir * 28, y: y + 2 + b, hand: at(3, -60), hold: "near" }); person(c, "el", { ...base, x: x - dir * 6, y: y + 3 + b, hand: at(23, -73), hold: "near" });
}

/** Dibuja a una persona. hand: {x,y} en coordenadas del mundo que agarra (o null). */
function person(c, who, p) {
  const him = who === "el", o = OUTFITS[p.outfit][who], s = (p.s || 1) * (him ? 1.03 : .96), t = p.t, w = p.walk || 0, dir = p.dir;
  const ph = p.ph, L = [ph, ph + Math.PI], skin = him ? SKIN : SKIN_HER, blink = ((t + (him ? 0 : 1.7)) % 4.2) < .13;
  const breath = Math.sin(t * 2 + (him ? 0 : 1)) * .5 * (1 - w), lift = p.air ? 1 : 0;
  const foot = (f, rest) => { if (lift) return [rest + (f === L[0] ? 9 : -9), -7 - (f === L[0] ? 9 : 0), .25]; return [rest * (1 - w) + Math.sin(f) * 21 * w, -5 - Math.max(0, Math.cos(f)) * 9 * w, (Math.cos(f) > 0 ? .35 : 0) * w * (Math.sin(f) < 0 ? 1 : -.4)]; };
  const bob = w * Math.abs(Math.sin(ph)) * 3;
  c.save(); c.translate(p.x, p.y); c.scale(dir * s, s);
  const local = q => [(q.x - p.x) * dir / s, (q.y - p.y) / s + 0], hy = -52 + bob;
  const near = p.ride ? [him ? 11 : 13, -21, 0] : foot(L[0], -4), far = foot(L[1], 5), wide = him ? [8, 7] : [8.6, 11], shoe = o.shoe || "#e9e6e0";
  const sleeve = him ? { blue: "#8fb2de", stripe: "#f1e6d4", plaid: "#a29480", sport: "#2f2c37" }[o.top] : { cream: "#fdfbf7", blazer: "#2a2932", sport: "#2b2932", tank: o.moto ? "#2f242c" : "" }[o.top];
  const farSleeve = sleeve ? shade(sleeve, -.18) : "", ao = { bare: !him && o.top === "tank" && !o.moto, short: him && o.top === "sport", rings: o.top === "stripe" ? "#c23b45" : null, ring: him };
  const aw = him ? 9.4 : 7.6, sy = (him ? -84 : -81) + bob + breath;
  const swing = f => [Math.sin(f) * 15 * w + 3, -49 + bob - Math.abs(Math.sin(f)) * 3 * w];
  const H = p.hand ? local(p.hand) : null, farHand = H && p.hold === "far" ? H : [swing(L[0])[0] + 6, swing(L[0])[1]], nearHand = H && p.hold === "near" ? H : [swing(L[1])[0] - 6, swing(L[1])[1]];
  const sway = w * 3 + Math.sin(t * 1.4) * .6 + (lift ? 2 : 0), hx = 1 + w * 1.6, headY = -106 + bob * .8 + breath;

  if (!him) { c.save(); c.translate(hx, headY); hairBackHer(c, sway); c.restore(); }
  arm(c, him ? 9 : 7, sy, farHand[0], farHand[1], farSleeve, aw * .92, him ? SKIN_D : SKIN_HER_D, ao);
  if (!p.ride) leg(c, 4, hy, far[0], far[1], far[2], shade(o.pants, -.22), wide[0], wide[1], shoe, o);
  leg(c, -3, hy, near[0], near[1], near[2], o.pants, wide[0], wide[1], shoe, o);
  path(c, o.pants, c => c.roundRect(-11.4, -56 + bob, 23, 11, 5));
  if (o.bag && him) path(c, "#1c1b20", c => c.roundRect(2, -60 + bob, 17, 14, 4));
  c.save(); c.translate(0, bob + breath); (him ? torsoHim : torsoHer)(c, o); c.restore();
  if (o.bag && !him) path(c, "#1c1a20", c => c.roundRect(3, -56 + bob, 14, 11, 4));
  c.save(); c.translate(hx, headY); c.rotate((p.tilt || 0) + w * .02); (him ? headHim : headHer)(c, o, t, blink, sway); c.restore();
  arm(c, him ? -9 : -7, sy, nearHand[0], nearHand[1], sleeve, aw, skin, ao);
  c.restore();
}

// ───────── gatos ─────────
const CATS = {
  naranja: { base: "#eba35c", dark: "#cf7f38", light: "#fbe0b8", nose: "#ee8f8c", iris: "#c9b45e", ear: "#f3b9a4", rim: null },
  negro: { base: "#211f29", dark: "#15141b", light: "#2d2b38", nose: "#3a3643", iris: "#c6dc57", ear: "#4b3f4c", rim: "rgba(150,160,210,.55)" }
};
function catHead(c, K, t, seed, happy) {
  const twitch = Math.sin(t * .9 + seed) > .97 ? .18 : 0;
  [[-7, -7.5, -.35 - twitch], [6, -8.4, .3 + twitch]].forEach(([x, y, r]) => { c.save(); c.translate(x, y); c.rotate(r); path(c, K.base, c => { c.moveTo(-5, 5); c.quadraticCurveTo(-3, -6, 0, -8.6); c.quadraticCurveTo(4, -4, 5, 5); }); path(c, K.ear, c => { c.moveTo(-2.6, 4); c.quadraticCurveTo(-1.6, -3, .2, -5); c.quadraticCurveTo(2.4, -1, 2.8, 4); }); c.restore(); });
  dot(c, K.base, 0, 0, 11.6, 10);
  if (K.rim) line(c, K.rim, .9, c => c.arc(0, 0, 11, Math.PI * 1.08, Math.PI * 1.45));
  else line(c, K.dark, 1.5, c => { c.moveTo(-1, -9.4); c.lineTo(-.4, -4.8); c.moveTo(2.8, -9.4); c.lineTo(2.8, -4.4); c.moveTo(6.4, -8); c.lineTo(5.8, -4.6); c.moveTo(-11, 0); c.lineTo(-7, .6); c.moveTo(-10, 3.6); c.lineTo(-6.6, 3.2); });
  dot(c, K.light, 4.4, 4.4, 5.4, 4);
  const blink = happy || ((t + seed) % 3.7) < .14;
  [[-1.6, -.6, 2.7], [7, -.6, 2.2]].forEach(([x, y, r]) => { if (blink) return line(c, K.rim ? K.iris : "#3b2418", 1.3, c => { c.moveTo(x - r, y); c.quadraticCurveTo(x, y - 2.4, x + r, y); }); dot(c, K.iris, x, y, r, r * .98); dot(c, "#121016", x + .4, y, r * .36, r * .82); dot(c, "#fff", x + 1, y - 1, .6); });
  path(c, K.nose, c => { c.moveTo(3, 2.6); c.lineTo(6.2, 2.6); c.lineTo(4.6, 4.4); });
  line(c, K.rim ? "#5b566a" : "#a8623c", .8, c => { c.moveTo(4.6, 4.4); c.quadraticCurveTo(4.2, 6.4, 2, 5.8); c.moveTo(4.6, 4.4); c.quadraticCurveTo(5, 6.4, 7.2, 5.6); });
  line(c, "rgba(255,255,255,.65)", .5, c => { c.moveTo(8, 4); c.lineTo(17, 2.6); c.moveTo(8, 5); c.lineTo(16.6, 6); c.moveTo(0, 4.4); c.lineTo(-9, 4.4); c.moveTo(0, 5.4); c.lineTo(-8, 7.6); });
}
function cat(c, kind, p) {
  const K = CATS[kind], t = p.t, seed = kind === "negro" ? 2.3 : 0, w = p.walk || 0, s = (p.s || 1) * .98;
  c.save(); c.translate(p.x, p.y); c.scale(p.dir * s, s);
  const tail = (x, y, up) => { const a = Math.sin(t * (w > .3 ? 5 : 2) + seed) * 6; line(c, K.base, 5.4, c => { c.moveTo(x, y); if (up) c.bezierCurveTo(x - 14, y - 2, x - 14 + a * .4, y - 22, x - 7 + a, y - 31); else c.bezierCurveTo(x - 13, y + 2, x - 18, y - 9 + a, x - 26 + a * .3, y - 5 + a); }); if (!K.rim) { c.setLineDash([3, 6]); c.lineCap = "butt"; c.strokeStyle = K.dark; c.lineWidth = 5.4; c.beginPath(); c.moveTo(x, y); if (up) c.bezierCurveTo(x - 14, y - 2, x - 14 + a * .4, y - 22, x - 7 + a, y - 31); else c.bezierCurveTo(x - 13, y + 2, x - 18, y - 9 + a, x - 26 + a * .3, y - 5 + a); c.stroke(); c.setLineDash([]); } };
  if (p.sit) {
    tail(-9, -4, false);
    path(c, K.base, c => { c.moveTo(-13, 0); c.bezierCurveTo(-18, -16, -5, -27, 2, -29); c.bezierCurveTo(9, -27, 10, -12, 9, 0); });
    if (!K.rim) line(c, K.dark, 2, c => { c.moveTo(-13.6, -10); c.quadraticCurveTo(-9, -10, -7, -7); c.moveTo(-10.6, -17); c.quadraticCurveTo(-6, -16, -4, -13); c.moveTo(-5.4, -23); c.quadraticCurveTo(-2, -21, -1, -18); });
    else line(c, K.rim, 1, c => { c.moveTo(-14, -8); c.bezierCurveTo(-13, -18, -5, -25, 0, -28); });
    path(c, K.light, c => { c.moveTo(3, -26); c.quadraticCurveTo(10, -18, 7, -9); c.quadraticCurveTo(2, -14, 3, -26); });
    line(c, K.base, 4.6, c => { c.moveTo(3, -12); c.lineTo(4, -2.4); }); line(c, K.dark, .8, c => { c.moveTo(.8, -9); c.lineTo(1.4, -1); });
    dot(c, K.light, 5.4, -1.8, 3.6, 2.2); dot(c, K.base, -6, -2, 6, 2.6);
    c.translate(4, -35 + Math.sin(t * 2 + seed) * .4); catHead(c, K, t, seed, p.happy);
  } else {
    const legs = [[-13, 0], [11, Math.PI], [-10, Math.PI], [14, 0]], L = f => [Math.sin(p.ph + f) * 7 * w, Math.max(0, Math.cos(p.ph + f)) * 4 * w];
    legs.forEach(([x, f], i) => { const [dx, up] = L(f), col = i < 2 ? K.dark : K.base; line(c, col, 4.6, c => { c.moveTo(x, -13); c.quadraticCurveTo(x + dx * .3 - 1.5, -8, x + dx, -2.4 - up); }); dot(c, i < 2 ? K.dark : K.light, x + dx + 1, -1.9 - up, 3.1, 2); if (i === 1) { tail(-15, -18, true); path(c, K.base, c => { c.moveTo(-17, -19); c.bezierCurveTo(-15, -26, 4, -24, 13, -25); c.bezierCurveTo(21, -24, 20, -11, 13, -10); c.bezierCurveTo(4, -7.6, -8, -8, -13, -9.6); c.bezierCurveTo(-18, -11, -18.6, -15, -17, -19); }); if (!K.rim) line(c, K.dark, 2, c => [-11, -5, 1, 7].forEach(x => { c.moveTo(x, -22.6); c.quadraticCurveTo(x + 1.6, -18, x, -14); })); else line(c, K.rim, 1, c => { c.moveTo(-15, -21.6); c.bezierCurveTo(-10, -24, 2, -23, 10, -23.8); }); } });
    c.translate(19, -28 + Math.sin(p.ph * 2) * .8 * w); catHead(c, K, t, seed, p.happy);
  }
  c.restore();
}
window.People = { person, moto, cat };
})();
