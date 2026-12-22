(() => {
"use strict";
const CFG = Object.assign(window.CONFIG, window.HISTORIA), $ = id => document.getElementById(id);
const cv = $("c"), ctx = cv.getContext("2d"), acv = document.createElement("canvas"), actx = acv.getContext("2d");
const { H, G: GROUND, WORLD, mk, glow } = Art;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, wait = ms => new Promise(r => setTimeout(r, ms));
const LAST = CFG.capitulos.length - 1, SPEED = 172, PZ = { madrid: 1.3, moto: 1, granada: 1.3, legazpi: 1.3, casa: 1.2 };

// ───────────── Sonido: caja de música generada ─────────────
const Snd = {
  ac: null, on: true, step: 0, next: 0,
  start() {
    if (this.ac) { if (this.ac.state === "suspended") this.ac.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(), m = this.out = ac.createGain(); m.gain.value = this.on ? .6 : 0; m.connect(ac.destination);
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); d.delayTime.value = .42; fb.gain.value = .36; wet.gain.value = .3; this.fx = ac.createGain(); this.fx.connect(m); this.fx.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(m);
    this.next = ac.currentTime + .2; setInterval(() => this.tick(), 120);
  },
  note(f, t, v, len, type = "triangle") { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + len + .05); },
  tick() { // arpegio de 8 pasos por acorde: I – vi – IV – V con una melodía pentatónica
    if (!this.on || document.hidden) { this.next = this.ac.currentTime + .1; return; }
    const root = [261.6, 220, 246.9, 196, 233.1][S.chap] || 261.6, hz = n => root * 2 ** (n / 12), CH = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], MEL = [12, null, 16, 14, null, 12, 9, null, 7, null, 9, 12, null, 14, null, null, 16, null, 19, 16, null, 14, 12, null, 14, null, 12, 9, null, 7, null, null];
    while (this.next < this.ac.currentTime + .4) { const i = this.step, ch = CH[(i >> 3) % 4]; this.note(hz(ch[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]]), this.next, .05, 1.1); if (i % 8 === 0) this.note(hz(ch[0] - 12), this.next, .085, 2.8, "sine"); const n = MEL[i % 32]; if (n !== null && (i >> 5) % 2) this.note(hz(n), this.next, .055, 1.6, "sine"); this.step++; this.next += .31; }
  },
  chime(n = 0) { if (!this.ac || !this.on) return; const sc = [523.3, 587.3, 659.3, 784, 880, 1046.5], t = this.ac.currentTime; [0, 2, 4].forEach((k, i) => this.note(sc[(n + k) % 6] * (n + k > 5 ? 2 : 1), t + i * .08, .12, 1.3)); },
  blip() { if (this.ac && this.on) this.note(520, this.ac.currentTime, .06, .16, "sine"); },
  purr() { if (!this.ac || !this.on) return; const ac = this.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(880, t + .12); o.frequency.exponentialRampToValueAtTime(480, t + .42); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + .46); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + .5); },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .6 : 0; }
};

// ───────────── Estado ─────────────
let save = { chap: 0, found: [] }; try { save = JSON.parse(localStorage.getItem("nv-save")) || save; } catch (e) {}
const S = {
  mode: "title", chap: 0, t: 0, cam: 0, W: 800, scale: 1, k: 1, keys: {}, ptr: null, auto: 0, fade: 0,
  p: { x: 140, y: GROUND, vy: 0, dir: 1, ph: 0, walk: 0, ground: true }, g: { x: 80, y: GROUND, dir: 1, ph: 1, walk: 0 },
  cats: [{ kind: "naranja", off: 62, home: 700 }, { kind: "negro", off: 116, home: 768 }].map(c => ({ ...c, x: 0, y: GROUND, dir: 1, ph: 0, walk: 0, idle: 0, happy: 0 })),
  orbs: [], sprites: [], parts: [], found: 0, foundSet: new Set(save.found), gate: { x: WORLD - 170, open: false, a: 0 }, puzzle: null
};
const store = () => { try { localStorage.setItem("nv-save", JSON.stringify({ chap: S.chap, found: [...S.foundSet] })); } catch (e) {} };
const tema = () => S.mode === "title" ? "estrellas" : CFG.capitulos[S.chap].tema;

