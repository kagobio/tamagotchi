/* Ambiente de los paseos: resplandor de las luces, haces de sol, viento, nubes que pasan y charcos de luz bajo las farolas. */
import * as T from "three";
const F = [1, .7, .38], B = [1, .5, .3], N = [1, .86, .72];
/** Luces de cada lugar: [x, altura, distancia, color, fuerza, ancho del charco]. Sin altura es un escaparate: solo baña el suelo. */
export const FOCOS = {
  tribunal: [...[-.5, 10.6, 20.6, 31.4, 42.7, 53].map(x => [x, 4.4, 6.6, F, 1, 6]), [23.7, 0, 9, B, 1.1, 8], [39, 0, 9, B, .9, 8], [46.6, 0, 9, F, .9, 7], [1, 0, 9, N, .45, 6], [15.5, 0, 9, N, .5, 7]],
  moto: [...[-3, 6.4, 19, 31.9, 40.2, 49.2, 59].map(x => [x, 5, 9, F, 1, 8]), [31, 0, 9, F, 1, 6]],
  boda: [[12.6, 0, 3.6, F, .5, 11], [41.7, 0, 6, [1, .5, .72], 1, 10], [55, 0, 3.6, F, .55, 12], [28, 0, 4, F, .4, 9]],
  casa: window.HISTORIA && HISTORIA.casa ? [[20.78, 1.78, 3.3, F, .4, 2]] : [[16.2, 1.5, 1.5, F, .55, 5], [10.3, 1.75, 1.9, F, .35, 4]]
};
/** Por lugar: resplandor, umbral, haces de sol [fuerza, r, g, b, x del sol], sombra de nubes, calima [r, g, b, cuánta] y deriva del cielo. */
const SOL = [1, .86, .6], AIRE = {
  madrid: { b: .32, u: .8, r: [.55, ...SOL, -.1], n: .1, c: [.8, .8, .82, .2], v: 1 }, prosperidad: { b: .3, u: .8, r: [.55, ...SOL, -.1], n: .1, c: [.86, .82, .76, .18], v: 1 },
  granada: { b: .42, u: .72, r: [.4, 1, .66, .4, 1.1], n: 0, c: [.98, .66, .5, .17], v: 1 }, legazpi: { b: .4, u: .74, r: [.5, 1, .72, .44, -.1], n: 0, c: [.95, .68, .52, .24], v: 1 },
  dolomitas: { b: .26, u: .82, r: [.4, 1, .94, .8, -.1], n: .17, c: [.68, .78, .9, .26], v: 1 }, tribunal: { b: .55, u: .66, c: [.3, .22, .42, .2] }, moto: { b: .55, u: .66, c: [.3, .22, .42, .2] }, boda: { b: .5, u: .68, c: [.42, .3, .5, .16], v: 1 }, casa: window.HISTORIA && HISTORIA.casa ? { b: .12, u: .94 } : { b: .4, u: .76 }
};
export const aire = id => AIRE[id] || {};
export const SEG = { value: 0 }, NUBE = { value: 0 };
/** Sombra de una nube que cruza: igual en el suelo que en lo que tiene detrás. */
export const G_NUBE = "uniform float seg; uniform float nube; float claro(vec2 p){ float x = p.x * .13 - seg * .1, z = p.y * .11; float n = sin(x + sin(z + x * .37) * 1.6) + .6 * sin(x * 2.3 - z * 1.4 + 1.7); return 1.0 + nube * .45 - nube * 1.45 * smoothstep(-.1, 1.1, n); }";
/** Qué mueve el viento: [metros que se mece, altura desde la que empieza, altura en la que ya va suelto]. */
export const viento = n => /^(arb|olivo)/.test(n) ? [.055, 1.5, 4] : /^(pinos|bosque)/.test(n) ? [.05, 1, 5] : /^hierba/.test(n) ? [.05, .05, .6] : /^(guir|luces)/.test(n) ? [.03, 2, 3] : null;

