(() => {
"use strict";
const CFG = Object.assign(window.CONFIG, window.HISTORIA), $ = id => document.getElementById(id);
const cv = $("c"), cv2 = $("c2"), st = $("stage"), atras = cv.getContext("2d"), delante = cv2.getContext("2d");
let ctx = atras; const acv = document.createElement("canvas"), actx = acv.getContext("2d");
const { G: GROUND, mk, glow } = Art, { VH: H, YO, SC, img } = Pintura; let WORLD = 3750;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, wait = ms => new Promise(r => setTimeout(r, ms));
const LAST = CFG.capitulos.length - 1, SPEED = 185;
/** Dónde está cada recuerdo y qué juego lo guarda. Las calles miden 6400; la casa, 2500. */
const SITIO = { madrid: [1330, 3240, 5330], tribunal: [1500, 3030, 4870, 5830], moto: [1640, 3503, 4662, 5600], prosperidad: [1450, 3560, 5350], granada: [1330, 3720, 5250], legazpi: [1120, 2850, 4710, 5480], dolomitas: [1000, 2720, 4440], boda: [1060, 2960, 5250], casa: [860, 1310, 1720] };
const RETO = { madrid: ["", "", "metro"], tribunal: ["", "brindis", "cena", "beso"], moto: ["", "", "", "moto"], prosperidad: ["", "churros", ""], granada: ["", "", "flamenco"], legazpi: ["", "", "torre", ""], dolomitas: ["", "", "curvas"], boda: ["", "baile", ""], casa: ["", "", "gatos"] };

// ───────────── Canciones propias (opcionales) ─────────────
/** CFG.musica = { capitulos: { madrid: "canciones/a.mp3" }, final: "…", vol: { "canciones/a.mp3": .3 }, sube: { "canciones/a.mp3": 34.7 } }
    Una canción en memoria cada vez, a 32 kHz para que ocupe la mitad. Cada una sigue por donde se quedó. */
const Cancion = {
  M: CFG.musica || null, crudo: {}, pos: {}, url: "", son: null, falla: {}, tapada: 0, juego: "", salto: 0,
  todas() { return this.M ? [...new Set([...Object.values(this.M.capitulos || {}), this.M.final].filter(Boolean))] : []; },
  toca(tema) { return this.M && (this.M.capitulos || {})[tema]; },
  baja(u) { return this.crudo[u] || (this.crudo[u] = fetch(u).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).catch(e => { delete this.crudo[u]; throw e; })); },
  async abre(u) { const ac = Snd.ac, b = await this.baja(u); delete this.crudo[u]; const O = window.OfflineAudioContext || window.webkitOfflineAudioContext; let d = ac; try { d = new O(2, 1, 32000); } catch (e) {} return new Promise((ok, mal) => { const p = d.decodeAudioData(b, ok, mal); if (p && p.catch) p.catch(mal); }); },
  /** Dónde va la canción ahora mismo. */
  va(s) { return (s.desde + Snd.ac.currentTime - s.t0) % s.buf.duration; },
  suena(buf, u, desde, entra) { const ac = Snd.ac, n = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = buf; n.loop = true; f.type = "lowpass"; f.frequency.value = this.corte(); f.Q.value = .4; g.gain.value = 0; n.connect(f); f.connect(g); g.connect(Snd.out); n.start(0, desde); this.son = { n, f, g, u, buf, desde, t0: ac.currentTime, entra }; },
  calla(s, tau) { const t = Snd.ac.currentTime; this.pos[s.u] = this.va(s); s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, tau); s.n.stop(t + tau * 5); s.n.onended = () => { s.n.disconnect(); s.f.disconnect(); s.g.disconnect(); s.buf = null; }; },
  corte() { return this.juego === "beso" ? 520 : 15500; },
  nivel(u) { const v = ((this.M.vol || {})[u] || .3) / .6, j = this.juego, k = Snd.ac.currentTime < this.tapada ? 0 : !j || j === "moto" || j === "curvas" ? 1 : j === "flamenco" || j === "baile" ? 0 : j === "beso" ? .8 : .55; return v * k; },
  /** Se llama cada poco: pone la canción que toca y ajusta el volumen. Devuelve true si hay canción. */
  pulso(u) {
    if (!u || this.falla[u]) { if (this.son) { this.calla(this.son, .3); this.son = null; } this.url = ""; return false; }
    if (u !== this.url) { this.url = u; if (this.son) { this.calla(this.son, .35); this.son = null; } this.abre(u).then(b => { if (this.url === u) this.suena(b, u, (this.pos[u] || 0) % b.duration, .7); }).catch(() => { this.falla[u] = 1; }); }
    const s = this.son; if (s) { const t = Snd.ac.currentTime; s.g.gain.setTargetAtTime(this.nivel(s.u), t, t - s.t0 < 2 ? s.entra : .3); s.f.frequency.setTargetAtTime(this.corte(), t, .25); } return true;
  },
  /** Salta a la parte en que la canción rompe. */
  rompe(en) { this.juego = ""; const s = this.son, a = s && (en !== undefined ? en : (this.M.sube || {})[s.u]); if (a === undefined || !s) return; const { buf, u } = s; this.calla(s, .1); this.suena(buf, u, a, .04); this.son.salta = 1; }
};