function resize() {
  const w = innerWidth, h = innerHeight; S.scale = h / H; S.k = S.scale * Math.min(devicePixelRatio || 1, 2); S.W = w / S.scale;
  cv.width = acv.width = Math.round(w * S.k / S.scale); cv.height = acv.height = Math.round(h * S.k / S.scale);
}
let baked = ""; const rebake = () => { const key = tema() + cv.width + "x" + cv.height; if (key !== baked && S.W > 300) { baked = key; Art.bake(tema(), S.W, S.k); } };
addEventListener("resize", () => { resize(); clearTimeout(resize.t); resize.t = setTimeout(rebake, 180); }); resize();

function buildChapter(i) {
  S.chap = i; const ch = CFG.capitulos[i], r = mk(97 + i * 31), n = ch.recuerdos.length;
  S.puzzle = Puzzles.make(ch.tema, { chime: k => Snd.chime(k), blip: () => Snd.blip(), solve: puzzleSolved });
  S.orbs = ch.recuerdos.map((m, k) => { const locked = k === n - 1; return { m, k, locked, x: locked ? S.puzzle.x : 640 + k * (1080 / Math.max(1, n - 2)), y: GROUND - (locked ? 118 : k % 2 ? 205 : 105), ph: r() * 6, a: 0, got: S.foundSet.has(i + ":" + k) }; });
  S.puzzle.solved = S.orbs[n - 1].got; S.found = S.orbs.filter(o => o.got).length; S.gate.open = S.found === n; S.gate.a = 0; S.hinted = false; S.parts = []; S.sprites = []; S.moto = ch.tema === "moto"; S.home = ch.tema === "casa"; S.dist = 0;
  if (ch.tema === "madrid" || ch.tema === "legazpi") for (let k = 0; k < 18; k++) S.sprites.push({ x: 380 + r() * (WORLD - 760), y: GROUND, vx: 0, vy: 0, ph: r() * 6, dir: r() > .5 ? 1 : -1, tone: k % 3 });
  Object.assign(S.p, { x: -30, y: GROUND, vy: 0, dir: 1, walk: 0, ground: true }); S.g.x = -88; S.cats.forEach(c => { c.x = c.home; c.dir = -1; c.ph = c.walk = 0; c.idle = 9; }); S.joined = false; S.cam = 0;
  $("hudChap").textContent = ch.titulo; hud(); rebake(); store();
}
function hud() { $("hudCount").innerHTML = S.orbs.map(o => `<i class="${o.got ? "on" : ""}"></i>`).join(""); $("hudCount").setAttribute("aria-label", S.found + " de " + S.orbs.length + " recuerdos"); }

