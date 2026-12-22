// Pintura "acuarela" por código: capas pre-pintadas (parallax), nubes con volumen y grano de papel.
(() => {
"use strict";
const H = 450, GROUND = 360, WORLD = 3400;
const mkRnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const hexA = (h, a) => { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
const mix = (a, b, t) => { const p = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)], A = p(a), B = p(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };

// ───── pinceles ─────
const INK = "#1d1430";
function blob(c, x, y, rx, ry, col, a) {
  if (Paint.cartoon && a >= .8) { c.fillStyle = col; c.strokeStyle = INK; c.lineWidth = 2.5; c.beginPath(); c.ellipse(x, y, rx * .7, ry * .7, 0, 0, 7); c.stroke(); c.fill(); return; }
  c.save(); c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, hexA(col, a)); g.addColorStop(1, hexA(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, 7); c.fill(); c.restore();
}
// forma con borde irregular, varias pasadas translúcidas (efecto acuarela)
function shape(c, pts, col, a = 1, passes = 3, jit = 2.5, r = Math.random) {
  if (Paint.cartoon) { passes = 1; jit = 0; a = 1; }
  for (let p = 0; p < passes; p++) {
    c.fillStyle = hexA(col, a / (p ? 2.2 : 1)); c.beginPath();
    const P = pts.map(q => [q[0] + (r() - .5) * jit * (p + 1), q[1] + (r() - .5) * jit * (p + 1)]);
    c.moveTo((P[0][0] + P[P.length - 1][0]) / 2, (P[0][1] + P[P.length - 1][1]) / 2);
    for (let i = 0; i < P.length; i++) { const n = P[(i + 1) % P.length]; c.quadraticCurveTo(P[i][0], P[i][1], (P[i][0] + n[0]) / 2, (P[i][1] + n[1]) / 2); }
    c.fill(); if (Paint.cartoon) { c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); }
  }
}
function strokes(c, x, y, w, h, col, n, a, len = 14, ang = 1.2, r = Math.random) {
  if (Paint.cartoon) return;
  c.lineCap = "round";
  for (let i = 0; i < n; i++) { const sx = x + r() * w, sy = y + r() * h, an = ang + (r() - .5) * .8; c.strokeStyle = hexA(col, a * (.4 + r() * .6)); c.lineWidth = 1.5 + r() * 3.5; c.beginPath(); c.moveTo(sx, sy); c.lineTo(sx + Math.cos(an) * len * (.5 + r()), sy + Math.sin(an) * len * (.5 + r())); c.stroke(); }
}
function ridge(c, par, base, amp, f, seed, col, rim, r) {
  const W = WORLD * par + 1200, pts = [[-20, H + 20]];
  for (let x = -20; x <= W + 20; x += 26) pts.push([x, base - amp * (Math.sin(x * f + seed) * .55 + Math.sin(x * f * 2.7 + seed * 2) * .3 + Math.sin(x * f * 6 + seed) * .1)]);
  pts.push([W + 20, H + 20]); shape(c, pts, col, .95, 3, 3, r);
  // luz en el borde superior y pinceladas
  for (let i = 1; i < pts.length - 1; i += 2) blob(c, pts[i][0], pts[i][1] + 8, 40, 14, rim, .22);
  strokes(c, 0, base - amp - 10, W, amp + 60, mix(col, rim, .5), Math.round(W / 9), .14, 16, 1.5, r);
}
function cloudSprite(seed, w, h, light, shade) {
  const cv = document.createElement("canvas"); cv.width = w; cv.height = h; const c = cv.getContext("2d"), r = mkRnd(seed);
  const cs = []; for (let i = 0; i < 15; i++) cs.push([w * (.15 + r() * .7), h * (.7 - Math.sin(i / 14 * 3.14) * .26 + (r() - .5) * .08), h * (.11 + r() * .15) * (1 - Math.abs(i - 7) / 18)]);
  cs.sort((a, b) => b[1] - a[1]);
  if (Paint.cartoon) { c.fillStyle = INK; cs.forEach(([x, y, rr]) => { c.beginPath(); c.arc(x, y, rr + 3, 0, 7); c.fill(); }); }
  c.fillStyle = shade; cs.forEach(([x, y, rr]) => { c.beginPath(); c.arc(x, y + 4, rr, 0, 7); c.fill(); });
  c.fillStyle = light; cs.forEach(([x, y, rr]) => { c.beginPath(); c.arc(x - 2, y - 3, rr * .93, 0, 7); c.fill(); });
  c.globalCompositeOperation = "destination-out"; c.fillStyle = "rgba(0,0,0,.18)"; c.fillRect(0, h * .9, w, h);
  return cv;
}
function grainTile() {
  const cv = document.createElement("canvas"); cv.width = cv.height = 220; const c = cv.getContext("2d"), d = c.createImageData(220, 220);
  for (let i = 0; i < d.data.length; i += 4) { const v = Math.random() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 3 + Math.random() * 8; }
  c.putImageData(d, 0, 0); c.lineCap = "round";
  for (let i = 0; i < 70; i++) { c.strokeStyle = `rgba(${Math.random() < .5 ? "255,250,235" : "30,20,10"},${.05 + Math.random() * .06})`; c.lineWidth = 1; c.beginPath(); const x = Math.random() * 220, y = Math.random() * 220; c.moveTo(x, y); c.lineTo(x + (Math.random() - .5) * 26, y + (Math.random() - .5) * 26); c.stroke(); }
  return cv;
}

// ───── capas por tema: cada capa se pinta una vez ─────
const BAKE = {
  agua(L, r) {
    L.push({ par: .08, draw: c => { // islas lejanas muy nebulosas
      ridge(c, .08, 300, 22, .004, 2, "#a9cde0", "#e6f4fa", r); ridge(c, .08, 306, 14, .007, 9, "#9bc2d8", "#dcecf5", r);
    }});
    L.push({ par: .22, draw: c => { // islotes con árboles
      for (let k = 0; k < 9; k++) { const x = 250 + k * 340 + r() * 120, w = 90 + r() * 120; shape(c, [[x - w, 305], [x - w * .6, 292], [x, 288], [x + w * .6, 292], [x + w, 305]], "#7fb0b0", .9, 3, 3, r); for (let t = 0; t < 5; t++) blob(c, x - w * .5 + t * w * .25, 284 - r() * 8, 18, 16, "#4f8d78", .85); blob(c, x, 300, w, 8, "#dff3f7", .4); }
    }});
    L.push({ par: .55, draw: c => { // postes de parada
      for (let k = 0; k < 9; k++) { const x = 140 + k * 400 + r() * 60;
        c.fillStyle = "#4b3a2d"; c.fillRect(x, 286, 5, 72); strokes(c, x, 286, 5, 70, "#2a1c12", 10, .5, 10, 1.57, r);
        c.fillStyle = "#ece4cc"; c.fillRect(x - 15, 278, 35, 20); strokes(c, x - 15, 278, 35, 20, "#cdbf9a", 12, .4, 8, 0, r);
        c.fillStyle = "#3a2d20"; c.fillRect(x - 10, 285, 25, 2); c.fillStyle = "#b8473a"; c.beginPath(); c.arc(x + 2, 272, 5, 0, 7); c.fill();
        blob(c, x + 2, 362, 22, 4, "#0b3550", .35); }
    }});
  },
  faroles(L, r) {
    const house = (c, x, base, w, h, wall, roof, glow) => {
      const g = c.createLinearGradient(0, base - h, 0, base); g.addColorStop(0, wall); g.addColorStop(1, mix(wall, "#120a22", .35)); c.fillStyle = g; c.fillRect(x, base - h, w, h + 90); if (Paint.cartoon) { c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, base - h, w, h + 90); }
      strokes(c, x, base - h, w, h, mix(wall, "#ffffff", .15), Math.round(w * h / 160), .12, 12, 1.57, r);
      shape(c, [[x - 12, base - h + 4], [x + w / 2, base - h - 34 - r() * 14], [x + w + 12, base - h + 4], [x + w, base - h + 12], [x, base - h + 12]], roof, 1, 3, 2.5, r);
      strokes(c, x - 8, base - h - 30, w + 16, 34, mix(roof, "#ffffff", .25), 18, .22, 12, .2, r);
      for (let wy = base - h + 26; wy < base - 24; wy += 30) for (let wx = x + 12; wx < x + w - 16; wx += 24) if (r() > .35) { blob(c, wx + 4, wy + 5, 17, 15, glow, .5); c.fillStyle = hexA(glow, .95); c.fillRect(wx, wy, 8, 11); }
    };
    L.push({ par: .16, draw: c => { ridge(c, .16, 270, 40, .004, 5, "#4a2d68", "#c0689a", r); let x = 0; while (x < WORLD * .16 + 1300) { const w = 50 + r() * 60; house(c, x, 345, w, 70 + r() * 90, "#3a2560", "#2b1a4c", "#ffb866"); x += w + 6 + r() * 14; } } });
    L.push({ par: .42, draw: c => { let x = 0; while (x < WORLD * .42 + 1300) { const w = 70 + r() * 80; house(c, x, 358, w, 90 + r() * 110, "#52305f", "#7a2c3e", "#ffd07a"); x += w + 10 + r() * 30; } } });
  },
  banos(L, r) {
    L.push({ par: .08, draw: c => { ridge(c, .08, 300, 36, .004, 3, "#14304b", "#4a7aa0", r); } });
    L.push({ par: .25, draw: c => { // la gran casa de baños
      const bx = 1000, roof = (cx, y, w, h) => { shape(c, [[cx - w / 2 - 14, y], [cx - w / 4, y - 6], [cx, y - h], [cx + w / 4, y - 6], [cx + w / 2 + 14, y], [cx + w / 2, y + 6], [cx - w / 2, y + 6]], "#b8332f", 1, 3, 3, r); strokes(c, cx - w / 2, y - h, w, h, "#e8765a", Math.round(w / 4), .22, 12, .5, r); c.fillStyle = "#e6b84a"; c.fillRect(cx - w / 2 - 14, y, w + 28, 6); };
      c.fillStyle = "#22304f"; c.fillRect(bx - 170, 200, 340, 140); c.fillRect(bx - 120, 140, 240, 70); c.fillRect(bx - 70, 95, 140, 50);
      strokes(c, bx - 170, 95, 340, 245, "#41578a", 160, .16, 14, 1.57, r);
      roof(bx, 100, 150, 52); roof(bx, 146, 250, 40); roof(bx, 204, 360, 36); c.fillStyle = "#e6b84a"; c.fillRect(bx - 3, 40, 6, 40);
      for (let rr = 0; rr < 3; rr++) for (let k = -6; k <= 6; k++) if ((rr * 5 + k) % 3 !== 0) { blob(c, bx + k * 24, 231 + rr * 30, 16, 16, "#ffcf6a", .5); c.fillStyle = "#ffd878"; c.fillRect(bx + k * 24 - 4, 225 + rr * 30, 8, 12); }
      blob(c, bx, 330, 240, 40, "#1d3a57", .6);
    }});
    L.push({ par: .45, draw: c => { ridge(c, .45, 345, 24, .006, 7, "#0f2238", "#2f5a80", r); } });
  },
  bosque(L, r) {
    const trees = (par, col, hi, wd, n, seed) => L.push({ par, draw: c => {
      let x = -40; const rr = mkRnd(seed);
      while (x < WORLD * par + 1300) {
        const w = wd * (.7 + rr() * .8), top = 20 + rr() * 70;
        c.fillStyle = col; c.fillRect(x, top, w, GROUND + 30 - top); if (Paint.cartoon) { c.strokeStyle = INK; c.lineWidth = 3; c.strokeRect(x, top, w, GROUND + 30 - top); } strokes(c, x, top, w, GROUND - top, hi, Math.round(w * 5), .16, 24, 1.57, rr); strokes(c, x, top, w, GROUND - top, "#04100f", Math.round(w * 3), .2, 20, 1.57, rr);
        for (let k = 0; k < 6; k++) blob(c, x + w / 2 + (rr() - .5) * w * 3, top - 10 + rr() * 40, w * 1.8, w * 1.2, col, .95);
        for (let k = 0; k < 4; k++) blob(c, x + w / 2 + (rr() - .5) * w * 3, top - 22 + rr() * 30, w * 1.2, w * .8, hi, .25);
        x += w + 40 + rr() * 150; }
    }});
    trees(.14, "#0b2a2c", "#1f5a52", 30, 30, 11); trees(.34, "#0d3631", "#2a7468", 44, 24, 22); trees(.6, "#114a3f", "#3a8f78", 64, 18, 33);
  },
  estrellas(L, r) {
    L.push({ par: .1, draw: c => { ridge(c, .1, 300, 50, .004, 4, "#151d52", "#4a5aa8", r); } });
    L.push({ par: .3, draw: c => { ridge(c, .3, 335, 36, .006, 8, "#1b2a66", "#5d78c0", r); } });
    L.push({ par: .55, draw: c => { ridge(c, .55, 352, 22, .009, 2, "#20386c", "#79a0d0", r); } });
  }
};
const SKY = {
  agua: ["#6fb9ea", "#aadcf0", "#fbe5cb"], faroles: ["#2b2158", "#8a3f74", "#f2915f"], banos: ["#0e2a4a", "#2a6788", "#f2b878"],
  bosque: ["#06141b", "#0e3a3a", "#2e6b5a"], estrellas: ["#050922", "#1a2260", "#6a4f94"]
};
const CLOUD = { agua: ["#ffffff", "#bdd4ea"], faroles: ["#ffb9a0", "#7a4d86"], banos: ["#6a8fb0", "#223d5c"], estrellas: ["#4a5a9a", "#1c2458"] };