// ───────────── Sonido: caja de música generada ─────────────
const Snd = {
  ac: null, on: true, step: 0, next: 0,
  start() {
    if (this.ac) { if (this.ac.state !== "running" && !document.hidden) this.ac.resume().catch(() => {}); return; }
    try { if (Cancion.M && navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {} // con canciones, que suene aunque el móvil esté en silencio
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ac = this.ac = new AC(), m = this.out = ac.createGain(); m.gain.value = this.on ? .6 : 0; m.connect(ac.destination);
    const d = ac.createDelay(1), fb = ac.createGain(), wet = ac.createGain(); d.delayTime.value = .42; fb.gain.value = .36; wet.gain.value = .3; this.fx = ac.createGain(); this.fx.connect(m); this.fx.connect(d); d.connect(fb); fb.connect(d); d.connect(wet); wet.connect(m);
    this.next = ac.currentTime + .2; setInterval(() => this.tick(), 120);
  },
  note(f, t, v, len, type = "triangle") { const ac = this.ac, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0005, t + len); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + len + .05); },
  tick() { // arpegio de 8 pasos por acorde: I – vi – IV – V con una melodía pentatónica
    if (!this.on || document.hidden) { this.next = this.ac.currentTime + .1; return; }
    if (Cancion.M && Cancion.pulso(S.mode === "title" ? "" : S.mode === "final" || S.mode === "concierto" ? Cancion.M.final || Cancion.toca(tema()) : Cancion.toca(tema()))) { this.next = this.ac.currentTime + .1; return; }
    const root = ({ madrid: 261.6, moto: 220, granada: 246.9, legazpi: 196, dolomitas: 293.7, casa: 233.1, tribunal: 220, prosperidad: 277.2, boda: 261.6 })[tema()] || 261.6, hz = n => root * 2 ** (n / 12), CH = [[0, 4, 7, 12], [-3, 0, 4, 9], [-7, -3, 0, 5], [-5, -1, 2, 7]], MEL = [12, null, 16, 14, null, 12, 9, null, 7, null, 9, 12, null, 14, null, null, 16, null, 19, 16, null, 14, 12, null, 14, null, 12, 9, null, 7, null, null];
    while (this.next < this.ac.currentTime + .4) { const i = this.step, ch = CH[(i >> 3) % 4]; this.note(hz(ch[[0, 2, 1, 3, 2, 1, 3, 2][i % 8]]), this.next, .05, 1.1); if (i % 8 === 0) this.note(hz(ch[0] - 12), this.next, .085, 2.8, "sine"); const n = MEL[i % 32]; if (n !== null && (i >> 5) % 2) this.note(hz(n), this.next, .055, 1.6, "sine"); this.step++; this.next += .31; }
  },
  chime(n = 0) { if (!this.ac || !this.on) return; const sc = [523.3, 587.3, 659.3, 784, 880, 1046.5], t = this.ac.currentTime; [0, 2, 4].forEach((k, i) => this.note(sc[(n + k) % 6] * (n + k > 5 ? 2 : 1), t + i * .08, .12, 1.3)); },
  blip() { if (this.ac && this.on) this.note(520, this.ac.currentTime, .06, .16, "sine"); },
  pick(n) { if (this.ac && this.on) this.note([523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5][n % 8], this.ac.currentTime, .075, .5); },
  crunch(n) { if (!this.ac || !this.on) return; const ac = this.ac, t = ac.currentTime, b = ac.createBuffer(1, ac.sampleRate * .09, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2 * (Math.random() > .55 ? 1 : .2); const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 2100 + n % 10 * 90; g.gain.value = .5; s.connect(f); f.connect(g); g.connect(this.out); s.start(t); },
  burn() { if (!this.ac || !this.on) return; const t = this.ac.currentTime; [392, 330, 262].forEach((f, i) => this.note(f, t + i * .09, .09, .3, "sawtooth")); },
  palma(d, v) { if (!this.ac || !this.on) return; const ac = this.ac, t = ac.currentTime + d, b = this.pb || (this.pb = (() => { const b = ac.createBuffer(1, ac.sampleRate * .07, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 5; return b; })()), s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; f.type = "bandpass"; f.frequency.value = 1500; f.Q.value = .8; g.gain.value = v * .5; s.connect(f); f.connect(g); g.connect(this.out); s.start(t); },
  purr() { if (!this.ac || !this.on) return; const ac = this.ac, t = ac.currentTime, o = ac.createOscillator(), g = ac.createGain(); o.type = "triangle"; o.frequency.setValueAtTime(620, t); o.frequency.linearRampToValueAtTime(880, t + .12); o.frequency.exponentialRampToValueAtTime(480, t + .42); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.09, t + .06); g.gain.exponentialRampToValueAtTime(.001, t + .46); o.connect(g); g.connect(this.fx); o.start(t); o.stop(t + .5); },
  baja(b) { if (this.out) this.out.gain.value = b ? 0 : this.on ? .6 : 0; },
  toggle() { this.on = !this.on; if (this.out) this.out.gain.value = this.on ? .6 : 0; }
};

// ───────────── Estado ─────────────
let save = { chap: 0, found: [] }; try { save = JSON.parse(localStorage.getItem("nv-save")) || save; } catch (e) {}
/** Si los capítulos han cambiado desde la última partida, la historia empieza de nuevo. Los récords se conservan. */
const ORDEN = CFG.capitulos.map(c => c.tema); if ((save.orden || []).join() !== ORDEN.join()) save = { chap: 0, found: [], hearts: [], tacos: save.tacos, retos: save.retos };
save.max = Math.max(save.max || 0, save.chap || 0);
const S = {
  mode: "title", chap: 0, t: 0, cam: 0, W: 800, scale: 1, k: 1, keys: {}, ptr: null, auto: 0, fade: 0,
  p: { x: 140, y: GROUND, vy: 0, dir: 1, ph: 0, walk: 0, ground: true }, g: { x: 80, y: GROUND, dir: 1, ph: 1, walk: 0 },
  cats: [], hearts: [], max: save.max, fin: !!save.fin, tacos: save.tacos || 0, hset: new Set(save.hearts || []),
  orbs: [], retos: save.retos || {}, sprites: [], parts: [], found: 0, foundSet: new Set(save.found), gate: { x: WORLD - 170, open: false, a: 0 }
};
const store = () => { try { localStorage.setItem("nv-save", JSON.stringify({ orden: ORDEN, chap: S.chap, max: S.max, fin: S.fin, tacos: S.tacos, retos: S.retos, found: [...S.foundSet], hearts: [...S.hset] })); } catch (e) {} };
const tema = () => S.mode === "title" ? "estrellas" : CFG.capitulos[S.chap].tema;

/** Un visor puede enmarcar el juego (caja) o ponerle su barra encima sin avisar de los márgenes (bajo). */
function encaje() {
  const r = document.documentElement, movil = matchMedia("(pointer:coarse)").matches && innerWidth > innerHeight, corto = Math.min(screen.width, screen.height), marco = self !== top; r.classList.remove("caja", "entera"); r.removeAttribute("style");
  // Abierto desde el icono, iOS descuenta la barra de estado del alto aunque no se vea, y queda una franja abajo: manda la pantalla de verdad.
  if (navigator.standalone && !marco) { const alto = innerWidth > innerHeight ? corto : Math.max(screen.width, screen.height), falta = alto - innerHeight; if (Math.abs(falta) < 90) { r.classList.add("entera"); r.style.setProperty("--alto", alto + "px"); } }
  if (!movil || !marco) return;
  if (corto - innerHeight > 30) return r.classList.add("caja"); if (parseFloat(getComputedStyle(document.body).paddingTop) < 30) { r.style.setProperty("--st", "74px"); r.style.setProperty("--sl", "47px"); r.style.setProperty("--sr", "47px"); }
}
function resize() {
  encaje(); const w = S.pw = st.clientWidth || innerWidth, h = S.ph = st.clientHeight || innerHeight; S.scale = h / H; S.W = w / S.scale; nitidez(); Escena.talla(S.scale, S.W);
}
/** Resolución de los lienzos: baja sola si el móvil no llega a tiempo. */
function nitidez() {
  S.q = Math.min(S.q || 2, devicePixelRatio || 1, 2); S.k = S.scale * S.q; if (window.Calle) Calle.q = Math.min(S.q, 1.6); for (const c of [cv, cv2]) { c.width = Math.round(S.pw * S.q); c.height = Math.round(S.ph * S.q); }
}
addEventListener("resize", resize); resize();
if (navigator.standalone) { for (const e of ["orientationchange", "pageshow"]) addEventListener(e, () => [120, 450, 1000].forEach(t => setTimeout(resize, t))); addEventListener("scroll", () => { if (scrollY) scrollTo(0, 0); }); }

function buildChapter(i) {
  S.chap = i; S.max = Math.max(S.max, i); const casa = CFG.capitulos[i].tema === "casa" && CFG.casa; WORLD = casa ? casa.largo : SC[CFG.capitulos[i].tema].world; S.gate.x = WORLD - 170;  const ch = CFG.capitulos[i], r = mk(97 + i * 31), n = ch.recuerdos.length;
  const sit = casa ? casa.sitios : SITIO[ch.tema], ult = Math.max(...RETO[ch.tema].map((q, k) => q ? k : -1));
  S.orbs = ch.recuerdos.map((m, k) => { const juego = m.juego || (sit.length === n ? RETO[ch.tema][k] : k === n - 1 ? RETO[ch.tema][ult] : "") || "", x = sit.length === n ? sit[k] : lerp(ch.tema === "casa" ? 600 : 1000, sit[sit.length - 1], k / Math.max(1, n - 1)); return { m, k, juego: juego === "tacos" && !m.rotulo ? "" : juego, x, y: GROUND - (juego ? 118 : 105), ph: r() * 6, a: 0, got: S.foundSet.has(i + ":" + k) }; });
  S.found = S.orbs.filter(o => o.got).length; S.gate.open = S.fin || S.found === n; heartsFor(i, r); S.gate.a = 0; S.parts = []; S.sprites = []; S.moto = ch.tema === "moto"; S.home = ch.tema === "casa"; S.dist = 0; S.run = 0; S.flip = 1; S.squash = 0;
  S.angel = null; S.cats = S.home ? [{ kind: "rubio", old: "naranja", spots: [...(CFG.casa ? CFG.casa.cajas[0] : [560, 1010]), WORLD - 288] }, { kind: "lola", old: "negro", spots: [...(CFG.casa ? CFG.casa.cajas[1] : [700, 1160]), WORLD - 214] }].map((c, k) => ({ ...c, k, at: S.gate.open ? 2 : 0, up: 0, happy: 0, wait: 0, x: S.gate.open ? -110 - k * 74 : c.spots[0], y: GROUND, dir: 1, v: 0, ph: k * .4, sube: 0 })) : [];
  if (["madrid", "prosperidad", "legazpi"].includes(ch.tema)) for (let k = 0; k < 18; k++) S.sprites.push({ x: 380 + r() * (WORLD - 760), y: GROUND, vx: 0, vy: 0, ph: r() * 6, dir: r() > .5 ? 1 : -1, tone: k % 3 });
  Escena.monta(ch.tema, ch); if (S.justo && Calle.alivia) setTimeout(Calle.alivia, 900); if (F3()) { Figuras.luz(...SC[ch.tema].tint); Figuras.viste(ch.tema === "dolomitas" ? "monte" : ch.tema === "boda" ? "boda" : ""); } Lugares.build(ch.tema, ch, LG); S.zona = null; S.bail = 0;
  Object.assign(S.p, { x: -30, y: GROUND, vy: 0, dir: 1, walk: 0, ground: true }); S.g.x = -88; S.cam = 0;
  $("hudChap").textContent = ch.titulo; hud(); store();
}
function hud() { $("hudCount").innerHTML = S.orbs.map(o => `<i class="${o.got ? "on" : ""}"></i>`).join(""); $("hudCount").setAttribute("aria-label", S.found + " de " + S.orbs.length + " recuerdos"); $("hudHearts").textContent = "♥ " + S.hset.size; $("hudSitios").textContent = Lugares.hechos + "/" + Lugares.total; $("hudSitios").setAttribute("aria-label", Lugares.hechos + " de " + Lugares.total + " sitios descubiertos"); }
/** Lo que los escenarios pueden hacer en el juego. */
const LG = { casa: CFG.casa,
  nota: (f, d, v, len, tipo) => { if (Snd.ac && Snd.on) Snd.note(f, Snd.ac.currentTime + d + .02, v, len, tipo); }, di: s => hint(s, 3800), chispa: (x, y, c) => burst(x, y, 1, c), confeti: (x, y) => S.parts.push({ x, y, vx: (Math.random() - .5) * 90, vy: Math.random() * 30, life: 2 + Math.random(), c: ["#ffd65c", "#ff7a6e", "#8fd0ff", "#9ff0b0"][Math.random() * 4 | 0] }),
  palomas: () => S.sprites.forEach(s => { s.vy = -220 - Math.random() * 120; s.vx = (Math.random() - .5) * 300; s.dir = Math.sign(s.vx) || 1; }), mapa: () => openMap(), baila: t => { S.bail = t; }, calla: t => { if (Snd.ac) Cancion.tapada = Snd.next = Snd.ac.currentTime + t; },
  mirador: it => { S.mode = "mirador"; S.keys = {}; S.v = 0; document.body.classList.add("mini"); hide("hud"); Lugares.mirador.abre(it); show("mirOut"); hint("Mueve el telescopio y busca el corazón", 5000); },
  visto: id => S.foundSet.has("s" + S.chap + ":" + id), hallazgo: (it, x, y) => { S.foundSet.add("s" + S.chap + ":" + it.id); for (let i = 0; i < 5; i++) { S.hset.add("s" + S.chap + ":" + it.id + i); S.parts.push({ x: x + (Math.random() - .5) * 60, y, vx: (Math.random() - .5) * 60, vy: -40 - Math.random() * 40, life: 1.6, heart: 1, c: "#ff7a6e" }); } hud(); store(); if (Lugares.hechos === Lugares.total) setTimeout(() => hint("¡Habéis descubierto todo lo que hay aquí!", 4500), 3900); }
};
$("mirOut").onclick = () => { hide("mirOut"); document.body.classList.remove("mini"); show("hud"); S.mode = "play"; S.keys = {}; };
/** Cartel de dónde estáis: cambia al pasar de un sitio a otro. */
function zona(x) { const z = CFG.capitulos[S.chap].lugares; if (!z) return; let k = z[0]; for (const q of z) if (x >= q[0]) k = q; if (S.zona === k) return; S.zona = k; const calla = S.calla; S.calla = false; $("hudPlace").textContent = k[1]; $("placaT").textContent = k[1]; $("placaS").textContent = k[2]; if (S.mode === "play" && !calla && Voz.libre) { $("placa").classList.add("on"); clearTimeout(zona.t); zona.t = setTimeout(() => $("placa").classList.remove("on"), 3200); } }
/** Corazones por el camino: dibujan arcos que piden un salto. */
function heartsFor(i, r) {
  S.hearts = []; const J = S.orbs.filter(o => o.juego).map(o => o.x); let n = 0; for (let x = 330; x < WORLD - 420; x += S.moto ? 430 : 330) { if (J.some(q => Math.abs(x + 80 - q) < 190)) continue; const kind = n++ % 3, m = kind === 2 ? 4 : 5; for (let j = 0; j < m; j++) { const u = j / (m - 1), y = kind === 0 ? 96 + Math.sin(u * Math.PI) * 98 : kind === 1 ? 62 : 92 + u * 82, id = i + ":" + S.hearts.length; S.hearts.push({ id, x: x + j * (S.moto ? 46 : 34), y: GROUND - y, got: S.hset.has(id), pop: 0 }); } }
}

// ───────────── Pantallas ─────────────
const show = id => $(id).classList.remove("hidden"), hide = id => $(id).classList.add("hidden");
const fade = on => { $("fade").classList.toggle("on", on); return wait(750); };
function hint(t, ms = 4000) { const h = $("hint"); h.textContent = t; h.classList.add("on"); clearTimeout(hint.t); hint.t = setTimeout(() => h.classList.remove("on"), ms); }
/** Conversación previa a un capítulo (capitulo.chat), mensaje a mensaje. */
async function playChat(ch) {
  const log = $("chatLog"), foot = $("chatOk").parentNode, c = $("chatPic").getContext("2d"); log.innerHTML = ""; foot.classList.remove("on");
  $("chatName").textContent = ch.nombre; $("chatApp").textContent = ch.app; $("chatNote").textContent = ch.nota;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 132, 132); c.setTransform(2.5, 0, 0, 2.5, 66, 330); if (ch.foto) { const f = new Image(); f.onload = () => { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f, 0, 0, 132, 132); }; f.src = ch.foto; } else if (img.retrato) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(img.retrato, 760, 190, 400, 400, 0, 0, 132, 132); } else People.person(c, "ella", { x: -3, y: 0, dir: 1, ph: 0, walk: 0, t: 1, outfit: "madrid" });
  show("chat"); await fade(false); await wait(500);
  for (const [who, text] of ch.mensajes) {
    const m = document.createElement("div"); m.className = "msg typing " + who; m.innerHTML = "<i></i><i></i><i></i>"; log.append(m); await wait(1300);
    m.remove(); const b = document.createElement("div"); b.className = "msg " + who; b.textContent = text; log.append(b); log.scrollTop = 1e4; Snd.chime(who === "ella" ? 3 : 1); await wait(1100);
  }
  foot.classList.add("on"); $("chatOk").focus({ preventScroll: true }); await new Promise(r => $("chatOk").onclick = r); await fade(true); hide("chat");
}
/** Espera al escenario con la pantalla en negro. Si no llega, se sigue con la pintura de siempre. */
async function trae(id) { if (!window.Calle || !Calle.ok) return; const p = Calle.carga(id).catch(() => {}), av = setTimeout(() => document.body.classList.add("carga"), 500); await Promise.race([p, wait(15000)]); clearTimeout(av); document.body.classList.remove("carga"); }
const adelanta = i => { const c = CFG.capitulos[i]; if (c && window.Calle && Calle.ok) Calle.carga(c.tema).catch(() => {}); };
async function startChapter(i, from) {
  const seen = S.fin || i < S.max && S.revisit; S.mode = "intro"; S.auto = 0; Voz.calla(); await fade(true); hide("map"); hide("title"); hide("final"); hide("hud"); if (CFG.capitulos[i].chat && CFG.capitulos[i].chat.tras === undefined && !seen) await playChat(CFG.capitulos[i].chat); await trae(CFG.capitulos[i].tema); document.body.classList.add("cine");
  buildChapter(i); const ch = CFG.capitulos[i]; $("cNum").textContent = "Capítulo " + (i + 1) + (ch.lugares ? ". " + ch.lugares[0][1] + ", " + ch.lugares[0][2] : ""); $("cTitle").textContent = ch.titulo; $("cSub").textContent = ch.subtitulo;
  if (from === "right") { S.p.x = WORLD + 30; S.p.dir = S.flip = -1; S.cam = Math.max(0, WORLD - S.W); }
  show("hud"); show("mute"); show("mapBtn"); show("chapter"); S.auto = from === "right" ? WORLD - 330 : 190; await fade(false); await wait(seen ? 1100 : 2300);
  $("chapter").classList.add("out"); await wait(500); hide("chapter"); $("chapter").classList.remove("out"); document.body.classList.remove("cine"); S.auto = 0; S.mode = "play"; S.zona = null; S.calla = true;
  setTimeout(() => adelanta(i + 1), 2500); S.revisit = false; hint(S.fin ? "Podéis ir a donde queráis" : espera() ? "Habéis quedado aquí. Ve a buscarla" : i ? "Encontrad los recuerdos de este lugar" : S.tactil ? "Muévete con las flechas y salta con la flecha de arriba" : "Flechas para caminar, espacio para saltar", 5000);
}
/** La voz que cuenta la historia mientras se camina: frases cortas, una detrás de otra. Tocarla pasa a la siguiente. */
const Voz = {
  q: [], t: 0, ya: null,
  di(frases, fin) { (frases || []).forEach(s => this.q.push({ s })); if (fin) this.q.push({ fin }); },
  get libre() { return !this.q.length && !this.ya; },
  calla() { this.q = []; this.ya = null; this.t = 0; $("voz").classList.remove("on"); },
  update(dt) {
    if (this.ya && (this.t -= dt) > .3) return; if (this.ya) { $("voz").classList.remove("on"); if (this.t > 0) return; this.ya = null; }
    const n = this.q.shift(); if (!n) return; if (n.fin) return n.fin(); this.ya = n; this.t = 2.6 + n.s.length * .075; $("placa").classList.remove("on"); const v = $("voz"), r = document.createRange(); v.style.width = ""; $("vozT").textContent = n.s; r.selectNodeContents($("vozT")); const e = getComputedStyle(v); v.style.width = Math.ceil(Math.max(...[...r.getClientRects()].map(c => c.width)) + parseFloat(e.paddingLeft) * 2 + 2) + "px"; v.classList.add("on");
  }
};
$("voz").onclick = () => { if (Voz.ya) Voz.t = Math.min(Voz.t, .3); };
const contado = m => !!(m.antes || m.voz);
/** Un recuerdo: lo de «antes» se oye al acercarse; luego el juego o la foto, si los hay; y «voz» se cuenta ya de camino. */
function recuerdo(o) {
  o.dicho = 1; const m = o.m, sigue = () => { if (m.foto || !contado(m)) return openCard(o); S.mode = "play"; Voz.di(m.voz, () => cierra(o.k)); };
  if (!o.juego && !m.foto) return sigue(); S.mode = "voz"; S.keys = {}; S.ptr = null; Voz.di(null, () => o.juego ? playReto(o, sigue) : sigue());
}
/** Al terminar de contar un recuerdo: el chat, si toca, y la salida cuando ya están todos. */
async function cierra(k) {
  const ct = CFG.capitulos[S.chap].chat; if (ct && ct.tras === k) { S.mode = "chat"; S.keys = {}; hide("hud"); await fade(true); await playChat(ct); show("hud"); await fade(false); S.mode = "play"; S.keys = {}; }
  if (S.mode === "play" && !Voz.q.length && S.found === S.orbs.length && !S.gate.open) { S.gate.open = true; hint(S.chap === LAST ? "Ya solo queda el sofá" : "Seguid adelante cuando queráis", 4000); }
}
/** Recuerdos con minijuego: se juega antes de abrir la tarjeta, y luego se repite tocando el local. */
function playTacos(o, done) {
  S.mode = "juego"; S.keys = {}; S.ptr = null; S.v = 0; document.body.classList.add("mini"); hide("hud"); $("hint").classList.remove("on");
  if (F3()) Figuras.luz("#ffffff", 0); Cancion.juego = "tacos"; Takos.start({ titulo: o.m.titulo, rotulo: o.m.rotulo, record: S.tacos, guarda: n => { S.tacos = n; store(); }, chime: n => Snd.chime(n), blip: () => Snd.blip(), bocado: n => Snd.crunch(n), mal: () => Snd.burn(), fin: () => { Cancion.juego = ""; if (F3()) Figuras.luz(...SC[tema()].tint); document.body.classList.remove("mini"); show("hud"); S.mode = "play"; S.keys = {}; done(); } });
}
/** Los demás juegos (retos.js). La calle 3D sigue viva detrás de los que se juegan en ella. */
function playReto(o, done) {
  if (o.juego === "tacos") return playTacos(o, done); const id = o.juego; S.mode = "reto"; S.keys = {}; S.ptr = null; S.v = 0; document.body.classList.add("mini"); hide("hud"); $("hint").classList.remove("on"); $("placa").classList.remove("on"); Retos.mide(S.W, H);
  const real = ["torre", "flamenco", "moto", "brindis", "baile"].includes(id); S.camR = { torre: 5000, flamenco: 3480, brindis: 3030, baile: 5240 }[id] - S.W / 2 || S.cam; if (F3() && !real) Figuras.luz("#ffd0a0", .12);
  Cancion.juego = id; const fuera = () => { Cancion.juego = ""; if (F3()) Figuras.luz(...SC[tema()].tint); document.body.classList.remove("mini"); show("hud"); S.mode = "play"; S.keys = {}; };
  const ch = CFG.capitulos && CFG.capitulos.map(q => q.recuerdos).flat().concat(CFG.capitulos).map(q => q && q.chat).find(Boolean); Retos.start(id, { casa: CFG.casa, record: S.retos[id], mensajes: S.retos[id] && ch ? ch.mensajes.map(m => m[1]) : ["Mensaje nuevo", "Respuesta enviada"], cuadro: CFG.cuadro, gatos: CFG.gatos || { naranja: "el naranja", negro: "la negra" }, guarda: r => { S.retos[id] = r; store(); }, nota: LG.nota, chime: n => Snd.chime(n), blip: () => Snd.blip(), pick: n => Snd.pick(n), bocado: n => Snd.crunch(n), mal: () => Snd.burn(), purr: () => Snd.purr(), palma: (d, v) => Snd.palma(d, v), calla: t => { if (Snd.ac) Snd.next = Snd.ac.currentTime + t; }, rompe: () => Cancion.rompe(), hayCancion: () => !!Cancion.son, luz: () => {}, calle: y => Calle.dibuja(S.camR, S.W, S.pw, S.ph, S.t, S.dt, y), fin: () => { fuera(); done(); } });
}
const jugable = () => S.orbs.find(o => o.juego && o.got && Math.abs(S.p.x - o.x) < (S.moto ? 220 : 150)), repetir = o => playReto(o, () => hint(o.juego === "tacos" ? "Vuestro récord: " + S.tacos + " tacos" : "Podéis volver a jugar cuando queráis"));
function openCard(o) {
  S.mode = "card"; S.carta = o.k; const m = o.m; $("cardDate").textContent = m.fecha || ""; $("cardTitle").textContent = m.titulo; $("cardText").textContent = m.texto;
  $("card").classList.toggle("foto", !!m.foto); if (m.foto) { $("cardImg").src = m.foto; show("cardImg"); } else hide("cardImg"); show("card"); $("cardOk").focus({ preventScroll: true }); Snd.chime(o.k);
}
$("card").onclick = e => { if (e.target === $("card")) $("cardOk").click(); };
$("cardOk").onclick = () => { hide("card"); Snd.blip(); S.mode = "play"; S.keys = {}; cierra(S.carta); };
function clock() {
  const a = new Date(CFG.inicio), n = new Date(); let m = (n.getFullYear() - a.getFullYear()) * 12 + n.getMonth() - a.getMonth(); const at = k => { const d = new Date(a); d.setDate(1); d.setMonth(a.getMonth() + k); d.setDate(Math.min(a.getDate(), new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate())); return d; };
  if (at(m) > n) m--; m = Math.max(0, m); const s = Math.max(0, Math.floor((n - at(m)) / 1000)), v = [[m / 12 | 0, "años"], [m % 12, "meses"], [s / 86400 | 0, "días"], [(s / 3600 | 0) % 24, "horas"], [(s / 60 | 0) % 60, "min"], [s % 60, "seg"]];
  $("clock").innerHTML = v.filter((q, i) => i || q[0]).map(([x, l]) => `<div><b>${x}</b><span>${l}</span></div>`).join(""); $("days").textContent = Math.max(0, Math.floor((n - a) / 864e5)).toLocaleString("es") + " días juntos";
}
let clockT; function showFinal() { S.mode = "final"; S.auto = 0; hide("hud"); S.fin = true; store(); $("hearts").textContent = "♥ " + S.hset.size + " corazones recogidos"; $("letter").textContent = CFG.cartaFinal; $("final").classList.toggle("sola", !CFG.cartaFinal); $("btnRegalo").classList.toggle("hidden", !CFG.sorpresa); $("btnFree").classList.toggle("hidden", !!CFG.sorpresa); clock(); clearInterval(clockT); clockT = setInterval(clock, 1000); setTimeout(() => show("final"), 1600); Snd.chime(2); }
/** La sorpresa del final: sale de un regalo. CFG.sorpresa = { titulo, texto, carta | video | audio | foto | vale } */
$("btnRegalo").onclick = () => { hide("final"); const r = $("regalo"), g = CFG.sorpresa, m = $("rgM"); r.classList.remove("abierto"); r.classList.toggle("sobre", !!g.carta); show("regalo"); Snd.blip(); $("rgT").textContent = g.titulo || ""; $("rgP").textContent = g.texto || ""; m.replaceChildren();
  let el = null; if (g.video || g.audio) { el = document.createElement(g.video ? "video" : "audio"); el.src = g.video || g.audio; el.controls = true; el.preload = "auto"; el.playsInline = true; el.onplay = () => Snd.baja(true); el.onpause = el.onended = () => Snd.baja(false); } else if (g.foto) { el = new Image(); el.src = g.foto; el.alt = ""; } else if (g.vale) { el = document.createElement("div"); el.className = "vale"; const a = document.createElement("small"), b = document.createElement("b"); a.textContent = "Vale por"; b.textContent = g.vale; el.append(a, b); } if (g.carta) { el = document.createElement("div"); el.className = "carta"; g.carta.split(/\n\s*\n/).forEach((t, i) => { const q = document.createElement("p"); q.textContent = t; q.style.animationDelay = .5 + i * .7 + "s"; el.append(q); }); } if (el) m.append(el); m.scrollTop = 0; $("rgT").classList.toggle("hidden", !g.titulo); $("rgP").classList.toggle("hidden", !g.texto); };