// ───────────── Pantallas ─────────────
const show = id => $(id).classList.remove("hidden"), hide = id => $(id).classList.add("hidden");
const fade = on => { $("fade").classList.toggle("on", on); return wait(750); };
function hint(t, ms = 4000) { const h = $("hint"); h.textContent = t; h.classList.add("on"); clearTimeout(hint.t); hint.t = setTimeout(() => h.classList.remove("on"), ms); }
/** Conversación previa a un capítulo (capitulo.chat), mensaje a mensaje. */
async function playChat(ch) {
  const log = $("chatLog"), foot = $("chatOk").parentNode, c = $("chatPic").getContext("2d"); log.innerHTML = ""; foot.classList.remove("on");
  $("chatName").textContent = ch.nombre; $("chatApp").textContent = ch.app; $("chatNote").textContent = ch.nota;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 132, 132); c.setTransform(2.5, 0, 0, 2.5, 66, 330); People.person(c, "ella", { x: -3, y: 0, dir: 1, ph: 0, walk: 0, t: 1, outfit: "madrid" });
  show("chat"); await fade(false); await wait(500);
  for (const [who, text] of ch.mensajes) {
    const m = document.createElement("div"); m.className = "msg typing " + who; m.innerHTML = "<i></i><i></i><i></i>"; log.append(m); await wait(1300);
    m.remove(); const b = document.createElement("div"); b.className = "msg " + who; b.textContent = text; log.append(b); log.scrollTop = 1e4; Snd.chime(who === "ella" ? 3 : 1); await wait(1100);
  }
  foot.classList.add("on"); $("chatOk").focus({ preventScroll: true }); await new Promise(r => $("chatOk").onclick = r); await fade(true); hide("chat");
}
async function startChapter(i) {
  S.mode = "intro"; S.auto = 0; await fade(true); hide("title"); hide("final"); hide("hud"); if (CFG.capitulos[i].chat) await playChat(CFG.capitulos[i].chat); document.body.classList.add("cine");
  buildChapter(i); const ch = CFG.capitulos[i]; $("cNum").textContent = "Capítulo " + (i + 1); $("cTitle").textContent = ch.titulo; $("cSub").textContent = ch.subtitulo;
  show("hud"); show("mute"); show("chapter"); S.auto = 190; await fade(false); await wait(2300);
  $("chapter").classList.add("out"); await wait(500); hide("chapter"); $("chapter").classList.remove("out"); document.body.classList.remove("cine"); S.auto = 0; S.mode = "play";
  hint(i ? "Encontrad los recuerdos de este lugar" : matchMedia("(pointer:coarse)").matches ? "Mantén pulsado para caminar. Toca para saltar" : "Flechas para caminar, espacio para saltar", 5000);
}
function openCard(o) {
  S.mode = "card"; const m = o.m; $("cardDate").textContent = m.fecha || ""; $("cardTitle").textContent = m.titulo; $("cardText").textContent = m.texto;
  if (m.foto) { $("cardImg").src = m.foto; show("cardImg"); } else hide("cardImg"); show("card"); $("cardOk").focus({ preventScroll: true }); Snd.chime(o.k);
}
$("cardOk").onclick = () => { hide("card"); S.mode = "play"; S.keys = {}; Snd.blip(); if (S.found === S.orbs.length && !S.gate.open) { S.gate.open = true; hint(S.chap === LAST ? "Ya solo queda el sofá" : "Se ha abierto una puerta más adelante", 5000); } };
function puzzleSolved() { const o = S.orbs.find(o => o.locked); if (o.got) return; burst(o.x, o.y, 40); [1, 3, 5].forEach((n, i) => setTimeout(() => Snd.chime(n), i * 240)); hint("¡Resuelto! Ha aparecido un recuerdo"); }
function clock() {
  const a = new Date(CFG.inicio), n = new Date(); let m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth(); const at = k => { const d = new Date(a); d.setDate(1); d.setMonth(a.getMonth() + k); d.setDate(Math.min(a.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
  if (at(m) > n) m--; m = Math.max(0, m); const s = Math.max(0, Math.floor((n - at(m)) / 1000)), v = [[m / 12 | 0, "años"], [m % 12, "meses"], [s / 86400 | 0, "días"], [(s / 3600 | 0) % 24, "horas"], [(s / 60 | 0) % 60, "min"], [s % 60, "seg"]];
  $("clock").innerHTML = v.map(([x, l]) => `<div><b>${x}</b><span>${l}</span></div>`).join(""); $("days").textContent = Math.max(0, Math.floor((n - a) / 864e5)).toLocaleString("es") + " días juntos";
}
let clockT; function showFinal() { S.mode = "final"; S.auto = 0; hide("hud"); $("letter").textContent = CFG.cartaFinal; clock(); clearInterval(clockT); clockT = setInterval(clock, 1000); setTimeout(() => show("final"), 1600); Snd.chime(2); }
$("btnAgain").onclick = () => { clearInterval(clockT); S.foundSet.clear(); startChapter(0); };
$("btnStart").onclick = () => { Snd.start(); S.foundSet.clear(); startChapter(0); };
$("btnContinue").onclick = () => { Snd.start(); startChapter(clamp(save.chap, 0, LAST)); };
$("mute").onclick = () => { Snd.start(); Snd.toggle(); $("mute").classList.toggle("off", !Snd.on); $("mute").setAttribute("aria-pressed", !Snd.on); };

// ───────────── Controles ─────────────
const jump = () => { if (S.mode === "play" && S.p.ground) { S.p.vy = -640; S.p.ground = false; Snd.blip(); } };
addEventListener("keydown", e => { if (S.mode !== "play") return; S.keys[e.key] = true; if (e.key === " " || e.key === "ArrowUp") { if (!e.repeat) jump(); e.preventDefault(); } });
addEventListener("keyup", e => S.keys[e.key] = false); addEventListener("blur", () => { S.keys = {}; S.ptr = null; });
cv.addEventListener("pointerdown", e => { Snd.start(); S.ptr = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; });
cv.addEventListener("pointermove", e => { if (S.ptr) { S.ptr.x = e.clientX; S.ptr.y = e.clientY; } });
addEventListener("pointercancel", () => S.ptr = null);
addEventListener("pointerup", () => {
  const q = S.ptr; S.ptr = null; if (!q || S.mode !== "play" || performance.now() - q.t > 240 || Math.hypot(q.x - q.x0, q.y - q.y0) > 14) return;
  const x = q.x / S.scale + S.cam, y = q.y / S.scale, P = S.puzzle, z = PZ[tema()];
  if (Math.abs(S.p.x - P.x) < 640 && P.tap(P.x + (x - P.x) / z, GROUND + (y - GROUND) / z)) return;
  const c = S.home && S.cats.find(c => Math.hypot(c.x - x, c.y - 24 - y) < 32); if (c) { c.happy = 2.2; Snd.purr(); if (CFG.gatos) hint(CFG.gatos[c.kind], 1600); for (let i = 0; i < 5; i++) S.parts.push({ x: c.x + (Math.random() - .5) * 20, y: c.y - 46, vx: (Math.random() - .5) * 20, vy: -34 - Math.random() * 26, life: 1.3, heart: 1, c: "#ff8fa3" }); return; }
  jump();
});
function burst(x, y, n, c = "#ffeeb8") { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 150; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .7 + Math.random() * .7, c }); } }

