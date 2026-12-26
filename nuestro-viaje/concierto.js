"use strict";
/* Epílogo opcional, después de la carta: a oscuras se anuncia la siguiente pantalla, la canción rompe y se encienden las luces.
   CFG.sorpresa.concierto = { antes, titulo, fecha, rotulo, texto, desde, golpe, bpm }
   desde/golpe: segundos de la canción en que se entra y en que rompe; bpm: para que luces y público vayan a compás. */
window.Concierto = (() => {
  const $ = id => document.getElementById(id), TAU = Math.PI * 2, IW = 1600, IH = 740, img = {}, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), suave = t => (t = clamp(t, 0, 1), t * t * (3 - 2 * t));
  const FOCOS = [263, 371, 478, 585, 692, 800, 907, 1014, 1121, 1229, 1336], TONO = ["255,74,122", "255,170,80", "140,110,255", "80,170,255"], PAPEL = ["#ff5a4a", "#ffd65c", "#fdfcfa", "#7fc4ff", "#c08aff"];
  let ancho = 1100, g = null, io = null, e = null, cargas = null;
  const carga = () => cargas || (cargas = Promise.all([["fondo", "concierto"], ["lejos", "publico-lejos"], ["medio", "publico-medio"], ["cerca", "publico-cerca"]].map(([k, f]) => new Promise(ok => { const i = new Image(); i.onload = () => { img[k] = i; ok(); }; i.onerror = () => { cargas = null; ok(); }; i.src = `pintura/${f}.webp`; }))));
  const lapso = () => Math.max(3.6, (g.golpe || 0) - (g.desde || 0) || 0);
  /** Empieza a oscuras. La cuenta la lleva el juego, así que si se bloquea el móvil se queda en pausa. */
  async function abre(cfg, api) {
    g = cfg; io = api; await Promise.race([carga(), new Promise(r => setTimeout(r, 4000))]); e = { t: -lapso(), luz: 0, conf: [], beso: 0, fin: 0 };
    $("ctA").textContent = g.antes || "Siguiente pantalla"; $("ctB").textContent = g.titulo || "Un concierto"; $("ctF").textContent = g.fecha || ""; $("ctT").textContent = g.texto || ""; const c = $("concierto"); c.className = "screen"; setTimeout(() => c.classList.add("uno"), 500);
  }
  function update(dt) {
    if (!e) return; const a = e.t; e.t += dt; if (a < 0) { const s = io.hora(); if (s !== null && s < g.golpe + 1 && s > g.desde - .1) e.t = s - g.golpe; } const c = $("concierto");
    if (e.t > -lapso() * .52) c.classList.add("dos"); if (e.t > -.42) c.classList.add("negro");
    if (a < 0 && e.t >= 0) { c.classList.add("ya"); e.luz = 1; for (let i = 0; i < 150; i++) e.conf.push(papel(true)); io.golpe(); }
    if (e.t < 0) return; e.luz = Math.max(0, e.luz - dt * 1.5); if (e.t > 1.6) c.classList.add("tres"); if (e.t > 7) c.classList.add("fin");
    for (const p of e.conf) { p.vy += dt * (p.vy < 70 ? 230 : -120); p.vx *= 1 - dt * .9; p.x += (p.vx + Math.sin(e.t * 2 + p.f) * 24) * dt; p.y += p.vy * dt; p.g += p.w * dt; } e.conf = e.conf.filter(p => p.y < 580); if (e.conf.length < 34) e.conf.push(papel(false));
  }
  const papel = tiro => { const s = Math.random() < .5 ? -1 : 1; return { x: (tiro ? .5 + s * .52 : Math.random()) * ancho, y: tiro ? 330 + Math.random() * 90 : -12, vx: tiro ? -s * (90 + Math.random() * 520) : 0, vy: tiro ? -240 - Math.random() * 330 : 60, g: Math.random() * 6, w: (Math.random() - .5) * 9, f: Math.random() * 6, c: PAPEL[Math.random() * PAPEL.length | 0], z: 3 + Math.random() * 3.4 }; };
  /** atras: escenario, haces y público; delante: la fila de delante, el confeti y el fogonazo. Entre los dos van las figuras. */
  function draw(a, d, W, H, elenco) {
    ancho = W; if (!e || e.t < 0 || !img.fondo) { a.fillStyle = "#050308"; a.fillRect(0, 0, W, H); return false; }
    const t = e.t, z = 1.06 - .06 * suave(t / 5), k = Math.max(W / IW, H / IH) * z, ox = (W - IW * k) / 2, oy = H - IH * k + 14 * (z - 1), X = x => ox + x * k, Y = y => oy + y * k, pul = t * (g.bpm || 100) / 60, bota = Math.pow(Math.abs(Math.sin(pul * Math.PI)), .8), foto = (c, i, dy = 0, m = 1) => { const w = IW * k * m; c.drawImage(i, (W - w) / 2, oy + IH * k - IH * k * m + dy, w, IH * k * m); };
    a.drawImage(img.fondo, ox, oy, IW * k, IH * k);
    if (g.rotulo) { a.save(); a.textAlign = "center"; a.textBaseline = "middle"; a.fillStyle = "rgba(38,10,72,.92)"; a.font = `900 ${66 * k}px Nunito,sans-serif`; a.fillText(g.rotulo, X(800), Y(322), 236 * k); a.restore(); }
    a.save(); a.globalCompositeOperation = "lighter"; const br = .6 + .4 * Math.pow(1 - (pul % 1), 2);
    FOCOS.forEach((x, i) => { const s = Math.sin(t * .9 + i * .55 + (Math.floor(pul / 8) % 2 ? i * .9 : 0)), an = s * .62 + (800 - x) / 2600, l = 640 * k, x0 = X(x), y0 = Y(60), c = TONO[(i + Math.floor(pul / 4)) % 4], q = a.createLinearGradient(x0, y0, x0 + Math.sin(an) * l, y0 + Math.cos(an) * l); q.addColorStop(0, `rgba(${c},${.5 * br})`); q.addColorStop(.35, `rgba(${c},${.17 * br})`); q.addColorStop(1, `rgba(${c},0)`); a.fillStyle = q; a.beginPath(); for (const [b, r] of [[-1, 0], [-1, 1], [1, 1], [1, 0]]) { const w = b * (5 + r * 62) * k; a.lineTo(x0 + Math.sin(an) * l * r + Math.cos(an) * w, y0 + Math.cos(an) * l * r - Math.sin(an) * w); } a.fill(); });
    const n = a.createRadialGradient(X(800), Y(430), 0, X(800), Y(430), 620 * k); n.addColorStop(0, `rgba(255,120,90,${.16 + .1 * br})`); n.addColorStop(1, "rgba(120,40,160,0)"); a.fillStyle = n; a.fillRect(0, 0, W, H); a.restore();
    if (img.lejos) foto(a, img.lejos, 3 - bota * 4 * k); if (img.medio) foto(a, img.medio, 5 - Math.pow(Math.abs(Math.sin(pul * Math.PI + .5)), .8) * 8 * k, 1.02);
    const s = a.createLinearGradient(0, Y(560), 0, H); s.addColorStop(0, "rgba(6,3,12,0)"); s.addColorStop(1, "rgba(6,3,12,.92)"); a.fillStyle = s; a.fillRect(0, Y(560), W, H);
    // bailan, y de vez en cuando se besan
    const ci = (t + 12) % 26, be = suave((ci - 18.5) / 1.6) * (1 - suave((ci - 24.4) / 1.2)), px = W * .5 - 215; if (ci > 18.3 && ci < 25.7) elenco.beso(d, { x: px, y: H * 1.42, z: 2.75, t, k: be, vaiven: .5, luz: ["#ff7a58", .62] }); else elenco.pareja(d, { x: px, y: H * 1.3 + Math.abs(Math.sin(pul * Math.PI)) * -5, s: 2.45, dir: 1, fiesta: pul + 1, t, luz: ["#ff7a58", .62] });
    const v = d.createLinearGradient(0, H * .72, 0, H); v.addColorStop(0, "rgba(6,3,12,0)"); v.addColorStop(1, "rgba(6,3,12,.8)"); d.fillStyle = v; d.fillRect(0, H * .7, W, H * .3);
    if (img.cerca) foto(d, img.cerca, 12 - Math.pow(Math.abs(Math.sin(pul * Math.PI + 1)), .8) * 13 * k, 1.06);
    for (const p of e.conf) { d.save(); d.translate(p.x, p.y); d.rotate(p.g); d.scale(1, .35 + .65 * Math.abs(Math.sin(p.g * 1.7 + p.f))); d.fillStyle = p.c; d.fillRect(-p.z, -p.z * .7, p.z * 2, p.z * 1.4); d.restore(); }
    if (e.luz > 0) { d.fillStyle = `rgba(255,244,226,${e.luz * e.luz})`; d.fillRect(0, 0, W, H); } return true;
  }
  const cierra = () => { e = null; $("concierto").className = "screen hidden"; };
  return { abre, update, draw, cierra, carga, get t() { return e ? e.t : null; }, set t(v) { if (e) e.t = v; } };
})();