const leida = () => { const m = $("rgM"); $("regalo").classList.toggle("queda", !!CFG.sorpresa.carta && m.scrollHeight - m.clientHeight - m.scrollTop > 14 && !m.leida); if (!$("regalo").classList.contains("queda")) m.leida = true; };
$("rgM").onscroll = leida; $("rgM").onclick = () => $("rgM").scrollBy({ top: 160, behavior: "smooth" });
$("caja3").onclick = () => { $("regalo").classList.add("abierto"); $("rgM").leida = false; leida(); if (CFG.sorpresa.carta) { $("rgM").tabIndex = 0; $("rgM").focus({ preventScroll: true }); } [0, 2, 4, 6].forEach((n, i) => setTimeout(() => Snd.chime(n), i * 110)); const v = $("rgM").querySelector("video,audio"); if (v) v.play().catch(() => {}); };
$("rgOk").onclick = () => { const v = $("rgM").querySelector("video,audio"); if (v) v.pause(); hide("regalo"); const g = CFG.sorpresa.concierto; if (g) return alConcierto(g); $("btnFree").onclick(); };
/** Epílogo: se va la luz, se anuncia la siguiente pantalla y la canción rompe justo cuando se enciende el escenario. */
async function alConcierto(g) {
  clearInterval(clockT); S.mode = "concierto"; S.keys = {}; S.ptr = null; await fade(true); await Concierto.abre(g, { hora: () => g.golpe !== undefined && Cancion.son && Cancion.son.salta ? Cancion.va(Cancion.son) : null, golpe: () => { if (!Cancion.son) Snd.chime(4); } }); if (g.desde !== undefined) Cancion.rompe(g.desde); await fade(false);
}
$("ctOk").onclick = async () => { Snd.blip(); await fade(true); Concierto.cierra(); if (F3()) Figuras.luz(...SC[tema()].tint); $("btnFree").onclick(); await fade(false); };
$("btnFree").onclick = () => { clearInterval(clockT); hide("final"); show("hud"); S.p.x = WORLD - 480; S.v = 0; S.mode = "play"; S.keys = {}; openMap(); };
/** Mapa: las zonas se abren al llegar a ellas en la historia. */
function openMap() {
  if (S.mode !== "play") return; S.mode = "map"; S.keys = {}; const z = $("zones"); z.innerHTML = "";
  CFG.capitulos.forEach((c, i) => { const b = document.createElement("button"), ok = i <= S.max || S.fin; b.className = "zone" + (i === S.chap ? " on" : ""); b.disabled = !ok; const fo = document.createElement("i"), no = document.createElement("b"); no.textContent = ok ? c.titulo : "Por descubrir"; b.append(fo, no); b.style.animationDelay = i * .06 + "s"; if (ok && c.lugares) { const s = document.createElement("small"); s.textContent = [...new Set(c.lugares.map(l => l[1]))].filter(n => n !== c.titulo).join(", "); b.append(s); } if (ok) fo.style.backgroundImage = `url(${c.mini || `mapa/${c.tema}.webp`})`; b.onclick = () => { if (i === S.chap) return closeMap(); S.revisit = true; startChapter(i); }; z.append(b); });
  $("mapT").textContent = S.fin ? "¿A dónde vamos?" : "Nuestro mapa"; show("map"); Snd.blip(); const on = z.querySelector(".on"); if (on) z.scrollLeft = on.offsetLeft - (z.clientWidth - on.offsetWidth) / 2;
}
const closeMap = () => { hide("map"); S.mode = "play"; };
$("mapBtn").onclick = openMap; $("mapClose").onclick = closeMap;
/** Pantalla completa al empezar, donde el navegador la da (ordenador, Android, iPad). En el iPhone solo la da el icono de la pantalla de inicio. */
function completa() {
  const d = document, r = d.documentElement, pide = r.requestFullscreen || r.webkitRequestFullscreen; if (!pide || d.fullscreenElement || d.webkitFullscreenElement || navigator.standalone || matchMedia("(display-mode:standalone),(display-mode:fullscreen)").matches) return;
  try { Promise.resolve(pide.call(r, { navigationUI: "hide" })).then(() => screen.orientation && screen.orientation.lock && screen.orientation.lock("landscape")).catch(() => {}); } catch (e) {}
}
$("btnStart").onclick = () => { completa(); Snd.start(); S.foundSet.clear(); S.hset.clear(); S.max = 0; S.fin = false; startChapter(0); };
$("btnContinue").onclick = () => { completa(); Snd.start(); startChapter(clamp(save.chap, 0, LAST)); };
$("mute").onclick = () => { Snd.start(); Snd.toggle(); $("mute").classList.toggle("off", !Snd.on); $("mute").setAttribute("aria-pressed", !Snd.on); };

