(() => {
"use strict";
const CFG = window.CONFIG;
const $ = id => document.getElementById(id);
const cv = $("c"), ctx = cv.getContext("2d");
const H = 450, GROUND = 360, WORLD = 3400;
const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

// ───────────── Audio (generado, sin archivos) ─────────────
const Audio_ = {
  ac: null, master: null, on: true,
  start() {
    if (this.ac) return;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(); const m = this.master = ac.createGain(); m.gain.value = .5; m.connect(ac.destination);
    // pad suave: acorde con vibrato lento
    [196, 246.9, 293.7, 392].forEach((f, i) => {
      const o = ac.createOscillator(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain();
      o.type = "sine"; o.frequency.value = f; g.gain.value = .035;
      l.frequency.value = .1 + i * .07; lg.gain.value = 1.5; l.connect(lg); lg.connect(o.frequency); l.start();
      o.connect(g); g.connect(m); o.start();
    });
  },
  chime(n = 0) {
    if (!this.ac || !this.on) return;
    const sc = [523.3, 587.3, 659.3, 784, 880, 1046.5], ac = this.ac, t = ac.currentTime;
    [0, 2, 4].forEach((k, i) => {
      const o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle";
      o.frequency.value = sc[(n + k) % sc.length]; const s = t + i * .09;
      g.gain.setValueAtTime(0, s); g.gain.linearRampToValueAtTime(.18, s + .02); g.gain.exponentialRampToValueAtTime(.001, s + 1.4);
      o.connect(g); g.connect(this.master); o.start(s); o.stop(s + 1.5);
    });
  },
  blip() {
    if (!this.ac || !this.on) return; const ac = this.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(760, t + .12);
    g.gain.setValueAtTime(.1, t); g.gain.exponentialRampToValueAtTime(.001, t + .15); o.connect(g); g.connect(this.master); o.start(t); o.stop(t + .16);
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? .5 : 0; }
};

// ───────────── Estado ─────────────
const S = {
  mode: "title", chap: 0, t: 0, cam: 0, W: 800, scale: 1,
  p: { x: 140, y: GROUND, vy: 0, dir: 1, ph: 0, moving: false, ground: true },
  g: { x: 100, y: GROUND, dir: 1, ph: 0 },
  keys: {}, ptr: null, orbs: [], lanterns: [], sprites: [], decor: [], found: 0,
  save: JSON.parse(localStorage.getItem("nv-save") || '{"chap":0,"found":[]}'), foundSet: new Set(),
  gate: { x: WORLD - 160, open: false }, particles: []
};
const saveGame = () => localStorage.setItem("nv-save", JSON.stringify({ chap: S.chap, found: [...S.foundSet] }));

// ───────────── Temas / paletas ─────────────
const THEMES = {
  agua:      { sky: ["#7fc4ec", "#bfe6f2", "#fde7cf"], far: "#8fb9d6", mid: "#6aa1c4", ground: "#9a6a45", acc: "#ffffff" },
  faroles:   { sky: ["#2b2158", "#8a3f74", "#f2915f"], far: "#2b1f4f", mid: "#3d2559", ground: "#4a2d3d", acc: "#ffcf7a" },
  banos:     { sky: ["#10304f", "#2c6a8a", "#f6b97a"], far: "#1d3a57", mid: "#7a1f2a", ground: "#7a2630", acc: "#ffd27a" },
  bosque:    { sky: ["#07161c", "#0f3a3a", "#2e6b5a"], far: "#0b2a2c", mid: "#0f3f3a", ground: "#18382f", acc: "#c8ff9a" },
  estrellas: { sky: ["#060a24", "#1a2260", "#5b4a8f"], far: "#161d52", mid: "#1d2a5e", ground: "#1c3a3f", acc: "#fff2b8" }
};
const theme = () => THEMES[CFG.capitulos[S.chap].tema];

// ───────────── Construcción de capítulo ─────────────
function buildChapter(i) {
  S.chap = i; const ch = CFG.capitulos[i], r = rnd(97 + i * 31);
  S.orbs = ch.recuerdos.map((m, k) => ({
    x: 620 + k * ((WORLD - 1300) / Math.max(1, ch.recuerdos.length - 1)) + (r() - .5) * 120,
    y: GROUND - 60 - r() * 45, m, k, ph: r() * 6, got: S.foundSet.has(i + ":" + k)
  }));
  S.found = S.orbs.filter(o => o.got).length;
  S.lanterns = []; S.sprites = []; S.decor = [];
  const t = ch.tema;
  if (t === "faroles") for (let x = 260; x < WORLD - 200; x += 170 + r() * 90) S.lanterns.push({ x, y: 150 + r() * 70, lit: 0, target: 0, ph: r() * 6 });
  if (t === "banos") for (let k = 0; k < 14; k++) S.sprites.push({ x: 300 + r() * (WORLD - 600), y: GROUND, vx: 0, vy: 0, ph: r() * 6, sc: .8 + r() * .5 });
  if (t === "bosque") for (let x = 180; x < WORLD - 100; x += 230 + r() * 160) S.lanterns.push({ x, y: GROUND - 18, lit: 0, target: 0, ph: r() * 6, flower: true });
  S.p.x = 140; S.p.y = GROUND; S.p.vy = 0; S.g.x = 90; S.cam = 0; S.gate.open = S.found === S.orbs.length; S.particles = [];
  $("hudChap").textContent = ch.titulo; updateHud(); saveGame();
}
function updateHud() { $("hudCount").textContent = "✦ " + S.found + " / " + S.orbs.length; }

// ───────────── Pantallas HTML ─────────────
function show(id) { $(id).classList.remove("hidden"); }
function hide(id) { $(id).classList.add("hidden"); }
function fade(on) { $("fade").classList.toggle("on", on); return new Promise(r => setTimeout(r, 950)); }
function setHint(t, ms = 3500) { const h = $("hint"); if (!t) return h.classList.add("hidden"); h.textContent = t; h.classList.remove("hidden"); h.style.opacity = 1; clearTimeout(setHint.t); setHint.t = setTimeout(() => { h.style.opacity = 0; }, ms); }

async function startChapter(i, first) {
  S.mode = "intro"; await fade(true);
  hide("title"); hide("final"); buildChapter(i);
  $("cNum").textContent = "Capítulo " + (i + 1); $("cTitle").textContent = CFG.capitulos[i].titulo; $("cSub").textContent = CFG.capitulos[i].subtitulo;
  show("hud"); show("mute"); show("chapter"); await fade(false);
  await new Promise(r => setTimeout(r, 2600)); hide("chapter"); S.mode = "play";
  setHint(i === 0 ? "Mantén pulsado para caminar · toca para saltar y alcanzar las luces" : "Recoge las luces de los recuerdos ✦");
}

function openCard(o) {
  S.mode = "card"; const m = o.m;
  $("cardDate").textContent = m.fecha || ""; $("cardTitle").textContent = m.titulo; $("cardText").textContent = m.texto;
  const im = $("cardImg"); if (m.foto) { im.src = m.foto; im.classList.remove("hidden"); } else im.classList.add("hidden");
  show("card"); Audio_.chime(o.k);
}
$("cardOk").onclick = () => {
  hide("card"); S.mode = "play"; Audio_.blip();
  if (S.found === S.orbs.length && !S.gate.open) { S.gate.open = true; setHint(S.chap === CFG.capitulos.length - 1 ? "Ve hasta el banco bajo las estrellas ✦" : "La puerta de luz se abrió → sigue caminando", 5000); }
};

function clockHtml() {
  const a = new Date(CFG.inicio), n = new Date(); let ms = Math.max(0, n - a);
  let y = n.getFullYear() - a.getFullYear(), mo = n.getMonth() - a.getMonth(), d = n.getDate() - a.getDate();
  if (d < 0) { mo--; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); } if (mo < 0) { y--; mo += 12; }
  const hh = n.getHours() - a.getHours(), mm = n.getMinutes() - a.getMinutes(), ss = n.getSeconds() - a.getSeconds();
  const H_ = (hh + 24) % 24, M_ = (mm + 60) % 60, S_ = (ss + 60) % 60;
  const days = Math.floor(ms / 864e5);
  const box = (v, l) => `<div><b>${v}</b><span>${l}</span></div>`;
  return box(y, "años") + box(mo, "meses") + box(d, "días") + box(H_, "horas") + box(M_, "min") + box(S_, "seg") + `<div style="flex-basis:100%;background:none"><span>${days.toLocaleString("es")} días en total</span></div>`;
}
let clockTimer;
function showFinal() {
  S.mode = "final"; hide("hud"); $("letter").textContent = CFG.cartaFinal.replace(/\{ella\}/g, CFG.ellaNombre);
  $("clock").innerHTML = clockHtml(); show("final"); clearInterval(clockTimer); clockTimer = setInterval(() => $("clock").innerHTML = clockHtml(), 1000);
  Audio_.chime(2); setTimeout(() => Audio_.chime(4), 500);
}
$("btnAgain").onclick = () => { clearInterval(clockTimer); S.foundSet.clear(); startChapter(0); };

async function nextChapter() {
  if (S.chap >= CFG.capitulos.length - 1) return showFinal();
  startChapter(S.chap + 1);
}

// ───────────── Entrada ─────────────
addEventListener("keydown", e => { S.keys[e.key] = true; if (e.key === " " || e.key === "ArrowUp") { jump(); e.preventDefault(); } });
addEventListener("keyup", e => S.keys[e.key] = false);
function jump() { if (S.mode === "play" && S.p.ground) { S.p.vy = -9.5; S.p.ground = false; Audio_.blip(); } }
function worldX(px) { return px / S.scale + S.cam; }
cv.addEventListener("pointerdown", e => {
  Audio_.start(); S.ptr = { x: e.clientX, y: e.clientY, t: performance.now(), x0: e.clientX, y0: e.clientY };
});
cv.addEventListener("pointermove", e => { if (S.ptr) { S.ptr.x = e.clientX; S.ptr.y = e.clientY; } });
const up = e => {
  if (!S.ptr) return; const p = S.ptr; S.ptr = null;
  if (S.mode !== "play") return;
  const quick = performance.now() - p.t < 220 && Math.hypot(p.x - p.x0, p.y - p.y0) < 12; if (!quick) return;
  const wx = worldX(p.x), wy = p.y / S.scale;
  const L = S.lanterns.find(l => Math.hypot(l.x - wx, l.y - wy) < 38); if (L) { L.target = L.target ? 0 : 1; Audio_.chime(Math.floor(L.x) % 5); burst(L.x, L.y, 8); return; }
  const sp = S.sprites.filter(s => Math.hypot(s.x - wx, s.y - 12 - wy) < 40); if (sp.length) { sp.forEach(s => { s.vy = -6; s.vx = (Math.random() - .5) * 6; }); Audio_.blip(); return; }
  jump();
};
addEventListener("pointerup", up); addEventListener("pointercancel", () => S.ptr = null);
$("btnStart").onclick = () => { Audio_.start(); S.foundSet.clear(); startChapter(0); };
$("btnContinue").onclick = () => { Audio_.start(); startChapter(clamp(S.save.chap, 0, CFG.capitulos.length - 1)); };
$("mute").onclick = e => { Audio_.toggle(); e.currentTarget.classList.toggle("off", !Audio_.on); };
addEventListener("pointerdown", e => e.target.id === "mute" && e.stopPropagation(), true);

// ───────────── Partículas ─────────────
function burst(x, y, n, col) { for (let i = 0; i < n; i++) S.particles.push({ x, y, vx: (Math.random() - .5) * 3, vy: -Math.random() * 3 - .5, life: 1, c: col || theme().acc }); }

// ───────────── Actualización ─────────────
function update(dt) {
  S.t += dt; const p = S.p, g = S.g;
  if (S.mode === "play") {
    let dir = 0;
    if (S.keys.ArrowRight || S.keys.d) dir = 1; if (S.keys.ArrowLeft || S.keys.a) dir = -1;
    if (S.ptr && performance.now() - S.ptr.t > 120) { const dx = S.ptr.x / S.scale - (p.x - S.cam); if (Math.abs(dx) > 14) dir = Math.sign(dx); }
    p.moving = dir !== 0; if (dir) p.dir = dir;
    p.x = clamp(p.x + dir * 3.1 * dt * 60, 60, WORLD - 60);
    if (p.moving) p.ph += dt * 11;
  } else p.moving = false;
  // salto
  if (!p.ground) { p.vy += .55 * dt * 60; p.y += p.vy * dt * 60; if (p.y >= GROUND) { p.y = GROUND; p.vy = 0; p.ground = true; } }
  // ella te sigue de la mano
  const tx = p.x - p.dir * 38, dx = tx - g.x; g.x += dx * Math.min(1, dt * 4); g.dir = p.dir;
  g.moving = Math.abs(dx) > 2; if (g.moving) g.ph += dt * 11; g.y = lerp(g.y, p.y, Math.min(1, dt * 8));
  // cámara
  const vw = S.W; S.cam = clamp(lerp(S.cam, p.x - vw * (p.dir > 0 ? .38 : .62), Math.min(1, dt * 3)), 0, WORLD - vw);

  // orbes
  for (const o of S.orbs) {
    o.ph += dt * 2; if (o.got) continue;
    if (S.mode === "play" && Math.hypot(o.x - p.x, o.y - (p.y - 30)) < 54) {
      o.got = true; S.found++; S.foundSet.add(S.chap + ":" + o.k); updateHud(); saveGame(); burst(o.x, o.y, 28, "#fff2b8"); openCard(o);
    }
  }
  // faroles / flores que se encienden al acercarse
  for (const l of S.lanterns) { if (Math.abs(l.x - p.x) < 90) l.target = 1; l.lit = lerp(l.lit, l.target, dt * 3); l.ph += dt * 2; }
  // hollines
  for (const s of S.sprites) {
    const d = s.x - p.x; if (Math.abs(d) < 90 && s.y >= GROUND) { s.vy = -4 - Math.random() * 2; s.vx = Math.sign(d || 1) * (2 + Math.random() * 2); }
    s.vy += .4 * dt * 60; s.y += s.vy * dt * 60; s.x += s.vx * dt * 60; s.vx *= .96;
    if (s.y >= GROUND) { s.y = GROUND; s.vy = 0; } s.ph += dt * 6; s.x = clamp(s.x, 40, WORLD - 40);
  }
  // puerta
  if (S.mode === "play") {
    if (p.x > S.gate.x - 30) {
      if (S.gate.open) { S.mode = "intro"; nextChapter(); }
      else { p.x = S.gate.x - 40; setHint("Faltan " + (S.orbs.length - S.found) + " recuerdos de este capítulo ✦", 2500); }
    }
  }
  // partículas
  for (const q of S.particles) { q.x += q.vx; q.y += q.vy; q.vy += .03; q.life -= dt * .8; }
  S.particles = S.particles.filter(q => q.life > 0);
}

// ───────────── Dibujo ─────────────
function resize() {
  const dpr = Math.min(devicePixelRatio || 1, 2), w = innerWidth, h = innerHeight;
  cv.width = w * dpr; cv.height = h * dpr; S.scale = h / H; S.W = Math.max(w / S.scale, 560); S.dpr = dpr;
}
addEventListener("resize", resize); resize();

function px(par) { return -S.cam * par; }
function hills(col, par, base, amp, freq, seed) {
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-10, H);
  const o = S.cam * par;
  for (let x = -10; x <= S.W + 10; x += 12) { const wx = x + o; ctx.lineTo(x, base - amp * (Math.sin(wx * freq + seed) * .6 + Math.sin(wx * freq * 2.3 + seed * 2) * .4)); }
  ctx.lineTo(S.W + 10, H); ctx.fill();
}
function stars(n, seed, par) {
  const r = rnd(seed); ctx.fillStyle = "#fff";
  for (let i = 0; i < n; i++) {
    const x = ((r() * 4000 - S.cam * par) % 4000 + 4000) % 4000 % (S.W + 60), y = r() * 250, tw = .5 + .5 * Math.sin(S.t * 2 + i);
    ctx.globalAlpha = .3 + .7 * tw; ctx.fillRect(x, y, r() > .9 ? 2.4 : 1.4, r() > .9 ? 2.4 : 1.4);
  } ctx.globalAlpha = 1;
}
function cloud(x, y, s) {
  ctx.fillStyle = "rgba(255,255,255,.92)"; ctx.beginPath();
  [[0, 0, 30], [28, -12, 36], [64, -2, 32], [92, 6, 24], [-26, 8, 22]].forEach(([dx, dy, r]) => { ctx.moveTo(x + dx * s + r * s, y + dy * s); ctx.arc(x + dx * s, y + dy * s, r * s, 0, 7); });
  ctx.fill();
  ctx.fillStyle = "rgba(190,215,235,.5)"; ctx.beginPath(); ctx.ellipse(x + 30 * s, y + 24 * s, 80 * s, 10 * s, 0, 0, 7); ctx.fill();
}
function lantern(x, y, lit, sc = 1, col = "#ff6a3d") {
  if (lit > .05) { const g = ctx.createRadialGradient(x, y, 2, x, y, 70 * sc); g.addColorStop(0, `rgba(255,190,100,${.55 * lit})`); g.addColorStop(1, "rgba(255,150,60,0)"); ctx.fillStyle = g; ctx.fillRect(x - 80 * sc, y - 80 * sc, 160 * sc, 160 * sc); }
  ctx.fillStyle = "#2a1510"; ctx.fillRect(x - 7 * sc, y - 17 * sc, 14 * sc, 3 * sc); ctx.fillRect(x - 7 * sc, y + 14 * sc, 14 * sc, 3 * sc);
  ctx.fillStyle = lit > .3 ? "#ffb25a" : col; ctx.globalAlpha = .55 + .45 * lit; ctx.beginPath(); ctx.ellipse(x, y, 10 * sc, 15 * sc, 0, 0, 7); ctx.fill(); ctx.globalAlpha = 1;
  ctx.strokeStyle = "#0004"; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x - 9 * sc, y); ctx.lineTo(x + 9 * sc, y); ctx.stroke();
}

