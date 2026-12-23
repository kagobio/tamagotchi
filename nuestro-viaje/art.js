// Escenarios. Cada capa se pinta una vez en lienzos por trozos y se desplaza con parallax.
(() => {
"use strict";
const H = 450, G = 360, WORLD = 3400, TAU = Math.PI * 2;
const mk = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const mix = (a, b, t) => { const A = parseInt(a.slice(1), 16), B = parseInt(b.slice(1), 16), f = k => Math.round((A >> k & 255) + ((B >> k & 255) - (A >> k & 255)) * t); return "#" + [16, 8, 0].map(k => f(k).toString(16).padStart(2, "0")).join(""); };
const rgba = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
const fill = (c, col, f) => { c.fillStyle = col; c.beginPath(); f(c); c.fill(); };
const rect = (c, col, x, y, w, h, r) => fill(c, col, c => r ? c.roundRect(x, y, w, h, r) : c.rect(x, y, w, h));
const line = (c, col, w, f) => { c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = "round"; c.beginPath(); f(c); c.stroke(); };
const vgrad = (c, y0, y1, ...cols) => { const g = c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; };
const halos = new Map();
function glow(c, x, y, r, col, a) { if (a <= .004) return; let h = halos.get(col); if (!h) { h = document.createElement("canvas"); h.width = h.height = 128; glowBase(h.getContext("2d"), 64, 64, 64, col, 1); halos.set(col, h); } const o = c.globalAlpha; c.globalAlpha = o * Math.min(1, a); c.drawImage(h, x - r, y - r, r * 2, r * 2); c.globalAlpha = o; }
function glowBase(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, rgba(col, a)); g.addColorStop(.4, rgba(col, a * .38)); g.addColorStop(1, rgba(col, 0)); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); }

// ───── piezas ─────
function ridge(c, W, base, amp, f, seed, top, bottom) {
  fill(c, vgrad(c, base - amp, base + 60, top, bottom), c => { c.moveTo(-10, H); for (let x = -10; x <= W + 10; x += 8) c.lineTo(x, base - amp * (.5 + .5 * (Math.sin(x * f + seed) * .6 + Math.sin(x * f * 2.3 + seed * 3) * .28 + Math.sin(x * f * 5.1 + seed) * .12))); c.lineTo(W + 10, H); });
}
function peaks(c, W, base, amp, step, seed, top, bottom, snow) {
  const r = mk(seed); for (let x = -step; x < W + step; x += step * (.6 + r() * .5)) {
    const h = amp * (.5 + r() * .5), w = step * (.9 + r() * .5);
    fill(c, vgrad(c, base - h, base, top, bottom), c => { c.moveTo(x - w, base); c.lineTo(x - w * .35, base - h * .62); c.lineTo(x, base - h); c.lineTo(x + w * .4, base - h * .55); c.lineTo(x + w, base); });
    fill(c, rgba(snow, .5), c => { c.moveTo(x, base - h); c.lineTo(x + w * .4, base - h * .55); c.lineTo(x + w * .16, base - h * .62); c.lineTo(x + w * .1, base - h * .4); c.lineTo(x - w * .06, base - h * .66); });
  }
}
function cloud(c, x, y, s, top, bot, seed) {
  const r = mk(seed), n = 7; const cs = []; for (let i = 0; i < n; i++) { const u = i / (n - 1); cs.push([x + (u - .5) * 190 * s, y - Math.sin(u * Math.PI) * 26 * s - r() * 8 * s, (16 + Math.sin(u * Math.PI) * 30 + r() * 10) * s]); }
  c.save(); c.beginPath(); c.rect(x - 220 * s, y - 160 * s, 440 * s, 166 * s); c.clip();
  fill(c, vgrad(c, y - 80 * s, y + 6 * s, top, bot), c => cs.forEach(([a, b, d]) => { c.moveTo(a + d, b); c.arc(a, b, d, 0, TAU); }));
  c.globalAlpha = .35; fill(c, top, c => cs.forEach(([a, b, d]) => { c.moveTo(a + d * .5, b - d * .3); c.arc(a - d * .16, b - d * .3, d * .62, 0, TAU); })); c.restore();
}
function tree(c, x, y, s, dark, mid, light, r) {
  line(c, mix(dark, "#2a1a14", .6), 7 * s, c => { c.moveTo(x, y); c.quadraticCurveTo(x + 3 * s, y - 30 * s, x, y - 52 * s); });
  const cs = []; for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; cs.push([x + Math.cos(a) * 25 * s * (.7 + r() * .4), y - 74 * s + Math.sin(a) * 18 * s, (17 + r() * 8) * s]); } cs.push([x, y - 76 * s, 28 * s]);
  [[dark, 0, 0, 1], [mid, -3, -4, .84], [light, -8, -11, .46]].forEach(([k, dx, dy, m]) => fill(c, k, c => cs.forEach(([a, b, d]) => { c.moveTo(a + dx * s + d * m, b + dy * s); c.arc(a + dx * s, b + dy * s, d * m, 0, TAU); })));
}
function cypress(c, x, y, h, col, lit) { fill(c, col, c => { c.moveTo(x, y - h); c.bezierCurveTo(x + h * .17, y - h * .5, x + h * .13, y, x, y); c.bezierCurveTo(x - h * .13, y, x - h * .17, y - h * .5, x, y - h); }); fill(c, lit, c => { c.moveTo(x, y - h); c.bezierCurveTo(x - h * .05, y - h * .5, x - h * .05, y - h * .1, x - h * .02, y - 4); c.bezierCurveTo(x - h * .13, y, x - h * .17, y - h * .5, x, y - h); }); }
function tuft(c, x, y, h, col, r) { fill(c, col, c => { for (let i = 0; i < 5; i++) { const a = (i - 2) * .22 + (r() - .5) * .2, l = h * (.6 + r() * .5), bx = x + (i - 2) * 2.4; c.moveTo(bx - 1.6, y + 1); c.quadraticCurveTo(bx + Math.sin(a) * l * .4, y - l * .6, bx + Math.sin(a) * l, y - l); c.quadraticCurveTo(bx + Math.sin(a) * l * .5 + 2, y - l * .5, bx + 1.6, y + 1); } }); }
function flower(c, x, y, h, col, r) { line(c, "#2f6f5c", 1.4, c => { c.moveTo(x, y); c.quadraticCurveTo(x + 2, y - h * .5, x + 1, y - h); }); fill(c, col, c => { for (let i = 0; i < 5; i++) { const a = i * TAU / 5; c.moveTo(x + 1 + Math.cos(a) * 3 + 2.4, y - h + Math.sin(a) * 3); c.arc(x + 1 + Math.cos(a) * 3, y - h + Math.sin(a) * 3, 2.4, 0, TAU); } }); fill(c, "#ffe59a", c => c.arc(x + 1, y - h, 1.7, 0, TAU)); }
function farol(c, x, y, s, lit) { // farol de forja con cristal
  if (lit > .02) glow(c, x, y, 80 * s, "#ffb45e", .55 * lit); const iron = "#33262c";
  fill(c, vgrad(c, y - 16 * s, y + 15 * s, mix("#5f5a66", "#fff0bd", lit), mix("#4a4350", "#ffad52", lit)), c => { c.moveTo(x - 12 * s, y - 15 * s); c.lineTo(x + 12 * s, y - 15 * s); c.lineTo(x + 8 * s, y + 15 * s); c.lineTo(x - 8 * s, y + 15 * s); });
  line(c, iron, 1.7 * s, c => { c.moveTo(x - 12 * s, y - 15 * s); c.lineTo(x + 12 * s, y - 15 * s); c.lineTo(x + 8 * s, y + 15 * s); c.lineTo(x - 8 * s, y + 15 * s); c.closePath(); c.moveTo(x - 4 * s, y - 15 * s); c.lineTo(x - 3 * s, y + 15 * s); c.moveTo(x + 4 * s, y - 15 * s); c.lineTo(x + 3 * s, y + 15 * s); });
  fill(c, iron, c => { c.moveTo(x - 15 * s, y - 14 * s); c.quadraticCurveTo(x - 5 * s, y - 18 * s, x - 3 * s, y - 25 * s); c.lineTo(x + 3 * s, y - 25 * s); c.quadraticCurveTo(x + 5 * s, y - 18 * s, x + 15 * s, y - 14 * s); }); fill(c, iron, c => c.arc(x, y - 27 * s, 2.6 * s, 0, TAU)); rect(c, iron, x - 9 * s, y + 14 * s, 18 * s, 3.4 * s, 1);
}
function lamp(c, x, lit) { const y = G - 158; if (lit) glow(c, x + 2, G + 12, 120, "#ffb45e", .26); rect(c, "#2f2c36", x, y + 14, 4.4, 144, 1); rect(c, "#2f2c36", x - 5, G - 12, 14, 12, 2); rect(c, "#2f2c36", x - 3, G - 60, 10, 4, 1); farol(c, x + 2, y, .82, lit); }
function bench(c, x, col = "#8a5a40") { rect(c, col, x, G - 32, 92, 6, 2); rect(c, col, x, G - 56, 92, 7, 2); rect(c, col, x, G - 45, 92, 6, 2); [8, 78].forEach(d => rect(c, "#2f2c36", x + d, G - 57, 4.4, 57, 1)); }
function slabs(c, W, top, bottom, light, dark, w0, seed) { rect(c, vgrad(c, G - 8, H, top, bottom), 0, G - 8, W, 100); const r = mk(seed); for (let row = 0, y = G - 6; row < 5; row++, y += 9 + row * 5) for (let x = (row % 2) * w0 * .5 - w0; x < W; x += w0 * (1 + row * .13)) rect(c, rgba(r() > .5 ? light : dark, .05 + r() * .08), x, y, w0 * (1 + row * .13) - 3, 7 + row * 5, 2); rect(c, rgba(light, .4), 0, G - 8, W, 1.4); }
function arch(c, x, y, w, h) { c.moveTo(x, y); c.lineTo(x, y - h + w / 2); c.arc(x + w / 2, y - h + w / 2, w / 2, Math.PI, 0); c.lineTo(x + w, y); }

