/* Los escenarios del juego: láminas renderizadas y los dos paseos sobre ruedas. Una unidad = 1 metro; la pareja camina por
   el plano z = 0, que coincide punto a punto con las coordenadas 2D del juego (126 unidades por metro). */
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { SEG, NUBE, G_NUBE, aire, viento, pinta, ilumina, foco } from "./ambiente.js";
const PM = 126, DIST = 900 / PM, OJO = 164 / PM, HOR = 300, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k;
let simple = false, R, cam, tema = "", ok = false, q = 1.5, lienzo, tamano = "";

// ───────────── Paseos: láminas renderizadas a su distancia real ─────────────
/** Cada escenario (escenas/<tema>.js) son láminas con transparencia, colocadas a la profundidad a la que se renderizaron. */
const V_LAM = "varying vec2 vUv; varying vec2 vP; varying float vA; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vP = p.xz; vA = p.y; gl_Position = projectionMatrix * viewMatrix * p; }";
/** Color de cine: saturación, contraste y calor en las luces con frío en las sombras. */
const GRADO = { value: new T.Vector3(1, 0, 0) }, GRADA = "uniform vec3 grado; vec3 grada(vec3 c){ float l = dot(c, vec3(.3, .59, .11)); c = mix(vec3(l), c, grado.x); c = mix(c, c * c * (3.0 - 2.0 * c), grado.y); return max(vec3(0.0), c + grado.z * (vec3(.075, .022, -.06) * smoothstep(.22, .85, l) + vec3(-.018, -.004, .032) * (1.0 - smoothstep(0.0, .34, l)))); }";
const COLOR = { madrid: [1.12, .42, .9], tribunal: [1.14, .42, .45], moto: [1.12, .4, .4], prosperidad: [1.1, .34, .8], granada: [1.06, .06, .5], legazpi: [1.08, .16, .6], dolomitas: [1.08, .3, .3], boda: [1.08, .3, .6], casa: window.HISTORIA && HISTORIA.casa ? [1.06, .3, .06] : [1.04, .22, .5] }, LUSTRE = { madrid: .07, tribunal: .42, moto: .42, prosperidad: .06, granada: .1, legazpi: .07 };
const F_LAM = GRADA + G_NUBE + "uniform sampler2D map; uniform float luz; uniform float op; uniform vec4 aire; uniform vec4 vie; uniform float raiz; uniform float deriva; varying vec2 vUv; varying vec2 vP; varying float vA; void main(){ vec2 u = vUv; if (vie.z > 0.0) { float r = .55 + .45 * sin(seg * .43 - vP.x * .11), k = smoothstep(raiz, vie.w, vA) * vie.z * r; u += vie.xy * k * vec2(sin(seg * 1.5 + vP.x * .8 + vA * .9) + .45 * sin(seg * 3.7 + vP.x * 3.3 + vA * 4.1), .4 * sin(seg * 2.3 + vP.x * 2.6 + vA * 1.3)); } u.x += deriva * sin(seg * .021); vec4 c = texture2D(map, u); c.rgb = min(c.rgb * luz, vec3(c.a)); vec3 v = grada(c.rgb / max(c.a, .004)); if (nube > 0.0) v *= mix(1.0, claro(vP), step(-900.0, vP.y)); v = mix(v, aire.rgb, aire.a * (1.0 - .45 * smoothstep(0.0, 14.0, vA))); gl_FragColor = vec4(v * c.a, c.a) * op; }";
/** Reflejo en el suelo: la misma lámina boca abajo, más borrosa y tenue cuanto más alto está lo que refleja. */
const F_REF = GRADA + "uniform sampler2D map; uniform float luz; uniform float op; varying vec2 vUv; varying vec3 vW; void main(){ float h = -vW.y, n = sin(vW.x * 31.0 + sin(vW.x * 7.0) * 4.0) * .5 + .5; vec2 u = vUv + vec2((n - .5) * .0012 * min(h, 4.0), 0.0); vec4 c = texture2D(map, u, 1.5 + min(h, 3.0) * .6); c.rgb = min(c.rgb * luz, vec3(c.a)); float k = op * exp(-h * .3) * (.72 + .28 * n); gl_FragColor = vec4(grada(c.rgb / max(c.a, .004)) * c.a, c.a) * k; }";
const V_REF = "varying vec2 vUv; varying vec3 vW; void main(){ vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }";
const F_GEN = GRADA + "uniform sampler2D map; uniform vec2 cua; uniform vec3 tinte; varying vec2 vUv; void main(){ vec4 c = texture2D(map, (vUv + cua) / vec2(8.0, 2.0)); gl_FragColor = vec4(grada(c.rgb / max(c.a, .004) * tinte) * c.a, c.a); }";
const F_PISO = GRADA + G_NUBE + "uniform sampler2D map; uniform sampler2D det; uniform vec2 paso; uniform float hay; varying vec2 vUv; varying vec2 vP; void main(){ vec3 c = texture2D(map, vUv).rgb; if (hay > .5) c *= mix(vec3(1.0), texture2D(det, vec2(vP.x, -vP.y) / paso).rgb * 2.0, .92); gl_FragColor = vec4(grada(c) * claro(vP), 1.0); }";
let vista, paseo = null; const listas = new Map();
const ENC = { metro: ["boca"], matadero: ["nave", "naves2"], portal: ["casa"], furgo: ["furgo"], alcala: ["alcala"], granvia: ["gv2"], churros: ["kiosco"], bares: ["casas1", "casas2"], baile: ["pista"], barra: ["barra"], oso: ["osos"] };
const imagen = src => new Promise((r, x) => { const i = new Image(); i.onload = () => (i.decode ? i.decode() : Promise.resolve()).then(() => r(i), () => r(i)); i.onerror = x; i.src = src; });
const JUEGO = { moto: "ruta", dolomitas: "puerto" };
/** Trae un escenario y descodifica sus imágenes. Se guardan los dos últimos para ir y volver sin esperas. */
function carga(id) {
  if (listas.has(id)) return listas.get(id); const p = (async () => {
    if (!(window.ESCENAS && ESCENAS[id])) await new Promise((r, x) => { const s = document.createElement("script"); s.src = window.HISTORIA && HISTORIA.escenas && HISTORIA.escenas[id] || `escenas/${id}.js`; s.onload = r; s.onerror = x; document.head.append(s); });
    const e = ESCENAS[id]; if (e.im) { await Promise.all(Object.values(e.im).map(async v => { v.im = await imagen(v.s); })); e.lista = 1; return e; } const im = await Promise.all([...e.laminas, { s: e.cielo }, ...(e.tile ? [e.tile] : [])].map(l => imagen(l.s))); e.laminas.forEach((l, i) => l.im = im[i]); e.cieloIm = im[e.laminas.length]; if (e.tile) e.tile.im = im[e.laminas.length + 1]; if (JUEGO[id]) carga(JUEGO[id]).catch(() => {}); return e;
  })(); listas.set(id, p); p.catch(() => listas.delete(id)); return p;
}
const textura = (im, rep) => { const t = new T.Texture(im); t.colorSpace = T.NoColorSpace; t.premultiplyAlpha = !rep; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; t.anisotropy = rep ? 8 : 2; if (rep) t.wrapS = t.wrapT = T.RepeatWrapping; t.needsUpdate = true; return t; };
const quieto = () => ({ aire: { value: new T.Vector4(0, 0, 0, 0) }, vie: { value: new T.Vector4(0, 0, 0, 0) }, raiz: { value: 0 }, deriva: { value: 0 } });
/** x, z: extremos en metros. d: distancia al plano por el que se camina. */
function lamina(im, x, z, d, orden) {
  const m = new T.ShaderMaterial({ uniforms: { grado: GRADO, seg: SEG, nube: NUBE, ...quieto(), map: { value: textura(im) }, luz: { value: 1 }, op: { value: 1 } }, vertexShader: V_LAM, fragmentShader: F_LAM, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const o = new T.Mesh(new T.PlaneGeometry(x[1] - x[0], z[1] - z[0]), m); o.position.set((x[0] + x[1]) / 2, (z[0] + z[1]) / 2, -d); o.renderOrder = orden; paseo.g.add(o); return o;
}
function piso(im, x, y, det, orden) {
  const m = new T.ShaderMaterial({ uniforms: { grado: GRADO, seg: SEG, nube: NUBE, map: { value: textura(im, 1) }, det: { value: det ? det.t : null }, paso: { value: new T.Vector2(det ? det.w : 1, det ? det.h : 1) }, hay: { value: det ? 1 : 0 } }, vertexShader: V_LAM, fragmentShader: F_PISO, depthTest: false, depthWrite: false, transparent: true }); const t = m.uniforms.map.value; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
  const o = new T.Mesh(new T.PlaneGeometry(x[1] - x[0], y[1] - y[0]).rotateX(-PI / 2), m); o.position.set((x[0] + x[1]) / 2, 0, -(y[0] + y[1]) / 2); o.renderOrder = orden; paseo.g.add(o); return o;
}
/** Tabiques entre habitaciones: volúmenes de verdad, para que giren con la perspectiva al pasar por delante. */
function tabiques(xs) {
  const H = 2.95, F = 1.95, D = 3.6, V = "varying vec3 vW; void main(){ vec4 p = modelMatrix * vec4(position, 1.0); vW = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }";
  const cara = (geo, frente, orden) => { const o = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { grado: GRADO }, vertexShader: V, side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, fragmentShader: GRADA + `varying vec3 vW; void main(){ float y = vW.y, z = -vW.z; ${frente ? "vec3 c = vec3(.9, .893, .88) * (.93 + .07 * smoothstep(0.0, .9, y));" : "float f = (z - 1.95) / 1.65; vec3 c = mix(vec3(.85, .842, .828), vec3(.735, .726, .712), f * f); c *= (.9 + .1 * smoothstep(0.0, .7, y)) * (.93 + .07 * smoothstep(0.0, .35, 2.95 - y)); if (y < .09) c = min(c * 1.07, vec3(.96)); if (y > .086 && y < .096) c *= .86;"} gl_FragColor = vec4(grada(c), 1.0); }` })); o.renderOrder = orden; paseo.g.add(o); };
  for (const x of xs) { for (const s of [-1, 1]) cara(new T.PlaneGeometry(D - F, H).rotateY(PI / 2).translate(x + s * .07, H / 2, -(F + D) / 2), 0, -F * 10 - 2); cara(new T.PlaneGeometry(.14, H).translate(x, H / 2, -F), 1, -F * 10 - 1); }
}
/** Un reflejo comparte textura y luz con su lámina. */
function refleja(o, k) {
  const m = new T.ShaderMaterial({ uniforms: { grado: GRADO, map: o.material.uniforms.map, luz: o.material.uniforms.luz, op: { value: k } }, vertexShader: V_REF, fragmentShader: F_REF, side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor });
  const r = new T.Mesh(o.geometry, m); r.position.copy(o.position); r.position.y *= -1; r.scale.y = -1; r.renderOrder = -7500 + o.renderOrder * .1; r.userData.de = o; paseo.g.add(r); return r;
}
// ───────────── Gente que pasea ─────────────
/** Peatones: 16 posturas por persona. [archivo, metros por ciclo, segundos por ciclo, estatura] */
const PEATON = [["f001", 1.6, 1.23, .97], ["m002", 1.5, 1.07, 1.02], ["f011", 1.46, 1.2, .96], ["m004", 1.21, 1.2, 1.01], ["f017", 1.6, 1.23, .98], ["m024", 1.21, 1.2, 1], ["f003", 1.46, 1.2, .95], ["m009", 1.5, 1.07, 1.03], ["f005", 1.6, 1.23, .97]];
const CALLE = { madrid: { n: 9, d: [1.9, 6], tinte: [1, .97, .92] }, tribunal: { n: 7, d: [1.7, 4], tinte: [.5, .44, .62] }, moto: { n: 7, d: [5.4, 8], tinte: [.42, .39, .62] }, prosperidad: { n: 6, d: [1.8, 4], tinte: [.95, .93, .9] }, granada: { n: 5, d: [1.7, 3.2], tinte: [1, .9, .8] }, legazpi: { n: 7, d: [1.8, 5], tinte: [.98, .95, .9] } };
// (van dentro de un script: en una página aislada no se puede hacer textura de un archivo de imagen suelto)
let gentio = null; const traeGente = () => gentio = gentio || new Promise((r, x) => { const s = document.createElement("script"); s.src = "escenas/gente.js"; s.onload = r; s.onerror = () => { gentio = null; x(); }; document.head.append(s); });
const caras = new Map(), cara = n => { if (!caras.has(n)) caras.set(n, traeGente().then(() => imagen(GENTE[n])).catch(() => { caras.delete(n); return null; })); return caras.get(n); };
function gente(id, sitio) {
  const g = CALLE[id]; if (!g) return; const S = document.createElement("canvas"); S.width = S.height = 64; const x = S.getContext("2d"), q = x.createRadialGradient(32, 32, 2, 32, 32, 31); q.addColorStop(0, "rgba(8,6,16,.6)"); q.addColorStop(.5, "rgba(8,6,16,.3)"); q.addColorStop(1, "rgba(8,6,16,0)"); x.fillStyle = q; x.fillRect(0, 0, 64, 64); const som = textura(S);
  for (let i = 0; i < g.n; i++) { const [n, paso, seg, alto] = PEATON[(i * 2 + id.length) % PEATON.length], az = k => { const v = Math.sin((i + 1) * k + id.length) * 43758.5; return v - Math.floor(v); }; cara(n).then(im => {
    if (!im || paseo !== sitio) return; const d = lerp(g.d[0], g.d[1], (i + .5) / g.n + (az(3.1) - .5) * .1), dir = i % 2 ? -1 : 1, h = 1.86 * alto, w = 1.188 * alto; const mk = (gm, u, f) => new T.Mesh(gm, new T.ShaderMaterial({ uniforms: { grado: GRADO, ...u }, vertexShader: V_LAM, fragmentShader: f, side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcAlphaFactor }));
    const o = mk(new T.PlaneGeometry(w, h), { map: { value: textura(im) }, cua: { value: new T.Vector2() }, tinte: { value: new T.Vector3(...g.tinte) } }, F_GEN), s = mk(new T.PlaneGeometry(1.15, .55).rotateX(-PI / 2), { seg: SEG, nube: { value: 0 }, ...quieto(), map: { value: som }, luz: { value: 1 }, op: { value: 1 } }, F_LAM);
    o.position.set(0, h / 2 - .04 * alto, -d); o.scale.x = dir; o.renderOrder = -d * 10 + 5; s.position.set(0, .005, -d); s.renderOrder = -d * 10 + 4.9; paseo.g.add(s, o); paseo.gente.push({ o, s, d, dir, paso, v: paso / seg * (.86 + az(5.3) * .22), p: (az(7.7) - .5) * 34, a: az(2.2) * 9 });
  }); }
}
function pasean(c, W, dt) { for (const g of paseo.gente) { const lim = W / 2 / PM * (DIST + g.d) / DIST + 1.5, anda = g.v * dt; g.p += g.dir * anda; g.a += anda; if (g.p > c + lim + 9) g.p = c - lim - Math.random() * 5; if (g.p < c - lim - 9) g.p = c + lim + Math.random() * 5; g.o.position.x = g.s.position.x = g.p; const f = Math.floor((g.a / g.paso % 1) * 16); g.o.material.uniforms.cua.value.set(f % 8, f < 8 ? 1 : 0); } }
/** sueltas: carteles y locales que dibuja el juego: [{ n, im, x, z, d, luz? }] */
function monta(id, sueltas = []) {
  limpia(); tema = ""; const e = window.ESCENAS && ESCENAS[id]; if (!ok || !e || !e.cieloIm) return false; tema = id; paseo = { g: new T.Group(), por: {}, mov: [], gente: [], agujas: null }; GRADO.value.set(...(COLOR[id] || [1, 0, 0])); const det = e.tile ? { t: textura(e.tile.im, 1), w: e.tile.w, h: e.tile.h } : null;
  const A = aire(id); NUBE.value = A.n || 0; const ci = lamina(e.cieloIm, [25 - 1260, 25 + 1260], [-1, 520], 1500, -9000); if (A.v) { ci.material.uniforms.deriva.value = .045; ci.material.uniforms.map.value.wrapS = T.MirroredRepeatWrapping; } { const f = e.laminas.filter(l => l.suelo).sort((p, r) => r.y[1] - p.y[1])[0], v = document.createElement("canvas"); v.width = v.height = 4; const x = v.getContext("2d"); x.fillStyle = `rgb(${f.fin})`; x.fillRect(0, 0, 4, 4); piso(v, [-1400, 1400], [f.y[1] - .5, 1490], null, -8900); } for (const l of e.laminas) if (l.suelo) piso(l.im, l.x, l.y, l.n === "suelo" ? det : null, l.n === "suelo" ? -7999 : -8000);
  let i = 0; for (const l of [...e.laminas.filter(l => !l.suelo), ...sueltas]) { const o = lamina(l.im, l.x, l.z, l.d, -l.d * 10 + i++ * .01); o.userData.n = l.n; { const u = o.material.uniforms, v = viento(l.n || ""); if (v) { u.vie.value.set(v[0] / (l.x[1] - l.x[0]), v[0] / (l.z[1] - l.z[0]), 1, v[2]); u.raiz.value = v[1]; } if (A.c && l.d > 12) u.aire.value.set(A.c[0], A.c[1], A.c[2], A.c[3] * (1 - Math.exp(-(l.d - 12) / 45))); } (paseo.por[l.n] = paseo.por[l.n] || []).push(o); if (l.luz) o.material.uniforms.luz.value = o.userData.luz = l.luz; if (l.vel) { o.userData.v = l.vel; o.userData.x0 = o.position.x; o.userData.p = (i * 37) % 60 - 30; paseo.mov.push(o); } }
  if (e.tabiques) tabiques(e.tabiques);
  if (e.reloj) { const [x, z, d, k] = e.reloj, m = new T.MeshBasicMaterial({ color: 0x1c1816, depthTest: false, transparent: true, toneMapped: false }), hace = (l, w) => { const o = new T.Mesh(new T.PlaneGeometry(w, l).translate(0, l / 2 - .12, 0), m); o.position.set(x, z, -d); o.scale.setScalar(k * 1.1); o.renderOrder = -d * 10 + 5; paseo.g.add(o); return o; }; paseo.agujas = [hace(.75, .17), hace(1.1, .11)]; }
  { const k = LUSTRE[id]; if (k) for (const o of [...paseo.g.children]) if (o.renderOrder > -300 && o.material.uniforms && o.position.z <= 0 && -o.position.z < 30) { const r = refleja(o, k); if (o.userData.v) o.userData.r = r; } }
  ilumina(id, paseo.g, mancha()); vista.add(paseo.g); gente(id, paseo); return true;
}
function manecillas(h, m) { if (paseo && paseo.agujas) { paseo.agujas[0].rotation.z = -h * PI / 6; paseo.agujas[1].rotation.z = -m * PI / 30; } }
/** Punto del mundo (metros) → coordenadas 2D del juego y escala en ese punto. */
function proj(x, y, d, camX, W) { const k = DIST / (DIST + d); return { x: camX + W / 2 + (x * PM - camX - W / 2) * k, y: HOR - 104 + (OJO - y) * PM * k, k }; }
/** Enciende algo del escenario: v de 0 a 1. */
function pon2(id, v) { if (paseo) for (const n of ENC[id] || [id]) for (const o of paseo.por[n] || []) o.material.uniforms.luz.value = (o.userData.luz || 1) * (1 + v * .55); }
const medida = (w, h) => { const k = w + "x" + h + "@" + q; if (k !== tamano) { tamano = k; R.setPixelRatio(1); R.setSize(Math.round(w * q), Math.round(h * q), false); } };
function dibuja(camX, W, w, h, t, dt, sube = 0) {
  if (!ok || !paseo) return; medida(w, h); const c = (camX + W / 2) / PM;
  for (const o of paseo.mov) { const u = o.userData, lim = 24 + o.position.z * -1.4; u.p += u.v * dt; if (u.p > c - 25 + lim + 14) u.p = c - 25 - lim; if (u.p < c - 25 - lim - 14) u.p = c - 25 + lim; o.position.x = 25 + u.p; if (u.r) u.r.position.x = o.position.x; } pasean(c, W, dt);
  const n = 1, a = n / DIST / PM; cam.projectionMatrix.makePerspective(-W / 2 * a, W / 2 * a, HOR * a, -(540 - HOR) * a, n, 3000, T.WebGLCoordinateSystem); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.set(c, OJO + sube / PM, DIST); cam.updateMatrixWorld(); SEG.value = t % 6000; pinta(R, vista, cam, tema, c, simple);
}
function suelta(g) { const v = new Set(); g.traverse(o => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; for (const u of Object.values(m.uniforms || {})) if (u.value && u.value.isTexture) v.add(u.value); if (m.map) v.add(m.map); m.dispose(); }); v.forEach(t => t.dispose()); }
function limpia() { if (paseo) { vista.remove(paseo.g); suelta(paseo.g); paseo = null; } sinJuegos(); }