function drawSky(T) {
  const g = ctx.createLinearGradient(0, 0, 0, GROUND); T.sky.forEach((c, i) => g.addColorStop(i / (T.sky.length - 1), c));
  ctx.fillStyle = g; ctx.fillRect(0, 0, S.W, H);
}

const SCENES = {
  agua(T) {
    for (let i = 0; i < 6; i++) cloud(((i * 330 + S.t * 6 - S.cam * .12) % 2200 + 2200) % 2200 - 150, 70 + (i % 3) * 38, 1.5 + (i % 2) * .6);
    // horizonte + agua
    const wy = 300, wg = ctx.createLinearGradient(0, wy, 0, H); wg.addColorStop(0, "#d6efff"); wg.addColorStop(.25, "#7cc0dc"); wg.addColorStop(1, "#3a82a8");
    ctx.fillStyle = wg; ctx.fillRect(0, wy, S.W, H - wy);
    // reflejo de nubes y destellos
    ctx.fillStyle = "rgba(255,255,255,.25)"; const r = rnd(5);
    for (let i = 0; i < 40; i++) { const x = ((r() * 3000 - S.cam * .3 + Math.sin(S.t + i) * 6) % 3000 + 3000) % 3000 % (S.W + 100), y = wy + 8 + r() * 140; ctx.fillRect(x, y, 20 + r() * 50, 1.5); }
    // tren lejano
    const tx = ((S.t * 40) % (S.W + 700)) - 500, ty = wy - 2;
    ctx.fillStyle = "#33405e"; for (let i = 0; i < 5; i++) { ctx.fillRect(tx + i * 62, ty - 22, 58, 22); ctx.fillStyle = "#ffd88a"; ctx.fillRect(tx + i * 62 + 8, ty - 17, 12, 8); ctx.fillRect(tx + i * 62 + 28, ty - 17, 12, 8); ctx.fillStyle = "#33405e"; }
    ctx.fillStyle = "#222c47"; ctx.fillRect(tx - 28, ty - 26, 28, 26);
    ctx.fillStyle = "rgba(60,80,110,.5)"; ctx.fillRect(0, wy - 1, S.W, 3);
    // postes de parada en el agua
    for (let k = 0; k < 14; k++) { const x = px(.55) + k * 380 + 100; if (x < -40 || x > S.W + 40) continue; ctx.fillStyle = "#4b3a2d"; ctx.fillRect(x, 292, 5, 62); ctx.fillStyle = "#e8e0c8"; ctx.fillRect(x - 14, 286, 33, 18); ctx.fillStyle = "#2a2a2a"; ctx.fillRect(x - 10, 292, 25, 2); ctx.fillStyle = "rgba(0,0,0,.2)"; ctx.fillRect(x, 354, 5, 20); }
  },
  faroles(T) {
    stars(40, 9, .02);
    const hs = (par, col, base, wmin, hmin, seed) => {
      const r = rnd(seed); ctx.fillStyle = col; let x = -((S.cam * par) % 4000);
      for (let i = 0; i < 40; i++) {
        const w = wmin + r() * 80, h = hmin + r() * 120; if (x + w > -50 && x < S.W + 50) {
          ctx.fillRect(x, base - h, w, h + 100); ctx.beginPath(); ctx.moveTo(x - 8, base - h); ctx.lineTo(x + w / 2, base - h - 28 - r() * 12); ctx.lineTo(x + w + 8, base - h); ctx.fill();
          ctx.fillStyle = "#ffcf7acc"; for (let wy = base - h + 18; wy < base - 20; wy += 26) for (let wx = x + 10; wx < x + w - 14; wx += 22) if (r() > .45) ctx.fillRect(wx, wy, 8, 11); ctx.fillStyle = col;
        } else for (let j = 0; j < 8; j++) r(); x += w + 4 + r() * 10;
      }
    };
    hs(.18, "#2a1d4f", 330, 50, 80, 11); hs(.4, "#3d2559", 355, 60, 60, 21);
    // guirnaldas
    for (let k = 0; k < 40; k++) { const x0 = px(.7) + k * 240; if (x0 < -260 || x0 > S.W + 260) continue; ctx.strokeStyle = "#1a0f1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x0, 110); ctx.quadraticCurveTo(x0 + 120, 175, x0 + 240, 110); ctx.stroke(); for (let j = 1; j < 5; j++) { const tt = j / 5, lx = x0 + 240 * tt, ly = 110 + 2 * (1 - tt) * tt * 65; lantern(lx, ly + 14, .75 + .25 * Math.sin(S.t * 2 + k + j), .7); } }
  },
  banos(T) {
    stars(60, 4, .02);
    // luna
    ctx.fillStyle = "#fff2cc"; ctx.beginPath(); ctx.arc(S.W * .75, 90, 34, 0, 7); ctx.fill(); ctx.fillStyle = "#fff2cc22"; ctx.beginPath(); ctx.arc(S.W * .75, 90, 60, 0, 7); ctx.fill();
    hills("#173250", .08, 310, 40, .004, 3);
    // la gran casa de baños (lejos)
    const bx = px(.22) + 900; ctx.save(); ctx.translate(bx, 0);
    const roof = (cx, y, w, h) => { ctx.fillStyle = "#b8332f"; ctx.beginPath(); ctx.moveTo(cx - w / 2 - 10, y); ctx.quadraticCurveTo(cx - w / 4, y - 6, cx, y - h); ctx.quadraticCurveTo(cx + w / 4, y - 6, cx + w / 2 + 10, y); ctx.fill(); ctx.fillStyle = "#e6b84a"; ctx.fillRect(cx - w / 2 - 10, y - 2, w + 20, 5); };
    ctx.fillStyle = "#22304f"; ctx.fillRect(-170, 200, 340, 130); ctx.fillRect(-120, 140, 240, 70); ctx.fillRect(-70, 95, 140, 50);
    roof(0, 100, 150, 52); roof(0, 146, 250, 40); roof(0, 204, 360, 36);
    ctx.fillStyle = "#ffd070"; for (let r_ = 0; r_ < 3; r_++) for (let c = -6; c <= 6; c++) if ((r_ * 5 + c) % 3 !== 0) ctx.fillRect(c * 24 - 4, 225 + r_ * 30, 8, 12);
    ctx.fillStyle = "#e6b84a"; ctx.fillRect(-4, 40, 8, 40); ctx.restore();
    // vapor
    for (let i = 0; i < 10; i++) { const x = bx + (i - 5) * 40 + Math.sin(S.t + i) * 10, y = 330 - ((S.t * 14 + i * 40) % 260); ctx.fillStyle = `rgba(255,255,255,${.16 * (1 - (330 - y) / 260)})`; ctx.beginPath(); ctx.arc(x, y, 16 + (330 - y) / 14, 0, 7); ctx.fill(); }
    hills("#0f2238", .35, 345, 25, .006, 7);
    // linternas rojas cuelgan del puente
    for (let k = 0; k < 40; k++) { const x = px(.7) + k * 150 + 60; if (x < -30 || x > S.W + 30) continue; ctx.strokeStyle = "#2a0f12"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 110 + (k % 3) * 25); ctx.stroke(); lantern(x, 128 + (k % 3) * 25, .8, .9, "#e63b2e"); }
  },
  bosque(T) {
    const r0 = rnd(3);
    for (const [par, col, wd, n] of [[.15, "#0a2426", 26, 30], [.35, "#0d332f", 38, 24], [.6, "#10423a", 56, 18]]) {
      const r = rnd(par * 100); ctx.fillStyle = col; let x = -((S.cam * par) % 4000);
      for (let i = 0; i < 60; i++) { const w = wd * (.7 + r() * .8), gap = 60 + r() * 140; if (x > -w && x < S.W + w) { ctx.fillRect(x, 0, w, GROUND + 20); ctx.beginPath(); ctx.ellipse(x + w / 2, 30 + r() * 40, w * 2.1, 70, 0, 0, 7); ctx.fill(); } x += w + gap; }
    }
    // rayos de luz
    for (let i = 0; i < 5; i++) { const x = ((i * 260 - S.cam * .3) % 1400 + 1400) % 1400 - 100, g = ctx.createLinearGradient(x, 0, x + 100, GROUND); g.addColorStop(0, "rgba(200,255,170,.18)"); g.addColorStop(1, "rgba(200,255,170,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 50, 0); ctx.lineTo(x + 170, GROUND); ctx.lineTo(x + 70, GROUND); ctx.fill(); }
    // luciérnagas
    for (let i = 0; i < 40; i++) { const x = ((r0() * 2400 - S.cam * (.5 + (i % 3) * .2) + Math.sin(S.t * .7 + i) * 30) % 2400 + 2400) % 2400 % (S.W + 40), y = 80 + r0() * 260 + Math.cos(S.t * .9 + i) * 18, a = .4 + .6 * Math.max(0, Math.sin(S.t * 1.7 + i * 2)); const g = ctx.createRadialGradient(x, y, 0, x, y, 12); g.addColorStop(0, `rgba(220,255,160,${a})`); g.addColorStop(1, "rgba(220,255,160,0)"); ctx.fillStyle = g; ctx.fillRect(x - 12, y - 12, 24, 24); }
    // niebla
    const mg = ctx.createLinearGradient(0, 270, 0, GROUND + 10); mg.addColorStop(0, "rgba(160,230,200,0)"); mg.addColorStop(1, "rgba(160,230,200,.22)"); ctx.fillStyle = mg; ctx.fillRect(0, 270, S.W, 110);
  },
  estrellas(T) {
    stars(160, 2, .03);
    // luna grande y estrella fugaz
    ctx.fillStyle = "#fff6d8"; ctx.beginPath(); ctx.arc(S.W * .78, 100, 44, 0, 7); ctx.fill(); ctx.fillStyle = "#fff6d818"; ctx.beginPath(); ctx.arc(S.W * .78, 100, 90, 0, 7); ctx.fill();
    const ph = (S.t * .25) % 1; if (ph < .25) { const k = ph / .25, x = S.W * (.1 + .6 * k), y = 40 + 140 * k; const g = ctx.createLinearGradient(x, y, x - 90, y - 50); g.addColorStop(0, "rgba(255,255,255,.9)"); g.addColorStop(1, "rgba(255,255,255,0)"); ctx.strokeStyle = g; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 90, y - 50); ctx.stroke(); }
    hills("#141b50", .1, 300, 50, .004, 4); hills("#1a2860", .3, 335, 35, .006, 8); hills("#1f3466", .55, 355, 22, .009, 2);
    // luciérnagas doradas
    const r0 = rnd(8); for (let i = 0; i < 30; i++) { const x = ((r0() * 2000 - S.cam * .6 + Math.sin(S.t * .6 + i) * 20) % 2000 + 2000) % 2000 % (S.W + 30), y = 220 + r0() * 130 + Math.cos(S.t + i) * 10, a = .3 + .7 * Math.max(0, Math.sin(S.t * 1.5 + i)); ctx.fillStyle = `rgba(255,235,150,${a})`; ctx.beginPath(); ctx.arc(x, y, 2, 0, 7); ctx.fill(); }
  }
};

function drawGround(T, id) {
  const gx = S.cam;
  if (id === "agua") {
    // muelle de madera sobre el agua
    ctx.fillStyle = "#7a5436"; ctx.fillRect(0, GROUND, S.W, 22); ctx.fillStyle = "#9a6a45"; ctx.fillRect(0, GROUND, S.W, 6);
    ctx.fillStyle = "#3e2a1a"; for (let x = -(gx % 46); x < S.W; x += 46) ctx.fillRect(x, GROUND, 2, 22);
    ctx.fillStyle = "#c8c8c8"; ctx.fillRect(0, GROUND + 4, S.W, 2); // riel
    ctx.fillStyle = "#5c3d25"; for (let x = -(gx % 90) + 20; x < S.W; x += 90) ctx.fillRect(x, GROUND + 22, 8, 40);
    // reflejo en agua
    const wg = ctx.createLinearGradient(0, GROUND + 22, 0, H); wg.addColorStop(0, "rgba(40,90,130,.55)"); wg.addColorStop(1, "rgba(30,70,110,.9)"); ctx.fillStyle = wg; ctx.fillRect(0, GROUND + 22, S.W, H);
    ctx.strokeStyle = "rgba(255,255,255,.25)"; ctx.lineWidth = 1.2; for (let i = 0; i < 12; i++) { const x = ((i * 130 - gx * .9 + Math.sin(S.t + i) * 10) % (S.W + 100) + S.W + 100) % (S.W + 100), y = GROUND + 34 + (i % 4) * 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 3, x + 30, y); ctx.stroke(); }
  } else {
    ctx.fillStyle = T.ground; ctx.fillRect(0, GROUND, S.W, H - GROUND);
    ctx.fillStyle = "rgba(255,255,255,.08)"; ctx.fillRect(0, GROUND, S.W, 4);
    if (id === "faroles") { ctx.fillStyle = "rgba(0,0,0,.18)"; for (let x = -(gx % 60); x < S.W; x += 60) ctx.fillRect(x, GROUND + 18, 40, 6), ctx.fillRect(x + 30, GROUND + 50, 40, 6); }
    if (id === "banos") { ctx.fillStyle = "#4e1219"; for (let x = -(gx % 40); x < S.W; x += 40) ctx.fillRect(x, GROUND, 3, H); ctx.fillStyle = "#e6b84a"; ctx.fillRect(0, GROUND, S.W, 3); }
    if (id === "bosque" || id === "estrellas") { const r = rnd(12); ctx.strokeStyle = id === "bosque" ? "#2e6b4a" : "#2f6a58"; ctx.lineWidth = 2; for (let i = 0; i < 80; i++) { const rr = r(), xx = i * 14 - (gx % 14); ctx.beginPath(); ctx.moveTo(xx, GROUND + 2); ctx.quadraticCurveTo(xx + 3 * Math.sin(S.t + i), GROUND - 7 - rr * 9, xx + 4, GROUND - 6 - rr * 12); ctx.stroke(); } }
  }
}

