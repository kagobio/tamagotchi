// Un acertijo por capítulo. Cada uno: { x, solved, hint, tap(wx,wy), update(dt,near), draw(ctx,t) }
(() => {
"use strict";
const GROUND = 360, PX = 2300;
const rnd = (n) => Math.floor(Math.random() * n);
const hit = (a, b, x, y, r) => Math.hypot(a - x, b - y) < r;

function glow(c, x, y, r, col, a) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, col.replace("A", a)); g.addColorStop(1, col.replace("A", 0)); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); }
function glyph(c, k, x, y, s, col) {
  c.save(); c.translate(x, y); c.fillStyle = col; c.strokeStyle = col; c.lineWidth = Math.max(1.5, s / 7); c.lineCap = "round";
  if (k === 0) { c.beginPath(); c.arc(0, 0, s * .45, 0, 7); c.fill(); for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * s * .62, Math.sin(a) * s * .62); c.lineTo(Math.cos(a) * s * .9, Math.sin(a) * s * .9); c.stroke(); } }
  if (k === 1) { c.beginPath(); c.arc(0, 0, s * .6, 0, 7); c.fill(); c.globalCompositeOperation = "destination-out"; c.beginPath(); c.arc(s * .3, -s * .15, s * .55, 0, 7); c.fill(); }
  if (k === 2) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.57 + i * .628, r = i % 2 ? s * .28 : s * .72; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); }
  if (k === 3) { for (let i = 0; i < 5; i++) { const a = i * 1.2566; c.beginPath(); c.ellipse(Math.cos(a) * s * .38, Math.sin(a) * s * .38, s * .3, s * .2, a, 0, 7); c.fill(); } c.fillStyle = "#fff3b0"; c.beginPath(); c.arc(0, 0, s * .2, 0, 7); c.fill(); }
  c.restore();
}