function sinJuegos() { for (const j of [ruta, puerto]) if (j) suelta(j.s); ruta = puerto = null; quiere = ""; }

// ───────────── Paseos sobre ruedas ─────────────
/** Avenida y puerto se arman con piezas renderizadas (escenas/ruta.js y escenas/puerto.js). El puerto se curva en la gráfica. */
const TRAMO = 64, NC = 64, PC = 4, SC0 = -16; let ruta = null, puerto = null, quiere = ""; const curva = { value: Array.from({ length: NC }, () => new T.Vector4()) };
const V_JUE = `varying vec2 vUv; varying float vD; varying vec3 vC; attribute vec3 color;
#ifdef ROCA
attribute vec3 roca; varying vec3 vR;
#endif
#ifdef CURVA
uniform vec4 uCurva[${NC}];
#endif
void main(){ vUv = uv; vC = color; vec4 wp = modelMatrix * vec4(position, 1.0);
#ifdef ROCA
vR = roca;
#endif
#ifdef CURVA
float f = clamp((-wp.z - (${SC0}.0)) / ${PC}.0, 0.0, ${NC - 1}.0 - 0.001); int i = int(f); vec4 a = mix(uCurva[i], uCurva[i + 1], f - float(i)); wp.xyz = vec3(a.x + cos(a.w) * wp.x, a.y + wp.y, a.z + sin(a.w) * wp.x);
#endif
vec4 mv = viewMatrix * wp; vD = -mv.z; gl_Position = projectionMatrix * mv; }`;
const F_JUE = `uniform sampler2D map; uniform vec3 tinte; uniform vec4 bruma; uniform vec2 lej; varying vec2 vUv; varying float vD; varying vec3 vC;
#ifdef ROCA
uniform sampler2D map2; varying vec3 vR;
#endif
void main(){ vec4 c = texture2D(map, vUv); float n = smoothstep(lej.x, lej.y, vD) * bruma.a;
#ifdef BRILLO
gl_FragColor = vec4(c.rgb * tinte * vC * (1.0 - n), 0.0);
#else
#ifdef CORTE
if (c.a < .35) discard; c = vec4(c.rgb / c.a, 1.0);
#endif
#ifdef ROCA
c.rgb = mix(c.rgb, texture2D(map2, vR.xy).rgb * vec3(1.16, 1.02, .9), vR.z);
#endif
c.rgb *= tinte * vC; gl_FragColor = vec4(mix(c.rgb, bruma.rgb * c.a, n), c.a);
#endif
}`;
/** Escena de un juego: guarda texturas y materiales para soltarlos juntos. */
function escenario(id, bruma, cerca, lejos, curvo) {
  const im = ESCENAS[id].im, tx = new Map(), s = new T.Scene(), uB = { value: new T.Vector4(...bruma, 1) }, uL = { value: new T.Vector2(cerca, lejos) };
  const tex = (n, rep) => { if (!tx.has(n)) tx.set(n, textura(typeof n === "string" ? im[n].im : n, rep)); return tx.get(n); };
  const mat = (n, o = {}) => new T.ShaderMaterial({ uniforms: { map: { value: tex(n, o.rep) }, tinte: { value: new T.Vector3(...(o.tinte || [1, 1, 1])) }, bruma: o.limpio ? { value: new T.Vector4(0, 0, 0, 0) } : uB, lej: uL, uCurva: curva, ...(o.roca ? { map2: { value: tex(o.roca, 1) } } : {}) }, defines: { ...(curvo && !o.recto ? { CURVA: 1 } : {}), ...(o.corte ? { CORTE: 1 } : {}), ...(o.roca ? { ROCA: 1 } : {}), ...(o.brillo ? { BRILLO: 1 } : {}) }, vertexShader: V_JUE, fragmentShader: F_JUE, side: 2, ...(o.corte || o.solido ? {} : { transparent: true, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: o.brillo ? T.OneFactor : T.OneMinusSrcAlphaFactor }), ...(o.fondo ? { transparent: false, depthTest: false, depthWrite: false } : {}) });
  const malla = (g, m, orden = 0) => { if (!g.attributes.color) g.setAttribute("color", new T.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const o = new T.Mesh(g, m); o.renderOrder = orden; o.frustumCulled = false; return o; };
  /** Pieza de pie: su base real queda en y = 0. */
  const pie = (n, x, y, z, k = 1, vuelta = 1) => { const { w, h } = im[n]; const g = new T.PlaneGeometry(w * k, h * k); if (vuelta < 0) g.scale(-1, 1, 1); return g.translate(x, h * k / 2 - BASE(n) * k + y, z); };
  return { im, s, tex, mat, malla, pie };
}
const BASE = n => /^(taxi|rojo|azul|verde|bus|auto|vaca)/.test(n) ? .12 : /^van/.test(n) ? .13 : /^(farola|arbol|alcala)/.test(n) ? { f: .2, a: n === "alcala" ? 1 : .1 }[n[0]] : /^pino/.test(n) ? .1 : .05;
const tumbado = (w, l, x, y, z, pu, pv, n = 1) => { const g = new T.PlaneGeometry(w, l, 1, n).rotateX(-PI / 2).translate(x, y, z), p = g.attributes.position, u = g.attributes.uv; if (pu) for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / pu, -p.getZ(i) / pv); return g; };
const color = (g, ...c) => { const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute("color", new T.BufferAttribute(a, 3)); return g; };
let manchaIm = null, blancoIm = null; const mancha = () => { if (manchaIm) return manchaIm; const c = manchaIm = document.createElement("canvas"); c.width = c.height = 128; const x = c.getContext("2d"), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [.25, .62], [.5, .26], [.75, .07], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }, blanco = () => { if (!blancoIm) { blancoIm = document.createElement("canvas"); blancoIm.width = blancoIm.height = 4; const x = blancoIm.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 4, 4); } return blancoIm; };
const listo = id => !!(window.ESCENAS && ESCENAS[id] && ESCENAS[id].lista);