function person(x, y, dir, ph, moving, girl) {
  const C = CFG.colores, hair = girl ? C.ellaPelo : C.elPelo, cloth = girl ? C.ellaRopa : C.elRopa;
  const sw = moving ? Math.sin(ph) : 0, bob = moving ? Math.abs(Math.cos(ph)) * 2 : Math.sin(S.t * 2) * .6, h = girl ? 50 : 54;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ctx.fillStyle = "rgba(0,0,0,.22)"; ctx.beginPath(); ctx.ellipse(0, 1, 15, 4, 0, 0, 7); ctx.fill();
  // piernas
  ctx.strokeStyle = girl ? "#f2cba8" : "#2d3447"; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-3, -h * .38); ctx.lineTo(-3 + sw * 8, -2); ctx.moveTo(4, -h * .38); ctx.lineTo(4 - sw * 8, -2); ctx.stroke();
  ctx.translate(0, -bob);
  // cola de pelo (ella)
  if (girl) { ctx.strokeStyle = hair; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(-6, -h + 4); ctx.quadraticCurveTo(-22 - sw * 4, -h + 12, -16 - sw * 6, -h * .45); ctx.stroke(); }
  // cuerpo
  ctx.fillStyle = cloth; ctx.beginPath();
  if (girl) { ctx.moveTo(-8, -h * .78); ctx.lineTo(8, -h * .78); ctx.lineTo(14, -h * .3); ctx.lineTo(-14, -h * .3); } else { ctx.moveTo(-9, -h * .8); ctx.lineTo(9, -h * .8); ctx.lineTo(10, -h * .35); ctx.lineTo(-10, -h * .35); }
  ctx.fill();
  // brazo hacia el otro (de la mano)
  ctx.strokeStyle = cloth; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(8, -h * .72); ctx.lineTo(girl ? -4 : 20, -h * .45 + (girl ? 0 : 0)); ctx.stroke();
  ctx.fillStyle = "#f6d3b0"; ctx.beginPath(); ctx.arc(girl ? -6 : 22, -h * .45, 3, 0, 7); ctx.fill();
  // cabeza
  ctx.fillStyle = "#f6d3b0"; ctx.beginPath(); ctx.arc(0, -h + 2, 11, 0, 7); ctx.fill();
  ctx.fillStyle = hair; ctx.beginPath(); ctx.arc(0, -h, 12, Math.PI * 1.02, Math.PI * 2.05); ctx.fill(); ctx.fillRect(-12, -h - 1, 7, girl ? 15 : 7);
  // ojos y mejilla
  ctx.fillStyle = "#2a1a14"; ctx.beginPath(); ctx.arc(5, -h + 3, 1.6, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(240,120,120,.45)"; ctx.beginPath(); ctx.arc(7, -h + 8, 3, 0, 7); ctx.fill();
  if (girl) { ctx.fillStyle = "#ffd36b"; ctx.beginPath(); ctx.arc(-8, -h + 1, 3.2, 0, 7); ctx.fill(); }
  ctx.restore();
}