// ───── Madrid ─────
const DAY = { w: "#f0dcc0", d: "#cfae96", roof: "#7d8391", win: "#8aa0b2", gold: "#e3b65a", lit: 0 }, DUSK = { w: "#8f6a8c", d: "#5e4272", roof: "#3a2f5a", win: "#ffd08a", gold: "#f0b765", lit: 1 };
function windows(c, x, y, w, h, nx, ny, P, r, ww = .46, hh = .58) { for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const cw = w / nx, ch = h / ny, on = P.lit && r() < .55; if (on) glow(c, x + (i + .5) * cw, y + (j + .5) * ch, cw * 1.1, "#ffb45e", .22); rect(c, P.lit ? (on ? P.win : mix(P.d, "#1a1236", .5)) : P.win, x + (i + (1 - ww) / 2) * cw, y + (j + (1 - hh) / 2) * ch, cw * ww, ch * hh, 1); } }
function block(c, x, y, w, h, P) { rect(c, vgrad(c, y - h, y, P.w, mix(P.w, P.d, .55)), x, y - h, w, h); rect(c, rgba(P.d, .5), x + w * .76, y - h, w * .24, h); rect(c, mix(P.w, "#ffffff", .25), x - 3, y - h, w + 6, 4); }
function torres(c, x, y, a, b) { // las cuatro torres, al fondo
  rect(c, vgrad(c, y - 150, y, a, b), x, y - 140, 24, 140); rect(c, b, x + 9, y - 140, 6, 16); fill(c, vgrad(c, y - 160, y, a, b), c => { c.moveTo(x + 48, y); c.lineTo(x + 50, y - 152); c.lineTo(x + 70, y - 132); c.lineTo(x + 74, y); }); fill(c, vgrad(c, y - 150, y, a, b), c => { c.moveTo(x + 98, y); c.quadraticCurveTo(x + 94, y - 90, x + 102, y - 142); c.quadraticCurveTo(x + 111, y - 150, x + 120, y - 142); c.quadraticCurveTo(x + 128, y - 90, x + 124, y); }); fill(c, vgrad(c, y - 150, y, a, b), c => { c.moveTo(x + 148, y); c.lineTo(x + 148, y - 134); c.lineTo(x + 172, y - 148); c.lineTo(x + 172, y); }); }
function metropolis(c, x, y, P, r) {
  block(c, x - 104, y, 74, 140, P); windows(c, x - 100, y - 132, 66, 126, 3, 5, P, r); block(c, x + 30, y, 90, 140, P); windows(c, x + 34, y - 132, 82, 126, 4, 5, P, r);
  rect(c, vgrad(c, y - 168, y, mix(P.w, "#ffffff", .3), P.w), x - 34, y - 168, 68, 168); windows(c, x - 30, y - 118, 60, 112, 3, 4, P, r); for (let i = 0; i < 5; i++) rect(c, mix(P.w, "#ffffff", .5), x - 31 + i * 14, y - 162, 5, 38, 1); rect(c, mix(P.w, P.d, .4), x - 38, y - 124, 76, 5); rect(c, mix(P.w, "#ffffff", .4), x - 38, y - 170, 76, 6, 1);
  fill(c, vgrad(c, y - 214, y - 168, P.roof, mix(P.roof, "#1c1a30", .5)), c => { c.moveTo(x - 31, y - 170); c.bezierCurveTo(x - 31, y - 200, x - 14, y - 214, x, y - 216); c.bezierCurveTo(x + 14, y - 214, x + 31, y - 200, x + 31, y - 170); }); line(c, P.gold, 1.5, c => { [-20, -7, 7, 20].forEach(d => { c.moveTo(x + d, y - 171); c.quadraticCurveTo(x + d * .9, y - 200, x + d * .16, y - 215); }); }); rect(c, P.gold, x - 5, y - 224, 10, 9, 1);
  fill(c, mix(P.roof, "#26222e", .4), c => { c.moveTo(x - 3, y - 224); c.lineTo(x - 1.4, y - 242); c.lineTo(x + 1.8, y - 242); c.lineTo(x + 3, y - 224); c.moveTo(x, y - 238); c.quadraticCurveTo(x - 12, y - 252, x - 15, y - 246); c.quadraticCurveTo(x - 10, y - 236, x, y - 234); c.quadraticCurveTo(x + 10, y - 236, x + 15, y - 246); c.quadraticCurveTo(x + 12, y - 252, x, y - 238); }); }