/** La avenida de noche: un tramo que se repite, la plaza de la meta y los coches vistos por detrás. */
function rutaMonta() {
  if (ruta || !ok || !paseo || !listo("ruta")) return !!ruta;
  const E = escenario("ruta", [.17, .145, .3], 20, 190), { s, mat, malla, pie } = E, tramo = new T.Group(), K = 255 / 200;
  const cie = mat(ESCENAS[tema].cieloIm, { limpio: 1, fondo: 1 }), cielo = malla(new T.PlaneGeometry(900, 200), cie, -99); cielo.position.set(0, 78, -300); s.add(cielo);
  const as = mat("asf", { rep: 1, solido: 1, tinte: [.25 * K, .235 * K, .31 * K] }), ac = mat("asf", { rep: 1, solido: 1, tinte: [.47 * K, .41 * K, .44 * K] }), li = mat(blanco(), { solido: 1, tinte: [.74, .7, .72] }), Z = -TRAMO / 2;
  tramo.add(malla(tumbado(13, TRAMO, 0, 0, Z, 8, 8), as), malla(mergeGeometries([-1, 1].flatMap(k => [tumbado(4.2, TRAMO, k * 8.6, .15, Z, 4, 4), new T.PlaneGeometry(TRAMO, .16).rotateY(-k * PI / 2).translate(k * 6.5, .07, Z)])), ac));
  tramo.add(malla(mergeGeometries([...Array(16)].map((_, i) => tumbado(.14, 3, i % 2 ? 1.75 : -1.75, .015, -4 - (i >> 1) * 8)).concat([-6.2, 6.2].map(x => tumbado(.1, TRAMO, x, .015, Z)))), li));
  const fa = mat("casasA", { solido: 1 }), muro = (k, des) => { const g = new T.PlaneGeometry(TRAMO, 19), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) + des); return malla(g.rotateY(k * PI / 2).translate(-k * 10.7, 9.5, Z), fa); }; E.tex("casasA").wrapS = T.RepeatWrapping; tramo.add(muro(1, 0), muro(-1, .5));
  tramo.add(malla(mergeGeometries([-1, 1].flatMap(k => [0, 1, 2, 3].map(i => color(new T.BoxGeometry(2.2, [1.5, 3.1, 1, 2.3][(i + k + 1) % 4], 15.6).translate(k * 11.6, 19 + [.75, 1.55, .5, 1.15][(i + k + 1) % 4], -8 - i * 16), .2, .17, .28)))), mat(blanco(), { solido: 1 })));
  const far = [], arb = [], bri = [], cha = []; for (let i = 0; i < 4; i++) for (const k of [-1, 1]) { const z = -6 - i * 16; far.push(pie("farola", k * 7.2, .15, z, 1.12)); arb.push(pie("arbol", k * 8.7, .15, z - 8, .82 + (i % 3) * .07, i % 2 ? 1 : -1)); bri.push(color(new T.PlaneGeometry(4.6, 4.6).translate(k * 7.2, 5.4, z + .1), 1, .68, .34)); cha.push(color(tumbado(9, 13, k * 5.4, .02, z), 1, .56, .26)); }
  const luzM = mat(mancha(), { brillo: 1, tinte: [.62, .62, .62] }), sue = mat(mancha(), { brillo: 1, tinte: [.36, .36, .36] });
  tramo.add(malla(mergeGeometries(far), mat("farola", { corte: 1 })), malla(mergeGeometries(arb), mat("arbol", { corte: 1, tinte: [1.5, 1.3, 1.2] })), malla(mergeGeometries(cha), sue, 1), malla(mergeGeometries(bri), luzM, 2));
  const tramos = [0, 1, 2, 3].map(i => { const c = i ? tramo.clone() : tramo; s.add(c); return c; });
  const meta = new T.Group(), arM = mat("arbol", { corte: 1, tinte: [1.5, 1.35, 1.25] }), arP = [], faP = []; meta.add(malla(tumbado(300, 260, 0, -.02, -60, 8, 8), as), malla(new T.CircleGeometry(15, 40).rotateX(-PI / 2).scale(1.7, 1, .5).translate(0, .01, 0), mat("asf", { rep: 1, solido: 1, tinte: [.2, .33, .2] })), malla(pie("alcala", 0, 0, 0, 1), mat("alcala", { corte: 1, tinte: [1.25, 1.2, 1.15] })), malla(tumbado(52, 34, 0, .03, 4), mat(mancha(), { brillo: 1, tinte: [.6, .36, .17] }), 1), malla(new T.PlaneGeometry(54, 34).translate(0, 7, -1), mat(mancha(), { brillo: 1, tinte: [.3, .17, .09] }), 1));
  for (let i = 0; i < 7; i++) for (const k of [-1, 1]) { arP.push(pie("arbol", k * (17 + i * 6), 0, -8 - (i % 3) * 7, 1.15 + i % 2 * .2, i % 2 ? 1 : -1)); if (i < 4) { faP.push(pie("farola", k * (11 + i * 8), 0, i % 2 ? 5 : -3, 1.15)); meta.add(malla(new T.PlaneGeometry(5, 5).translate(k * (11 + i * 8), 5.5, i % 2 ? 5.1 : -2.9), mat(mancha(), { brillo: 1, tinte: [.6, .4, .2] }), 2)); } } meta.add(malla(mergeGeometries(arP), arM), malla(mergeGeometries(faP), mat("farola", { corte: 1 }))); s.add(meta);
  const som = mat(mancha(), { tinte: [0, 0, 0] }), roj = mat(mancha(), { brillo: 1, tinte: [.85, .1, .07] }), refl = mat(mancha(), { brillo: 1, tinte: [.3, .035, .03] });
  const coches = ["taxi", "rojo", "azul", "taxi", "verde", "bus", "rojo", "taxi"].map(n => { const o = new T.Group(), b = n === "bus", X = b ? 1.02 : .66, Y = b ? .95 : .92; o.add(malla(tumbado(b ? 4 : 3, b ? 9 : 5, 0, .02, b ? -2.4 : -1), som, 3), malla(pie(n, 0, 0, 0), mat(n, { tinte: [1.15, 1.12, 1.1] }), 5)); for (const k of [-1, 1]) o.add(malla(new T.PlaneGeometry(1.3, 1.3).translate(k * X, Y, .05), roj, 6), malla(tumbado(.8, 4.6, k * X, .03, 1.7), refl, 4)); o.visible = false; s.add(o); return o; });
  const vallas = [0, 1, 2, 3].map(() => { const o = new T.Group(); o.add(malla(tumbado(3, 1.2, 0, .02, 0), som, 3), malla(pie("valla", 0, 0, 0), mat("valla", { tinte: [1.3, 1.25, 1.2] }), 5)); for (const k of [-1, 1]) o.add(malla(new T.PlaneGeometry(1.1, 1.1).translate(k * 1.1, .98, .05), mat(mancha(), { brillo: 1, tinte: [.9, .5, .1] }), 6)); o.visible = false; s.add(o); return o; });
  const faro = malla(tumbado(5, 17, 0, .025, -7.5), mat(mancha(), { brillo: 1, tinte: [.42, .37, .3] }), 2); s.add(faro);
  ruta = { s, cielo, tramos, meta, coches, vallas, faro, cam: new T.PerspectiveCamera(), v: new T.Vector3() }; return true;
}
/** e: { d avance, x, meta, cosas: [{tipo, i, x, d}], salto, velo } */
function rutaDibuja(e, w, h, t) {
  if (!ok || !ruta) return; medida(w, h); const { s, cielo, tramos, meta, coches, vallas, faro, cam: c } = ruta, n0 = Math.floor((e.d - 8) / TRAMO); tramos.forEach((o, i) => { const n = n0 + i; o.position.z = -n * TRAMO + e.d; o.visible = (n + 1) * TRAMO < e.meta - 12; }); meta.position.z = -e.meta + e.d;
  for (const l of [coches, vallas]) l.forEach(o => o.visible = false); for (const k of e.cosas) { const o = (k.tipo === "coche" ? coches : k.tipo === "valla" ? vallas : [])[k.i]; if (o && k.d - e.d < 190) { o.visible = true; o.position.set(k.x, 0, -k.d + e.d + (k.tipo === "coche" ? k.i === 5 ? 4.8 : 2.1 : 0)); } }
  faro.position.x = e.x; cielo.position.x = e.x; c.fov = 52 + e.velo * 10; c.aspect = w / h; c.near = .3; c.far = 420; c.position.set(e.x * .72, 2.55 + Math.sin(t * 31) * .008 * e.velo, 5); c.rotation.set(-.115, 0, -e.lean * .05); c.updateProjectionMatrix(); c.updateMatrixWorld(); SEG.value = t % 6000; pinta(R, s, c, tema, 0, simple, true);
}
/** Punto de la ruta → pantalla (0..1) y píxeles por metro, para dibujar encima. */
function rutaPunto(x, y, z) { const { cam: c, v } = ruta; v.set(x, y, z).applyMatrix4(c.matrixWorldInverse); const d = -v.z; v.applyMatrix4(c.projectionMatrix); return { x: (v.x + 1) / 2, y: (1 - v.y) / 2, k: d > .3 ? 1 / (2 * Math.tan(c.fov * PI / 360) * d) : 0 }; }