function sootSprite(s) {
  const sq = 1 + Math.sin(s.ph) * .06; ctx.save(); ctx.translate(s.x, s.y - 10 * s.sc); ctx.scale(s.sc * sq, s.sc / sq);
  ctx.fillStyle = "#111"; ctx.beginPath(); ctx.arc(0, 0, 10, 0, 7); ctx.fill();
  ctx.strokeStyle = "#111"; ctx.lineWidth = 1.4; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283 + Math.sin(s.ph + i) * .15; ctx.beginPath(); ctx.moveTo(Math.cos(a) * 9, Math.sin(a) * 9); ctx.lineTo(Math.cos(a) * 14, Math.sin(a) * 14); ctx.stroke(); }
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(-3.5, -1, 3, 0, 7); ctx.arc(3.5, -1, 3, 0, 7); ctx.fill(); ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(-3, -1, 1.2, 0, 7); ctx.arc(4, -1, 1.2, 0, 7); ctx.fill(); ctx.restore();
}

function orb(o) {
  if (o.got) return; const y = o.y + Math.sin(o.ph) * 8, x = o.x;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 46); g.addColorStop(0, "rgba(255,245,200,.95)"); g.addColorStop(.3, "rgba(255,200,110,.5)"); g.addColorStop(1, "rgba(255,160,70,0)"); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 50, 100, 100);
  ctx.fillStyle = "#fffbe8"; ctx.beginPath(); ctx.arc(x, y, 7, 0, 7); ctx.fill();
  ctx.fillStyle = "rgba(255,240,180,.8)"; for (let i = 0; i < 4; i++) { const a = S.t * 1.2 + i * 1.57; ctx.beginPath(); ctx.arc(x + Math.cos(a) * 18, y + Math.sin(a) * 18, 1.8, 0, 7); ctx.fill(); }
}

