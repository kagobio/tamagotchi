// Estilo cartoon: personajes cabezones con contorno grueso.
(() => {
"use strict";
const INK = "#1d1430", SKIN = "#ffd9b5";
window.Cartoon = {
  person(ctx, x, y, dir, ph, moving, girl, C, t) {
    const hair = girl ? C.ellaPelo : C.elPelo, cloth = girl ? C.ellaRopa : C.elRopa;
    const sw = moving ? Math.sin(ph) : 0, bob = moving ? Math.abs(Math.cos(ph)) * 4 : Math.sin(t * 2.5) * 1;
    const ink = () => { ctx.lineWidth = 2.6; ctx.strokeStyle = INK; ctx.stroke(); };
    const oval = (cx, cy, rx, ry, col, rot = 0) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, rot, 0, 7); ctx.fillStyle = col; ctx.fill(); ink(); };
    ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); ctx.lineJoin = ctx.lineCap = "round";
    ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.beginPath(); ctx.ellipse(0, 1, 18, 4.5, 0, 0, 7); ctx.fill();
    oval(-5 + sw * 8, -4 - Math.max(0, sw) * 4, 7, 4.5, girl ? "#c8385a" : "#3b2b24");
    oval(6 - sw * 8, -4 - Math.max(0, -sw) * 4, 7, 4.5, girl ? "#c8385a" : "#3b2b24");
    ctx.translate(0, -bob);
    if (girl) oval(-17 - sw * 3, -36, 8, 16, hair, .45);
    ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(8, -30);
    if (girl) ctx.quadraticCurveTo(12, -16, 16, -7); else ctx.lineTo(11, -8);
    if (girl) ctx.lineTo(-16, -7); else ctx.lineTo(-11, -8);
    ctx.closePath(); ctx.fillStyle = cloth; ctx.fill(); ink();
    oval(9 - sw * 4, -19, 4, 8, cloth, -.5); oval(13 - sw * 4, -13, 3.6, 3.6, SKIN);
    oval(1, -45, 18, 17, SKIN);
    ctx.beginPath(); ctx.moveTo(-18, -44); ctx.bezierCurveTo(-22, -70, 20, -72, 20, -49); ctx.quadraticCurveTo(10, -50, 6, -57); ctx.quadraticCurveTo(0, -49, -9, -49); ctx.quadraticCurveTo(-9, girl ? -34 : -42, -17, girl ? -30 : -40); ctx.closePath(); ctx.fillStyle = hair; ctx.fill(); ink();
    const blink = Math.sin(t * 1.3 + (girl ? 2 : 0)) > .985;
    [4, 13].forEach(ex => { if (blink) { ctx.beginPath(); ctx.moveTo(ex - 3, -43); ctx.lineTo(ex + 3, -43); ink(); } else { ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(ex, -43, 2.8, 4, 0, 0, 7); ctx.fill(); ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.arc(ex + 1, -45, 1.3, 0, 7); ctx.fill(); } });
    ctx.fillStyle = "rgba(255,100,120,.5)"; ctx.beginPath(); ctx.arc(0, -36, 3.5, 0, 7); ctx.arc(16, -36, 2.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -37, 3.5, .3, 2.8); ctx.lineWidth = 1.8; ctx.strokeStyle = INK; ctx.stroke();
    if (girl) { oval(-8, -61, 6, 4, "#ffd23f", .6); oval(2, -63, 6, 4, "#ffd23f", -.4); oval(-3, -62, 3, 3, "#ff9f1c"); }
    ctx.restore();
  }
};
})();