function telefonica(c, x, y, P, r) { block(c, x - 62, y, 124, 130, P); windows(c, x - 58, y - 124, 116, 120, 7, 6, P, r); block(c, x - 42, y - 130, 84, 52, P); windows(c, x - 38, y - 178, 76, 46, 5, 2, P, r); block(c, x - 22, y - 182, 44, 34, P); rect(c, mix(P.w, "#ffffff", .8), x - 9, y - 210, 18, 18, 9); line(c, "#4a3a50", 1.4, c => { c.moveTo(x, y - 201); c.lineTo(x, y - 207); c.moveTo(x, y - 201); c.lineTo(x + 4, y - 199); }); if (P.lit) glow(c, x, y - 201, 30, "#ff7a6a", .6); fill(c, P.roof, c => { c.moveTo(x - 18, y - 216); c.lineTo(x, y - 240); c.lineTo(x + 18, y - 216); }); line(c, P.roof, 1.6, c => { c.moveTo(x, y - 238); c.lineTo(x, y - 258); }); }
function cibeles(c, x, y, P, r) { block(c, x - 130, y, 260, 84, P); windows(c, x - 124, y - 78, 248, 74, 15, 3, P, r, .5, .66); const tw = (tx, w, h) => { block(c, tx - w / 2, y, w, h, P); windows(c, tx - w / 2 + 3, y - h + 8, w - 6, h - 90 > 20 ? h - 92 : 30, 3, 3, P, r, .44, .7); [-1, 1].forEach(d => fill(c, mix(P.w, "#ffffff", .3), c => { const a = tx + d * (w / 2 - 3); c.moveTo(a - 4, y - h); c.lineTo(a, y - h - 22); c.lineTo(a + 4, y - h); })); fill(c, mix(P.w, P.d, .3), c => { c.moveTo(tx - w * .3, y - h); c.lineTo(tx, y - h - 36); c.lineTo(tx + w * .3, y - h); }); }; tw(x - 104, 40, 124); tw(x + 104, 40, 124); tw(x, 62, 162); fill(c, mix(P.d, "#2a2040", .5), c => arch(c, x - 15, y, 30, 46)); }
function alcala(c, x, y, P) { rect(c, vgrad(c, y - 92, y, mix(P.w, "#ffffff", .3), P.w), x - 104, y - 76, 208, 76); rect(c, mix(P.w, "#ffffff", .2), x - 44, y - 104, 88, 104); fill(c, mix(P.w, P.d, .35), c => { c.moveTo(x - 36, y - 104); c.quadraticCurveTo(x, y - 128, x + 36, y - 104); }); rect(c, mix(P.w, "#ffffff", .5), x - 108, y - 80, 216, 5); rect(c, mix(P.w, "#ffffff", .5), x - 47, y - 107, 94, 5); fill(c, P.lit ? "#ffbe74" : "#9cc6d6", c => { [-36, -10.5, 15].forEach(d => arch(c, x + d, y, 21, 60)); [-92, 73].forEach(d => { c.rect(x + d, y - 40, 18, 40); }); }); for (let i = 0; i < 8; i++) rect(c, mix(P.w, "#ffffff", .5), x - 100 + i * 27.4, y - 74, 4.6, 74); [-86, 78].forEach(d => fill(c, mix(P.w, P.d, .3), c => { c.moveTo(x + d - 8, y - 80); c.lineTo(x + d, y - 100); c.lineTo(x + d + 8, y - 80); })); }
function museo(c, x, y, P, r) { block(c, x - 170, y, 340, 78, P); windows(c, x - 164, y - 72, 100, 66, 6, 2, P, r, .44, .6); windows(c, x + 64, y - 72, 100, 66, 6, 2, P, r, .44, .6); rect(c, mix(P.w, P.d, .7), x - 52, y - 84, 104, 84); for (let i = 0; i < 6; i++) rect(c, vgrad(c, y - 84, y, mix(P.w, "#ffffff", .5), P.w), x - 52 + i * 19.4, y - 84, 8, 84, 2); rect(c, mix(P.w, "#ffffff", .35), x - 60, y - 98, 120, 16, 1); fill(c, mix(P.w, "#ffffff", .2), c => { c.moveTo(x - 64, y - 98); c.lineTo(x, y - 122); c.lineTo(x + 64, y - 98); }); rect(c, mix(P.w, P.d, .3), x - 66, y - 6, 132, 6); [["#c8504e", -110], ["#3f7f8c", 106]].forEach(([k, d]) => rect(c, k, x + d, y - 66, 14, 44, 1)); }
function facades(c, W, seed, base, P, walls, shops, fmin) { // casas madrileñas con balcones
  const r = mk(seed); let x = -20, n = 0; while (x < W) {
    const cols = 3 + Math.floor(r() * 2), w = cols * 34 + 10, fl = fmin + Math.floor(r() * 2), h = 52 + fl * 36, y = base - h, wall = walls[n++ % walls.length], trim = mix(wall, "#ffffff", P.lit ? .22 : .55);
    rect(c, vgrad(c, y, base, wall, mix(wall, P.lit ? "#ff9f6e" : "#ffe0b8", .2)), x, y, w, h + 60); rect(c, trim, x - 4, y - 5, w + 8, 7, 1); fill(c, P.lit ? "#3b2a50" : "#a8604c", c => { c.moveTo(x - 2, y - 5); c.lineTo(x + 10, y - 19); c.lineTo(x + w - 10, y - 19); c.lineTo(x + w + 2, y - 5); }); if (r() > .4) { rect(c, mix(wall, P.d, .4), x + w * .6, y - 34, 12, 20); }
    for (let f = 0; f < fl; f++) for (let i = 0; i < cols; i++) { const wx = x + 10 + i * 34 + 5, wy = y + 11 + f * 36, on = P.lit && r() < .6; if (on) glow(c, wx + 8, wy + 12, 32, "#ffb45e", .32); rect(c, trim, wx - 2.4, wy - 3, 20.8, 27, 1); rect(c, on ? vgrad(c, wy, wy + 24, "#ffe6aa", "#ffb56a") : P.lit ? "#33264a" : vgrad(c, wy, wy + 24, "#7f9db0", "#b5cbd2"), wx, wy, 16, 24); line(c, trim, 1.2, c => { c.moveTo(wx + 8, wy); c.lineTo(wx + 8, wy + 24); }); if (r() > .7) rect(c, "#5f8f72", wx - 3, wy, 5, 24); line(c, P.lit ? "#1f1630" : "#3a3238", 1, c => { c.moveTo(wx - 5, wy + 14); c.lineTo(wx + 21, wy + 14); c.moveTo(wx - 5, wy + 25); c.lineTo(wx + 21, wy + 25); for (let b = -5; b < 22; b += 3.7) { c.moveTo(wx + b, wy + 14); c.lineTo(wx + b, wy + 25); } }); if (r() > .72) fill(c, ["#e2607a", "#f0a04c"][Math.floor(r() * 2)], c => { for (let b = 0; b < 5; b++) { c.moveTo(wx + b * 5 + 1, wy + 15); c.arc(wx + b * 5 - 2, wy + 15 + r() * 3, 3, 0, TAU); } }); }
    const sy = base - 42, sh = shops[n % shops.length], aw = sh[1]; rect(c, "#3a2836", x + 6, sy - 9, w - 12, 60); if (P.lit) glow(c, x + w / 2, sy + 14, 70, "#ffb45e", .5); rect(c, P.lit ? "#ffd590" : "#c9dcdc", x + 10, sy + 4, w - 20, 34); rect(c, mix(aw, "#241a28", .55), x + w - 34, sy + 4, 18, 40);
    const m = Math.round(w / 15); for (let i = 0; i < m; i++) fill(c, i % 2 ? "#fbeedd" : aw, c => { const a = x + 5 + i * (w - 10) / m, b = (w - 10) / m; c.moveTo(a, sy); c.lineTo(a + b, sy); c.lineTo(a + b, sy + 9); c.arc(a + b / 2, sy + 9, b / 2, 0, Math.PI); });
    rect(c, mix(aw, "#241a28", .3), x + 6, sy - 12, w - 12, 13, 1); c.fillStyle = P.lit ? "#ffe6aa" : "#fff6e6"; c.font = '800 10px Nunito, sans-serif'; c.textAlign = "center"; c.fillText(sh[0], x + w / 2, sy - 2); x += w; } }