// ───────────── Simulación ─────────────
function follow(a, tx, dt, ease) { const dx = tx - a.x, v = clamp(dx * ease, -SPEED * 1.5, SPEED * 1.5); a.x += v * dt; const sp = Math.abs(v); if (sp > 8) a.dir = Math.sign(v); a.walk = lerp(a.walk, clamp(sp / SPEED, 0, 1), Math.min(1, dt * 10)); a.ph += dt * 11.6 * sp / SPEED; return sp; }
function update(dt) {
  S.t += dt; if (S.mode === "title" || !S.puzzle) return; const p = S.p, g = S.g; const V = SPEED * (S.moto ? 2 : 1); let dir = 0;
  if (S.mode === "play") { if (S.keys.ArrowRight || S.keys.d) dir = 1; else if (S.keys.ArrowLeft || S.keys.a) dir = -1; else if (S.ptr && performance.now() - S.ptr.t > 130) { const dx = S.ptr.x / S.scale + S.cam - p.x; if (Math.abs(dx) > 26) dir = Math.sign(dx); } }
  else if (S.auto && p.x < S.auto) dir = 1;
  S.v = lerp(S.v || 0, dir * V, Math.min(1, dt * (S.moto ? 4 : 11))); S.dist += Math.abs(S.v) * dt; if (dir) p.dir = dir; p.x += S.v * dt; if (S.mode === "play") p.x = clamp(p.x, 70, WORLD - 60); p.walk = lerp(p.walk, Math.abs(S.v) / V, Math.min(1, dt * 12)); p.ph += dt * 11.6 * Math.abs(S.v) / SPEED;
  if (!p.ground) { p.vy += 1720 * dt; p.y += p.vy * dt; if (p.y >= GROUND) { p.y = GROUND; p.ground = true; for (let i = 0; i < 6; i++) S.parts.push({ x: p.x, y: GROUND, vx: (Math.random() - .5) * 120, vy: -20 - Math.random() * 30, life: .4, c: "rgba(255,245,225,.7)" }); } }
  follow(g, p.x - p.dir * 54, dt, 15); if (Math.abs(p.x - g.x) < 70) g.dir = p.dir; g.y = lerp(g.y, p.y, Math.min(1, dt * 11)); if (GROUND - g.y < .6) g.y = GROUND;
  if (S.home) { if (!S.joined && p.x > 560) { S.joined = true; Snd.purr(); } // los gatos se unen al llegar a ellos
    S.cats.forEach((c, i) => { const sp = S.joined ? follow(c, g.x - p.dir * c.off, dt, 3.2 - i * .5) : 0; c.ph += dt * 6 * sp / SPEED; c.idle = sp < 14 ? c.idle + dt : 0; c.happy = Math.max(0, c.happy - dt); }); }
  S.cam = clamp(lerp(S.cam, p.x - S.W * (p.dir > 0 ? .4 : .6), Math.min(1, dt * 2.6)), 0, Math.max(0, WORLD - S.W));
  S.puzzle.update(dt, S.mode === "play" && Math.abs(p.x - S.puzzle.x) < 380);
  if (S.mode === "play" && !S.hinted && !S.puzzle.solved && Math.abs(p.x - S.puzzle.x) < 420) { S.hinted = true; hint(S.puzzle.hint, 7000); }
  for (const o of S.orbs) { o.ph += dt * 1.8; if (o.got || o.locked && !S.puzzle.solved) continue; o.a = Math.min(1, o.a + dt * 1.6); if (S.mode === "play" && Math.abs(o.x - p.x) < (S.moto ? 60 : 36) && Math.abs(o.y - (p.y - 88)) < 44) { o.got = true; S.found++; S.foundSet.add(S.chap + ":" + o.k); hud(); store(); burst(o.x, o.y, 34); openCard(o); } }
  for (const s of S.sprites) { const d = s.x - p.x; s.ph += dt; if (Math.abs(d) < 95 && s.y >= GROUND && S.mode === "play") { s.vy = -210 - Math.random() * 90; s.vx = (Math.sign(d) || 1) * (110 + Math.random() * 90); s.dir = Math.sign(s.vx); } if (s.y < GROUND || s.vy < 0) { s.vy += 190 * dt; s.y = Math.min(GROUND, s.y + s.vy * dt); s.x = clamp(s.x + s.vx * dt, 40, WORLD - 40); if (s.y >= GROUND) s.vy = s.vx = 0; } }
  S.gate.a = lerp(S.gate.a, S.gate.open ? 1 : 0, Math.min(1, dt * 2));
  const gx = S.gate.x - (S.chap === LAST ? 24 : 14);
  if (S.mode === "play" && p.x > gx) { if (!S.gate.open) { p.x = gx; S.v = 0; if (dir > 0) hint(S.puzzle.solved ? "Aún queda algún recuerdo por el camino" : "Antes hay que resolver el acertijo del camino", 2500); } else if (S.chap === LAST) showFinal(); else { S.mode = "exit"; S.auto = WORLD + 60; startChapter(S.chap + 1); } }
  S.parts = S.parts.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.heart ? 0 : 130) * dt; q.vx *= 1 - dt * 1.6; return (q.life -= dt) > 0; });
}