const Paint = {
  cartoon: false, grain: null, layers: [], sky: null, clouds: [],
  bake(tema, W, scale, dpr) {
    const r = mkRnd(1234); this.layers = []; const L = []; BAKE[tema](L, r);
    L.forEach(l => {
      const w = Math.ceil(WORLD * l.par + W + 200), k = Math.min(scale * dpr, 4096 / w), cv = document.createElement("canvas");
      cv.width = Math.ceil(w * k); cv.height = Math.ceil(H * k); const c = cv.getContext("2d"); c.scale(k, k); l.draw(c); this.layers.push({ par: l.par, cv, w });
    });
    // cielo: degradado + manchas de acuarela
    const k = Math.min(scale * dpr, 2), sk = document.createElement("canvas"); sk.width = Math.ceil(W * k); sk.height = Math.ceil(H * k); const c = sk.getContext("2d"); c.scale(k, k);
    const g = c.createLinearGradient(0, 0, 0, GROUND); SKY[tema].forEach((col, i, a) => g.addColorStop(i / (a.length - 1), col)); c.fillStyle = g; c.fillRect(0, 0, W, H);
    const rr = mkRnd(77); for (let i = 0; i < (Paint.cartoon ? 0 : 90); i++) { const y = rr() * GROUND, cl = SKY[tema][Math.min(2, Math.floor(y / GROUND * 3))]; blob(c, rr() * W, y, 80 + rr() * 160, 30 + rr() * 60, rr() < .5 ? mix(cl, "#ffffff", .25) : mix(cl, "#000000", .15), .16); }
    this.sky = sk;
    this.clouds = CLOUD[tema] ? [0, 1, 2, 3, 4, 5].map(i => cloudSprite(40 + i * 7, 300, 140, CLOUD[tema][0], CLOUD[tema][1])) : [];
    if (!this.grain) this.grain = grainTile();
    this.tema = tema;
  },
  drawLayers(ctx, S, from, to) { this.layers.forEach(l => { if (l.par >= from && l.par < to) ctx.drawImage(l.cv, -S.cam * l.par, 0, l.w, H); }); },
  drawSky(ctx, S) { ctx.drawImage(this.sky, 0, 0, S.W, H); },
  drawClouds(ctx, S) {
    const big = false; this.clouds.forEach((cs, i) => {
      const s = (big ? 1.5 : .9) + (i % 3) * .3, span = 2400, x = ((i * 430 + S.t * (5 + i) - S.cam * .1) % span + span) % span - 340, y = big ? 20 + (i % 3) * 40 : 20 + (i % 3) * 36;
      ctx.globalAlpha = big ? 1 : .8; ctx.drawImage(cs, x, y, 300 * s, 140 * s);
    }); ctx.globalAlpha = 1;
  },
  overlay(ctx, S) {
    ctx.save(); const p = ctx.createPattern(this.grain, "repeat"); ctx.fillStyle = p; ctx.fillRect(0, 0, S.W, H); ctx.restore();
    const v = ctx.createRadialGradient(S.W / 2, H / 2, H * .45, S.W / 2, H / 2, H * 1.1); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(10,5,20,.38)"); ctx.fillStyle = v; ctx.fillRect(0, 0, S.W, H);
  },
  blob, shape, strokes, mix, hexA
};
window.Paint = Paint;
})();