function drawGate(T, id) {
  const x = S.gate.x, open = S.gate.open, a = open ? .55 + .2 * Math.sin(S.t * 3) : .12;
  const final = S.chap === CFG.capitulos.length - 1;
  if (final) {
    // banco bajo un árbol
    ctx.fillStyle = "#3a2a22"; ctx.fillRect(x - 6, GROUND - 160, 14, 160); ctx.fillStyle = "#245a4a"; ctx.beginPath(); ctx.ellipse(x, GROUND - 170, 110, 70, 0, 0, 7); ctx.fill();
    ctx.fillStyle = "#6b4a30"; ctx.fillRect(x - 80, GROUND - 22, 70, 5); ctx.fillRect(x - 78, GROUND - 17, 4, 17); ctx.fillRect(x - 18, GROUND - 17, 4, 17); ctx.fillRect(x - 80, GROUND - 38, 70, 4);
    if (open) { const g = ctx.createRadialGradient(x - 45, GROUND - 40, 4, x - 45, GROUND - 40, 90); g.addColorStop(0, "rgba(255,230,160,.5)"); g.addColorStop(1, "rgba(255,230,160,0)"); ctx.fillStyle = g; ctx.fillRect(x - 140, GROUND - 130, 190, 180); }
    return;
  }
  const g = ctx.createRadialGradient(x, GROUND - 60, 5, x, GROUND - 60, 130); g.addColorStop(0, `rgba(255,230,160,${a})`); g.addColorStop(1, "rgba(255,200,120,0)"); ctx.fillStyle = g; ctx.fillRect(x - 140, GROUND - 200, 280, 280);
  ctx.strokeStyle = open ? "#ffe2a0" : "#8a7a6a"; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x - 36, GROUND); ctx.lineTo(x - 36, GROUND - 100); ctx.arc(x, GROUND - 100, 36, Math.PI, 0); ctx.lineTo(x + 36, GROUND); ctx.stroke();
  if (open) { ctx.fillStyle = `rgba(255,240,200,${.35 + .15 * Math.sin(S.t * 3)})`; ctx.beginPath(); ctx.moveTo(x - 33, GROUND); ctx.lineTo(x - 33, GROUND - 100); ctx.arc(x, GROUND - 100, 33, Math.PI, 0); ctx.lineTo(x + 33, GROUND); ctx.fill(); }
}