// ───────────── Controles ─────────────
st.addEventListener("pointerdown", e => { const x = e.clientX / S.scale, y = e.clientY / S.scale; if (S.mode === "juego") Takos.toca(x, y, S.W, H); else if (S.mode === "reto") Retos.toca(x, y); });
st.addEventListener("pointermove", e => { if (S.mode === "reto") Retos.mueve(e.clientX / S.scale, e.clientY / S.scale); }); for (const n of ["pointerup", "pointercancel"]) addEventListener(n, () => { if (S.mode === "reto") Retos.suelta(); });
addEventListener("keydown", e => { if (S.mode === "reto") { if (!e.repeat && document.activeElement.tagName !== "BUTTON" && Retos.tecla(e.key)) e.preventDefault(); } else if (S.mode === "juego" && !e.repeat && Takos.tecla(e.key, S.W, H)) e.preventDefault(); else if (S.mode === "mirador") { S.keys[e.key] = true; if (e.key === "Escape") $("mirOut").click(); } else if (S.mode === "play" && e.key === "Enter" && !e.repeat && document.activeElement.tagName !== "BUTTON") { if (accion()) e.preventDefault(); } });
/** Botones en pantalla. El pulgar puede deslizarse de una flecha a otra sin levantarse. */
const tactil = () => { if (!S.tactil) { S.tactil = true; document.body.classList.add("tactil"); } }; if (matchMedia("(pointer:coarse)").matches) tactil(); addEventListener("touchstart", tactil, { passive: true });
const pad = $("pad"), dedo = (d) => { S.pad = d; $("padL").classList.toggle("on", d < 0); $("padR").classList.toggle("on", d > 0); }, haz = e => { const b = pad.getBoundingClientRect(); dedo(e.clientX < b.left + b.width / 2 ? -1 : 1); };
pad.addEventListener("pointerdown", e => { e.preventDefault(); Snd.start(); S.padId = e.pointerId; try { pad.setPointerCapture(e.pointerId); } catch (x) {} haz(e); }); pad.addEventListener("pointermove", e => { if (S.pad && e.pointerId === S.padId) haz(e); });
for (const n of ["pointerup", "pointercancel", "lostpointercapture"]) pad.addEventListener(n, e => { if (e.pointerId === S.padId) dedo(0); });
addEventListener("contextmenu", e => { if (S.tactil) e.preventDefault(); });
$("padJump").addEventListener("pointerdown", e => { e.preventDefault(); Snd.start(); jump(); });
const accion = () => { const o = jugable(); if (o) { repetir(o); return true; } return Lugares.tecla(S.p.x); };
$("padUse").addEventListener("pointerdown", e => { e.preventDefault(); Snd.start(); if (S.mode === "play") accion(); });
const jump = () => { if (S.mode !== "play") return; if (S.p.ground) { S.p.vy = -690; S.p.ground = false; S.squash = -.5; S.buf = 0; Snd.blip(); } else S.buf = .14; };
addEventListener("keydown", e => { if (S.mode !== "play") return; S.keys[e.key] = true; if (e.key === " " || e.key === "ArrowUp") { if (!e.repeat) jump(); e.preventDefault(); } });
addEventListener("keyup", e => { S.keys[e.key] = false; if (S.mode === "reto") Retos.sueltaTecla(e.key); }); addEventListener("blur", () => { S.keys = {}; S.ptr = null; dedo(0); });
st.addEventListener("pointerdown", e => { Snd.start(); S.ptr = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now() }; });
st.addEventListener("pointermove", e => { if (S.ptr && e.pointerId === S.ptr.id) { if (S.mode === "mirador") Lugares.mirador.mueve((e.clientX - S.ptr.x) / innerHeight * .26, (e.clientY - S.ptr.y) / innerHeight * .46); S.ptr.x = e.clientX; S.ptr.y = e.clientY; } });
addEventListener("pointercancel", () => S.ptr = null);
addEventListener("pointerup", e => {
  if (S.ptr && e.pointerId !== S.ptr.id) return; const q = S.ptr; S.ptr = null; if (!q || S.mode !== "play" || performance.now() - q.t > 240 || Math.hypot(q.x - q.x0, q.y - q.y0) > 14) return;
  const x = q.x / S.scale + S.cam, y = q.y / S.scale - YO;
  const o = S.orbs.find(o => o.juego && o.got && Math.hypot(x - o.x, (y - o.y + 60) * .7) < 90 && Math.abs(S.p.x - o.x) < 420); if (o) return repetir(o);
  if (Lugares.toca(x, y, S.p.x)) return;
  const gg = S.home && S.angel; if (gg && gg.a > .5 && Math.hypot(gg.x - x, gg.y - y) < 50) { gg.mimo = 2.4; Snd.purr(); if (CFG.casa.angel.nombre) hint(CFG.casa.angel.nombre, 1600); for (let i = 0; i < 7; i++) S.parts.push({ x: gg.x + (Math.random() - .5) * 44, y: gg.y - 26, vx: (Math.random() - .5) * 30, vy: -34 - Math.random() * 30, life: 1.5, heart: 1, c: "#ff8fa3" }); return; }
  const c = S.home && S.cats.find(c => c.up > .5 && Math.hypot(c.x - x, catY(c) - 34 - y) < 52); if (c) { c.happy = 2.2; Snd.purr(); if (CFG.gatos) hint(CFG.gatos[c.old], 1600); for (let i = 0; i < 5; i++) S.parts.push({ x: c.x + (Math.random() - .5) * 20, y: catY(c) - 70, vx: (Math.random() - .5) * 20, vy: -34 - Math.random() * 26, life: 1.3, heart: 1, c: "#ff8fa3" }); return; }
  if (!S.tactil) jump();
});
function burst(x, y, n, c = "#ffeeb8") { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 150; S.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: .7 + Math.random() * .7, c }); } }