function treeRow(c, W, from, gap, s, cols, seed) { const r = mk(seed); for (let x = from; x < W; x += gap * (.8 + r() * .5)) { rect(c, "rgba(40,24,30,.25)", x - 16, G - 3, 32, 6, 2); tree(c, x, G + 1, s * (.9 + r() * .3), ...cols, r); } }

// ───── Matadero y Legazpi ─────
function nave(c, x, y, w, name) { // pabellón neomudéjar: mampostería, ladrillo y arcos
  const h = 112, brick = "#b5563f", stone = "#d9bf98"; rect(c, vgrad(c, y - h, y, stone, "#b9986f"), x, y - h, w, h); const r = mk(Math.floor(x) + 7); for (let i = 0; i < w / 3; i++) fill(c, rgba(r() > .5 ? "#ffffff" : "#6a4630", .10), c => c.ellipse(x + r() * w, y - r() * h, 5 + r() * 5, 3 + r() * 2, 0, 0, TAU));
  fill(c, vgrad(c, y - h - 46, y - h, "#9c4c3c", "#7a382f"), c => { c.moveTo(x - 8, y - h + 3); c.lineTo(x + 26, y - h - 26); c.lineTo(x + w - 26, y - h - 26); c.lineTo(x + w + 8, y - h + 3); }); line(c, "rgba(255,200,160,.14)", 1.4, c => { for (let i = 0; i < w; i += 9) { c.moveTo(x + 26 + i * (w - 52) / w, y - h - 26); c.lineTo(x + i, y - h + 2); } });
  const n = Math.floor(w / 52); for (let i = 0; i <= n; i++) rect(c, vgrad(c, y - h, y, "#c4634a", "#96432f"), x + i * (w - 11) / n, y - h, 11, h); rect(c, brick, x, y - h, w, 11); for (let i = 0; i < w / 9; i++) rect(c, "#d98a68", x + i * 9 + 2, y - h + 11, 5, 5);
  for (let i = 0; i < n; i++) { const cw = (w - 11) / n, ax = x + 11 + i * cw + (cw - 11 - 28) / 2; fill(c, brick, c => arch(c, ax - 5, y - 16, 38, 77)); fill(c, vgrad(c, y - 90, y - 16, "#4a3a4c", "#ffbf7a"), c => arch(c, ax, y - 16, 28, 68)); line(c, "#3a2c38", 1.3, c => { c.moveTo(ax + 14, y - 84); c.lineTo(ax + 14, y - 16); c.moveTo(ax, y - 44); c.lineTo(ax + 28, y - 44); c.moveTo(ax, y - 64); c.lineTo(ax + 28, y - 64); }); }
  const gx = x + w / 2; fill(c, vgrad(c, y - h - 66, y - h + 12, "#c4634a", brick), c => { c.moveTo(gx - 54, y - h + 12); c.lineTo(gx - 54, y - h - 18); c.lineTo(gx - 34, y - h - 18); c.lineTo(gx - 34, y - h - 42); c.lineTo(gx, y - h - 64); c.lineTo(gx + 34, y - h - 42); c.lineTo(gx + 34, y - h - 18); c.lineTo(gx + 54, y - h - 18); c.lineTo(gx + 54, y - h + 12); }); fill(c, stone, c => c.arc(gx, y - h - 36, 10, 0, TAU)); fill(c, "#4a3a4c", c => c.arc(gx, y - h - 36, 6.6, 0, TAU)); rect(c, stone, gx - 48, y - h - 15, 96, 19, 1); if (name) { c.fillStyle = "#7a2f28"; c.font = '14px "Young Serif", serif'; c.textAlign = "center"; c.fillText(name, gx, y - h - 0.5); } }
function deposito(c, x, y) { [-20, -6, 8, 20].forEach(d => line(c, "#8a4a3c", 4.4, c => { c.moveTo(x + d * 1.2, y); c.lineTo(x + d * .8, y - 158); })); line(c, "#8a4a3c", 2, c => { for (let i = 0; i < 4; i++) { c.moveTo(x - 23, y - i * 38); c.lineTo(x + 18, y - i * 38 - 38); c.moveTo(x + 23, y - i * 38); c.lineTo(x - 18, y - i * 38 - 38); } }); rect(c, vgrad(c, y - 214, y - 156, "#dfa07c", "#a85a44"), x - 34, y - 212, 68, 56, 5); rect(c, "#8a4a3c", x - 37, y - 188, 74, 4); fill(c, "#7a3d34", c => { c.moveTo(x - 38, y - 211); c.quadraticCurveTo(x, y - 236, x + 38, y - 211); }); }
function pisos(c, W, seed, base, cols) { const r = mk(seed); let x = -10; while (x < W) { const nx = 4 + Math.floor(r() * 3), w = nx * 20 + 8, ny = 6 + Math.floor(r() * 4), h = ny * 21 + 14, wall = cols[Math.floor(r() * cols.length)]; rect(c, vgrad(c, base - h, base, wall, mix(wall, "#f0b088", .3)), x, base - h, w, h + 50); rect(c, "rgba(60,30,60,.16)", x + w * .8, base - h, w * .2, h); for (let j = 0; j < ny; j++) { rect(c, mix(wall, "#ffffff", .45), x, base - h + 8 + j * 21 + 13, w, 3.4); for (let i = 0; i < nx; i++) { const on = r() < .4; rect(c, on ? "#ffd890" : "#8b8aa4", x + 7 + i * 20, base - h + 10 + j * 21, 12, 11, 1); if (r() > .7) rect(c, "#6fa07a", x + 7 + i * 20, base - h + 18 + j * 21, 12, 4, 2); } } x += w + 5 + r() * 22; } }

// ───── interior ─────
function plant(c, x, y, s, r) { fill(c, vgrad(c, y - 26 * s, y, "#d98a5e", "#a85a40"), c => { c.moveTo(x - 14 * s, y - 26 * s); c.lineTo(x + 14 * s, y - 26 * s); c.lineTo(x + 10 * s, y); c.lineTo(x - 10 * s, y); }); for (let i = 0; i < 9; i++) { const a = (i - 4) * .3, l = (44 + r() * 26) * s, tx = x + Math.sin(a) * l, ty = y - 26 * s - Math.cos(a) * l; line(c, "#3f7a5c", 2 * s, c => { c.moveTo(x, y - 26 * s); c.quadraticCurveTo(x + Math.sin(a) * l * .3, y - 26 * s - l * .6, tx, ty); }); fill(c, i % 2 ? "#4f9470" : "#6fb487", c => c.ellipse(tx, ty, 13 * s, 6.4 * s, a - 1, 0, TAU)); } }
function sofa(c, x, y) { rect(c, "rgba(40,20,30,.25)", x - 4, y - 4, 238, 8, 4); [14, 206].forEach(d => rect(c, "#6a4634", x + d, y - 12, 8, 12, 2)); rect(c, vgrad(c, y - 88, y - 14, "#85848f", "#62616e"), x + 8, y - 88, 214, 76, 16); [18, 118].forEach(d => rect(c, vgrad(c, y - 80, y - 40, "#95949f", "#777683"), x + d, y - 80, 94, 46, 12)); rect(c, vgrad(c, y - 42, y - 12, "#9d9ca7", "#6d6c79"), x + 14, y - 42, 202, 28, 9); line(c, "rgba(50,46,60,.3)", 1.4, c => { c.moveTo(x + 115, y - 40); c.lineTo(x + 115, y - 16); }); [0, 206].forEach(d => rect(c, vgrad(c, y - 58, y - 10, "#8f8e99", "#5c5b68"), x + d, y - 58, 24, 48, 10)); rect(c, "#d9724e", x + 30, y - 70, 32, 32, 8); rect(c, "#efc170", x + 172, y - 70, 32, 32, 8); }
function shelf(c, x, y, w, h, r) { rect(c, "#b98a62", x, y - h, w, h, 3); const n = Math.round(h / 42); for (let j = 0; j < n; j++) { const sy = y - h + 5 + j * (h - 5) / n, sh = (h - 5) / n - 5; rect(c, "#7f5a44", x + 5, sy, w - 10, sh); let bx = x + 8; while (bx < x + w - 20) { const bw = 4 + r() * 6, bh = sh * (.6 + r() * .34); if (r() > .14) rect(c, ["#d9574a", "#f0c98a", "#4f7f8c", "#f6ead8", "#8a5f86", "#5f8f72", "#e08e5a"][Math.floor(r() * 7)], bx, sy + sh - bh, bw, bh, 1); else bx += 7; bx += bw + .8; } } }