function render() {
  const d = S.dpr; ctx.setTransform(S.scale * d, 0, 0, S.scale * d, 0, 0);
  if (S.mode === "title") { drawTitleBg(); return; }
  const id = CFG.capitulos[S.chap].tema, T = theme();
  drawSky(T); SCENES[id](T);
  // lámparas del suelo (faroles / flores)
  drawGround(T, id);
  ctx.save(); ctx.translate(-S.cam, 0);
  for (const l of S.lanterns) {
    if (l.x < S.cam - 60 || l.x > S.cam + S.W + 60) continue;
    if (l.flower) { // flor luminosa
      ctx.strokeStyle = "#2e6b4a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(l.x, GROUND); ctx.quadraticCurveTo(l.x + 4, GROUND - 14, l.x, l.y); ctx.stroke();
      const a = .25 + .75 * l.lit; const g = ctx.createRadialGradient(l.x, l.y, 1, l.x, l.y, 30); g.addColorStop(0, `rgba(190,255,200,${a})`); g.addColorStop(1, "rgba(190,255,200,0)"); ctx.fillStyle = g; ctx.fillRect(l.x - 30, l.y - 30, 60, 60);
      ctx.fillStyle = `rgba(230,255,220,${.5 + .5 * l.lit})`; for (let k = 0; k < 5; k++) { const an = k * 1.2566 + S.t * .3; ctx.beginPath(); ctx.ellipse(l.x + Math.cos(an) * 5, l.y + Math.sin(an) * 5, 4, 2.5, an, 0, 7); ctx.fill(); }
    } else { ctx.strokeStyle = "#1a0f1a"; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(l.x, 0); ctx.lineTo(l.x, l.y - 16); ctx.stroke(); lantern(l.x, l.y + Math.sin(l.ph) * 2, l.lit, 1.15); }
  }
  drawGate(T, id);
  for (const s of S.sprites) sootSprite(s);
  for (const o of S.orbs) orb(o);
  // personajes (el más cercano al fondo primero)
  person(S.g.x, S.g.y, S.g.dir, S.g.ph, S.g.moving, true);
  person(S.p.x, S.p.y, S.p.dir, S.p.ph, S.p.moving, false);
  for (const q of S.particles) { ctx.globalAlpha = Math.max(0, q.life); ctx.fillStyle = q.c; ctx.beginPath(); ctx.arc(q.x, q.y, 2.2, 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
  ctx.restore();
  // viñeta suave estilo película
  const v = ctx.createRadialGradient(S.W / 2, H / 2, H * .5, S.W / 2, H / 2, H * 1.05); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.35)"); ctx.fillStyle = v; ctx.fillRect(0, 0, S.W, H);
}

function drawTitleBg() {
  const T = THEMES.estrellas; S.cam = (S.t * 25) % 800; drawSky(T); SCENES.estrellas(T);
  drawGround(T, "estrellas");
  const bx = S.W * .5, by = GROUND; person(bx - 24, by, 1, S.t * 6, true, true); person(bx + 24, by, 1, S.t * 6, true, false);
  S.cam = 0;
}

// ───────────── Bucle ─────────────
let last = performance.now();
function loop(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; update(dt); render(); requestAnimationFrame(loop); }

// título
$("tKicker").textContent = CFG.ellaNombre + " & " + CFG.tuNombre;
$("tTitle").textContent = CFG.titulo; $("tSub").textContent = CFG.subtitulo;
if (S.save.found && S.save.found.length) { S.save.found.forEach(f => S.foundSet.add(f)); }
if ((S.save.chap > 0 || (S.save.found && S.save.found.length)) ) $("btnContinue").classList.remove("hidden");
// modo depuración: ?cap=N
const q = new URLSearchParams(location.search);
if (q.has("cap")) { S.foundSet.clear(); const n = +q.get("cap"); if (q.has("all")) CFG.capitulos[n].recuerdos.forEach((_, k) => S.foundSet.add(n + ":" + k)); Audio_.start = () => {}; hide("title"); S.mode = "play"; buildChapter(n); show("hud"); S.p.x = +(q.get("x") || 140); }
requestAnimationFrame(loop);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