// ───────────── Simulación ─────────────
/** Cámara con inercia: arranca y frena suave, y al daros la vuelta espera un poco antes de recolocarse, sin barridos. */
function camara(dt) {
  const p = S.p, tope = Math.max(0, WORLD - S.W); if (S.hold > .35) S.lado = p.dir; S.lead = lerp(S.lead || .4, (S.lado || p.dir) > 0 ? .43 : .57, Math.min(1, dt * .6)); S.vs = lerp(S.vs || 0, S.v || 0, Math.min(1, dt * 3));
  if (S.camP !== S.cam) S.cv = 0; const w = 3.3, x = clamp(p.x + S.vs * 2 / w - S.W * S.lead, 0, tope) - S.cam; S.cv = ((S.cv || 0) + w * w * x * dt) / (1 + 2 * w * dt + w * w * dt * dt); S.cam = S.camP = clamp(S.cam + S.cv * dt, 0, tope);
}
function follow(a, tx, dt, ease) { const dx = tx - a.x, v = clamp(dx * ease, -SPEED * 1.5, SPEED * 1.5); a.x += v * dt; const sp = Math.abs(v); if (sp > 8) a.dir = Math.sign(v); a.walk = lerp(a.walk, clamp(sp / SPEED, 0, 1), Math.min(1, dt * 10)); a.ph += dt * 11.6 * sp / SPEED; return sp; }
/** En el primer capítulo va él solo. En el segundo, ella espera en el primer recuerdo hasta que él llega. */
const espera = () => tema() === "tribunal" && S.orbs[0] && !S.orbs[0].got && !S.fin ? S.orbs[0].x + 78 - S.p.x : 0, solo = () => tema() === "madrid" || espera() > 1000;
/** Un gato que ya ha salido de las cajas: os sigue por la casa, se sienta cuando paráis y al final sube al sofá. */
function suelto(c, dt) {
  const p = S.p, sofa = S.gate.open && p.x > S.gate.x - 250, tx = sofa ? c.spots[2] : clamp(p.x - p.dir * (112 + c.k * 78), 60, WORLD - 330), dx = tx - c.x; c.up = 1;
  if (c.salto > 0) { c.salto -= dt; const u = 1 - Math.max(0, c.salto) / .55; c.y = GROUND - 46 * (1 - u) - Math.sin(u * Math.PI) * 46; c.x += c.dir * 95 * dt; c.v = 60; if (c.salto <= 0) c.y = GROUND; return; }
  c.anda = c.anda ? Math.abs(dx) > 8 : Math.abs(dx) > (sofa ? 4 : 46); const v = c.anda && !c.sube ? clamp(dx * 3.2, -SPEED * 1.9, SPEED * 1.9) : 0; c.v = lerp(c.v, v, Math.min(1, dt * 8)); c.x += c.v * dt; if (Math.abs(c.v) > 14) c.dir = Math.sign(c.v); c.ph += Math.abs(c.v) * dt / 47;
  if (sofa && Math.abs(dx) < 14 || c.sube && sofa) { c.sube = Math.min(1, (c.sube || 0) + dt * 2.2); c.x = lerp(c.x, tx, Math.min(1, dt * 8)); c.dir = c.k ? -1 : 1; } else if (!sofa) c.sube = Math.max(0, c.sube - dt * 3);
  c.y = GROUND - SOFA * c.sube - Math.sin(c.sube * Math.PI) * 34;
}
const SOFA = 60;
/** El gatito con alas: baja cuando ya estáis los cuatro y os sigue por el aire, siempre un poco por detrás. */
const alado = CFG.casa && CFG.casa.angel ? Object.assign(new Image(), { src: CFG.casa.angel.hoja }) : null;
function vuela(dt) {
  const p = S.p, q = S.angel; if (!alado || !alado.naturalWidth || !S.cats.every(c => c.at === 2)) return;
  const tx = clamp(p.x - p.dir * 275, S.cam + 84, S.cam + S.W - 84), ty = GROUND - 172 - Math.sin(S.t * 1.15) * 11;
  if (!q) { S.angel = { x: tx, y: GROUND - 520, a: 0, dir: 1, mimo: 0, v: 0, chis: 0 }; Snd.chime(4); setTimeout(() => Snd.chime(7), 260); return; }
  const v = clamp((tx - q.x) * 1.9, -SPEED * 1.8, SPEED * 1.8); q.v = lerp(q.v, v, Math.min(1, dt * 3)); q.x = clamp(q.x + q.v * dt, S.cam - 110, S.cam + S.W + 110); q.y = lerp(q.y, ty, Math.min(1, dt * 1.3)); q.a = Math.min(1, q.a + dt * .7); q.mimo = Math.max(0, q.mimo - dt); q.dir = lerp(q.dir, clamp(q.v / 120, -1, 1), Math.min(1, dt * 4)); q.ala = (q.ala || 0) + dt * (5.2 + Math.abs(q.v) * .012 + (q.mimo ? 4 : 0));
  q.chis -= dt; if (q.chis <= 0) { q.chis = .3; S.parts.push({ x: q.x + (Math.random() - .5) * 40, y: q.y + 16 + Math.random() * 12, vx: (Math.random() - .5) * 12, vy: 10 + Math.random() * 16, life: 1.1, c: "rgba(255,226,150,.9)" }); }
}
function angel() { // hoja de 6 x 4: doce posturas mirando a la derecha y doce a la izquierda, para que cada ojo siga en su sitio
  const q = S.angel; if (!q) return; if (Math.abs(q.v) > 24) q.mira = q.v < 0 ? 1 : 0; const w = alado.naturalWidth / 6, i = Math.floor((q.ala || 0) / 6.2832 * 12) % 12, h = 84; ctx.save(); ctx.translate(q.x, q.y + Math.cos(q.ala || 0) * 2); ctx.globalCompositeOperation = "lighter"; glow(ctx, 0, 0, 64, "#ffe2a0", (.2 + .3 * Math.min(1, q.mimo)) * q.a); ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = q.a; ctx.rotate(q.dir * .1); ctx.drawImage(alado, i % 6 * w, ((i / 6 | 0) + (q.mira ? 2 : 0)) * w, w, w, -h / 2, -h / 2, h, h); ctx.restore();
}
function update(dt) {
  S.t += dt; if (S.mode === "juego") return Takos.update(dt); if (S.mode === "reto") return Retos.update(dt); if (S.mode === "concierto") return Concierto.update(dt); if (S.mode === "mirador") return Lugares.mirador.update(dt, S.keys); if (S.mode === "title" || !S.orbs.length) return; const p = S.p, g = S.g; let dir = 0; S.squash = lerp(S.squash || 0, 0, Math.min(1, dt * 9)); S.buf = Math.max(0, (S.buf || 0) - dt);
  if (S.mode === "play") { if (S.pad) dir = S.pad; else if (S.keys.ArrowRight || S.keys.d) dir = 1; else if (S.keys.ArrowLeft || S.keys.a) dir = -1; else if (!S.tactil && S.ptr && performance.now() - S.ptr.t > 130) { const dx = S.ptr.x / S.scale + S.cam - p.x; if (Math.abs(dx) > 26) dir = Math.sign(dx); } }
  else if (S.auto && Math.abs(p.x - S.auto) > 12) dir = Math.sign(S.auto - p.x);
  S.hold = dir && dir === S.hd ? (S.hold || 0) + dt : 0; S.hd = dir; S.run = 0; S.brio = lerp(S.brio || 0, S.hold > .5 && S.mode === "play" ? 1 : 0, Math.min(1, dt * 1.6)); const V = SPEED * (S.moto ? 2.1 : 1 + S.brio * .3); // andan a buen paso, sin echar a correr: a más velocidad el fondo marea
  S.v = lerp(S.v || 0, dir * V, Math.min(1, dt * (S.moto ? 3 : 8))); S.dist += Math.abs(S.v) * dt; if (dir) p.dir = dir; p.x += S.v * dt; if (S.mode === "play") p.x = clamp(p.x, 70, WORLD - 60); p.walk = lerp(p.walk, Math.abs(S.v) / V, Math.min(1, dt * 12)); p.ph += Math.abs(S.v) * dt * Pintura.cadence(S.run); S.flip = clamp(S.flip + p.dir * dt * 11, -1, 1);
  if (!p.ground) { p.vy += 1720 * dt; p.y += p.vy * dt; if (p.y >= GROUND) { p.y = GROUND; p.ground = true; S.squash = .8; if (S.buf > 0) setTimeout(jump); for (let i = 0; i < 6; i++) S.parts.push({ x: p.x, y: GROUND, vx: (Math.random() - .5) * 120, vy: -20 - Math.random() * 30, life: .4, c: "rgba(255,245,225,.7)" }); } }
  follow(g, p.x - p.dir * 54, dt, 15); if (Math.abs(p.x - g.x) < 70) g.dir = p.dir; g.y = lerp(g.y, p.y, Math.min(1, dt * 11)); if (GROUND - g.y < .6) g.y = GROUND;
  if (S.home) { // los gatos juegan al escondite: al acercaros se agachan y asoman más adelante
    S.cats.forEach(c => { c.happy = Math.max(0, c.happy - dt); const near = Math.abs(c.x - p.x) < 105, last = c.at >= c.spots.length - 1; if (near && !last && !c.hide && S.mode === "play") { c.hide = .9; Snd.purr(); c.happy = .9; for (let i = 0; i < 4; i++) S.parts.push({ x: c.x + (Math.random() - .5) * 24, y: catY(c) - 70, vx: (Math.random() - .5) * 24, vy: -40 - Math.random() * 26, life: 1.3, heart: 1, c: "#ff8fa3" }); } if (c.hide) { c.hide -= dt; if (c.hide <= .35) c.up = lerp(c.up, 0, Math.min(1, dt * 14)); if (c.hide <= 0) { c.hide = 0; c.at++; if (c.at < 2) c.x = c.spots[c.at]; else c.salto = .55; c.up = 0; } } else c.up = lerp(c.up, 1, Math.min(1, dt * 7)); if (c.at === 2) suelto(c, dt); }); vuela(dt); }
  camara(dt);
  for (const o of S.orbs) { o.ph += dt * 1.8; if (o.got) continue; o.a = Math.min(1, o.a + dt * 1.6); if (S.mode === "play" && Math.abs(o.x - p.x) < (S.moto ? 60 : 36)) { o.got = true; S.found++; S.foundSet.add(S.chap + ":" + o.k); hud(); store(); burst(o.x, o.y, 34); recuerdo(o); break; } }
  if (S.mode === "play") for (const o of S.orbs) { const d = o.x - p.x; if (!o.got && !o.avisado && o.m.antes && S.orbs.every(q => q.k >= o.k || q.got) && Math.abs(d) < (S.moto ? 900 : 430)) { o.avisado = 1; Voz.di(o.m.antes); } if (o.got && !o.dicho && !o.juego && Math.abs(d) < 40) { o.dicho = 1; Voz.di([...o.m.antes || [], ...o.m.voz || []]); } }
  if (S.mode === "play" || S.mode === "voz") Voz.update(dt);
  for (const h of S.hearts) { if (h.got) { h.pop = Math.min(1, h.pop + dt * 3); continue; } if ((S.mode === "play" || S.mode === "intro") && Math.abs(h.x - p.x) < (S.moto ? 62 : 44) && h.y > p.y - 176 && h.y < p.y - 4) { h.got = true; S.hset.add(h.id); S.streak = S.t - (S.last || 0) < 1.1 ? (S.streak || 0) + 1 : 0; S.last = S.t; Snd.pick(S.streak); burst(h.x, h.y, 5, "#ffc9bd"); hud(); } }
  for (const s of S.sprites) { const d = s.x - p.x; s.ph += dt; if (Math.abs(d) < 95 && s.y >= GROUND && S.mode === "play") { s.vy = -210 - Math.random() * 90; s.vx = (Math.sign(d) || 1) * (110 + Math.random() * 90); s.dir = Math.sign(s.vx); } if (s.y < GROUND || s.vy < 0) { s.vy += 190 * dt; s.y = Math.min(GROUND, s.y + s.vy * dt); s.x = clamp(s.x + s.vx * dt, 40, WORLD - 40); if (s.y >= GROUND) s.vy = s.vx = 0; } }
  Lugares.update(dt, p.x, S.mode === "play"); if (S.mode === "play" || S.mode === "intro") zona(p.x); S.bail = Math.max(0, (S.bail || 0) - dt);
  S.gate.a = lerp(S.gate.a, S.gate.open ? 1 : 0, Math.min(1, dt * 2));
  const gx = S.gate.x - (S.chap === LAST ? 24 : 14);
  if (S.mode === "play" && p.x > gx) { if (!S.gate.open) { p.x = gx; S.v = 0; if (dir > 0 && S.found < S.orbs.length) hint("Aún queda algún recuerdo por el camino", 2500); } else if (S.chap === LAST) { if (!S.fin) showFinal(); else p.x = gx; } else { S.mode = "exit"; S.auto = WORLD + 60; startChapter(S.chap + 1); } }
  if (S.mode === "play" && S.fin && S.chap && p.x < 74 && dir < 0) { S.mode = "exit"; S.auto = -80; startChapter(S.chap - 1, "right"); }
  S.parts = S.parts.filter(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += (q.heart ? 0 : 130) * dt; q.vx *= 1 - dt * 1.6; return (q.life -= dt) > 0; });
}