const azar = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(azar(i, j), azar(i + 1, j), a), lerp(azar(i, j + 1), azar(i + 1, j + 1), a), b); }, cresta = (x, y) => 1 - Math.abs(2 * ruido(x, y) - 1);
const cruza = (x, z) => { const a = Math.abs(x), k = clamp((a - 5) / 10), c = Math.cos(z / TRAMO * PI * 2) * 1.6, s = Math.sin(z / TRAMO * PI * 2) * 1.6, L = x < 0 ? [[4.6, 0], [5.4, .5], [7, 2.6], [10, 4.6], [16, 8], [26, 14], [44, 22]] : [[4.6, 0], [5.6, -.25], [8, -2.2], [14, -6], [24, -11], [44, -17]]; let y = 0; for (let i = 0; i < L.length - 1; i++) if (a >= L[i][0]) y = lerp(L[i][1], L[i + 1][1], clamp((a - L[i][0]) / (L[i + 1][0] - L[i][0]))); return y + (ruido(x * .16 + c + 9, s + 5) - .5) * 4.4 * k + (ruido(x * .5 + c * 3, s * 3 + 2) - .5) * .9 * clamp((a - 5) / 2); };
/** El puerto de montaña: ladera, calzada, quitamiedos y pinos se doblan con la carretera; detrás, un panorama de 360°. */
function puertoMonta() {
  if (puerto || !ok || !paseo || !listo("puerto")) return !!puerto;
  const E = escenario("puerto", [.72, .8, .86], 70, 330, 1), { s, mat, malla, pie } = E, tr = new T.Group(), K = 255 / 200;
  { const X = [-44, -34, -26, -20, -15, -11, -8.5, -7.4, -6.4, -5.7, -5.2, -4.5, 4.5, 5.2, 6.2, 8, 11, 15, 20, 26, 34, 44], N = 40, M = X.length, P = [], U = [], V = [], C = [], I = [], X_ = (i, j) => X[i] + (Math.abs(X[i]) > 6 ? (azar(i, j % N) - .5) * 1.1 : 0), Y_ = (i, j) => cruza(X_(i, j), j * TRAMO / N);
    for (let j = 0; j <= N; j++) for (let i = 0; i < M; i++) { const x = X_(i, j), y = Y_(i, j), z = j * TRAMO / N, a = Math.max(0, i - 1), b = Math.min(M - 1, i + 1), pe = (Y_(b, j) - Y_(a, j)) / (X_(b, j) - X_(a, j)), pz = (Y_(i, j + 1) - Y_(i, (j + N - 1) % N)) / (2 * TRAMO / N), nl = Math.hypot(pe, 1, pz), sol = clamp((.42 * -pe * -1 + .78 + .3 * pz) / nl, 0, 1.2), l = .42 + .72 * sol, v = .9 + .22 * ruido(x * .13 + 3, Math.sin(z / TRAMO * PI * 2) * 3 + 8); P.push(x, y, -z); U.push(x / 7, z / 8); V.push(z / 8, y / 8 + x / 40, clamp((Math.abs(pe) - .85) * 1.7) * (x < 0 ? 1 : .5) + (Math.abs(x) < 5.8 ? .55 : 0)); C.push(l * v * .56 * K, l * v * .62 * K, l * v * .31 * K); }
    // la roca lleva su propio color: se compensa el verde del vértice
    for (let i = 0; i < V.length; i += 3) { const r = V[i + 2], l = C[i + 1] / (.62 * K); C[i] = lerp(C[i], l * .76 * K, r); C[i + 1] = lerp(C[i + 1], l * .73 * K, r); C[i + 2] = lerp(C[i + 2], l * .69 * K, r); }
    for (let j = 0; j < N; j++) for (let i = 0; i < M - 1; i++) { if (X[i] === -4.5) continue; const a = j * M + i; I.push(a, a + 1, a + M + 1, a, a + M + 1, a + M); }
    const g = new T.BufferGeometry(); for (const [n, d, k] of [["position", P, 3], ["uv", U, 2], ["roca", V, 3], ["color", C, 3]]) g.setAttribute(n, new T.BufferAttribute(new Float32Array(d), k)); g.setIndex(I); tr.add(malla(g, mat("prado", { rep: 1, solido: 1, roca: "roc" }))); }
  tr.add(malla(tumbado(9.2, TRAMO, 0, .03, -TRAMO / 2, 8, 8, 32), mat("asf", { rep: 1, solido: 1, tinte: [.5 * K, .49 * K, .5 * K] })));
  const ray = [-4.05, 4.05].map(x => tumbado(.14, TRAMO, x, .06, -TRAMO / 2, 0, 0, 32)); for (let i = 0; i < 8; i++) ray.push(tumbado(.15, 4, 0, .06, -i * 8 - 3, 0, 0, 3)); tr.add(malla(mergeGeometries(ray), mat(blanco(), { solido: 1, tinte: [.93, .91, .86] })));
  const caja = (w, h, l, x, y, z, ...c) => { const g = new T.BoxGeometry(w, h, l).translate(x, y + h / 2, z), n = g.attributes.normal, a = new Float32Array(n.count * 3); for (let i = 0; i < n.count; i++) { const k = .62 + .38 * clamp(n.getY(i)) + .12 * Math.abs(n.getX(i)); a.set(c.map(v => v * k), i * 3); } return g.setAttribute("color", new T.BufferAttribute(a, 3)); }, ob = [], sb = [];
  for (let i = 0; i < 32; i++) { ob.push(caja(.05, .13, 2.02, 4.66, .62, -i * 2 - 1, .86, .88, .9), caja(.03, .1, 2.02, 4.7, .52, -i * 2 - 1, .5, .52, .55), caja(.05, .13, 2.02, 4.66, .41, -i * 2 - 1, .8, .82, .85)); if (i % 2) ob.push(caja(.12, .74, .1, 4.76, 0, -i * 2, .55, .57, .6)); sb.push(tumbado(.5, 2.02, 4.35, .055, -i * 2 - 1)); } for (let i = 0; i < 8; i++) ob.push(caja(.11, .72, .06, -4.72, 0, -i * 8 - 3, .97, .96, .93), caja(.115, .14, .065, -4.72, .5, -i * 8 - 3, .85, .16, .12)); tr.add(malla(mergeGeometries(ob), mat(blanco(), { solido: 1 })), malla(mergeGeometries(sb), mat(blanco(), { solido: 1, tinte: [.3, .3, .33] })));
  { const P = [[], [], []]; for (let i = 0; i < 74; i++) { const a = i % 5 < 3, x = a ? -9 - azar(i, 2) ** .8 * 28 : 8.6 + azar(i, 3) * 27, z = azar(i, 5) * TRAMO, k = i % 3; P[k].push([z, color(pie("pino" + k, x, cruza(x, z) - .3, -z, .72 + azar(i, 8) * .75, i % 2 ? 1 : -1), ...Array(3).fill(.8 + azar(i, 6) * .4))]); } P.forEach((l, k) => tr.add(malla(mergeGeometries(l.map(v => v[1])), mat("pino" + k, { corte: 1 })))); }
  const tramos = [0, 1, 2, 3].map(i => { const c = i ? tr.clone() : tr; s.add(c); return c; });
  const som = mat(mancha(), { tinte: [0, 0, 0] }), pieza = (n, w, l, z) => { const o = new T.Group(); o.add(malla(tumbado(w, l, 0, .07, z), som, 3), malla(pie(n, 0, .04, 0), mat(n), 5)); o.visible = false; s.add(o); return o; };
  const autos = [0, 1, 2].map(i => pieza("auto" + i, 3.2, 5.6, -1.6)), vacas = [0, 1, 2].map(i => pieza("vaca" + i, 3.2, 1.6, 0));
  const van = new T.Group(), vans = [0, 1, 2, 3, 4].map(i => { const o = malla(pie("van" + i, 0, .03, 0), mat("van" + i, { recto: 1 }), 8); van.add(o); return o; }), piso_ = malla(tumbado(3.6, 6.6, 0, .07, -1.6), mat(mancha(), { recto: 1, tinte: [0, 0, 0] }), 4); s.add(van, piso_);
  const an = new T.Group(), ci = E.tex(ESCENAS[tema].cieloIm, 0); ci.wrapS = T.MirroredRepeatWrapping; const dom = new T.CylinderGeometry(390, 390, 330, 48, 1, true).translate(0, 150, 0); { const u = dom.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, u.getX(i) * 2); } an.add(malla(dom, mat(ESCENAS[tema].cieloIm, { recto: 1, limpio: 1, fondo: 1 }), -99));
  const gr = v => v * PI / 180, ani = malla(new T.SphereGeometry(300, 72, 10, 0, PI * 2, gr(66), gr(37)).scale(-1, 1, 1), mat("anillo", { recto: 1, limpio: 1, fondo: 1, tinte: [1.06, 1.05, 1.04] }), -98); E.tex("anillo").wrapS = T.RepeatWrapping; an.add(ani); an.add(malla(new T.CircleGeometry(300, 48).rotateX(-PI / 2).translate(0, -67, 0), mat(blanco(), { recto: 1, limpio: 1, fondo: 1, tinte: [.42, .5, .26] }), -97)); s.add(an);
  puerto = { s, tramos, autos, vacas, van, vans, piso: piso_, an, cam: new T.PerspectiveCamera() }; return true;
}
/** e: { d, x, lean, giro, rumbo, camino: [[x,y,z,θ]…], cam: {x,y,z,cabeceo,fov}, cosas } */
function puertoDibuja(e, w, h) {
  if (!ok || !puerto) return; medida(w, h); const { s, tramos, autos, vacas, van, vans, piso, an, cam: c } = puerto; e.camino.forEach((p, i) => curva.value[i].set(p[0], p[1], p[2], p[3])); const n0 = Math.floor((e.d - 14) / TRAMO); tramos.forEach((o, i) => { o.position.z = -(n0 + i) * TRAMO + e.d; });
  for (const o of [...autos, ...vacas]) o.visible = false; for (const k of e.cosas) { const o = (k.tipo === "auto" ? autos : k.tipo === "vaca" ? vacas : [])[k.i]; if (o && k.d - e.d < 200) { o.visible = true; o.position.set(k.x, 0, -k.d + e.d); } }
  const vi = clamp(Math.round(2 + e.giro * 2.4), 0, 4); vans.forEach((o, i) => o.visible = i === vi); van.position.set(e.x, Math.abs(Math.sin(e.d * .9)) * .012 + (e.bote || 0), 0); van.rotation.z = -e.lean; piso.position.x = e.x;
  an.rotation.y = e.rumbo; an.position.set(e.cam.x, e.cam.y, e.cam.z); c.fov = e.cam.fov; c.aspect = w / h; c.near = .3; c.far = 620; c.position.set(e.cam.x, e.cam.y, e.cam.z); c.rotation.set(e.cam.cabeceo, 0, 0); c.updateProjectionMatrix(); c.updateMatrixWorld(); pinta(R, s, c, tema, 0, simple, true);
}