const V = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
let lona, ojo, escena, base, bases, m1, m2, a1, a2, b1, b2; const quad = (f, u) => new T.ShaderMaterial({ uniforms: u, vertexShader: V, fragmentShader: f, depthTest: false, depthWrite: false });
/** Pinta la escena aparte, saca de ella lo que brilla, lo difumina en pequeño y lo suma encima con el sol y un velo en los bordes. */
export function pinta(R, s, c, id, camX, simple, volumen) {
  if (simple) { R.setRenderTarget(null); R.render(s, c); return; }
  const z = R.getDrawingBufferSize(new T.Vector2()), w = z.x, h = z.y, A = aire(id);
  if (!escena) {
    const rt = n => new T.WebGLRenderTarget(4, 4, { samples: n, depthBuffer: !!n, minFilter: T.LinearFilter, magFilter: T.LinearFilter, generateMipmaps: false, colorSpace: T.NoColorSpace });
    bases = [rt(0), rt(4)]; a1 = rt(0); b1 = rt(0); a2 = rt(0); b2 = rt(0); ojo = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); escena = new T.Scene(); lona = new T.Mesh(new T.PlaneGeometry(2, 2)); lona.frustumCulled = false; escena.add(lona);
    m1 = quad("uniform sampler2D map; uniform vec2 px; uniform float u; varying vec2 vUv; void main(){ vec3 c = (texture2D(map, vUv + px * vec2(-1.0, -1.0)).rgb + texture2D(map, vUv + px * vec2(1.0, -1.0)).rgb + texture2D(map, vUv + px * vec2(-1.0, 1.0)).rgb + texture2D(map, vUv + px).rgb) * .25; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(u, u + .3, l), 1.0); }", { map: { value: null }, px: { value: new T.Vector2() }, u: { value: .7 } });
    m2 = quad("uniform sampler2D map; uniform vec2 px; varying vec2 vUv; void main(){ vec3 c = texture2D(map, vUv).rgb * .227; c += (texture2D(map, vUv + px * 1.385).rgb + texture2D(map, vUv - px * 1.385).rgb) * .316; c += (texture2D(map, vUv + px * 3.231).rgb + texture2D(map, vUv - px * 3.231).rgb) * .0703; gl_FragColor = vec4(c, 1.0); }", { map: { value: null }, px: { value: new T.Vector2() } });
    pinta.fin = quad("uniform sampler2D map; uniform sampler2D g1; uniform sampler2D g2; uniform float b; uniform float seg; uniform float asp; uniform float cam; uniform vec4 ray; uniform float sx; varying vec2 vUv; void main(){ vec3 c = texture2D(map, vUv).rgb; vec3 g = texture2D(g1, vUv).rgb * .8 + texture2D(g2, vUv).rgb * 1.1; c += g * b * (1.0 - c * .55); if (ray.x > 0.0) { vec2 d = vec2((vUv.x - sx) * asp, 1.25 - vUv.y); float a = atan(d.x, d.y) + cam * .012, n = .5 + .25 * sin(a * 23.0 + seg * .07) + .25 * sin(a * 41.0 - seg * .11 + 1.3); n = smoothstep(.45, .95, n) * exp(-length(d) * .75) * smoothstep(-.05, .5, vUv.y + .12); c += ray.yzw * n * ray.x * (1.0 - c); } vec2 e = vUv - .5; c *= 1.0 - dot(e, e) * .2; gl_FragColor = vec4(c, 1.0); }", { map: { value: null }, g1: { value: null }, g2: { value: null }, b: { value: 0 }, seg: SEG, asp: { value: 2 }, cam: { value: 0 }, ray: { value: new T.Vector4() }, sx: { value: 0 } });
  }
  base = bases[volumen ? 1 : 0]; // las láminas ya traen el borde suave; los juegos sobre ruedas no
  if (base.width !== w || base.height !== h) { base.setSize(w, h); for (const [r, k] of [[a1, 4], [b1, 4], [a2, 10], [b2, 10]]) r.setSize(Math.max(2, Math.round(w / k)), Math.max(2, Math.round(h / k))); }
  const pasa = (m, a, r) => { lona.material = m; m.uniforms.map.value = a.texture; R.setRenderTarget(r); R.render(escena, ojo); }, u = pinta.fin.uniforms;
  R.setRenderTarget(base); R.render(s, c); m1.uniforms.px.value.set(1 / w, 1 / h); m1.uniforms.u.value = A.u || .7; pasa(m1, base, a1); const p = m2.uniforms.px.value;
  p.set(1 / a1.width, 0); pasa(m2, a1, b1); p.set(0, 1 / a1.height); pasa(m2, b1, a1); p.set(1 / a2.width, 0); pasa(m2, a1, b2); p.set(0, 1 / a2.height); pasa(m2, b2, a2); p.set(1.8 / a2.width, 0); pasa(m2, a2, b2); p.set(0, 1.8 / a2.height); pasa(m2, b2, a2);
  u.g1.value = a1.texture; u.g2.value = a2.texture; u.b.value = A.b || 0; u.asp.value = w / h; u.cam.value = camX; const r = A.r || [0, 0, 0, 0, 0]; u.ray.value.set(r[0], r[1], r[2], r[3]); u.sx.value = r[4]; pasa(pinta.fin, base, null);
}
/** Halo, cono y charco de luz de cada foco. */
export function ilumina(id, g, im) {
  const L = FOCOS[id]; if (!L) return; const t = new T.Texture(im); t.premultiplyAlpha = false; t.needsUpdate = true;
  const haz = (geo, c, k, orden) => { const o = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: { map: { value: t }, luz: { value: 1 }, c: { value: new T.Vector3(...c).multiplyScalar(k) } }, vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }", fragmentShader: "uniform sampler2D map; uniform vec3 c; varying vec2 vUv; void main(){ gl_FragColor = vec4(c * texture2D(map, vUv).a, 0.0); }", side: T.DoubleSide, transparent: true, depthTest: false, depthWrite: false, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneFactor })); o.renderOrder = orden; g.add(o); return o; };
  for (const [x, z, d, c, k, w] of L) {
    if (z) { haz(new T.PlaneGeometry(2.6, 2.6), c, .2 * k, -d * 10 + 6).position.set(x, z, -d + .02); haz(new T.PlaneGeometry(w * .7, z * 1.7), c, .07 * k, -d * 10 + 6.1).position.set(x, z * .5, -d + .03); }
    haz(new T.PlaneGeometry(w, z ? w * .62 : 7).rotateX(-Math.PI / 2), c, .3 * k, -7400).position.set(x, .004, z ? -d + .6 : -d + 2.2);
  }
}
/** Lo que alumbra a quien pasa por x: la luz más cercana, con su dirección. */
export function foco(id, x) { let m = null; for (const [fx, z, d, c, k, w] of FOCOS[id] || []) { const q = (x - fx) / (w * .42), v = k * Math.exp(-q * q); if (!m || v > m.k) m = { k: v, dx: fx - x, z: z || 1.7, d, c }; } return m; }