// ───── escenas ─────
const SHOPS = [["LIBROS", "#3f7f8c"], ["CAFÉ", "#c8504e"], ["PAN", "#d98a4a"], ["FLORES", "#5f8f62"], ["VINILOS", "#7f5a8c"]];
const SC = {
  madrid: {
    sky: ["#4aa3d4", "#97cfe4", "#fbe8cc", "#ffd3a6"], tint: ["#ffd9a8", .09],
    layers: [
      { par: .05, draw: (c, W) => { glow(c, 640, 262, 300, "#fff0c4", .8); [[170, 190, 1.2, 3], [600, 130, .8, 9], [940, 210, 1.3, 14]].forEach(([x, y, s, k]) => cloud(c, x, y, s, "#ffffff", "#f7d9c4", k)); } },
      { par: .1, draw: (c, W) => { peaks(c, W, 330, 70, 170, 8, "#a5c6d6", "#dcdcd2", "#ffffff"); torres(c, 640, 334, "#8fb4ca", "#cbd5d2"); const r = mk(3); for (let x = 0; x < W; x += 26 + r() * 20) rect(c, vgrad(c, 270, 350, "#aac6d2", "#d8d8cc"), x, 334 - 14 - r() * 42, 30 + r() * 20, 80); } },
      { par: .3, draw: (c, W) => { const r = mk(5); for (let x = -10; x < W; x += 70) { block(c, x, 356, 66, 54 + r() * 50, { ...DAY, w: ["#ecd3b8", "#e4c3ac", "#efe0c8"][Math.floor(r() * 3)] }); } metropolis(c, 330, 356, DAY, r); telefonica(c, 700, 356, DAY, r); cibeles(c, 1130, 356, DAY, r); metropolis(c, 1560, 356, DAY, r); } },
      { par: .62, draw: (c, W) => facades(c, W, 17, G + 2, DAY, ["#eab98c", "#e7a08a", "#f3dcb4", "#d98f72", "#f0cba4"], SHOPS, 2) }
    ],
    ground: (c, W) => { slabs(c, W, "#d9bfa8", "#8d7484", "#fff6e6", "#7a5a5a", 46, 9); treeRow(c, W, 420, 520, 1.15, ["#3f7a58", "#5d9c68", "#96c67c"], 6); for (let x = 210; x < W; x += 620) lamp(c, x, .25); for (let x = 860; x < W; x += 1040) bench(c, x); },
    fg: (c, W) => { const r = mk(6); for (let x = 60; x < W; x += 700 + r() * 300) for (let i = 0; i < 9; i++) fill(c, "rgba(52,104,72,.85)", c => c.ellipse(x + i * 24, r() * 26 - 8, 30, 18, 0, 0, TAU)); }
  },
  moto: {
    sky: ["#17163f", "#43296b", "#b1507a", "#ffab74"], tint: ["#b25a86", .12], stars: 110,
    layers: [
      { par: .05, draw: (c, W) => { glow(c, 520, 340, 400, "#ffb27a", .6); [[300, 200, 1.1, 5], [860, 170, .9, 12]].forEach(([x, y, s, k]) => cloud(c, x, y, s, "#d9808f", "#7d467c", k)); } },
      { par: .1, draw: (c, W) => { torres(c, 420, 334, "#5a3c78", "#8f5480"); const r = mk(3); for (let x = 0; x < W; x += 26 + r() * 20) { const h = 14 + r() * 42; rect(c, vgrad(c, 270, 350, "#5a3c78", "#96567c"), x, 334 - h, 30 + r() * 20, 80); if (r() > .5) rect(c, "#ffd08a", x + 8, 340 - h, 3, 4); } } },
      { par: .32, draw: (c, W) => { const r = mk(5); for (let x = -10; x < W; x += 70) { const h = 50 + r() * 50; block(c, x, 356, 66, h, DUSK); windows(c, x + 3, 360 - h, 60, h - 8, 4, Math.round(h / 20), DUSK, r); } museo(c, 330, 356, DUSK, r); alcala(c, 760, 356, DUSK); cibeles(c, 1130, 356, DUSK, r); telefonica(c, 1480, 356, DUSK, r); } },
      { par: .62, draw: (c, W) => facades(c, W, 29, G - 14, DUSK, ["#7d4a68", "#8f5a62", "#6f4470", "#a06a62"], [["TACOS", "#e0553f"], ["CINE", "#4f6aa8"], ["LIBROS", "#3f7f8c"], ["CAFÉ", "#a8504e"]], 1) }
    ],
    ground: (c, W) => { rect(c, vgrad(c, G - 24, G - 6, "#a27288", "#7c5474"), 0, G - 24, W, 20); rect(c, "#d9a898", 0, G - 7, W, 3); rect(c, vgrad(c, G - 4, H, "#4a3658", "#1f1734"), 0, G - 4, W, 100); for (let x = 0; x < W; x += 110) rect(c, "rgba(255,226,190,.5)", x, G + 34, 58, 5, 2); for (let x = 200; x < W; x += 430) { c.save(); c.translate(0, -16); lamp(c, x, 1); c.restore(); } const r = mk(4); for (let i = 0; i < 60; i++) glow(c, r() * W, G + 8 + r() * 60, 30 + r() * 40, "#ffb45e", .07); },
    fg: (c, W) => { const r = mk(14); for (let x = 100; x < W; x += 420 + r() * 260) fill(c, ["rgba(255,170,100,.32)", "rgba(255,110,120,.28)", "rgba(255,226,170,.3)"][Math.floor(r() * 3)], c => c.arc(x, 380 + r() * 60, 26 + r() * 20, 0, TAU)); }
  },
  granada: {
    sky: ["#4f9fcf", "#a9cfd8", "#ffd9a6", "#ffb27e"], tint: ["#ffc48a", .11],
    layers: [
      { par: .05, draw: (c, W) => { glow(c, 760, 250, 360, "#fff0c0", .85); [[180, 150, 1, 3], [520, 110, .7, 9], [1040, 170, 1.1, 17]].forEach(([x, y, s, k]) => cloud(c, x, y, s, "#fff8ee", "#ffd2b0", k)); } },
      { par: .1, draw: (c, W) => { peaks(c, W, 312, 128, 200, 12, "#b9c9dc", "#d9b9ae", "#ffffff"); peaks(c, W, 320, 66, 120, 31, "#a9adc6", "#d3a99a", "#ffffff"); } },
      { par: .2, draw: (c, W) => { ridge(c, W, 288, 22, .006, 1, "#8fae7c", "#6f9670"); const P = { hi: "#e9a478", w: "#cf7f5c", d: "#a85f4c", body: "#e2a078", roof: "#a85a44", win: "#5a3a44", glow: .12, tree: "#33664f", treeL: "#4f8a62" }; c.save(); c.translate(540, 268); c.scale(1.45, 1.45); alhambra(c, 0, 0, P); c.restore(); ridge(c, W, 366, 40, .013, 4, "#5f9468", "#467a5c"); const r = mk(8); for (let x = 0; x < W; x += 24 + r() * 26) if (r() > .4) cypress(c, x, 360, 34 + r() * 40, "#2f5f4c", "#4f8a62"); else tree(c, x, 362, .42 + r() * .2, "#3f7355", "#5b9466", "#86b478", r); } },
      { par: .55, draw: (c, W) => { const r = mk(23); let x = -30; while (x < W) { const w = 90 + r() * 80, h = 54 + r() * 34, y = G + 4 - h; rect(c, vgrad(c, y, G, "#fffaf0", "#f0d3b4"), x, y, w, h + 30); rect(c, "rgba(170,110,90,.16)", x + w * .78, y, w * .22, h); fill(c, vgrad(c, y - 26, y + 4, "#cf7450", "#a9523c"), c => { c.moveTo(x - 9, y + 4); c.lineTo(x + 14, y - 24); c.lineTo(x + w - 14, y - 24); c.lineTo(x + w + 9, y + 4); }); line(c, "rgba(255,210,170,.35)", 1.6, c => { for (let i = 0; i < w; i += 7) { c.moveTo(x + 14 + i * (w - 28) / w, y - 23); c.lineTo(x + i, y + 3); } }); const n = Math.floor(w / 40); for (let i = 0; i < n; i++) { const wx = x + (i + .5) * w / n - 8; fill(c, "#7a5648", c => arch(c, wx - 2, y + 40, 20, 28)); fill(c, r() > .5 ? "#ffd890" : "#6a7f90", c => arch(c, wx, y + 38, 16, 24)); if (r() > .4) { rect(c, "#b86a48", wx - 3, y + 41, 22, 5, 1); fill(c, "#e2506a", c => { for (let b = 0; b < 5; b++) { c.moveTo(wx + b * 4.6 + 3, y + 38); c.arc(wx + b * 4.6 - 1, y + 38 - r() * 4, 3.4, 0, TAU); } }); } } if (r() > .45) cypress(c, x + w + 12, G + 4, 100 + r() * 50, "#2f5a48", "#4a8060"); x += w + 8 + r() * 34; } } }
    ],
    ground: (c, W) => { const r = mk(9); rect(c, vgrad(c, G - 34, G - 6, "#fff6e8", "#e6c5a4"), 0, G - 34, W, 30); rect(c, "#c4704c", 0, G - 39, W, 6, 2); rect(c, vgrad(c, G - 8, H, "#cbb29c", "#80686e"), 0, G - 8, W, 100); for (let i = 0; i < 1900; i++) { const d = r(), y = G - 5 + d * d * 92; fill(c, rgba(["#fff6e6", "#6a5560", "#e9d2b8"][i % 3], .22), c => c.ellipse(r() * W, y, 4 + d * 8, 2.2 + d * 4, 0, 0, TAU)); }
      for (let x = 120; x < W; x += 210 + r() * 130) { fill(c, "#b8603f", c => { c.moveTo(x - 10, G - 56); c.lineTo(x + 10, G - 56); c.lineTo(x + 7, G - 38); c.lineTo(x - 7, G - 38); }); fill(c, "#4f8f5f", c => { for (let i = 0; i < 7; i++) { const a = x - 11 + i * 3.7; c.moveTo(a + 5, G - 60); c.arc(a, G - 60 - r() * 6, 5, 0, TAU); } }); fill(c, ["#e2506a", "#f07a5a", "#f5b7cf"][Math.floor(r() * 3)], c => { for (let i = 0; i < 7; i++) { const a = x - 11 + i * 3.7, b = G - 66 - r() * 9; c.moveTo(a + 3, b); c.arc(a, b, 3, 0, TAU); } }); } for (let x = 380; x < W; x += 700) lamp(c, x, .3); },
    fg: (c, W) => { const r = mk(8); for (let x = 200; x < W; x += 640 + r() * 260) for (let i = 0; i < 12; i++) fill(c, i % 3 ? "rgba(214,66,120,.8)" : "rgba(62,110,72,.85)", c => c.arc(x + i * 17, r() * 30 - 6, 13 + r() * 8, 0, TAU)); }
  },
  legazpi: {
    sky: ["#3f7fb4", "#9ab8d0", "#ffd0a4", "#ff9d78"], tint: ["#ffb48c", .12],
    layers: [
      { par: .05, draw: (c, W) => { glow(c, 480, 320, 420, "#ffe2a8", .8); [[240, 170, 1.2, 5], [760, 130, .8, 12], [1080, 200, 1, 21]].forEach(([x, y, s, k]) => cloud(c, x, y, s, "#fff0e2", "#f0a890", k)); } },
      { par: .14, draw: (c, W) => pisos(c, W, 13, 346, ["#c9a4ac", "#d4b0a8", "#b898ac"]) },
      { par: .34, draw: (c, W) => { pisos(c, W, 27, 358, ["#d98a6c", "#eac3a0", "#c97860", "#f0d6b8"]); const r = mk(4); for (let x = 0; x < W; x += 54 + r() * 60) tree(c, x, 366, .6 + r() * .25, "#4a7a58", "#6f9f68", "#a9c67c", r); } },
      { par: .62, draw: (c, W) => { const r = mk(6); for (let x = 60, i = 0; x < W; i++) { const w = 300 + r() * 70; nave(c, x, G + 2, w, i % 2 ? "" : "MATADERO"); x += w + 50; if (i % 2 === 0) { deposito(c, x + 20, G + 2); x += 110; } else { tree(c, x + 10, G + 4, 1.3, "#4a7a58", "#6f9f68", "#a9c67c", r); x += 80; } } } }
    ],
    ground: (c, W) => { slabs(c, W, "#c9b3a4", "#75626f", "#fff2e0", "#6a4f56", 78, 9); treeRow(c, W, 760, 880, 1.1, ["#4a7a58", "#6f9f68", "#b4cc80"], 6); for (let x = 330; x < W; x += 900) bench(c, x, "#a0664a"); for (let x = 560; x < W; x += 640) lamp(c, x, .6); },
    fg: (c, W) => { const r = mk(77); for (let x = 0; x < W; x += 560 + r() * 340) for (let i = 0; i < 9; i++) tuft(c, x + i * 20, H + 10, 50 + r() * 50, "rgba(44,74,58,.9)", r); }
  },
  casa: {
    sky: ["#10153f", "#2e2c6e", "#8a5590", "#ffb088"], tint: ["#ffb87a", .10], stars: 90, moon: [.62, 120, 26],
    layers: [
      { par: .06, draw: (c, W) => { torres(c, 380, 300, "#4a3a78", "#7a4f86"); pisos(c, W, 13, 290, ["#5a4478", "#6a4a7c", "#4d3c70"]); } },
      { par: 1, draw: (c, W) => { const r = mk(12); rect(c, vgrad(c, 0, G, "#f0d9c0", "#f7e6d0"), 0, 0, W, G); rect(c, "#d9b898", 0, G - 22, W, 22); rect(c, "#fff6ea", 0, G - 24, W, 3); rect(c, "#fff6ea", 0, 0, W, 9);
        const frames = (x, y) => [[0, 0, 40, 52, "#d9724e"], [50, 10, 34, 34, "#4f7f8c"], [50, 54, 46, 32, "#8a5f86"]].forEach(([a, b, w, h, k]) => { rect(c, "#fffaf2", x + a - 3, y + b - 3, w + 6, h + 6, 1); rect(c, vgrad(c, y + b, y + b + h, mix(k, "#ffe6c8", .5), k), x + a, y + b, w, h); fill(c, "#ffe9b8", c => c.arc(x + a + w * .66, y + b + h * .32, w * .13, 0, TAU)); });
        const door = (x, k = "#fffaf2") => { rect(c, "#e2cdb6", x - 7, G - 214, 104, 214, 2); rect(c, k, x, G - 207, 90, 207); [[12, 14], [12, 112]].forEach(([a, b]) => rect(c, "rgba(150,120,100,.18)", x + a, G - 207 + b, 66, 82, 3)); fill(c, "#c9a24c", c => c.arc(x + 80, G - 100, 4, 0, TAU)); };
        const win = (x, w) => { const y = 74, h = 168; rect(c, "#fffaf2", x - 9, y - 9, w + 18, h + 18, 2); c.clearRect(x, y, w, h); rect(c, "rgba(255,190,140,.07)", x, y, w, h); [1 / 3, 2 / 3].forEach(u => rect(c, "#fffaf2", x + w * u - 3, y, 6, h)); rect(c, "#e6d2bc", x - 14, y + h + 8, w + 28, 8, 2); rect(c, "#8a6a58", x - 44, y - 22, w + 88, 4, 2); [[x - 40, 1], [x + w + 4, -1]].forEach(([a, d]) => { rect(c, vgrad(c, y - 20, G - 40, "#f4b79a", "#dc8f78"), a, y - 20, 36, G - 74 - y, 2); line(c, "rgba(140,60,50,.18)", 2.4, c => { [9, 18, 27].forEach(q => { c.moveTo(a + q, y - 18); c.lineTo(a + q, G - 96); }); }); }); };
        door(120, "#c97a58"); rect(c, "#7f5a44", 262, 160, 74, 5, 2); [[270, "#9cbde6"], [292, "#2a2028"], [314, "#efe3cd"]].forEach(([x, k]) => fill(c, k, c => { c.moveTo(x, 166); c.quadraticCurveTo(x + 18, 180, x + 16, 262); c.lineTo(x - 4, 262); c.quadraticCurveTo(x - 6, 190, x, 166); }));
        win(470, 270); frames(850, 96); shelf(c, 1010, G - 22, 150, 220, r); win(1300, 330); frames(1760, 110);
        // cocina
        rect(c, "#8fb0a4", 1930, 78, 270, 74, 4); for (let i = 1; i < 4; i++) rect(c, "rgba(40,70,64,.25)", 1930 + i * 67.5, 78, 1.6, 74); rect(c, "#fffaf2", 1930, 152, 270, 66); line(c, "rgba(160,130,110,.3)", 1, c => { for (let x = 1930; x <= 2200; x += 18) { c.moveTo(x, 152); c.lineTo(x, 218); } for (let y = 152; y <= 218; y += 16) { c.moveTo(1930, y); c.lineTo(2200, y); } }); rect(c, "#b98a62", 1922, 218, 286, 9, 2); rect(c, "#8fb0a4", 1930, 227, 270, G - 249); for (let i = 1; i < 4; i++) rect(c, "rgba(40,70,64,.25)", 1930 + i * 67.5, 227, 1.6, G - 249); for (let i = 0; i < 4; i++) rect(c, "#e6c988", 1956 + i * 67.5, 238, 16, 3, 1); rect(c, "#d9574a", 1960, 196, 24, 22, 4); rect(c, "#f0c98a", 2060, 184, 12, 34, 3); rect(c, "#5f8f72", 2078, 192, 12, 26, 3);
        win(2560, 260); shelf(c, 2900, G - 22, 110, 180, r); frames(3060, 84); door(3300);
        line(c, "#8a6a58", 1.2, c => { for (let x = 0; x < W; x += 260) { c.moveTo(x, 20); c.quadraticCurveTo(x + 130, 54, x + 260, 20); } }); for (let x = 0; x < W; x += 26) { const u = (x % 260) / 260, y = 20 + 68 * u * (1 - u); glow(c, x, y + 4, 20, "#ffc873", .6); fill(c, "#fff2c8", c => c.arc(x, y + 4, 2.6, 0, TAU)); } } }
    ],
    ground: (c, W) => { rect(c, vgrad(c, G - 4, H, "#c98f62", "#7a4c3c"), 0, G - 4, W, 100); const r = mk(9); for (let row = 0, y = G - 4; row < 5; row++, y += 9 + row * 5) for (let x = -r() * 90; x < W; x += 104) { rect(c, rgba(r() > .5 ? "#ffe0b0" : "#5a2c20", .04 + r() * .09), x, y, 102, 8 + row * 5); rect(c, "rgba(70,34,24,.22)", x, y, 1.4, 8 + row * 5); } [600, 1460, 2690].forEach(x => { glow(c, x, G + 24, 190, "#ffb45e", .2); fill(c, "#d9786a", c => c.ellipse(x, G + 14, 170, 13, 0, 0, TAU)); fill(c, "#f7e0c4", c => c.ellipse(x, G + 14, 154, 9.6, 0, 0, TAU)); fill(c, "#d9786a", c => c.ellipse(x, G + 14, 140, 6.8, 0, 0, TAU)); }); plant(c, 412, G - 2, 1.1, r); plant(c, 1220, G - 2, 1.4, r); plant(c, 2480, G - 2, 1.2, r); plant(c, 2866, G - 2, 1, r);
      rect(c, "#b98a62", 1732, G - 170, 10, 170, 2); rect(c, "#e9d3b4", 1692, G - 176, 90, 10, 5); rect(c, "#e9d3b4", 1720, G - 104, 76, 9, 5); rect(c, "#e9d3b4", 1684, G - 8, 106, 10, 4); rect(c, "#d9b48a", 1744, G - 58, 48, 50, 8); fill(c, "#6a4634", c => c.arc(1768, G - 32, 14, 0, TAU)); for (let y = G - 96; y < G - 12; y += 7) rect(c, "rgba(255,240,210,.35)", 1732, y, 10, 2); }, // árbol de los gatos
    fg: () => {}
  },
  estrellas: {
    sky: ["#070b2b", "#1b2160", "#54408c", "#e08a8e"], tint: ["#6a62b8", .15], stars: 190, moon: [.8, 92, 38], milky: true,
    layers: [
      { par: .06, draw: (c, W) => { glow(c, 560, 350, 400, "#ff9f8e", .45); ridge(c, W, 322, 74, .006, 4, "#3b3478", "#6d4f8e"); } },
      { par: .14, draw: (c, W) => { ridge(c, W, 336, 46, .0045, 1.2, "#2c2b68", "#4a3d7c"); alhambra(c, 470, 306); } },
      { par: .34, draw: (c, W) => { ridge(c, W, 352, 40, .008, 6, "#242b64", "#2a2f66"); const r = mk(71); for (let x = 30; x < W; x += 46 + r() * 90) cypress(c, x, 350 + r() * 8, 34 + r() * 40, "#161d4c", "#2a3570"); } },
      { par: .62, draw: (c, W) => { ridge(c, W, 366, 24, .014, 2, "#22406a", "#1b3058"); } }
    ],
    ground: (c, W) => { rect(c, vgrad(c, G - 6, H, "#2c5a72", "#0f1d3e"), 0, G - 3, W, 100); const r = mk(83); for (let x = 0; x < W; x += 9) tuft(c, x + r() * 8, G, 10 + r() * 14, ["#3d7a86", "#2f6678", "#4d8c90"][Math.floor(r() * 3)], r); for (let x = 20; x < W; x += 26 + r() * 46) flower(c, x, G + 2, 12 + r() * 14, ["#f7b7cf", "#fff2f0", "#c9b4ff", "#ffd1a0"][Math.floor(r() * 4)], r); },
    fg: (c, W) => { const r = mk(91); for (let x = 0; x < W; x += 30) tuft(c, x + r() * 24, H + 12, 44 + r() * 46, "rgba(8,14,40,.92)", r); }
  }
};
function alhambra(c, x, y, P = { hi: "#b8738a", w: "#8a5a7c", d: "#6b4570", body: "#a5688a", roof: "#7d4a70", win: "#ffd898", glow: .6, tree: "#2a2860", treeL: "#3b3a78" }) {
  const w = P.w, d = P.d, tower = (tx, tw, th) => { rect(c, vgrad(c, y - th, y, P.hi, w), tx, y - th, tw, th + 30); rect(c, "rgba(40,20,70,.25)", tx + tw * .72, y - th, tw * .28, th + 30); for (let i = 0; i < tw / 7; i++) rect(c, P.hi, tx + i * 7, y - th - 4, 4, 5); for (let i = 0; i < Math.floor(tw / 13); i++) { glow(c, tx + 9 + i * 13, y - th + 17, 12, "#ffc070", P.glow); fill(c, P.win, c => { c.moveTo(tx + 6 + i * 13, y - th + 23); c.lineTo(tx + 6 + i * 13, y - th + 15); c.arc(tx + 9 + i * 13, y - th + 15, 3, Math.PI, 0); c.lineTo(tx + 12 + i * 13, y - th + 23); }); } };
  rect(c, vgrad(c, y - 20, y + 20, w, d), x - 190, y - 18, 400, 60); tower(x - 190, 34, 52); tower(x - 140, 24, 34); tower(x - 60, 46, 60); tower(x + 24, 28, 38); tower(x + 90, 24, 30);
  rect(c, P.body, x + 130, y - 46, 40, 50); fill(c, P.roof, c => { c.moveTo(x + 124, y - 45); c.lineTo(x + 150, y - 58); c.lineTo(x + 176, y - 45); }); rect(c, P.body, x + 176, y - 76, 13, 80); fill(c, P.roof, c => { c.moveTo(x + 173, y - 75); c.lineTo(x + 182.5, y - 98); c.lineTo(x + 192, y - 75); });
  const r = mk(15); for (let i = 0; i < 30; i++) cypress(c, x - 200 + i * 14 + r() * 8, y + 26, 22 + r() * 24, P.tree, P.treeL);
}
// ───── motor de capas ─────
const Art = {
  G, H, WORLD, mk, mix, rgba, glow, fill, rect, line, vgrad, farol, tree, sofa, scene: null, layers: [], fgc: null, sky: null,
  bake(id, W, k) {
    const sc = this.scene = SC[id]; this.id = id; this.k = k; this.layers = [];
    const chunks = (Wl, draw) => { const cw = Math.round(900 * k), out = []; for (let ox = 0; ox < Wl * k; ox += cw) { const cv = document.createElement("canvas"); cv.width = Math.min(cw, Math.ceil(Wl * k - ox)); cv.height = Math.ceil(H * k); const c = cv.getContext("2d"); c.setTransform(k, 0, 0, k, -ox, 0); draw(c, Wl); out.push({ cv, ox }); } return out; };
    const wide = par => Math.ceil((WORLD - W) * par + W + 4);
    sc.layers.forEach(l => this.layers.push({ par: l.par, ch: chunks(wide(l.par), l.draw) }));
    this.ground = { par: 1, ch: chunks(WORLD, sc.ground) };
    // primer plano a baja resolución: al ampliarse queda desenfocado
    const fw = Math.ceil((WORLD - W) * 1.35 + W), fk = Math.min(.16, 1200 / fw), f = document.createElement("canvas"); f.width = Math.ceil(fw * fk); f.height = Math.ceil(H * fk); const fc = f.getContext("2d"); fc.scale(fk, fk); sc.fg(fc, fw); this.fgc = { cv: f, w: fw };
    const s = this.sky = document.createElement("canvas"); s.width = Math.ceil(W * k); s.height = Math.ceil(H * k); const c = s.getContext("2d"); c.scale(k, k);
    c.fillStyle = vgrad(c, 0, G - 20, ...sc.sky); c.fillRect(0, 0, W, H);
    const r = mk(77); if (sc.milky) { c.save(); c.translate(W * .4, 120); c.rotate(-.42); for (let i = 0; i < 26; i++) glow(c, (r() - .5) * W * 1.1, (r() - .5) * 50, 50 + r() * 70, r() > .5 ? "#a99cff" : "#ffb8d8", .09); for (let i = 0; i < 420; i++) { c.fillStyle = `rgba(255,255,255,${r() * .6})`; c.fillRect((r() - .5) * W * 1.2, (r() + r() - 1) * 60, .9, .9); } c.restore(); }
    for (let i = 0; i < (sc.stars || 0); i++) { c.fillStyle = `rgba(255,250,235,${.25 + r() * .65})`; c.beginPath(); c.arc(r() * W, r() * 230, .5 + r() * r() * 1.3, 0, TAU); c.fill(); }
    if (sc.moon) { const [mx, my, mr] = sc.moon, x = W * mx; glow(c, x, my, mr * 5, "#ffeec2", .5); fill(c, vgrad(c, my - mr, my + mr, "#fffaea", "#ffe3b4"), c => c.arc(x, my, mr, 0, TAU)); fill(c, "rgba(222,186,140,.32)", c => { [[-.3, .2, .24], [.34, -.28, .16], [.2, .42, .12], [-.42, -.34, .1]].forEach(([a, b, d]) => { c.moveTo(x + (a + d) * mr, my + b * mr); c.arc(x + a * mr, my + b * mr, d * mr, 0, TAU); }); }); }
  },
  blit(ctx, l, cam, W) { const k = this.k, off = Math.round(cam * l.par * k); for (const { cv, ox } of l.ch) { const x = (ox - off) / k; if (x < W && x + cv.width / k > 0) ctx.drawImage(cv, x, 0, cv.width / k, cv.height / k); } },
  back(ctx, cam, W, t) {
    ctx.drawImage(this.sky, 0, 0, W, H); const sc = this.scene;
    if (sc.stars) { const r = mk(5); for (let i = 0; i < 16; i++) { const x = r() * W, y = r() * 190, a = Math.max(0, Math.sin(t * (1 + r()) + i * 2)); ctx.fillStyle = `rgba(255,255,255,${a * .9})`; ctx.beginPath(); ctx.arc(x, y, 1.4, 0, TAU); ctx.fill(); } }
    this.layers.forEach(l => this.blit(ctx, l, cam, W));
  },
  front(ctx, cam, W) { ctx.drawImage(this.fgc.cv, -cam * 1.35, 0, this.fgc.w, H); }
};
window.Art = Art;
})();
/** Texto suelto sobre la escena, legible sin necesidad de caja. */
/** Tira de papel escrita a rotulador. (x, y) es el centro; con al = "left" o "right", el borde. */
window.Art.rotulo = (c, s, x, y, px, col = "#1b2333", al = "center") => { c.save(); c.font = `400 ${px * 1.25}px Rotulador,cursive`; const w = c.measureText(s).width + px * 1.1, h = px * 1.5; c.translate(al === "left" ? x + w / 2 : al === "right" ? x - w / 2 : x, y); c.rotate(((s.length % 5) - 2) * .011); c.fillStyle = "rgba(14,10,24,.3)"; c.fillRect(-w / 2 + 2, -h / 2 + 4, w, h); c.fillStyle = "#fdfcfa"; c.fillRect(-w / 2, -h / 2, w, h); c.textAlign = "center"; c.textBaseline = "middle"; c.fillStyle = col; c.fillText(s, 0, px * .06); c.restore(); };