// ───────────── Dibujo ─────────────
function motes(id) { // luciérnagas, polen, vapor
  const kind = { madrid: ["#fff6da", 14, .35], moto: ["#ffce8a", 12, .35], granada: ["#fff2cc", 20, .5], legazpi: ["#ffe6b8", 16, .4], dolomitas: ["#fffbe0", 18, .45], casa: ["#ffe2ac", 14, .3], tribunal: ["#ffd08a", 12, .3], prosperidad: ["#fff6da", 12, .3], boda: ["#ffe08a", 34, .7], estrellas: ["#ffe9a8", 24, .55] }[id], r = mk(3);
  for (let i = 0; i < kind[1]; i++) { const d = .4 + r() * .8, x = ((r() * 2000 - S.cam * d + Math.sin(S.t * .5 + i) * 34) % 2000 + 2000) % 2000 - 60, y = 150 + r() * 320 + Math.cos(S.t * .7 + i * 2) * 20, a = kind[2] * (.25 + .75 * Math.max(0, Math.sin(S.t * 1.5 + i * 2.1))); if (x > S.W + 20) { continue; } glow(ctx, x, y, 11 * d, kind[0], a); ctx.fillStyle = `rgba(255,255,238,${a})`; ctx.beginPath(); ctx.arc(x, y, 1.3 * d, 0, 7); ctx.fill(); }
}
function orb(o) {
  if (o.got) return; const y = o.y + Math.sin(o.ph) * 6, x = o.x, p = 1 + Math.sin(o.ph * 1.7) * .06; ctx.save(); ctx.globalAlpha = o.a; glow(ctx, x, y, 74 * p, "#ffdf94", .75);
  // una foto recién revelada que flota, con un corazón dentro
  ctx.translate(x, y); ctx.rotate(Math.sin(S.t * 1.3 + o.k) * .12 - .05); ctx.scale(p * 1.15, p * 1.15); ctx.fillStyle = "rgba(20,10,30,.28)"; ctx.fillRect(-17, -19, 38, 45); ctx.fillStyle = "#fdfcfa"; ctx.fillRect(-19, -23, 38, 45); ctx.fillStyle = "#e8402f"; ctx.fillRect(-15, -19, 30, 30);
  ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(0, 6); ctx.bezierCurveTo(-15, -4, -8, -16, 0, -8.5); ctx.bezierCurveTo(8, -16, 15, -4, 0, 6); ctx.fill(); ctx.restore();
}
/** Nombre del juego que espera en cada sitio; una vez jugado, invita a repetir y enseña las estrellas. */
function cartel(o) {
  if (!o.juego) return; const d = Math.abs(o.x - S.p.x); o.ca = lerp(o.ca || 0, d < 520 ? 1 : 0, .12); if (o.ca < .03) return; const c = ctx, x = o.x, y = o.got ? GROUND - (tema() === "tribunal" ? 338 : 262) : o.y - 58, r = S.retos[o.juego], s = o.got ? "Jugar otra vez" : Retos.nombre(o.juego); c.save(); c.globalAlpha = o.ca; Art.rotulo(c, s, x, y, 27, o.got ? "#1b2333" : "#e8402f"); if (o.got && r) for (let i = 0; i < 3; i++) { c.fillStyle = i < r[0] ? "#e8402f" : "rgba(253,252,250,.75)"; c.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, q = k % 2 ? 5 : 11.5; c.lineTo(x + (i - 1) * 27 + Math.cos(a) * q, y - 34 + Math.sin(a) * q); } c.fill(); } c.restore();
}
/** La pareja y la moto dentro de los juegos: s es la escala respecto al paseo. */
const ELENCO = {
  sombra: (x, y, r) => { ctx = atras; ctx.save(); ctx.translate(x, y); ctx.scale(1, .22); const g = ctx.createRadialGradient(0, 0, r * .1, 0, 0, r); g.addColorStop(0, "rgba(6,3,14,.75)"); g.addColorStop(1, "rgba(6,3,14,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); },
  pareja: (c, p) => { if (F3()) { S.gl = true; if (p.luz) Figuras.luz(...p.luz); const s = S.scale * p.s; Figuras.couple({ dom: 1, s, ox: 0, oy: 0 }, { x: p.x / p.s, y: p.y / p.s, dir: p.dir, walk: 0, run: 0, air: false, vy: 0, squash: 0, baila: p.baila, fiesta: p.fiesta, flamenco: p.flamenco, t: S.t }); } else { c.save(); c.translate(p.x, p.y); c.scale(p.s * 1.6, p.s * 1.6); for (const [w, x] of [["el", -22], ["ella", 22]]) People.person(c, w, { x, y: 0, dir: x < 0 ? 1 : -1, ph: 0, walk: 0, t: p.t, outfit: tema() }); c.restore(); } },
  come: (c, p) => { if (F3()) { S.gl = true; const z = p.z || 1, m = marco(0, 0), q = { ...p, x: p.x / z, y: p.y / z }; Figuras.comer({ ...m, s: m.s * z }, q); for (const k of ["mano", "boca"]) { p[k] = {}; for (const w in q[k]) p[k][w] = q[k][w].map(v => v * z); } return; } c.save(); c.translate(p.x, p.y + 190); c.scale(2.6, 2.6); for (const [w, x] of [["el", -40], ["ella", 40]]) People.person(c, w, { x, y: 0, dir: x < 0 ? 1 : -1, ph: 0, walk: 0, t: p.t, outfit: tema() }); c.restore(); },
  detras: () => atras,
  beso: (c, p) => { if (F3()) { S.gl = true; Figuras.luz(...p.luz); Figuras.beso(marco(0, 0), p); return; } c.save(); c.translate(p.x, p.y); c.scale(p.z * 1.7, p.z * 1.7); for (const [w, x] of [["el", -1], ["ella", 1]]) People.person(c, w, { x: x * lerp(40, 12, p.k), y: 0, dir: -x, ph: 0, walk: 0, t: p.t, outfit: tema() }); c.restore(); },
  moto: p => { if (F3()) { S.gl = true; const s = S.scale * p.s; Figuras.moto({ dom: 1, s, ox: 0, oy: 0 }, { x: p.x / p.s, y: p.y / p.s, dir: 1, yaw: p.yaw, lean: p.lean, dist: p.dist, walk: 1, t: S.t, lift: p.air ? 1 : 0 }); } else { const c = delante; c.fillStyle = "#b01c18"; c.beginPath(); c.roundRect(p.x - 30 * p.s, p.y - 190 * p.s, 60 * p.s, 190 * p.s, 20 * p.s); c.fill(); } }
};
function pigeon(s) {
  const fly = s.y < GROUND, body = ["#8f97a8", "#a9adb8", "#767f94"][s.tone], peck = !fly && Math.sin(s.ph * 1.3 + s.tone) > .55 ? 1 : 0, F = Art.fill; ctx.save(); ctx.translate(s.x, s.y); ctx.scale(s.dir * 1.15, 1.15);
  if (!fly) Art.line(ctx, "#e08a78", 1.2, c => { c.moveTo(-1, -4); c.lineTo(-1, 0); c.moveTo(2, -4); c.lineTo(2, 0); }); F(ctx, body, c => { c.moveTo(-14, -6); c.quadraticCurveTo(-4, -15, 6, -11); c.quadraticCurveTo(8, -3, -2, -3); });
  ctx.save(); ctx.translate(5, -10); ctx.rotate(peck * 1.2); F(ctx, "#5f8a86", c => c.ellipse(2, -3, 3, 5, .3, 0, 7)); F(ctx, body, c => c.arc(4, -8, 3.4, 0, 7)); F(ctx, "#e0a058", c => { c.moveTo(7, -8.6); c.lineTo(10.4, -7.4); c.lineTo(7, -6.8); }); F(ctx, "#2a2030", c => c.arc(5, -8.6, .8, 0, 7)); ctx.restore();
  const w = fly ? Math.sin(s.ph * 26) : 0; F(ctx, Art.mix(body, "#3a3a50", .4), c => { if (fly) { c.moveTo(-5, -11); c.quadraticCurveTo(-8, -14 - w * 14, -14, -13 - w * 20); c.quadraticCurveTo(0, -12 - w * 14, 4, -10); } else c.ellipse(-3, -8, 7.4, 3.4, -.2, 0, 7); }); ctx.restore();
}
function gate() {
  const x = S.gate.x, a = S.gate.a, { vgrad } = Art;
  if (S.chap === LAST) { // el sofá de casa
    if (a > .02) glow(ctx, x - 60, GROUND - 120, 260, "#ffc873", .45 * a);
    if (!Escena.tres) Art.sofa(ctx, x - 138, GROUND + 2); return;
  }
  // un arco hecho solo de luz: tenue mientras faltan recuerdos, abierto cuando están todos
  const c = ctx, m = x + 10, arco = r => { c.beginPath(); c.moveTo(m - r, GROUND); c.lineTo(m - r, GROUND - 106); c.arc(m, GROUND - 106, r, Math.PI, 0); c.lineTo(m + r, GROUND); }; c.save(); c.globalCompositeOperation = "lighter";
  if (a > .01) { glow(c, m, GROUND - 90, 230, "#ffd98a", .6 * a); const g = vgrad(c, GROUND - 156, GROUND, `rgba(255,250,226,${.92 * a})`, `rgba(255,206,120,${.55 * a})`); c.fillStyle = g; arco(46); c.fill(); }
  c.lineCap = "round"; for (const [w, o] of [[13, .1], [6, .22], [2.4, .9]]) { c.strokeStyle = `rgba(255,226,160,${o * (.28 + .72 * a)})`; c.lineWidth = w; arco(50); c.stroke(); }
  for (let i = 0; i < 9; i++) { const u = (S.t * .16 + i / 9) % 1, q = u * 424, y = q < 106 ? [m - 50, GROUND - q] : q > 318 - 0 ? [m + 50, GROUND - (424 - q)] : [m - Math.cos((q - 106) / 212 * Math.PI) * 50, GROUND - 106 - Math.sin((q - 106) / 212 * Math.PI) * 50]; glow(c, y[0], y[1], 9, "#fff0c0", .35 + .6 * a); } c.restore();
}
/** Dibuja al reparto en su propio lienzo para bañarlo con la luz de la escena. */
function cast(draw, f = 1) {
  const k = S.k, [col, a0] = SC[tema()].tint, a = a0 * f; actx.setTransform(1, 0, 0, 1, 0, 0); actx.globalCompositeOperation = "source-over"; actx.clearRect(0, 0, acv.width, acv.height); actx.setTransform(k, 0, 0, k, -S.cam * k, YO * k); draw(actx);
  actx.setTransform(k, 0, 0, k, 0, 0); actx.globalCompositeOperation = "source-atop"; actx.fillStyle = Art.vgrad(actx, 280, GROUND + YO + 6, Art.rgba(col, a * .6), Art.rgba(col, a * 1.5)); actx.fillRect(0, 0, S.W, H); ctx.drawImage(acv, S.cam, -YO, S.W, H);
}
const F3 = () => window.Figuras && Figuras.ok;
/** Dónde coloca la gráfica a las figuras. */
const marco = (ox, oy) => ({ dom: 1, s: S.scale, ox: ox * S.scale, oy: oy * S.scale });
const catY = c => c.at === 2 ? c.y : GROUND - 46;
function crate(x) { const { rect, vgrad } = Art; rect(ctx, "#8a5a38", x - 42, GROUND - 48, 84, 50, 1); rect(ctx, vgrad(ctx, GROUND - 46, GROUND, "#cf9c63", "#a9743f"), x - 41, GROUND - 46, 82, 47, 1); rect(ctx, "rgba(255,236,200,.45)", x - 7, GROUND - 46, 14, 47); Art.line(ctx, "rgba(74,42,24,.75)", 1.4, c => c.rect(x - 42, GROUND - 48, 84, 50)); Art.fill(ctx, "#ddb078", c => { c.moveTo(x - 42, GROUND - 48); c.lineTo(x - 58, GROUND - 33); c.lineTo(x - 40, GROUND - 30); c.lineTo(x - 30, GROUND - 48); }); Art.fill(ctx, "#ddb078", c => { c.moveTo(x + 42, GROUND - 48); c.lineTo(x + 58, GROUND - 33); c.lineTo(x + 40, GROUND - 30); c.lineTo(x + 30, GROUND - 48); }); }
const heartPath = (c, x, y, s) => { c.beginPath(); c.moveTo(x, y + 7 * s); c.bezierCurveTo(x - 13 * s, y - 2 * s, x - 7 * s, y - 11 * s, x, y - 4 * s); c.bezierCurveTo(x + 7 * s, y - 11 * s, x + 13 * s, y - 2 * s, x, y + 7 * s); };
function hearts() { for (const h of S.hearts) { if (h.x < S.cam - 20 || h.x > S.cam + S.W + 20 || h.pop >= 1) continue; const y = h.y + Math.sin(S.t * 3 + h.x * .02) * 3 - h.pop * 34, s = (1 + Math.sin(S.t * 5 + h.x * .03) * .07) * (1 - h.pop * .5); ctx.globalAlpha = 1 - h.pop; ctx.fillStyle = "rgba(60,12,30,.45)"; heartPath(ctx, h.x, y + 1.5, s * 1.16); ctx.fill(); ctx.fillStyle = "#ff7a6e"; heartPath(ctx, h.x, y, s); ctx.fill(); ctx.fillStyle = "rgba(255,255,255,.7)"; ctx.beginPath(); ctx.ellipse(h.x - 3.4 * s, y - 3.4 * s, 2 * s, 1.4 * s, -.6, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; }
const soft = (x, y, w, d) => { const f = 1 - clamp((GROUND - y) / 200, 0, .65); ctx.save(); ctx.translate(x, GROUND + d); ctx.scale(1, .13); const g = ctx.createRadialGradient(0, 0, w * .15 * f, 0, 0, w * f); g.addColorStop(0, `rgba(20,10,34,${.62 * f})`); g.addColorStop(.6, `rgba(20,10,34,${.3 * f})`); g.addColorStop(1, "rgba(20,10,34,0)"); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, w, 0, 7); ctx.fill(); ctx.restore(); };
const shadow = (x, y, w, d = 3) => { const f = 1 - clamp((GROUND - y) / 180, 0, .7); ctx.fillStyle = `rgba(24,14,40,${.26 * f})`; ctx.beginPath(); ctx.ellipse(x, GROUND + d, w * f, 5 * f, 0, 0, 7); ctx.fill(); };
const limpia = c => { c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(S.k, 0, 0, S.k, 0, 0); };
/** Tres planos: detrás (ctx=atras), las figuras 3D en su propio lienzo, y delante. Los fondos los mueve Escena. */
function render() {
  limpia(delante); ctx = atras; if (S.mode === "title" || !S.orbs.length) { Escena.pon("lienzo"); limpia(ctx); return title(); }
  if (S.mode === "concierto") { Escena.pon("concierto"); limpia(ctx); S.gl = false; Concierto.draw(ctx, delante, S.W, H, ELENCO); if (F3()) Figuras.lienzo.style.opacity = S.gl ? 1 : 0; return; }
  if (S.mode === "mirador") { Escena.pon("lienzo"); limpia(ctx); return Lugares.mirador.dibuja(ctx, S.W, H); }
  if (S.mode === "juego") { Escena.pon("mesa", () => Takos.pared(S.W, H, S.k)); return Takos.draw(delante, S.W, H, (c, p) => { if (F3()) { const m = marco(0, 0); Figuras.comer(m, p); return; } c.save(); c.translate(p.x, p.y + 190); c.scale(2.6, 2.6); for (const [w, x] of [["el", -40], ["ella", 40]]) People.person(c, w, { x, y: 0, dir: x < 0 ? 1 : -1, ph: 0, walk: 0, t: p.t, outfit: "moto" }); c.restore(); }); }
  if (S.mode === "reto") { const mesa = Retos.capas === "mesa"; Escena.pon(mesa ? "mesa" : "juego", () => Retos.fijo(S.W, H)); if (!mesa) { limpia(ctx); if (!Retos.fondo(S.pw, S.ph)) Calle.dibuja(S.camR, S.W, S.pw, S.ph, S.t, S.dt); } S.gl = false; Retos.draw(delante, S.W, H, ELENCO); if (F3()) Figuras.lienzo.style.opacity = S.gl ? 1 : 0; return; }
  if (F3() && Figuras.lienzo.style.opacity === "0") Figuras.lienzo.style.opacity = 1;
  limpia(ctx); Escena.pon("juego"); const id = tema(), p = S.p, g = S.g, tres = F3(), real = Pintura.figuras; Escena.mueve(S.cam); if (Escena.tres) { Calle.dibuja(S.cam, S.W, S.pw, S.ph, S.t, S.dt); if (tres) Figuras.foco(Calle.foco(p.x)); } motes(id);
  ctx.save(); ctx.translate(-S.cam, YO); Lugares.fondo(ctx, S.cam, S.W);
  ctx.save(); ctx.translate(S.gate.x, GROUND); ctx.scale(1.28, 1.28); ctx.translate(-S.gate.x, -GROUND); if (S.gate.x < S.cam + S.W + 420) gate(); ctx.restore();
  const L = S.orbs.find(o => o.juego === "tacos"); if (L) Escena.capa("takos", () => Takos.local(L.m.rotulo), L.x - 165, GROUND + 2 - 383, 330, 383); Escena.cierra(S.cam, S.W);
  S.sprites.forEach(s => { if (s.x > S.cam - 30 && s.x < S.cam + S.W + 30) { shadow(s.x, s.y, 10); pigeon(s); } }); if (tres && espera() && espera() < 900) soft(p.x + espera(), GROUND, 56, 3); if (tres) soft(p.x, p.y, S.moto ? 122 : solo() || espera() ? 56 : 84, S.moto ? 24 : 3); else if (S.moto) shadow(p.x, p.y, 84, 26); else shadow(p.x, p.y, 62);
  const dx = p.x - g.x, hold = p.dir === g.dir && dx * p.dir > 34 && dx * p.dir < 80, hand = hold ? { x: (p.x + g.x) / 2 + p.dir * 3, y: (p.y + g.y) / 2 - 47 + Math.sin(p.ph * 2) * 1.4 * p.walk } : null, base = { outfit: id, t: S.t };
  if (S.moto) { const q = p.x + p.dir * 48, y = p.y - 52; ctx.save(); ctx.globalCompositeOperation = "lighter"; Art.glow(ctx, q, y, 46, "#ffe9b0", .75); ctx.translate(q + p.dir * 165, GROUND + 30); ctx.scale(1, .2); Art.glow(ctx, 0, 0, 175, "#ffdf9a", .42); ctx.restore(); }
  hearts(); if (S.home) angel(); if (S.home) S.cats.forEach(c => { if (c.at < 2) { if (real) Pintura.cat(ctx, c.kind, c.x, catY(c), c.up, S.t, c.happy); else People.cat(ctx, c.old, { x: c.x, y: catY(c) + 40 * (1 - c.up), dir: -1, sit: true, t: S.t }); } }), S.cats.forEach(c => c.spots.slice(0, 2).forEach(crate)), S.cats.forEach(c => { if (c.at < 2) return; shadow(c.x, c.y, 34); if (!Pintura.gato(ctx, c.kind, c.sube >= 1 ? "loaf" : Math.abs(c.v) > 14 || c.y < GROUND - 3 && !c.sube ? "walk" : "sit", c.x, c.y + 3, c.dir, c.ph, S.t + c.k * 1.3, c.happy)) People.cat(ctx, c.old, { x: c.x, y: c.y, dir: c.dir, sit: Math.abs(c.v) < 14, t: S.t }); });
  const walk = Math.min(1, p.walk);
  const m = marco(-S.cam, YO);
  if (tres) (c => S.moto ? Figuras.moto(c, { x: p.x, y: p.y + 26, dir: p.dir, dist: S.dist, walk, t: S.t, lift: p.ground ? 0 : 1 }) : Figuras.couple(c, { solo: solo(), sep: espera(), x: p.x, y: p.y + 4, dir: p.dir, walk, run: S.run, air: !p.ground, vy: p.vy, squash: S.squash, baila: S.bail > 0, t: S.t }))(m);
  else if (real && !solo()) cast(c => S.moto ? Pintura.moto(c, { x: p.x, y: p.y + 26, flip: S.flip || .01, dist: S.dist * p.dir, walk, t: S.t, lift: p.ground ? 0 : 1 }) : Pintura.couple(c, { x: p.x, y: p.y + 2, flip: S.flip || .01, ph: p.ph, walk, run: S.run, air: !p.ground, squash: S.squash, t: S.t }));
  else cast(c => { if (S.moto) return People.moto(c, { ...base, x: p.x, y: p.y + 4, dir: p.dir, walk: p.walk, dist: S.dist, air: !p.ground }); if (!solo()) People.person(c, "ella", { ...base, x: g.x, y: g.y, dir: g.dir, ph: g.ph, walk: g.walk, air: GROUND - g.y > 6, hand, hold: "near" }); People.person(c, "el", { ...base, x: p.x, y: p.y, dir: p.dir, ph: p.ph, walk: p.walk, air: !p.ground, hand, hold: "far" }); });
  ctx.restore(); ctx = delante; ctx.save(); ctx.translate(-S.cam, YO); Lugares.frente(ctx, S.cam, S.W); S.orbs.forEach(orb); if (S.mode === "play") S.orbs.forEach(cartel); if (S.mode === "play") Lugares.avisos(ctx, S.cam, S.W, p.x);
  for (const q of S.parts) { ctx.globalAlpha = clamp(q.life * 1.6, 0, 1); ctx.fillStyle = q.c; ctx.beginPath(); if (q.heart) { const { x, y } = q; ctx.moveTo(x, y + 5); ctx.bezierCurveTo(x - 9, y - 1, x - 5, y - 8, x, y - 3); ctx.bezierCurveTo(x + 5, y - 8, x + 9, y - 1, x, y + 5); } else ctx.arc(q.x, q.y, 1.9, 0, 7); ctx.fill(); } ctx.globalAlpha = 1; ctx.restore();
}
/** Portada: fotos de verdad, reveladas y soltadas unas sobre otras. CFG.portada = ["fotos/a.webp", …] (la primera, la grande). */
{ const l = CFG.portada || []; if (l.length) { $("title").classList.add("pilas"); l.forEach((u, i) => { const f = document.createElement("figure"), m = new Image(); m.src = u; m.alt = ""; f.className = "p" + i; f.append(m); $("pila").append(f); }); } }
function title() { S.cam = 0; if (CFG.portada) return; Pintura.cover(ctx, img.retrato || img.madrid, S.W, S.t); motes("estrellas"); }

// ───────────── Arranque ─────────────
$("tTitle").textContent = CFG.titulo; $("tSub").textContent = CFG.subtitulo; if (save.found.length || save.chap) show("btnContinue");
const q = new URLSearchParams(location.search);
if (q.has("cap")) { document.fonts && document.fonts.load("800 17px Nunito").catch(() => {}); const n = clamp(+q.get("cap"), 0, LAST); S.foundSet.clear(); hide("title"); S.mode = "carga"; trae(CFG.capitulos[n].tema).then(() => { S.mode = "play"; buildChapter(n); show("hud"); show("mute"); show("mapBtn"); S.p.x = +(q.get("x") || 190); S.g.x = S.p.x - 56; S.cam = clamp(S.p.x - S.W * .4, 0, WORLD - S.W); }); }
window.__nv = S; const letras = document.fonts ? Promise.race([Promise.all(["900 20px Nunito", "800 20px Nunito", '400 20px "Young Serif"', "400 20px Rotulador"].map(f => document.fonts.load(f))).catch(() => {}), wait(2500)]) : 0; Promise.all([letras, Pintura.ready, Lugares.ready, window.Figuras && Figuras.ready]).then(start); function start() { if (window.Calle && Calle.ok) { Calle.lienzo.className = "calle"; st.insertBefore(Calle.lienzo, $("mundo")); } resize(); /* las pinturas ya están: monta el escenario si se abrió antes de tiempo */ if (F3()) { Figuras.lienzo.classList.add("gl"); st.insertBefore(Figuras.lienzo, cv2); if (S.orbs.length) Figuras.luz(...SC[tema()].tint); }
let ritmo = 1 / 60, debe = 0, media = 16, espera = 0, last = performance.now(), failed = "";
(function loop(now) { const real = now - last, r = clamp(real / 1000, 0, .05); last = now; ritmo += (r - ritmo) * .15; debe = clamp(debe + r - ritmo, -.03, .03); const dt = Math.max(0, ritmo + debe * .12); debe -= debe * .12; // paso regular aunque algún fotograma llegue tarde media += (Math.min(real, 100) - media) * .04; espera += dt; if (espera > 2 && media > 21 && Escena.tres && Calle.ligera()) espera = 0; else if (espera > 2 && media > 21 && S.q > 1) { S.q = Math.max(1, S.q - .34); nitidez(); if (S.q <= 1 && window.Calle && Calle.alivia) { S.justo = true; Calle.alivia(); } espera = 0; }
  const juega = S.mode === "play"; if (juega !== S.juega) { S.juega = juega; document.body.classList.toggle("juega", juega); if (!juega) dedo(0); } if (juega && S.tactil) { const o = jugable(), u = o ? Retos.nombre(o.juego) : Lugares.cerca(S.p.x) || ""; if (u !== S.uso) { S.uso = u; $("padUse").classList.toggle("on", !!u); $("padUse").setAttribute("aria-label", u); } }
  S.dt = dt; try { update(dt); render(); } catch (e) { if (failed !== e.message) console.error(failed = e.message, e.stack); } requestAnimationFrame(loop); })(last); }
/** Lo que no está en el repositorio (historia, fotos, personajes) también se guarda para jugar sin conexión. */
function propios() { const l = new Set(["historia.js", ...Cancion.todas(), ...Object.values(CFG.escenas || {}), ...(CFG.casa && CFG.casa.angel ? [CFG.casa.angel.hoja] : [])]); performance.getEntriesByType("resource").forEach(e => { const u = e.name.split("?")[0]; if (/\/(personajes|fotos|canciones)\//.test(u)) l.add(u); }); CFG.capitulos.forEach(c => { if (c.mini) l.add(c.mini); c.recuerdos.forEach(m => m.foto && l.add(m.foto)); if (c.chat && c.chat.foto) l.add(c.chat.foto); }); (CFG.portada || []).forEach(u => l.add(u)); return [...l]; }
/** Abierto en el navegador del móvil (por ejemplo, desde el NFC): primero, cómo dejarlo como app. */
function instala() {
  const app = navigator.standalone || ["fullscreen", "standalone"].some(m => matchMedia(`(display-mode:${m})`).matches), movil = matchMedia("(pointer:coarse)").matches; let no = 0; try { no = sessionStorage.getItem("nv-aqui"); } catch (e) {}
  if (app || !movil || no || self !== top || q.has("cap")) return false;
  const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || /Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1; $("inIos").classList.toggle("hidden", !ios); $("inAnd").classList.toggle("hidden", ios); $("inFoto").onerror = e => e.target.remove(); show("instala");
  addEventListener("beforeinstallprompt", e => { e.preventDefault(); hide("inAnd"); show("inBtn"); $("inBtn").onclick = () => { e.prompt(); e.userChoice.then(r => { if (r.outcome === "accepted") hide("inBtn"); else { hide("inBtn"); show("inAnd"); } }); }; });
  addEventListener("appinstalled", () => { hide("inBtn"); hide("inAnd"); show("inYa"); });
  $("inNo").onclick = () => { try { sessionStorage.setItem("nv-aqui", 1); } catch (e) {} hide("instala"); }; return true;
}
// Al salir del juego la música se para; al volver, sigue. La primera canción se va bajando en la portada.
document.addEventListener("visibilitychange", () => { const ac = Snd.ac; if (ac) (document.hidden ? ac.suspend() : ac.resume()).catch(() => {}); });
{ const u = Cancion.M && Cancion.toca(CFG.capitulos[clamp(save.chap || 0, 0, LAST)].tema); if (u) Cancion.baja(u).catch(() => {}); }
try { // en un visor aislado, solo leer navigator.serviceWorker ya da error
  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) { navigator.serviceWorker.register("sw.js").catch(() => {}); const guarda = () => navigator.serviceWorker.ready.then(r => r.active.postMessage({ guarda: propios() })).catch(() => {}); if (instala()) guarda(); else setTimeout(guarda, 12000); }
} catch (e) { /* sin modo sin conexión */ }
})();