function init() {
  lienzo = document.createElement("canvas"); R = new T.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: "high-performance" }); lienzo.addEventListener("webglcontextlost", e => { e.preventDefault(); ok = false; }); lienzo.addEventListener("webglcontextrestored", () => { ok = true; dispatchEvent(new Event("calle")); });
  cam = new T.PerspectiveCamera(); vista = new T.Scene(); ok = true;
}
try { if (window.MODELO3D && window.TEX3D) init(); } catch (e) { console.warn("Sin calles 3D:", e.message); }
window.Calle = { ligera: () => { const antes = simple; simple = true; return !antes; }, alivia: () => { simple = true; if (!paseo) return; for (const o of paseo.g.children) if (o.userData.de) o.visible = false; paseo.gente.forEach((g, i) => { g.o.visible = g.s.visible = i % 3 === 0; }); }, carga, monta, manecillas, ruta: { monta: () => { quiere = "ruta"; return rutaMonta(); }, dibuja: rutaDibuja, punto: rutaPunto, get lista() { return !!ruta || quiere === "ruta" && rutaMonta(); } }, puerto: { monta: () => { quiere = "puerto"; return puertoMonta(); }, dibuja: puertoDibuja, get lista() { return !!puerto || quiere === "puerto" && puertoMonta(); } }, foco: x => foco(tema, x / PM), proj, enciende: pon2, dibuja, get ok() { return ok; }, get activa() { return ok && !!paseo; }, get lienzo() { return lienzo; }, set q(v) { q = v; }, get info() { return R && R.info.render; }, get tema() { return tema; } };