const Puzzles = {
  make(tema, env) {
    const P = { x: PX, solved: false, idle: 0, hint: "", near: false, t: 0 };
    const fin = () => { if (!P.solved) { P.solved = true; env.solve(); } };

    if (tema === "agua") { // Simon: repite la melodía del tren con las campanas
      P.hint = "Escucha al tren y repite su melodía tocando las campanas 🔔";
      const bells = [-100, 0, 100].map((d, i) => ({ x: PX + d, y: GROUND - 82, lit: 0, col: ["#ff9a6a", "#ffd86a", "#8fd8ff"][i] }));
      let seq = [rnd(3), rnd(3), rnd(3), rnd(3)], phase = "wait", step = 0, timer = 0, idx = 0, shake = 0;
      const play = () => { phase = "show"; step = 0; timer = .6; idx = 0; };
      const ring = i => { bells[i].lit = 1; env.chime(i * 2); };
      P.tap = (x, y) => {
        if (P.solved) return false;
        if (hit(PX - 190, GROUND - 60, x, y, 34)) { play(); return true; }
        if (phase !== "input") return false;
        const i = bells.findIndex(b => hit(b.x, b.y, x, y, 38)); if (i < 0) return false;
        ring(i); if (i === seq[idx]) { idx++; if (idx >= seq.length) { phase = "done"; setTimeout(fin, 500); } } else { shake = 1; phase = "wait"; timer = 1.1; setTimeout(play, 1000); } return true;
      };
      P.update = (dt, near) => {
        bells.forEach(b => b.lit = Math.max(0, b.lit - dt * 1.4)); shake = Math.max(0, shake - dt * 3);
        if (phase === "wait" && near && !P.started) { P.started = true; play(); }
        if (phase === "show") { timer -= dt; if (timer <= 0) { if (step < seq.length) { ring(seq[step]); step++; timer = .75; } else phase = "input"; } }
      };
      P.draw = (c, t) => {
        c.fillStyle = "#5c3d25"; c.fillRect(PX - 130, GROUND - 120, 260, 8); c.fillRect(PX - 130, GROUND - 120, 7, 120); c.fillRect(PX + 123, GROUND - 120, 7, 120);
        bells.forEach((b, i) => { const sw = Math.sin(t * 2 + i) * .04 + (b.lit ? Math.sin(t * 30) * .12 * b.lit : 0) + (shake ? Math.sin(t * 40) * .1 * shake : 0);
          c.save(); c.translate(b.x, GROUND - 112); c.rotate(sw); c.strokeStyle = "#3a2a1a"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, 12); c.stroke();
          glow(c, 0, 40, 56, "rgba(255,230,150,A)", b.lit * .7);
          c.fillStyle = b.col; c.beginPath(); c.moveTo(-22, 56); c.quadraticCurveTo(-24, 20, 0, 14); c.quadraticCurveTo(24, 20, 22, 56); c.fill(); c.fillStyle = "rgba(255,255,255,.35)"; c.fillRect(-14, 28, 4, 18); c.fillStyle = "#3a2a1a"; c.beginPath(); c.arc(0, 60, 5, 0, 7); c.fill(); c.restore(); });
        // trompeta para repetir
        c.fillStyle = "#e8c86a"; c.beginPath(); c.arc(PX - 190, GROUND - 60, 17, 0, 7); c.fill(); c.fillStyle = "#6a4a1a"; c.beginPath(); c.moveTo(PX - 196, GROUND - 66); c.lineTo(PX - 186, GROUND - 60); c.lineTo(PX - 196, GROUND - 54); c.fill();
        if (phase === "input" && !P.solved) { c.fillStyle = "rgba(255,255,255,.7)"; c.font = "bold 20px monospace"; c.textAlign = "center"; c.fillText("¡tu turno!", PX, GROUND - 135); }
      };
    }

    if (tema === "faroles") { // apaga/enciende vecinos hasta que todos brillen
      P.hint = "Enciende los 5 faroles: cada uno despierta también a sus vecinos";
      const L = [-200, -100, 0, 100, 200].map(d => ({ x: PX + d, y: GROUND - 90, on: true, v: 1 }));
      const press = i => [i - 1, i, i + 1].forEach(j => L[j] && (L[j].on = !L[j].on));
      do { for (let k = 0; k < 3; k++) press(rnd(5)); } while (L.every(l => l.on)); L.forEach(l => l.v = l.on ? 1 : 0);
      P.tap = (x, y) => {
        if (P.solved) return false; const i = L.findIndex(l => hit(l.x, l.y, x, y, 40)); if (i < 0) return false;
        press(i); env.chime(i); if (L.every(l => l.on)) setTimeout(fin, 600); return true;
      };
      P.update = dt => L.forEach(l => l.v += ((l.on ? 1 : 0) - l.v) * Math.min(1, dt * 6));
      P.draw = (c, t) => L.forEach((l, i) => {
        c.fillStyle = "#2a1a1a"; c.fillRect(l.x - 3, l.y + 16, 6, GROUND - l.y - 16); glow(c, l.x, l.y, 80, "rgba(255,180,90,A)", l.v * .6);
        c.fillStyle = "#2a1510"; c.fillRect(l.x - 12, l.y - 22, 24, 4); c.fillRect(l.x - 12, l.y + 18, 24, 4);
        c.fillStyle = l.v > .5 ? "#ffc468" : "#6a3b3a"; c.globalAlpha = .6 + .4 * l.v; c.beginPath(); c.ellipse(l.x, l.y, 16, 22, 0, 0, 7); c.fill(); c.globalAlpha = 1;
        c.strokeStyle = "#0004"; c.lineWidth = 1; c.beginPath(); c.moveTo(l.x - 15, l.y); c.lineTo(l.x + 15, l.y); c.stroke();
      });
    }

    if (tema === "banos") { // combinación: mira la clave en el pergamino y gira las ruedas
      P.hint = "Toca el pergamino para ver la clave y gira las ruedas para igualarla";
      const key = [rnd(4), rnd(4), rnd(4)], dials = [0, 1, 2].map(i => ({ x: PX - 80 + i * 80, y: GROUND - 64, v: (key[i] + 1 + rnd(3)) % 4, rot: 0 }));
      let show = 0; const SC = { x: PX - 220, y: GROUND - 50 };
      P.tap = (x, y) => {
        if (P.solved) return false;
        if (hit(SC.x, SC.y, x, y, 40)) { show = 3.2; env.blip(); return true; }
        const d = dials.find(d => hit(d.x, d.y, x, y, 36)); if (!d) return false;
        d.v = (d.v + 1) % 4; d.rot += 1.57; env.chime(d.v); if (dials.every((q, i) => q.v === key[i])) setTimeout(fin, 600); return true;
      };
      P.update = dt => { show = Math.max(0, show - dt); dials.forEach(d => d.rr = (d.rr || 0) + (d.rot - (d.rr || 0)) * Math.min(1, dt * 10)); };
      P.draw = (c, t) => {
        c.fillStyle = "#e9d9a8"; c.fillRect(SC.x - 20, SC.y - 22, 40, 44); c.strokeStyle = "#a07a3a"; c.lineWidth = 4; c.strokeRect(SC.x - 22, SC.y - 24, 44, 48); c.fillStyle = "#a07a3a"; c.font = "22px Georgia"; c.textAlign = "center"; c.fillText("?", SC.x, SC.y + 8);
        if (show > 0) { c.globalAlpha = Math.min(1, show); c.fillStyle = "rgba(20,10,10,.8)"; c.fillRect(SC.x - 60, SC.y - 100, 120, 48); key.forEach((k, i) => glyph(c, k, SC.x - 36 + i * 36, SC.y - 76, 22, "#ffd878")); c.globalAlpha = 1; }
        c.fillStyle = "#5a1a22"; c.fillRect(PX - 130, GROUND - 120, 260, 120); c.fillStyle = "#e6b84a"; c.fillRect(PX - 130, GROUND - 120, 260, 6);
        dials.forEach(d => { c.save(); c.translate(d.x, d.y); c.fillStyle = "#3a0f16"; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.fill(); c.strokeStyle = "#e6b84a"; c.lineWidth = 3; c.stroke(); glyph(c, d.v, 0, 0, 34, "#ffe29a"); c.restore(); });
      };
    }

    if (tema === "bosque") { // parejas de espíritus
      P.hint = "Despierta a los espíritus del bosque: encuentra las parejas";
      const sy = [0, 0, 1, 1, 2, 2].sort(() => Math.random() - .5), S = sy.map((g, i) => ({ g, x: PX - 250 + i * 100, y: GROUND - 34, up: false, done: false, f: 0 }));
      let lock = false;
      P.tap = (x, y) => {
        if (P.solved || lock) return false; const s = S.find(s => !s.up && !s.done && hit(s.x, s.y, x, y, 36)); if (!s) return false;
        s.up = true; env.chime(s.g * 2); const o = S.filter(q => q.up && !q.done);
        if (o.length === 2) { lock = true; setTimeout(() => { if (o[0].g === o[1].g) { o.forEach(q => q.done = true); env.chime(5); if (S.every(q => q.done)) setTimeout(fin, 500); } else o.forEach(q => q.up = false); lock = false; }, 900); } return true;
      };
      P.update = dt => S.forEach(s => s.f += ((s.up || s.done ? 1 : 0) - s.f) * Math.min(1, dt * 9));
      P.draw = (c, t) => S.forEach((s, i) => {
        const bob = Math.sin(t * 2 + i) * 2; c.save(); c.translate(s.x, s.y + bob);
        c.fillStyle = "#3a5f4a"; c.beginPath(); c.ellipse(0, 14, 32, 10, 0, 0, 7); c.fill();
        c.fillStyle = s.f > .5 ? "#2f7a62" : "#1f4a40"; c.beginPath(); c.ellipse(0, -2, 30, 26, 0, Math.PI, 0); c.fill(); c.fillRect(-30, -2, 60, 16);
        c.fillStyle = "#ffffff22"; c.beginPath(); c.arc(-10, -14, 6, 0, 7); c.fill();
        if (s.f > .05) { glow(c, 0, -8, 50, "rgba(200,255,170,A)", s.f * .7); glyph(c, s.g, 0, -6, 26 * s.f, "#eaffc8"); }
        else { c.fillStyle = "#cfe8c8aa"; c.beginPath(); c.arc(-8, -4, 3, 0, 7); c.arc(8, -4, 3, 0, 7); c.fill(); }
        c.restore();
      });
    }

    if (tema === "estrellas") { // une las estrellas en orden: forma un corazón
      P.hint = "Une las estrellas siguiendo la que parpadea ✦";
      const pts = [[0, 40], [-70, -10], [-70, -60], [-35, -90], [0, -60], [35, -90], [70, -60], [70, -10]].map(([dx, dy]) => ({ x: PX + dx, y: 190 + dy }));
      let n = 0, shake = 0;
      P.tap = (x, y) => {
        if (P.solved) return false; P.idle = 0; const i = pts.findIndex(p => hit(p.x, p.y, x, y, 34)); if (i < 0) return false;
        if (i === n) { n++; env.chime(n); if (n >= pts.length) setTimeout(fin, 700); } else shake = 1; return true;
      };
      P.update = dt => { shake = Math.max(0, shake - dt * 3); P.idle += dt; };
      P.draw = (c, t) => {
        c.strokeStyle = "rgba(255,240,190,.85)"; c.lineWidth = 2.2; c.beginPath(); for (let i = 0; i < Math.min(n, pts.length); i++) i ? c.lineTo(pts[i].x, pts[i].y) : c.moveTo(pts[i].x, pts[i].y); if (n >= pts.length) c.closePath(); c.stroke();
        pts.forEach((p, i) => { const next = i === n, pul = next ? .5 + .5 * Math.sin(t * 5) : 0, big = next && P.idle > 7 ? 1.6 : 1; glow(c, p.x, p.y, (24 + pul * 14) * big, "rgba(255,240,170,A)", i < n ? .8 : .3 + pul * .5); glyph(c, 2, p.x + (next && shake ? Math.sin(t * 50) * 3 : 0), p.y, 14 + (i < n ? 4 : 0), i < n ? "#fff6c8" : "#dcd8ff"); });
        // la tierra: pequeño telescopio
        c.fillStyle = "#3a2a22"; c.fillRect(PX - 4, GROUND - 40, 8, 40); c.fillStyle = "#6a5a50"; c.save(); c.translate(PX, GROUND - 42); c.rotate(-.7); c.fillRect(-4, -26, 12, 34); c.restore();
      };
    }
    P.cheat = fin; return P;
  }
};
window.Puzzles = Puzzles;
})();
