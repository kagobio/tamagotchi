// Estilo pixel art: paleta reducida con tramado y personajes dibujados píxel a píxel.
(() => {
"use strict";
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v / 16 - .47) * 16);
const STEP = 30;
// h pelo · s piel · e ojos · c ropa · d sombra ropa · p piernas · z zapatos · f flor
const BOY = ["...hhhh...", "..hhhhhh..", "..hhhsss..", "..hhsses..", "..hsssss..", "....ss....", "...cccc...", "..dccccc..", "..dccccss.", "..dcccc...", "...cccc..."];
const GIRL = ["...hhhh...", "..hhhhhh..", ".fhhhsss..", ".hhhsses..", ".hhsssss..", "hh..ss....", "h..cccc...", "...dccc...", "..dcccss..", "..dccccc..", ".dccccccc."];
const LEGS = {
  boy: [["...p..p...", "...p..p...", "...zz.zz.."], ["...pppp...", "....pp....", "....zzz..."]],
  girl: [["...s..s...", "...s..s...", "...zz.zz.."], ["....ss....", "....ss....", "....zzz..."]]
};
const Pixel = {
  quantize(cv, ctx) {
    const w = cv.width, h = cv.height, img = ctx.getImageData(0, 0, w, h), d = img.data;
    for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
      const t = BAYER[(y & 3) * 4 + (x & 3)];
      d[i] = Math.round((d[i] + t) / STEP) * STEP; d[i + 1] = Math.round((d[i + 1] + t) / STEP) * STEP; d[i + 2] = Math.round((d[i + 2] + t) / STEP) * STEP;
    }
    ctx.putImageData(img, 0, 0);
  },
  person(ctx, x, y, dir, ph, moving, girl, C) {
    const U = 4, pal = { h: girl ? C.ellaPelo : C.elPelo, s: "#f6d3b0", e: "#2a1a14", c: girl ? C.ellaRopa : C.elRopa, d: Paint.mix(girl ? C.ellaRopa : C.elRopa, "#000000", .3), p: "#2d3447", z: girl ? "#8a2f3f" : "#2a1a14", f: "#ffd36b" };
    const frame = moving && Math.sin(ph) < 0 ? 1 : 0, rows = (girl ? GIRL : BOY).concat(LEGS[girl ? "girl" : "boy"][frame]), bob = frame ? U / 2 : 0;
    ctx.save(); ctx.translate(Math.round(x / 2) * 2, Math.round(y / 2) * 2); ctx.scale(dir, 1);
    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.fillRect(-16, -2, 32, 4);
    const paint = (color, ox, oy) => rows.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (row[i] !== ".") { ctx.fillStyle = color || pal[row[i]]; ctx.fillRect((i - 5) * U + ox, (j - rows.length) * U + oy - (j < 11 ? bob : 0), U, U); } });
    [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([ox, oy]) => paint("#1a1020", ox, oy)); // contorno
    paint(null, 0, 0); ctx.restore();
  }
};
window.Pixel = Pixel;
})();