// ───────────── Dibujo ─────────────
function motes(id) { // luciérnagas, polen, vapor
  const kind = { madrid: ["#fff6da", 14, .35], moto: ["#ffce8a", 12, .35], granada: ["#fff2cc", 20, .5], legazpi: ["#ffe6b8", 16, .4], casa: ["#ffe2ac", 14, .3], estrellas: ["#ffe9a8", 26, .8] }[id], r = mk(3);
  for (let i = 0; i < kind[1]; i++) { const d = .4 + r() * .8, x = ((r() * 2000 - S.cam * d + Math.sin(S.t * .5 + i) * 34) % 2000 + 2000) % 2000 - 60, y = 110 + r() * 260 + Math.cos(S.t * .7 + i * 2) * 20, a = kind[2] * (.25 + .75 * Math.max(0, Math.sin(S.t * 1.5 + i * 2.1))); if (x > S.W + 20) { continue; } glow(ctx, x, y, 11 * d, kind[0], a); ctx.fillStyle = `rgba(255,255,238,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.3 * d, 0, 7); ctx.fill(); }
}
function orb(o) {
  if (o.got || o.locked && !S.puzzle.solved) return; const y = o.y + Math.sin(o.ph) * 6, x = o.x, p = 1 + Math.sin(o.ph * 1.7) * .06; ctx.save(); ctx.globalAlpha = o.a; glow(ctx, x, y, 74 * p, "#ffdf94", .75);
  ctx.translate(x, y); ctx.scale(p, p); ctx.fillStyle = "#fff8e2"; ctx.beginPath(); ctx.moveTo(0, 9); ctx.bezierCurveTo(-15, -2, -8, -13, 0, -5.5); ctx.bezierCurveTo(8, -13, 15, -2, 0, 9); ctx.fill();
  ctx.strokeStyle = "rgba(255,240,200,.55)"; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 0, 23, 8, .35 + Math.sin(S.t * .6) * .4, 0, 7); ctx.stroke(); ctx.fillStyle = "#fff"; const a = S.t * 1.8 + o.k; ctx.beginPath(); ctx.arc(Math.cos(a) * 23, Math.sin(a) * 8, 1.8, 0, 7); ctx.fill(); ctx.restore();
}
function pigeon(s) {
  const fly = s.y < GROUND, body = ["#8f97a8", "#a9adb8", "#767f94"][s.tone], peck = !fly && Math.sin(s.ph * 1.3 + s.tone) > .55 ? 1 : 0, F = Art.fill; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.dir * 1.15, 1.15);
  if (!fly) Art.line(ctx, "#e08a78", 1.2, c => { c.moveTo(-1, -4); c.lineTo(-1, 0); c.moveTo(2, -4); c.lineTo(2, 0); }); F(ctx, body, c => { c.moveTo(-14, -6); c.quadraticCurveTo(-4, -15, 6, -11); c.quadraticCurveTo(8, -3, -2, -3); });
  ctx.save(); ctx.translate(5, -10); ctx.rotate(peck * 1.2); F(ctx, "#5f8a86", c => c.ellipse(2, -3, 3, 5, .3, 0, 7)); F(ctx, body, c => c.arc(4, -8, 3.4, 0, 7)); F(ctx, "#e0a058", c => { c.moveTo(7, -8.6); c.lineTo(10.4, -7.4); c.lineTo(7, -6.8); }); F(ctx, "#2a2030", c => c.arc(5, -8.6, .8, 0, 7)); ctx.restore();
  const w = fly ? Math.sin(s.ph * 26) : 0; F(ctx, Art.mix(body, "#3a3a50", .4), c => { if (fly) { c.moveTo(-5, -11); c.quadraticCurveTo(-8, -14 - w * 14, -14, -13 - w * 20); c.quadraticCurveTo(0, -12 - w * 14, 4, -10); } else c.ellipse(-3, -8, 7.4, 3.4, -.2, 0, 7); }); ctx.restore();
}
function gate() {
  const x = S.gate.x, a = S.gate.a, { rect, fill, vgrad } = Art;
  if (S.chap === LAST) { // el sofá de casa
    const l = x - 176; rect(ctx, "#4d3a3c", l, GROUND - 168, 4, 168, 1); rect(ctx, "#4d3a3c", l - 16, GROUND - 4, 36, 5, 2); if (a > .02) glow(ctx, l + 2, GROUND - 170, 170, "#ffc873", .65 * a); fill(ctx, vgrad(ctx, GROUND - 200, GROUND - 158, Art.mix("#cdb59a", "#fff0c4", a), Art.mix("#b89a80", "#ffc873", a)), c => { c.moveTo(l - 14, GROUND - 200); c.lineTo(l + 18, GROUND - 200); c.lineTo(l + 28, GROUND - 158); c.lineTo(l - 24, GROUND - 158); });
    Art.sofa(ctx, x - 138, GROUND + 2); return;
  }
  if (a > .01) glow(ctx, x + 10, GROUND - 78, 190, "#ffe3a0", .7 * a); const st = vgrad(ctx, GROUND - 170, GROUND, "#c9a27a", "#7a5a58");
  if (a > .01) fill(ctx, vgrad(ctx, GROUND - 150, GROUND, `rgba(255,252,232,${a})`, `rgba(255,214,140,${a * .8})`), c => { c.moveTo(x - 34, GROUND); c.lineTo(x - 34, GROUND - 106); c.arc(x + 10, GROUND - 106, 44, Math.PI, 0); c.lineTo(x + 54, GROUND); });
  ctx.fillStyle = st; ctx.beginPath(); ctx.moveTo(x - 48, GROUND); ctx.lineTo(x - 48, GROUND - 106); ctx.arc(x + 10, GROUND - 106, 58, Math.PI, 0); ctx.lineTo(x + 68, GROUND); ctx.lineTo(x + 54, GROUND); ctx.lineTo(x + 54, GROUND - 106); ctx.arc(x + 10, GROUND - 106, 44, 0, Math.PI, true); ctx.lineTo(x - 34, GROUND); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "rgba(60,36,48,.35)"; ctx.lineWidth = 1.2; ctx.beginPath(); for (let i = 1; i < 9; i++) { const n = Math.PI + i * Math.PI / 9; ctx.moveTo(x + 10 + Math.cos(n) * 44, GROUND - 106 + Math.sin(n) * 44); ctx.lineTo(x + 10 + Math.cos(n) * 58, GROUND - 106 + Math.sin(n) * 58); } for (let y = 22; y < 106; y += 21) { ctx.moveTo(x - 48, GROUND - y); ctx.lineTo(x - 34, GROUND - y); ctx.moveTo(x + 54, GROUND - y); ctx.lineTo(x + 68, GROUND - y); } ctx.stroke(); rect(ctx, st, x - 56, GROUND - 7, 30, 7, 2); rect(ctx, st, x + 46, GROUND - 7, 30, 7, 2);
}
/** Dibuja al reparto en su propio lienzo para bañarlo con la luz de la escena. */
function cast(draw) {
  const k = S.k, [col, a] = Art.scene.tint; actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = "source-over"; actx.clearRect(0, 0, acv.width, acv.height); actx.setTransform(k, 0, 0, k, -S.cam * k, 0); draw(actx);
  actx.setTransform(k, 0, 0, k, 0, 0); actx.globalCompositeOperation = "source-atop"; actx.fillStyle = Art.vgrad(actx, 60, GROUND + 6, Art.rgba(col, a * .5), Art.rgba(col, a * 1.7)); actx.fillRect(0, 0, S.W, H); ctx.drawImage(acv, S.cam, 0, S.W, H);
}
const shadow = (x, y, w) => { const f = 1 - clamp((GROUND - y) / 180, 0, .7); ctx.fillStyle = `rgba(24,14,40,${.26 * f})`; ctx.beginPath(); ctx.ellipse(x, GROUND + 5, w * f, 5 * f, 0, 0, 7); ctx.fill(); };
function render() {
  ctx.setTransform(S.k, 0, 0, S.k, 0, 0); if (!Art.sky) return; if (S.mode === "title" || !S.puzzle) return title();
  const id = tema(), p = S.p, g = S.g, z = PZ[id], P = S.puzzle; if (Art.id !== id) return; Art.back(ctx, S.cam, S.W, S.t); Art.blit(ctx, Art.ground, S.cam, S.W); motes(id);
  ctx.save(); ctx.translate(-S.cam, 0);
  gate(); if (Math.abs(P.x - S.cam - S.W / 2) < S.W / 2 + 420) { ctx.save(); ctx.translate(P.x, GROUND); ctx.scale(z, z); ctx.translate(-P.x, -GROUND); P.draw(ctx, S.t); ctx.restore(); }
  S.sprites.forEach(s => { shadow(s.x, s.y, 10); pigeon(s); }); if (S.home) S.cats.forEach(c => shadow(c.x, c.y, 24)); if (S.moto) shadow(p.x, p.y, 66); else { shadow(g.x, g.y, 26); shadow(p.x, p.y, 28); }
  const dx = p.x - g.x, hold = p.dir === g.dir && dx * p.dir > 34 && dx * p.dir < 80, hand = hold ? { x: (p.x + g.x) / 2 + p.dir * 3, y: (p.y + g.y) / 2 - 47 + Math.sin(p.ph * 2) * 1.4 * p.walk } : null, base = { outfit: id, t: S.t };
  if (S.moto) { const q = p.x + p.dir * 42, y = p.y - 58, f = ctx.createLinearGradient(q, 0, q + p.dir * 230, 0); f.addColorStop(0, "rgba(255,240,190,.5)"); f.addColorStop(1, "rgba(255,240,190,0)"); ctx.fillStyle = f; ctx.beginPath(); ctx.moveTo(q, y - 4); ctx.lineTo(q + p.dir * 230, y - 22); ctx.lineTo(q + p.dir * 230, GROUND + 14); ctx.lineTo(q, y + 5); ctx.fill(); }
  cast(c => { if (S.moto) return People.moto(c, { ...base, x: p.x, y: p.y + 4, dir: p.dir, walk: p.walk, dist: S.dist, air: !p.ground }); if (S.home) S.cats.forEach(k => People.cat(c, k.kind, { ...k, t: S.t, sit: k.idle > .7, happy: k.happy > 0 })); People.person(c, "ella", { ...base, x: g.x, y: g.y, dir: g.dir, ph: g.ph, walk: g.walk, air: GROUND - g.y > 6, hand, hold: "near" }); People.person(c, "el", { ...base, x: p.x, y: p.y, dir: p.dir, ph: p.ph, walk: p.walk, air: !p.ground, hand, hold: "far" }); });
  S.orbs.forEach(orb);
  for (const q of S.parts) { ctx.globalAlpha = clamp(q.life * 1.6, 0, 1); ctx.fillStyle = q.c; ctx.beginPath(); if (q.heart) { const { x, y } = q; ctx.moveTo(x, y + 5); ctx.bezierCurveTo(x - 9, y - 1, x - 5, y - 8, x, y - 3); ctx.bezierCurveTo(x + 5, y - 8, x + 9, y - 1, x, y + 5); } else ctx.arc(q.x, q.y, 1.9, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
  Art.front(ctx, S.cam, S.W); vignette();
}
function vignette() { const v = ctx.createRadialGradient(S.W / 2, H * .5, H * .5, S.W / 2, H * .5, Math.max(S.W, H) * .72); v.addColorStop(0, "rgba(16,8,32,0)"); v.addColorStop(1, "rgba(16,8,32,.42)"); ctx.fillStyle = v; ctx.fillRect(0, 0, S.W, H); }
function title() {
  if (Art.id !== "estrellas") return; const wideS = S.W > 700, x = wideS ? S.W * .73 : S.W * .5, s = 1.75, y = GROUND + 42; S.cam = 0; Art.back(ctx, 0, S.W, S.t); Art.blit(ctx, Art.ground, 0, S.W); motes("estrellas"); S.cam = 0;
  ctx.fillStyle = "rgba(14,8,34,.34)"; ctx.beginPath(); ctx.ellipse(x, y + 5, 150, 9, 0, 0, 7); ctx.fill(); const h = { x: x, y: y - 88 }, b = { outfit: "estrellas", t: S.t, ph: 0, walk: 0, y, s };
  cast(c => { People.person(c, "ella", { ...b, x: x + 38, dir: -1, hand: h, hold: "near" }); People.person(c, "el", { ...b, x: x - 38, dir: 1, hand: h, hold: "near" }); People.cat(c, "naranja", { x: x - 128, y: y + 5, dir: 1, sit: true, t: S.t, s: 1.6 }); People.cat(c, "negro", { x: x + 124, y: y + 5, dir: -1, sit: true, t: S.t, s: 1.6 }); });
  vignette();
}

// ───────────── Arranque ─────────────
$("tTitle").textContent = CFG.titulo; $("tSub").textContent = CFG.subtitulo; if (save.found.length || save.chap) show("btnContinue");
const q = new URLSearchParams(location.search);
if (q.has("cap")) { const n = clamp(+q.get("cap"), 0, LAST); S.foundSet.clear(); hide("title"); S.mode = "play"; buildChapter(n); show("hud"); show("mute"); S.p.x = +(q.get("x") || 190); S.g.x = S.p.x - 56; S.cam = clamp(S.p.x - S.W * .4, 0, WORLD - S.W); }
rebake(); if (document.fonts) Promise.all([document.fonts.load('14px "Young Serif"'), document.fonts.load("800 10px Nunito")]).then(() => { baked = ""; rebake(); }).catch(() => {});
window.__nv = S; let last = performance.now(), failed = "";
(function loop(now) { const dt = clamp((now - last) / 1000, 0, .05); last = now; try { update(dt); render(); } catch (e) { if (failed !== e.message) console.error(failed = e.message, e.stack); } requestAnimationFrame(loop); })(last);
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});
})();
