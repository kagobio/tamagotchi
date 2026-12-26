/** Minijuego: comer todos los tacos posibles del plato giratorio antes de que acabe el tiempo. */
(() => {
"use strict";
const TAU = Math.PI * 2, N = 9, DUR = 20, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, $ = id => document.getElementById(id);
const rng = s => () => (s = s * 16807 % 2147483647) / 2147483647;
let G = null, io = null; const lona = (w, h) => Object.assign(document.createElement("canvas"), { width: w, height: h });

// ───────────── Dibujo de los tacos (se pintan una vez) ─────────────
const sprites = {};
function taco(kind, bites) {
  const key = kind + bites; if (sprites[key]) return sprites[key]; const cv = lona(360, 260), c = cv.getContext("2d"), r = rng(kind * 77 + 5), hot = kind === 9; c.translate(180, 196);
  const shell = (dy, col, edge) => { const g = c.createLinearGradient(0, -120 + dy, 0, 40); g.addColorStop(0, col[0]); g.addColorStop(.6, col[1]); g.addColorStop(1, col[2]); c.beginPath(); c.moveTo(-138, 6 + dy); c.bezierCurveTo(-140, -70 + dy, -72, -124 + dy, 0, -124 + dy); c.bezierCurveTo(72, -124 + dy, 140, -70 + dy, 138, 6 + dy); c.bezierCurveTo(120, 42, -120, 42, -138, 6 + dy); c.closePath(); c.fillStyle = g; c.fill(); c.lineWidth = 4; c.strokeStyle = edge; c.stroke(); };
  c.save(); shell(-30, ["#d99a3a", "#b87424", "#8f5418"], "rgba(110,60,14,.7)");
  // relleno: carne, pimiento verde y queso fundido
  const meat = hot ? ["#a5200f", "#d23a18", "#7d140a"] : [["#6d3b20", "#8a5030", "#54290f"], ["#9a4a22", "#b9683a", "#70300f"], ["#7a5a34", "#a07c4c", "#5a3c1c"]][kind % 3];
  for (let i = 0; i < 74; i++) { const u = r() * 2 - 1, x = u * 122, y = -Math.sqrt(1 - u * u * .84) * 122 - 8 + r() * 34; c.fillStyle = meat[r() * 3 | 0]; c.beginPath(); c.ellipse(x, y, 9 + r() * 11, 7 + r() * 7, r() * 3, 0, 7); c.fill(); c.fillStyle = "rgba(255,220,170,.22)"; c.beginPath(); c.ellipse(x - 3, y - 4, 4, 2, r(), 0, 7); c.fill(); }
  for (let i = 0; i < 13; i++) { const u = r() * 1.9 - .95, x = u * 116, y = -Math.sqrt(1 - u * u * .84) * 124 - 6 + r() * 20; c.save(); c.translate(x, y); c.rotate(r() * 3); c.fillStyle = hot ? "#e8321a" : r() > .35 ? "#5f8f2e" : "#a4c14a"; c.beginPath(); c.roundRect(-13, -5, 26, 10, 5); c.fill(); c.fillStyle = "rgba(255,255,230,.35)"; c.fillRect(-8, -3, 14, 2); c.restore(); }
  shell(8, hot ? ["#f08a3c", "#d8602a", "#a83c18"] : ["#f8cf6e", "#eab04a", "#c98328"], "rgba(150,88,24,.8)");
  c.save(); c.globalCompositeOperation = "source-atop"; for (let i = 0; i < 46; i++) { const x = (r() - .5) * 260, y = -r() * 116 + 30; c.fillStyle = `rgba(${hot ? "120,30,10" : "150,84,20"},${.08 + r() * .22})`; c.beginPath(); c.ellipse(x, y, 4 + r() * 13, 3 + r() * 8, r() * 3, 0, 7); c.fill(); } c.restore();
  c.fillStyle = hot ? "#ffb04a" : "#fff3d2"; c.strokeStyle = "rgba(190,140,70,.35)"; c.lineWidth = 2; c.beginPath(); c.moveTo(-92, -76); for (let i = 0; i <= 8; i++) { const x = -92 + i * 23, y = -Math.sqrt(1 - (x / 150) ** 2) * 118 + 2, d = i % 2 ? 16 + r() * 44 : 6; c.quadraticCurveTo(x - 14, y + d, x - 4, y + d); c.quadraticCurveTo(x + 5, y + d, x + 6, y + 4); } c.lineTo(84, -100); c.quadraticCurveTo(0, -150, -92, -76); c.fill(); c.stroke();
  if (hot) { c.fillStyle = "#d41f12"; c.strokeStyle = "#7d0d08"; c.lineWidth = 3; c.beginPath(); c.moveTo(-40, -112); c.bezierCurveTo(0, -150, 60, -140, 84, -92); c.bezierCurveTo(44, -112, 0, -100, -34, -92); c.closePath(); c.fill(); c.stroke(); c.strokeStyle = "#4d8a2a"; c.lineWidth = 7; c.lineCap = "round"; c.beginPath(); c.moveTo(-38, -102); c.quadraticCurveTo(-56, -106, -62, -122); c.stroke(); }
  c.restore(); c.globalCompositeOperation = "destination-out";
  for (let i = 0; i < bites; i++) { const [x, y] = [[104, -88], [34, -96]][i]; for (const [a, b, s] of [[0, 0, 46], [-30, 20, 30], [22, 40, 34], [-8, 44, 30]]) { c.beginPath(); c.arc(x + a, y + b - 10, s, 0, 7); c.fill(); } }
  return sprites[key] = cv;
}

/** Fachada: portal azul, rótulo rojo y puertas de cristal. (x, y) es el centro del umbral. */
let muro = null; const fachs = {};
function granito() {
  if (muro) return muro; muro = lona(1000, 1160); const f = muro.getContext("2d"), r = rng(9);
  for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const v = 146 + r() * 18 | 0; f.fillStyle = "#5c5650"; f.fillRect(j * 250 - (i % 2 ? 125 : 0), i * 145, 250, 145); f.fillStyle = `rgb(${v},${v - 6},${v - 16})`; f.fillRect(j * 250 - (i % 2 ? 125 : 0), i * 145, 247, 142); }
  for (let i = 0; i < 9000; i++) { f.fillStyle = r() > .5 ? "rgba(50,46,46,.2)" : "rgba(255,250,240,.2)"; f.fillRect(r() * 1000, r() * 1160, 3, 3); } return muro;
}
function fachada(c, x, y, s, noche) {
  let fach = fachs[+!!noche]; if (!fach) {
    fach = fachs[+!!noche] = lona(1000, 1160); const f = fach.getContext("2d"), X = 500; const box = (col, a, b, w, h, q = 0) => { f.fillStyle = col; f.beginPath(); f.roundRect(a, b, w, h, q); f.fill(); };
    f.drawImage(granito(), 0, 0); if (noche) { f.fillStyle = "rgba(22,22,84,.62)"; f.fillRect(0, 0, 1000, 1160); }
    box("#123a86", 88, 40, 824, 1120, 8); box("#1d5dc4", 98, 50, 804, 1110, 6); box("rgba(255,255,255,.14)", 98, 50, 804, 10, 4);
    box("#c5271c", 186, 330, 628, 830); box("#e23b2a", 194, 338, 612, 822); box("#1a1413", 222, 366, 556, 794);
    const g = f.createRadialGradient(X, 620, 30, X, 700, 460); g.addColorStop(0, "#e9a45a"); g.addColorStop(.5, "#7a3f24"); g.addColorStop(1, "#1d1210"); f.fillStyle = g; f.fillRect(222, 366, 556, 794);
    for (const [a, b] of [[330, 470], [500, 440], [670, 470]]) { f.strokeStyle = "#1a1210"; f.lineWidth = 4; f.beginPath(); f.moveTo(a, 366); f.lineTo(a, b); f.stroke(); const l = f.createRadialGradient(a, b, 4, a, b, 90); l.addColorStop(0, "rgba(255,238,180,1)"); l.addColorStop(.2, "rgba(255,206,120,.6)"); l.addColorStop(1, "rgba(255,190,90,0)"); f.fillStyle = l; f.fillRect(a - 90, b - 90, 180, 180); }
    box("#3a1c12", 260, 830, 480, 190, 6); box("#a8482a", 260, 820, 480, 22, 4); for (let i = 0; i < 12; i++) box(["#5e7f3a", "#c98a2e", "#8f2a1c", "#d9cbb0"][i % 4], 300 + i * 34, 770 - (i % 3) * 8, 14, 52 + (i % 3) * 8, 4);
    for (const a of [222, 502]) { f.strokeStyle = "#a9adb2"; f.lineWidth = 12; f.strokeRect(a + 6, 372, 264, 782); f.fillStyle = "rgba(200,225,240,.1)"; f.fillRect(a + 6, 372, 264, 782); f.fillStyle = "rgba(255,255,255,.12)"; f.beginPath(); f.moveTo(a + 60, 378); f.lineTo(a + 150, 378); f.lineTo(a + 40, 900); f.lineTo(a + 12, 900); f.fill(); } box("#d4d7da", 482, 700, 10, 170, 5); box("#d4d7da", 508, 700, 10, 170, 5);
    // rótulo de letras rojas en arco, dibujadas a mano
    const L = { T: "0,0 100,0 100,34 68,34 68,130 32,130 32,34 0,34", A: "32,0 72,0 106,130 70,130 64,104 40,104 34,130 -2,130|46,74 58,74 52,44", K: "0,0 36,0 36,44 66,0 106,0 72,56 108,130 68,130 46,84 36,96 36,130 0,130", O: "24,0 78,0 102,26 102,104 78,130 24,130 0,104 0,26|38,34 64,34 66,96 36,96", S: "22,0 100,0 100,34 40,34 40,48 80,48 100,66 100,110 78,130 0,130 0,96 62,96 62,82 20,82 0,64 0,20" }, W = io && io.rotulo || "TACOS", n = W.length;
    [...W].forEach((ch, i) => { const p = new Path2D((L[ch] || L.O).split("|").map(q => "M" + q.split(" ").join("L") + "Z").join("")), u = i - (n - 1) / 2; f.save(); f.translate(X + u * 142 - 62, 122 + u * u * 9); f.rotate(u * .045); f.scale(1.22, 1.22 + Math.abs(u) * .09); f.lineJoin = "round"; f.strokeStyle = "#0c2350"; f.lineWidth = 20; f.stroke(p); f.strokeStyle = "#fff4e4"; f.lineWidth = 9; f.stroke(p); f.fillStyle = "#e32a1e"; f.fill(p, "evenodd"); f.restore(); });
  }
  c.drawImage(fach, x - 500 * s, y - 1160 * s, 1000 * s, 1160 * s);
}

let mesa = null;
function tablero(c, W, H, y) { // madera clara gastada con cenefa pintada
  if (!mesa || mesa.width !== Math.ceil(W)) { mesa = lona(Math.ceil(W), Math.ceil(H - y)); const m = mesa.getContext("2d"), r = rng(31), h = H - y, g = m.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#a98d72"); g.addColorStop(1, "#dcc6a8"); m.fillStyle = g; m.fillRect(0, 0, W, h);
    for (let i = -14; i <= 14; i++) { const a = W / 2 + i * 78, b = W / 2 + i * 150; m.fillStyle = `rgba(${r() > .5 ? "255,240,214" : "96,62,38"},${.04 + r() * .09})`; m.beginPath(); m.moveTo(a, 0); m.lineTo(a + 78, 0); m.lineTo(b + 150, h); m.lineTo(b, h); m.fill(); m.strokeStyle = "rgba(70,42,26,.5)"; m.lineWidth = 2; m.beginPath(); m.moveTo(a, 0); m.lineTo(b, h); m.stroke(); }
    for (let i = 0; i < 240; i++) { const u = (r() - .5) * 28, v = r() * h, k = 78 + 72 * v / h; m.strokeStyle = `rgba(90,56,34,${r() * .2})`; m.lineWidth = 1; m.beginPath(); m.moveTo(W / 2 + u * k, v); m.lineTo(W / 2 + u * (k + 72 * 30 / h), v + 30); m.stroke(); }
    for (let i = 0; i < W / 46; i++) { const x = i * 46 + 10; m.fillStyle = ["#c8402e", "#2f7d6a", "#e2a93a"][i % 3]; m.globalAlpha = .7; m.beginPath(); m.moveTo(x, 8); m.lineTo(x + 20, 14); m.lineTo(x, 20); m.lineTo(x - 20, 14); m.fill(); } m.globalAlpha = 1; m.fillStyle = "rgba(255,248,230,.5)"; m.fillRect(0, 0, W, 3); }
  c.drawImage(mesa, 0, y);
}

// ───────────── Juego ─────────────
const nuevo = (hot, r = Math.random) => ({ kind: hot ? 9 : r() * 6 | 0, bites: 0, a: 0, shake: 0, wait: 0 });
function start(opts) {
  io = opts; G = { fase: "intro", t: 0, left: DUR, rot: 0, vel: .4, dir: 1, giro: 6, n: 0, racha: 0, mejor: 0, fiesta: 0, pica: 0, el: 0, ella: 0, turno: 0, fx: [], slots: Array.from({ length: N }, () => nuevo(false)), rec: opts.record || 0, teclas: false, ult: {}, tiem: 0 };
  $("tkT").textContent = opts.titulo; $("tkP").textContent = "Toca los tacos: dos bocados y otro. Los rojos pican. Si coméis los dos a la vez, uno por cada lado, cuenta doble."; $("tkGo").textContent = "A comer"; $("tkGo").classList.remove("otra"); $("tkEnd").classList.add("hidden"); $("takos").classList.remove("hidden"); $("tkGo").focus({ preventScroll: true });
}
function go() { const fresh = G.fase === "fin"; if (fresh) { const o = { ...io, record: G.rec }; start(o); } G.fase = "listo"; G.cuenta = 3; $("takos").classList.add("hidden"); }
function fin() {
  G.fase = "fin"; const nuevoRec = G.n > G.rec; G.rec = Math.max(G.rec, G.n); io.guarda(G.rec); io.chime(3);
  $("tkT").textContent = G.n + (G.n === 1 ? " taco" : " tacos"); $("tkP").textContent = (G.n < 8 ? "Hoy veníais sin hambre." : G.n < 17 ? "Cena más que digna." : G.n < 28 ? "Habéis dejado la cocina temblando." : "Os van a poner una placa en la mesa.") + (nuevoRec ? " ¡Nuevo récord!" : " Vuestro récord: " + G.rec + "."); $("tkGo").textContent = "Otra ronda"; $("tkGo").classList.add("otra"); $("tkEnd").classList.remove("hidden");
  setTimeout(() => { if (G && G.fase === "fin") { $("takos").classList.remove("hidden"); $("tkEnd").focus({ preventScroll: true }); } }, 900);
}
const geo = (W, H) => ({ cx: W / 2, cy: H * .745, rx: Math.min(290, W * .4), ry: Math.min(290, W * .4) * .34 });
function lugar(i, W, H) { const g = geo(W, H), a = G.rot + i * TAU / N, d = Math.sin(a); return { x: g.cx + Math.cos(a) * g.rx * .74, y: g.cy + d * g.ry * .74 - 8, d, s: .36 + d * .075 }; }
function muerde(i, W, H) {
  const s = G.slots[i], p = lugar(i, W, H); if (G.fase !== "juego" || G.pica > 0 || s.wait > 0) return; const quien = Math.abs(p.x - W / 2) < 40 ? (G.turno ^= 1) ? "el" : "ella" : p.x < W / 2 ? "el" : "ella"; G[quien] = 1; G.boca = { ...G.boca, [quien]: s.kind };
  const migas = (n, col) => { for (let k = 0; k < n; k++) G.fx.push({ x: p.x, y: p.y - 40, vx: (Math.random() - .5) * 260, vy: -80 - Math.random() * 180, life: .6, c: col[k % col.length] }); };
  if (s.kind === 9) { G.pica = 1.4; G.racha = 0; G.quema = quien; s.wait = .8; migas(14, ["#ff5a2a", "#ffb04a"]); G.tiem = .7; G.fx.push({ x: p.x, y: p.y - 70, vx: 0, vy: -50, life: 1.2, txt: "¡Pica!", c: "#ff5638" }); io.mal(); return; }
  s.bites += G.fiesta > 0 ? 3 : 1; s.shake = 1; migas(6, ["#eab04a", "#5f8f2e", "#8a5030", "#fff3d2"]); io.bocado(G.racha);
  if (s.bites >= 3 || s.bites === 2) { G.n++; G.racha++; const otro = quien === "el" ? "ella" : "el"; if (G.t - (G.ult[otro] || -9) < .35) { G.n++; G.ult = {}; G.tiem = Math.max(G.tiem, .4); if (!G.fx.some(f => f.big)) G.fx.push({ x: W / 2, y: H * .56, vx: 0, vy: -50, life: 1, txt: "¡A la vez! +1", c: "#8fd0ff", big: 1 }); io.chime(1); } else G.ult[quien] = G.t; G.tiem = Math.max(G.tiem, G.fiesta ? .3 : .14); G.mejor = Math.max(G.mejor, G.racha); s.wait = .38; G.fx.push({ x: p.x, y: p.y - 74, vx: 0, vy: -70, life: .9, txt: "+1", c: "#fff6e6" }); if (!G.fiesta && G.racha % 10 === 0) { G.fiesta = 5; G.tiem = .8; G.des = .5; G.slots.forEach(q => { if (q.kind === 9) Object.assign(q, nuevo(false)); }); G.fx.push({ x: W / 2, y: H * .5, vx: 0, vy: -26, life: 1.7, txt: "¡Hambre voraz! De un bocado", c: "#ffd65c", big: 1 }); io.chime(4); } }
}
function toca(x, y, W, H) { if (!G || G.fase !== "juego") return; let best = -1, bd = 78; for (let i = 0; i < N; i++) { const p = lugar(i, W, H), d = Math.hypot(p.x - x, (p.y - 26 - y) * 1.15) - p.d * 14; if (d < bd && G.slots[i].wait <= 0) { bd = d; best = i; } } if (best >= 0) muerde(best, W, H); }
const delante = () => { let b = 0, m = -2; for (let i = 0; i < N; i++) { const d = Math.sin(G.rot + i * TAU / N); if (d > m) { m = d; b = i; } } return b; };
function tecla(k, W, H) { if (k !== " " && k !== "Enter" && k !== "ArrowDown") return false; if (G.fase !== "juego") return false; G.teclas = true; muerde(delante(), W, H); return true; }
let sac = 0;
function sacude() { const k = G ? G.tiem ** 2 * 13 : 0, st = $("stage").style; if (k > .05) { const t = performance.now() / 1000; st.translate = `${(Math.sin(t * 71) * k).toFixed(1)}px ${(Math.cos(t * 83) * k * .8).toFixed(1)}px`; st.scale = "1.035"; sac = 1; } else if (sac) { st.translate = st.scale = ""; sac = 0; } }
function update(dt) {
  if (!G) return; G.t += dt; G.tiem = Math.max(0, G.tiem - dt * 2.4); G.des = Math.max(0, (G.des || 0) - dt * 2); sacude(); for (const k of ["el", "ella"]) G[k] = Math.max(0, G[k] - dt * 2.6);
  G.fx = G.fx.filter(f => { f.x += f.vx * dt; f.y += f.vy * dt; if (!f.txt) f.vy += 620 * dt; return (f.life -= dt) > 0; }); G.slots.forEach(s => { s.a = Math.min(1, s.a + dt * 5); s.shake = Math.max(0, s.shake - dt * 5); });
  if (G.fase === "listo") { const a = Math.ceil(G.cuenta); G.cuenta -= dt * 1.4; if (Math.ceil(G.cuenta) !== a) io.blip(); if (G.cuenta <= 0) { G.fase = "juego"; io.chime(1); } }
  const u = 1 - G.left / DUR; G.giro -= dt; if (G.giro < 0 && G.fase === "juego") { G.dir *= -1; G.giro = 4 + Math.random() * 4; } G.vel = lerp(G.vel, G.dir * (G.fase === "juego" ? .4 + u * .6 : .22), Math.min(1, dt * 3)); G.rot += G.vel * dt; if (G.fase !== "juego") return;
  G.left = Math.max(0, G.left - dt); G.pica = Math.max(0, G.pica - dt); G.fiesta = Math.max(0, G.fiesta - dt);
  for (let i = 0; i < N; i++) { const s = G.slots[i]; if (s.wait > 0 && (s.wait -= dt) <= 0) { const hots = G.slots.filter(q => q.kind === 9 && q.wait <= 0).length; G.slots[i] = nuevo(!G.fiesta && hots < 1 + (u * 2.6 | 0) && Math.random() < .2 + u * .16); } }
  if (G.left <= 0) fin();
}
/** Pared y fachada: no cambian, se pintan una sola vez. */
function pared(W, H, k) { const cv = lona(Math.round(W * k), Math.round(H * k)), c = cv.getContext("2d"), ty = H * .56; c.scale(k, k); const cielo = c.createLinearGradient(0, 0, 0, ty); cielo.addColorStop(0, "#a09a90"); cielo.addColorStop(1, "#8a8378"); c.fillStyle = cielo; c.fillRect(0, 0, W, H);
  const s = H * .00118, fy = 1160 * s - H * .1; for (const m of [-1, 1]) c.drawImage(granito(), W / 2 + (m * 1000 - 500) * s, fy - 1160 * s, 1001 * s, 1160 * s);
  fachada(c, W / 2, fy, s); const luz = c.createLinearGradient(0, 0, 0, ty); luz.addColorStop(0, "rgba(30,14,40,.12)"); luz.addColorStop(1, "rgba(30,14,40,.5)"); c.fillStyle = luz; c.fillRect(0, 0, W, ty); return cv; }
function draw(c, W, H, elenco) {
  if (!G) return; const g = geo(W, H), ty = H * .56, t = G.t; 
  const come = e => Math.sin(Math.min(1, e) * Math.PI), out = { x: W / 2, y: ty, t, el: come(G.el), ella: come(G.ella), pica: G.pica > 0 ? G.quema : "", fiesta: G.fiesta > 0 || G.fase === "fin" }; elenco(c, out);
  for (const q of ["el", "ella"]) { const m = out.mano && out.mano[q]; if (m && G[q] > .12) { const b = taco(G.boca[q], G[q] < .55 ? 1 : 0), z = .17, B = out.boca[q], k = Math.min(1, out[q] * 1.2); c.save(); c.translate(m[0] + (B[0] - m[0]) * k * .7, m[1] + (B[1] + 20 - m[1]) * k * .7); c.rotate(q === "el" ? -.15 : .15); c.drawImage(b, -180 * z, -130 * z, 360 * z, 260 * z); c.restore(); } if (m && G.pica > 0 && G.quema === q) for (let i = 0; i < 7; i++) { const l = (t * 1.6 + i / 7) % 1; c.fillStyle = `rgba(${255},${120 + l * 110 | 0},${60 + l * 160 | 0},${(1 - l) * .75})`; c.beginPath(); c.arc(out.boca[q][0] + (q === "el" ? 1 : -1) * l * 60 + Math.sin(i * 9) * 8, out.boca[q][1] - l * 46, 4 + l * 15, 0, 7); c.fill(); } }
  tablero(c, W, H, ty);
  // plato giratorio
  c.fillStyle = "rgba(40,20,14,.35)"; c.beginPath(); c.ellipse(g.cx, g.cy + 20, g.rx * 1.06, g.ry * 1.1, 0, 0, 7); c.fill(); const pl = c.createLinearGradient(0, g.cy - g.ry, 0, g.cy + g.ry); pl.addColorStop(0, "#38332f"); pl.addColorStop(1, "#1b1817"); c.fillStyle = "#0f0d0c"; c.beginPath(); c.ellipse(g.cx, g.cy + 9, g.rx, g.ry, 0, 0, 7); c.fill(); c.fillStyle = pl; c.beginPath(); c.ellipse(g.cx, g.cy, g.rx, g.ry, 0, 0, 7); c.fill(); c.strokeStyle = "rgba(255,240,220,.22)"; c.lineWidth = 2; c.stroke(); c.beginPath(); c.ellipse(g.cx, g.cy, g.rx * .93, g.ry * .92, 0, 0, 7); c.stroke();
  const capas = Array.from({ length: N }, (_, i) => ({ i, ...lugar(i, W, H) })).sort((a, b) => a.d - b.d); let lima = false; const limas = () => { for (let i = 0; i < 8; i++) { const a = G.rot + i * TAU / 8, x = g.cx + Math.cos(a) * g.rx * .24, y = g.cy + Math.sin(a) * g.ry * .24 - 12; c.fillStyle = i % 3 ? "#7fa832" : "#d8465f"; c.beginPath(); c.ellipse(x, y, 25, 17, a, 0, 7); c.fill(); c.fillStyle = i % 3 ? "#dcea9c" : "#f6a3b0"; c.beginPath(); c.ellipse(x, y - 3, 20, 12, a, 0, 7); c.fill(); } };
  for (const p of capas) { if (!lima && p.d > 0) { limas(); lima = true; } const q = G.slots[p.i]; if (q.wait > 0) continue; const z = p.s * (.6 + .4 * (1 - (1 - q.a) ** 3)), sp = taco(q.kind, Math.min(2, q.bites)); c.save(); c.translate(p.x, p.y + Math.sin(q.shake * 14) * 3); c.rotate(Math.cos(G.rot + p.i * TAU / N) * .16 + Math.sin(q.shake * 20) * .06 * q.shake); if (G.teclas && p.i === delante()) { c.fillStyle = "rgba(255,214,92,.5)"; c.beginPath(); c.ellipse(0, 6, 64, 20, 0, 0, 7); c.fill(); } c.drawImage(sp, -180 * z, -196 * z, 360 * z, 260 * z); c.restore();
    if (q.kind === 9) for (let k = 0; k < 3; k++) { const l = (t * .8 + k / 3 + p.i * .13) % 1; c.fillStyle = `rgba(255,96,50,${(1 - l) * .4})`; c.beginPath(); c.arc(p.x + Math.sin(l * 6 + k * 2) * 9, p.y - 56 - l * 40, 4 + l * 9, 0, 7); c.fill(); } }
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round"; const texto = (s, x, y, px, col) => { c.font = `400 ${px * 1.25}px Rotulador,cursive`; c.strokeStyle = "rgba(40,14,20,.85)"; c.lineWidth = px * .2; c.strokeText(s, x, y); c.fillStyle = col; c.fillText(s, x, y); };
  if (window.Retos) { if (G.fiesta > 0) Retos.fiebre(c, W, H, G.fiesta, 5, t); if (G.fase === "juego" && !G.n && G.left < DUR - .4) { const i = delante(), p = lugar(i, W, H); if (G.slots[i].kind !== 9) Retos.dedo(c, t, [p.x, p.y - 20]); } } if (G.des > .01) { c.globalAlpha = G.des; c.fillStyle = "#fff6e0"; c.fillRect(0, 0, W, H); c.globalAlpha = 1; }
  for (const f of G.fx) { c.globalAlpha = clamp(f.life * 2.4, 0, 1); if (f.txt) { f.v0 = f.v0 || f.life; const a = f.v0 - f.life; texto(f.txt, f.x, f.y, (f.big ? 46 : 32) * Math.max(.1, 1 - Math.exp(-a * 11) * Math.cos(a * 19) * .75), f.c); } else { c.fillStyle = f.c; c.beginPath(); c.arc(f.x, f.y, 4, 0, 7); c.fill(); } } c.globalAlpha = 1;
  if (G.fase === "listo") texto(String(Math.max(1, Math.ceil(G.cuenta))), W / 2, H * .5, 120, "#ffd65c");
  if (G.fase === "juego" || G.fase === "listo") { const w = Math.min(330, W * .3), x = W - w - 118, f = G.left / DUR, l = (a, g, k) => { c.strokeStyle = k; c.lineWidth = g; c.beginPath(); c.moveTo(x, 38); c.lineTo(x + Math.max(.01, a) * w, 38); c.stroke(); }; c.drawImage(taco(1, 0), 24, 14, 90, 65); Art.rotulo(c, String(G.n), 122, 48, 34, "#1b2333", "left"); c.lineCap = "round"; l(1, 17, "#fdfcfa"); l(1, 7, "#cfd3d9"); l(f, 7, "#e8402f"); if (G.racha > 2) { c.textAlign = "right"; texto("Racha " + G.racha, W - 112, 80, 28, "#ffd65c"); } }
}
$("tkGo").onclick = go; $("tkEnd").onclick = () => { $("takos").classList.add("hidden"); const f = io.fin; G = null; sacude(); f(); };
window.Takos = { start, update, draw, toca, tecla, pared, local: rotulo => { io = io || { rotulo }; const v = lona(1000, 1160); fachada(v.getContext("2d"), 500, 1160, 1, true); return v; }, dbg: () => G, lugar: (i, W, H) => lugar(i, W, H) };
})();
