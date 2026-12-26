/* Personajes 3D con esqueleto y movimiento capturado. Se dibujan en un lienzo WebGL
   transparente y de ahí pasan al juego, detrás o delante de lo que toque.
   Compilar:  npx esbuild fuente/figuras3d.js --bundle --minify --format=iife --outfile=figuras3d.js */
import "./calle3d.js";
import { monte } from "./monte.js";
import { WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Group, Bone, Skeleton, SkinnedMesh, Mesh, BufferGeometry, BufferAttribute, MeshStandardMaterial, MeshPhysicalMaterial, Texture, SRGBColorSpace, Vector3, Quaternion, Matrix4, Color, DoubleSide, TorusGeometry, CylinderGeometry, SphereGeometry, BoxGeometry, TubeGeometry, CatmullRomCurve3, LatheGeometry, Vector2, ExtrudeGeometry, Shape } from "three";

const CM = 1.26, TAU = Math.PI * 2; // unidades del juego por centímetro
const lerp = (a, b, k) => a + (b - a) * k, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = t => t * t * (3 - 2 * t);
const v = (x, y, z) => new Vector3(x, y, z), A = v(), B = v(), C = v(), D = v(), E = v(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion();
let R, scene, cam, him, her, bike, ready = false;

// ───────────── Carga ─────────────
function bytes() { const s = atob(window.MODELO3D.b), u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u.buffer; }
const image = u => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = u; });
const tex = (im, color = true) => { const t = new Texture(im); if (color) t.colorSpace = SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = 1000; t.needsUpdate = true; return t; };
function geometry(m, buf) {
  const g = new BufferGeometry(), p = new Int16Array(buf, m.p, m.n * 3), f = new Float32Array(m.n * 3); for (let i = 0; i < f.length; i++) f[i] = p[i] / 150;
  g.setAttribute("position", new BufferAttribute(f, 3)); g.setAttribute("normal", new BufferAttribute(new Int8Array(buf, m.nn, m.n * 3), 3, true)); g.setIndex(new BufferAttribute(new Uint16Array(buf, m.ix, m.i), 1));
  if (m.uv !== undefined) { const u = new Int16Array(buf, m.uv, m.n * 2), o = new Float32Array(m.n * 2); for (let i = 0; i < o.length; i++) o[i] = u[i] / 8000; g.setAttribute("uv", new BufferAttribute(o, 2)); }
  if (m.si !== undefined) { g.setAttribute("skinIndex", new BufferAttribute(new Uint8Array(buf, m.si, m.n * 4), 4)); g.setAttribute("skinWeight", new BufferAttribute(new Uint8Array(buf, m.sw, m.n * 4), 4, true)); }
  if (m.c !== undefined) { const c = new Uint8Array(buf, m.c, m.n * 3), o = new Float32Array(m.n * 3); for (let i = 0; i < o.length; i++) o[i] = c[i] / 255 / 12; g.setAttribute("color", new BufferAttribute(o, 3)); }
  return g;
}
function person(who, def, buf, T) {
  const o = new Group(), bones = def.bones.map(d => { const b = new Bone(); b.name = d[0]; b.position.set(d[2], d[3], d[4]); b.quaternion.set(d[5], d[6], d[7], d[8]); b.scale.set(d[9], d[10], d[11]); return b; });
  def.bones.forEach((d, i) => (d[1] < 0 ? o : bones[d[1]]).add(bones[i])); o.updateMatrixWorld(true);
  const N = who === "him" ? "el" : "ella", gold = who === "him" ? 0xdfe2e8 : 0xeab84e;
  const mats = { head: new MeshStandardMaterial({ map: T[N + "-cara"], roughness: .74 }), body: new MeshStandardMaterial({ map: T[N + "-ropa"], normalMap: T[N + "-tela"], roughness: .92, side: DoubleSide }), fine: new MeshStandardMaterial({ map: T[N + "-pelo"], alphaTest: .35, side: DoubleSide, roughness: 1 }), rizos: new MeshStandardMaterial({ vertexColors: true, roughness: .7, side: DoubleSide }), aro: new MeshStandardMaterial({ color: gold, metalness: .5, roughness: .3 }) };
  mats.gafa = new MeshStandardMaterial({ color: 0x7d5e28, metalness: .5, roughness: .28 }); mats.cristal = new MeshStandardMaterial({ color: 0xeaf4ff, transparent: true, opacity: .05, roughness: .08, side: DoubleSide, depthWrite: false });
  mats.bota = new MeshStandardMaterial({ vertexColors: true, roughness: .36, side: DoubleSide }); mats.bota.color.setScalar(12); mats.bolso = new MeshStandardMaterial({ vertexColors: true, roughness: .9, side: DoubleSide }); mats.bolso.color.setScalar(12); mats.melena = new MeshStandardMaterial({ vertexColors: true, roughness: .62, side: DoubleSide });
  const malla = {}; def.mesh.forEach(m => { const s = new SkinnedMesh(geometry(m, buf), mats[m.m]), f = new Float32Array(buf, m.inv, bones.length * 16); s.frustumCulled = false; o.add(s); s.bind(new Skeleton(bones, bones.map((_, i) => new Matrix4().fromArray(f, i * 16))), new Matrix4()); malla[m.m] = s; });
  const map = {}; bones.forEach(b => map[b.name.replace("Bip01_", "")] = b); const hd = map.Head, inv = hd.matrixWorld.clone().invert(), hair = [];
  def.stick.forEach(m => { const s = new Mesh(geometry(m, buf), mats[m.m]); s.frustumCulled = false; hd.add(s); if (m.m === "rizos") hair.push(s); });
  const clips = {}; for (const k of ["idle", "mira", "walk", "run", "sit", "baile"]) { const c = window.MODELO3D.h.clips[who + "_" + k]; clips[k] = { d: c.d, n: c.n, stride: c.stride, root: new Float32Array(buf, c.root, c.n * 3), tr: c.tr.map(t => [map[t[0].replace("Bip01_", "")], t[1], new Int16Array(buf, t[2], t[1] * 4)]) }; }
  // centro de los labios, en coordenadas de la cabeza (sale del dibujo de la cara)
  const lab = v(0, 0, 0), hg = malla.head.geometry.attributes; { let n = 0; for (let i = 0; i < hg.position.count; i++) if (Math.abs(hg.uv.getX(i) - .4995) < .012 && Math.abs(1 - hg.uv.getY(i) - .4) < .014) { lab.add(v(hg.position.getX(i), hg.position.getY(i), hg.position.getZ(i))); n++; } if (n) lab.multiplyScalar(1 / n); lab.applyMatrix4(inv); }
  scene.add(o); return { lab, o, malla, b: map, bones, clips, hair, hd, inv, rest: bones.map(b => b.quaternion.clone()), w: { idle: 1, mira: 0, walk: 0, run: 0, sit: 0, baile: 0 }, ph: who === "him" ? 0 : .06, t: who === "him" ? 0 : 4, yaw: .7, ox: 0, oz: 0 };
}

// ───────────── Animación ─────────────
/** Mezcla varios movimientos capturados según su peso. ph: fase de la zancada, t: reloj. */
function pose(P, still) {
  let acc = 0; const root = P.root || (P.root = v()); root.set(0, 0, 0);
  for (const k in P.w) {
    const w = P.w[k]; if (w < .004) continue; const c = P.clips[k], u = k === "walk" || k === "run" ? (P.ph % 1 + 1) % 1 : ((k === "mira" || k === "baile" ? P.t0 || 0 : P.t) / c.d) % 1, f = u * (c.n - 1), i = Math.min(c.n - 2, f | 0), a = f - i; acc += w; const mix = w / acc;
    for (const [bone, n, d] of c.tr) {
      const s = 1 / 32767, x = n > 1 ? i * 4 : 0; q1.set(d[x] * s, d[x + 1] * s, d[x + 2] * s, d[x + 3] * s); if (n > 1) { q2.set(d[x + 4] * s, d[x + 5] * s, d[x + 6] * s, d[x + 7] * s); q1.slerp(q2, a); } q1.normalize();
      if (mix > .999) bone.quaternion.copy(q1); else bone.quaternion.slerp(q1, mix);
    }
    const r = c.root, j = i * 3; root.x += w * lerp(r[j], r[j + 3], a); root.y += w * lerp(r[j + 1], r[j + 4], a); root.z += w * lerp(r[j + 2], r[j + 5], a);
  }
  root.multiplyScalar(1 / (acc || 1)); P.b.Bip01.position.copy(root);
}
/** Gira un hueso en coordenadas del mundo. */
function spin(bone, q) { bone.parent.getWorldQuaternion(q2); q3.copy(q2).invert().multiply(q).multiply(q2); bone.quaternion.premultiply(q3); bone.updateMatrixWorld(true); }
const at = (b, o = v()) => o.setFromMatrixPosition(b.matrixWorld);
/** Cinemática inversa de dos huesos: lleva la mano o el pie a un punto. */
function reach(up, low, end, target, pole, k = 1) {
  if (k < .01) return; at(up, A); at(low, B); at(end, C); D.copy(C).lerp(target, k); const a = A.distanceTo(B), b = B.distanceTo(C), dir = E.copy(D).sub(A), d = clamp(dir.length(), Math.abs(a - b) + .5, a + b - .3); dir.normalize(); const T = A.clone().addScaledVector(dir, d);
  const ca = clamp((a * a + d * d - b * b) / (2 * a * d), -1, 1), cur = B.clone().sub(A); cur.addScaledVector(dir, -cur.dot(dir)); const pl = pole.clone(); pl.addScaledVector(dir, -pl.dot(dir)).normalize(); if (cur.lengthSq() > .01) cur.normalize().lerp(pl, k).normalize(); else cur.copy(pl);
  const el = A.clone().addScaledVector(dir, ca * a).addScaledVector(cur, Math.sqrt(1 - ca * ca) * a);
  spin(up, q1.setFromUnitVectors(B.clone().sub(A).normalize(), el.clone().sub(A).normalize())); at(low, B); at(end, C); spin(low, q1.setFromUnitVectors(C.clone().sub(B).normalize(), T.sub(B).normalize()));
}
const axis = (bone, ax, ang) => spin(bone, q1.setFromAxisAngle(ax, ang));
const arm = (P, s, t, pole, k) => reach(P.b[s + "_UpperArm"], P.b[s + "_Forearm"], P.b[s + "_Hand"], t, pole, k), leg = (P, s, t, pole, k) => reach(P.b[s + "_Thigh"], P.b[s + "_Calf"], P.b[s + "_Foot"], t, pole, k);
const ease = (o, k, to, s) => { o[k] = lerp(o[k], to, s); };

// ───────────── Moto ─────────────
function buildBike() {
  const g = new Group(), std = (color, roughness = .5, metalness = 0, o) => new MeshStandardMaterial({ color, roughness, metalness, ...o }), red = new MeshPhysicalMaterial({ color: 0xb01c18, roughness: .3, clearcoat: 1, clearcoatRoughness: .12 }), black = std(0x17171b, .7), rubber = std(0x141416, .95), chrome = std(0xd5d9e0, .22, .65), steel = std(0x5c606a, .45, .5), seat = std(0x2a1d18, .85), cream = std(0xf0e6d2, .4);
  const add = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, par = g) => { const o = new Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); par.add(o); return o; };
  const tube = (pts, r, m, n = 24) => add(new TubeGeometry(new CatmullRomCurve3(pts.map(p => v(...p))), n, r, 8), m); // eje z = adelante
  const wheels = [-69, 71].map(z => { const w = new Group(); w.position.set(0, 31, z); g.add(w); add(new TorusGeometry(26.5, 5.2, 12, 40), rubber, 0, 0, 0, 0, Math.PI / 2, 0, w); add(new TorusGeometry(21.5, 1.6, 8, 40), chrome, 0, 0, 0, 0, Math.PI / 2, 0, w); add(new CylinderGeometry(4.5, 4.5, 12, 16), steel, 0, 0, 0, 0, 0, Math.PI / 2, w); add(new CylinderGeometry(11, 11, .8, 28), steel, 5, 0, 0, 0, 0, Math.PI / 2, w); for (let i = 0; i < 18; i++) { const a = i / 18 * TAU; add(new CylinderGeometry(.28, .28, 18, 5), chrome, (i % 2 ? 2 : -2), Math.cos(a) * 12.5, Math.sin(a) * 12.5, a, 0, (i % 2 ? .1 : -.1), w); } return w; });
  for (const s of [-1, 1]) { tube([[s * 7, 31, 71], [s * 7, 62, 57], [s * 7, 96, 42]], 2.1, chrome); tube([[s * 7, 31, -69], [s * 8, 36, -40], [s * 8, 42, -14]], 2, black); tube([[s * 9, 38, -60], [s * 10, 62, -46], [s * 9, 74, -40]], 1.5, chrome); add(new CylinderGeometry(3, 3, 20, 14), red, s * 9.7, 55, -51, -.5); tube([[s * 9, 84, 36], [s * 10, 52, 30], [s * 10, 24, 14], [s * 9, 24, -18], [s * 8, 50, -30], [s * 9, 74, -62]], 1.9, black, 40); tube([[s * 5, 48, 22], [s * 11, 38, 30], [s * 13, 22, 16], [s * 13, 21, -18], [s * 14, 26, -46]], 2.2, chrome, 36); add(new CylinderGeometry(4.4, 3.4, 42, 18), chrome, s * 14.5, 31, -62, -Math.PI / 2 + .14); add(new CylinderGeometry(1.5, 1.5, 11, 10), black, s * 17, 27, 12, 0, 0, Math.PI / 2); add(new CylinderGeometry(1.5, 1.5, 10, 10), black, s * 16, 34, -32, 0, 0, Math.PI / 2); }
  add(new BoxGeometry(20, 19, 34), steel, 0, 34, 2); add(new CylinderGeometry(9, 9, 25, 24), steel, 0, 34, -5, 0, 0, Math.PI / 2); add(new CylinderGeometry(6.5, 6.5, 26.5, 24), chrome, 0, 33, 11, 0, 0, Math.PI / 2); for (let i = 0; i < 7; i++) add(new BoxGeometry(18 - i * .4, 1.1, 21), i % 2 ? steel : chrome, 0, 46 + i * 2.7, 10, -.22);
  const tank = add(new SphereGeometry(1, 40, 28), red, 0, 80, 17, .1); tank.scale.set(13.5, 13, 27); add(new CylinderGeometry(3, 3, 2, 18), chrome, 0, 92.6, 22, .12); for (const s of [-1, 1]) { const b = add(new SphereGeometry(1, 20, 14), cream, s * 9.3, 80, 18, .1); b.scale.set(4.9, 3.4, 13); }
  const st = add(new SphereGeometry(1, 36, 20), seat, 0, 77.5, -32, -.02); st.scale.set(13.5, 6.6, 42); const bk = add(new SphereGeometry(1, 30, 18), red, 0, 73, -64, .1); bk.scale.set(10, 6, 18); add(new BoxGeometry(12, 5, 3), new MeshStandardMaterial({ color: 0xff3a2c, emissive: 0xff2412, emissiveIntensity: .9 }), 0, 72, -82); add(new BoxGeometry(22, 14, 22), black, 0, 60, -16);
  const fender = (z, a, len) => add(new TorusGeometry(34, 4.6, 8, 28, len), red, 0, 31, z, a, Math.PI / 2, 0).scale.set(1, 1, 1.25); fender(71, 0, 1.75); g.children[g.children.length - 1].rotation.set(0, Math.PI / 2, 0); g.children[g.children.length - 1].rotateZ(.75); fender(-69, 0, 1.7); g.children[g.children.length - 1].rotation.set(0, Math.PI / 2, 0); g.children[g.children.length - 1].rotateZ(.65);
  add(new CylinderGeometry(9.5, 6, 11, 28), chrome, 0, 88, 55, Math.PI / 2); add(new SphereGeometry(8.8, 24, 14, 0, TAU, 0, 1.1), new MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe7a0, emissiveIntensity: 1.1 }), 0, 88, 55.4, Math.PI / 2); for (const s of [-1, 1]) add(new CylinderGeometry(4, 4, 4, 20), black, s * 5, 101, 45, -.7);
  tube([[-34, 104, 26], [-24, 105, 33], [-8, 98, 42], [8, 98, 42], [24, 105, 33], [34, 104, 26]], 1.4, chrome, 40); for (const s of [-1, 1]) { add(new CylinderGeometry(2, 2, 13, 12), rubber, s * 31, 104.3, 28.5, Math.PI / 2, 0, 0).rotation.set(0, s * .62, Math.PI / 2); tube([[s * 26, 105, 32], [s * 30, 117, 33], [s * 33, 121, 32]], .7, chrome); const m = add(new SphereGeometry(5.6, 20, 12), chrome, s * 34, 123, 31); m.scale.z = .3; }
  g.traverse(o => o.frustumCulled = false); scene.add(g); return { g, wheels };
}
/** Casco abierto, sujeto a la cabeza. */
function helmet(P, color, band, r) {
  const h = new Group(), m = new MeshPhysicalMaterial({ color, roughness: .28, clearcoat: 1, clearcoatRoughness: .1, side: DoubleSide }), b = new MeshStandardMaterial({ color: band, roughness: .4, side: DoubleSide }), rim = new MeshStandardMaterial({ color: 0x1b1b20, roughness: .8 }), open = 1.02;
  const top = new Mesh(new SphereGeometry(1, 40, 16, 0, TAU, 0, 1.16), m), low = new Mesh(new SphereGeometry(1, 40, 12, Math.PI / 2 + open, TAU - open * 2, 1.16, .98), m), st = new Mesh(new SphereGeometry(1.012, 40, 3, 0, TAU, .98, .1), b); h.add(top, low, st);
  const edge = []; for (let i = 0; i <= 10; i++) { const t = 2.14 - .98 * i / 10; edge.push(v(Math.sin(open) * Math.sin(t), Math.cos(t), Math.cos(open) * Math.sin(t))); } for (let i = 1; i <= 16; i++) { const a = open - open * 2 * i / 16; edge.push(v(Math.sin(a) * Math.sin(1.16), Math.cos(1.16), Math.cos(a) * Math.sin(1.16))); } for (let i = 1; i <= 10; i++) { const t = 1.16 + .98 * i / 10; edge.push(v(-Math.sin(open) * Math.sin(t), Math.cos(t), Math.cos(open) * Math.sin(t))); } h.add(new Mesh(new TubeGeometry(new CatmullRomCurve3(edge), 60, .035, 6), rim));
  const w = new Group(); w.add(h); h.scale.set(r[0], r[1], r[2]); h.position.set(r[3], r[4], r[5]); w.applyMatrix4(P.inv); w.traverse(o => o.frustumCulled = false); P.hd.add(w); w.visible = false; P.helmet = w;
}

// ───────────── Dibujo ─────────────
const FOV = 16; let last = 0, fino = 1, media = 16, calma = 0;
/** Encaja el lienzo WebGL en una ventana del juego de w×h unidades centrada en x, con el suelo a `base` del borde inferior. */
function blit(c, x, y, w, h, base, ex = 0, z = 1) {
  const dom = c.dom, k = (dom ? c.s * Math.min(devicePixelRatio || 1, 2) : c.getTransform().d) * fino, W = Math.max(2, Math.round(w * k)), H = Math.max(2, Math.round(h * k)), cv = R.domElement; if (cv.width !== W || cv.height !== H) R.setSize(W, H, false);
  const hc = h / CM / z, d = hc / 2 / Math.tan(FOV * Math.PI / 360), cy = hc / 2 - base / CM / z; cam.aspect = w / h; cam.near = 100; cam.far = d + 600; cam.position.set(ex, cy + 26, d); cam.lookAt(ex, cy, 0); cam.updateProjectionMatrix(); R.render(scene, cam);
  if (!dom) return c.drawImage(cv, x - w / 2, y - h + base, w, h);
  const a = (w * c.s).toFixed(1), b = (h * c.s).toFixed(1); if (cv.dataset.k !== a + b) { cv.dataset.k = a + b; cv.style.width = a + "px"; cv.style.height = b + "px"; } cv.style.transform = `translate3d(${(c.ox + (x - w / 2) * c.s).toFixed(2)}px,${(c.oy + (y - h + base) * c.s).toFixed(2)}px,0)`;
}
/** Reloj de la animación. Si el móvil va justo, baja la nitidez de las figuras antes que la fluidez. */
const tick = t => { const dt = clamp(t - last, 0, .1); last = t; if (dt > 0) { media = lerp(media, dt * 1000, .04); calma += dt; if (calma > 1.2 && media > 21 && fino > .56) { fino = Math.max(.55, fino - .15); calma = 0; } } return dt; };
function look(P, yaw, pitch, k) { if (k < .02) return; axis(P.b.Neck, v(0, 1, 0), yaw * .4 * k); axis(P.hd, v(0, 1, 0), yaw * .6 * k); const a = v(Math.cos(P.o.rotation.y), 0, -Math.sin(P.o.rotation.y)); axis(P.hd, a, pitch * k); }
let air = 0, crouch = 0, quiet = 0, hold = 0, lastX = null, side = 1, still = 0, junta = 1, sepX = 0;
/** p: x, y, suelo, dir, walk 0..1, run 0..1, air, vy, squash, t; solo: va él solo; sep: ella espera a esa distancia. Al quitarlo, se acerca y se dan la mano. */
function couple(c, p) {
  const dt = tick(p.t), S = Math.min(1, dt * 7), dx = lastX === null || Math.abs(p.x - lastX) > 90 ? 0 : p.x - lastX; lastX = p.x; bike.g.visible = false;
  air = lerp(air, p.air ? 1 : 0, Math.min(1, dt * 14)); crouch = lerp(crouch, Math.max(0, p.squash || 0), Math.min(1, dt * 22)); quiet = p.walk < .06 && !p.air ? quiet + dt : 0; still = lerp(still, p.walk < .15 ? 1 : 0, Math.min(1, dt * 5)); side = lerp(side, p.dir, Math.min(1, dt * 6.5));
  const lejos = !!p.sep; if (p.solo || lejos) { junta = 0; sepX = lejos ? p.sep / CM : 0; } else junta = Math.min(1, junta + dt * .9); const J1 = smooth(junta); her.o.visible = !p.solo;
  const run = p.run * p.walk, party = p.walk < .06 && !p.air && p.baila || quiet > 11 && quiet % 24 > 11 && quiet % 24 < 19, gaze = quiet > 4 && !party && quiet % 9 > 4.4;
  for (const P of [him, her]) {
    const me = P === him, w = P.w; if (P.helmet) P.helmet.visible = false; P.hair.forEach(h => h.visible = !P.gorra);
    const go = me || junta >= 1 ? clamp(p.walk * 1.15, 0, 1) : lejos ? 0 : Math.max(p.walk, Math.sin(junta * Math.PI) * .7), J = Math.min(1, dt * 9); ease(w, "walk", go * (1 - run), J); ease(w, "run", Math.max(go * run, air * .9), J); ease(w, "baile", party ? 1 : 0, Math.min(1, dt * 3)); ease(w, "mira", gaze ? 1 : 0, Math.min(1, dt * 2.5)); w.idle = Math.max(.001, 1 - w.walk - w.run - w.baile - w.mira); w.sit = 0;
    P.t += dt; P.t0 = party || gaze ? (P.t0 || 0) + dt : w.baile + w.mira < .02 ? 0 : (P.t0 || 0) + dt; const stride = lerp(P.clips.walk.stride, P.clips.run.stride, w.run / Math.max(.001, w.walk + w.run)); if (!p.air) P.ph += (me || junta >= 1 ? Math.abs(dx) / CM : lejos ? 0 : Math.abs(sepX) * dt * .9 * Math.sin(junta * Math.PI) * 1.4) / stride; else P.ph = lerp(P.ph, Math.round(P.ph - .3) + .3, dt * 8);
    pose(P); const to = !me && junta < .8 ? -Math.sign(sepX || 1) * .95 : p.dir * lerp(me ? .62 : .5, me ? 1.32 : 1.25, 1 - still); P.yaw = lerp(P.yaw, to, Math.min(1, dt * 9)); P.o.rotation.set(0, P.yaw, 0);
    const sx = (me ? -1 : 1) * side * lerp(27, 21, still); P.o.position.set(me ? sx * J1 : lerp(sepX, sx, J1), 0, (me ? -17 : 17) * J1); P.o.updateMatrixWorld(true);
    if (crouch > .02) { const feet = ["L", "R"].map(s => at(P.b[s + "_Foot"])); P.b.Bip01.position.y -= crouch * 17; P.o.updateMatrixWorld(true); const f = v(Math.sin(P.yaw), .1, Math.cos(P.yaw)); ["L", "R"].forEach((s, i) => leg(P, s, feet[i], f, 1)); axis(P.b.Spine1, v(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), crouch * .35); }
    if (air > .02) { const u = clamp((p.vy || 0) / -690, -1, 1), rt = v(Math.cos(P.yaw), 0, -Math.sin(P.yaw)); axis(P.b.Spine1, rt, air * (.1 - .12 * u)); for (const s of ["L", "R"]) { axis(P.b[s + "_UpperArm"], rt, -air * (.35 + .35 * u)); axis(P.b[s + "_Calf"], rt, air * (.3 - .25 * u)); } }
  }
  // se miran de vez en cuando
  const g = clamp(Math.sin(p.t * .55) * 3 - 1.1, 0, 1) * (1 - her.w.baile) * (1 - air) * J1; look(her, -side * lerp(.75, .95, still), -.1, g); look(him, side * lerp(.2, .5, still), .1, clamp(Math.sin(p.t * .55 - .5) * 3 - 1.1, 0, 1) * (1 - her.w.baile) * J1);
  // de la mano: ella delante, él un paso por detrás
  hold = lerp(hold, junta < .95 || p.air || run > .35 || party || Math.abs(side) < .75 ? 0 : 1, Math.min(1, dt * 5)); if (hold > .02) {
    const hs = p.dir > 0 ? ["R", "L"] : ["L", "R"], a = him.b[(p.dir > 0 ? "L" : "R") + "_Hand"], b = her.b[(p.dir > 0 ? "R" : "L") + "_Hand"], m = at(a).add(at(b)).multiplyScalar(.5); m.y = lerp(m.y, 84, .6); m.x = lerp(m.x, 0, .6); m.z = lerp(m.z, 0, .5); const sw = Math.sin(her.ph * TAU) * 3 * (1 - still); m.x += sw; const back = v(-p.dir * .8, -.5, .1), k = smooth(clamp(hold, 0, 1));
    arm(him, p.dir > 0 ? "L" : "R", m.clone().add(v(-p.dir * 4.5, 4, -2)), back, k); arm(her, p.dir > 0 ? "R" : "L", m.clone().add(v(p.dir * 4.5, 4, 2)), back, k);
  }
  if (lejos) blit(c, p.x + p.sep / 2, p.y, 380 + Math.ceil(Math.abs(p.sep) / 160) * 160, 296, 24, sepX / 2); else blit(c, p.x, p.y, 380, 296, 24);
}
/** Los dos de perfil, cara a cara. p: x, y, z (escala), t, k 0..1 (0 separados, 1 besándose), vaiven. Devuelve p.boca (donde se juntan). */
let kv = 0;
function beso(c, p) {
  const dt = tick(p.t); lastX = null; bike.g.visible = false; him.o.visible = her.o.visible = true; kv = lerp(kv, p.k, Math.min(1, dt * 6)); if (p.ya) kv = p.k;
  const k = Math.min(.94, kv), cerca = smooth(clamp(k, 0, 1)), abr = smooth(clamp((k - .42) / .4, 0, 1)), fin = smooth(clamp((k - .72) / .28, 0, 1)), va = Math.sin(p.t * 1.1) * (p.vaiven || 0), fr = v(0, 0, 1);
  for (const P of [him, her]) {
    const me = P === him, s = me ? -1 : 1, W = P.w; if (P.helmet) P.helmet.visible = false; P.hair.forEach(h => h.visible = !P.gorra); for (const q in W) ease(W, q, q === "idle" ? 1 : 0, Math.min(1, dt * 8));
    P.t += dt * (1 - fin * .6); pose(P); for (const n of ["Spine", "Spine1", "Spine2", "Neck", "Head"]) { const b = P.b[n]; b.quaternion.slerp(P.rest[P.bones.indexOf(b)], cerca * .9); } P.yaw = -s * lerp(1.12, me ? 1.45 : 1.4, cerca); P.o.rotation.set(0, P.yaw, 0); P.o.position.set(0, 0, 0); P.o.updateMatrixWorld(true);
    const hip = at(P.b.Pelvis), d = lerp(46, 13.5, cerca); P.o.position.set(s * d - hip.x + va * 2, 0, -hip.z + (me ? -1 : 1) * 1.5); P.o.updateMatrixWorld(true);
    axis(P.b.Spine, fr, s * (lerp(-.02, me ? .1 : .03, fin)) + va * .03); axis(P.b.Spine1, fr, s * (me ? .05 : -.02) * fin);
    // miradas: a ratos bajan los ojos, al final se buscan
    const timido = (1 - cerca) * clamp(Math.sin(p.t * .9 + (me ? 0 : 2)) * 2 - .9, 0, 1); axis(P.b.Neck, fr, s * lerp(me ? .03 : -.06, me ? .2 : -.08, cerca)); axis(P.hd, fr, s * (timido * .2 + lerp(0, me ? .12 : -.2, cerca)));
    // ladean la cabeza cada uno hacia un lado
    axis(P.hd, v(-s, 0, 0), .3 * fin);
  }
  // las bocas se encuentran: ella se acerca o se separa hasta que casi se tocan
  const boca = P => P.hd.localToWorld(P.lab.clone()), a = boca(him), b = boca(her), hueco = lerp(58, .1, cerca), ex = (b.x - a.x - hueco) / 2; him.o.position.x += ex; her.o.position.x -= ex; const ez = (b.z - a.z) / 2 * cerca; him.o.position.z += ez; her.o.position.z -= ez;
  him.o.updateMatrixWorld(true); her.o.updateMatrixWorld(true); const cx = (boca(him).x + boca(her).x) / 2; him.o.position.x -= cx; her.o.position.x -= cx; const dy = (boca(him).y - boca(her).y) * fin;
  if (Math.abs(dy) > .05) { her.o.position.y += dy * .5; him.o.position.y -= dy * .5; } him.o.updateMatrixWorld(true); her.o.updateMatrixWorld(true);
  if (abr > .01) {
    const c1 = at(her.b.Spine), h1 = at(her.b.Pelvis), n = at(her.b.Neck); arm(him, "R", v(h1.x + 7, h1.y + 14, h1.z + 13), v(-.2, -1, .8), abr); arm(him, "L", v(c1.x + 8, c1.y + 10, c1.z - 13), v(0, -1, -.8), abr);
    const s1 = at(him.b.L_UpperArm), s2 = at(him.b.R_UpperArm); arm(her, "L", v(s2.x + 5, s2.y + 6.5, s2.z + 1), v(.2, -1, .7), abr); arm(her, "R", v(s1.x + 4, s1.y + 7, s1.z + 3), v(.2, -1, -.7), abr); axis(her.b.L_Hand, fr, abr * .75); axis(her.b.R_Hand, fr, abr * .75); axis(her.b.L_Hand, v(0, 1, 0), abr * -.35); axis(him.b.R_Hand, fr, -abr * .25);
  }
  const z = p.z || 1, h = p.h || 300 * z; blit(c, p.x, p.y, Math.min(p.w || 1e4, Math.ceil(330 * z / 420) * 420), h, p.h ? p.h - p.y : 24 * z, 0, z); const m = boca(him); p.boca = [p.x, p.y - m.y * CM * z];
}
let by = 1.3, spinA = 0, cielo, sol;
/** Baña a las figuras con la luz de la escena. */
function luz(col, f) { if (!cielo) return; const t = new Color(col); t.multiplyScalar(1 / Math.max(t.r, t.g, t.b, .01)); cielo.color.set(0xfff6ec).lerp(t, f * 1.5); sol.color.set(0xffeacb).lerp(t, f); cielo.intensity = 2.5 * (1 - f * .75); sol.intensity = 2.1 * (1 - f * .8); }
/** p: x, y, dir, dist, walk, t, lift */
function moto(c, p) {
  const dt = tick(p.t); lastX = null; bike.g.visible = her.o.visible = true; by = p.yaw === undefined ? lerp(by, p.dir * 1.3, Math.min(1, dt * 7)) : p.yaw; air = lerp(air, p.lift || 0, Math.min(1, dt * 9)); spinA += dt * p.walk * 12; const jig = Math.sin(p.dist * .09) * .7 * p.walk;
  const G = bike.g; G.rotation.set(0, by, 0); G.position.set(0, jig, 0); if (p.lean) G.rotateZ(p.lean); if (air > .01) G.rotateX(-air * .1); G.updateMatrixWorld(true); bike.wheels.forEach(w => w.rotation.x = Math.abs(p.dist) / CM / 31); const L = (x, y, z) => G.localToWorld(v(x, y, z)), fw = v(0, 0, 1).applyQuaternion(G.quaternion), rt = v(1, 0, 0).applyQuaternion(G.quaternion);
  for (const P of [him, her]) {
    const me = P === him; for (const k in P.w) P.w[k] = k === "sit" ? 1 : 0; P.t += dt; pose(P); P.o.rotation.copy(G.rotation); P.o.position.set(0, 0, 0); P.o.updateMatrixWorld(true);
    const hip = at(P.b.Pelvis), s = L(0, me ? 93 : 95, me ? -13 : -42); P.o.position.add(s.sub(hip)); P.o.updateMatrixWorld(true); const lean = me ? .2 : .13; axis(P.b.Spine, rt, lean + p.walk * .05); axis(P.b.Neck, rt, -lean * .8);
    for (const [S, x] of [["L", 1], ["R", -1]]) { leg(P, S, L(x * 17, me ? 34 : 41, me ? 6 : -38), fw.clone().addScaledVector(rt, x * .35).add(v(0, .5, 0)), 1); at(P.b[S + "_Foot"], A); }
    P.helmet.visible = true; P.hair.forEach(h => h.visible = !me);
  }
  for (const [S, x] of [["L", 1], ["R", -1]]) { arm(him, S, L(x * 31, 108, 23), v(0, -.6, 0).addScaledVector(rt, x).addScaledVector(fw, -.3), 1); const w = at(him.b.Spine).addScaledVector(fw, 15).addScaledVector(rt, x * 5); w.y += 7; arm(her, S, w, v(0, -.5, 0).addScaledVector(rt, x), 1); }
  if (p.yaw === undefined) look(her, -Math.sign(p.dir) * .5, 0, clamp(Math.sin(p.t * .5) * 3 - 1.6, 0, 1));
  blit(c, p.x, p.y, 380, 300, 18);
}

/** Los dos de cara, detrás de una mesa. p: x, y (borde de la mesa), t, el/ella 0..1 (mano a la boca), pica, fiesta. Devuelve p.mano y p.boca. */
function comer(c, p) {
  const dt = tick(p.t), Z = 1.62, w = 330, h = 168, base = -112; lastX = null; quiet = 0; bike.g.visible = false; her.o.visible = true; p.mano = {}; p.boca = {};
  for (const P of [him, her]) {
    const me = P === him, e = me ? p.el : p.ella, burn = p.pica === (me ? "el" : "ella"), W = P.w; if (P.helmet) P.helmet.visible = false; P.hair.forEach(h => h.visible = !P.gorra); for (const k in W) ease(W, k, k === "idle" ? 1 : 0, Math.min(1, dt * 8));
    P.t += dt; pose(P); P.yaw = me ? .2 : -.2; P.o.rotation.set(0, P.yaw, 0); const tem = me && p.nervios || 0; P.o.position.set((me ? -36 : 36) + Math.sin(p.t * 34) * .3 * tem, p.fiesta ? Math.abs(Math.sin(p.t * 7 + (me ? 0 : 1))) * 4 : 0, 0); P.o.updateMatrixWorld(true);
    const rt = v(Math.cos(P.yaw), 0, -Math.sin(P.yaw)), fw = v(Math.sin(P.yaw), 0, Math.cos(P.yaw)); axis(P.b.Spine1, rt, .12 + e * .1); look(P, burn ? Math.sin(p.t * 22) * .35 : (me ? .25 + tem * .3 : -.25) * clamp(Math.sin(p.t * .9) * 3 - 1.4 + tem * 1.2, 0, 1), burn ? -.3 : .1 + Math.sin(p.t * 16) * .04 * (e > .05 ? 1 : 0), 1);
    const head = at(P.hd), mouth = head.clone().addScaledVector(fw, 13); mouth.y += 4;
    for (const [S, x] of [["L", 1], ["R", -1]]) { const rest = P.o.position.clone().addScaledVector(rt, x * 17).addScaledVector(fw, 34); rest.y = 104; const main = S === (me ? "R" : "L"), m = mouth.clone().addScaledVector(rt, x * 5).addScaledVector(fw, 5); m.y -= 5; arm(P, S, rest.lerp(m, main ? smooth(clamp(e * 1.25, 0, 1)) : e * .55), v(0, -1, 0).addScaledVector(rt, x * .9), 1); }
    p.mano[me ? "el" : "ella"] = at(P.b[(me ? "R" : "L") + "_Hand"]).addScaledVector(fw, 6); p.boca[me ? "el" : "ella"] = mouth;
  }
  if (c.dom) blit({ dom: 1, s: c.s * Z, ox: c.ox + p.x * c.s, oy: c.oy + p.y * c.s }, 0, -base, w, h, base); else { c.save(); c.translate(p.x, p.y); c.scale(Z, Z); blit(c, 0, -base, w, h, base); c.restore(); } for (const m of [p.mano, p.boca]) for (const k in m) { const q = m[k].project(cam); m[k] = [p.x + q.x * w / 2 * Z, p.y - h * Z / 2 - q.y * h / 2 * Z]; }
}

async function init() {
  const X = window.TEX3D; if (!window.MODELO3D || !X) return false; const F = ["el-cara", "el-ropa", "el-pelo", "ella-cara", "ella-ropa", "ella-pelo"], ims = await Promise.all([...F.map(f => image(X[f])), image(X["el-tela"]), image(X["ella-tela"])]); if (ims.some(i => !i)) return false;
  R = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "high-performance" }); R.setPixelRatio(1); R.setClearColor(0, 0); R.domElement.addEventListener("webglcontextlost", e => { e.preventDefault(); ready = false; }); R.domElement.addEventListener("webglcontextrestored", () => { ready = true; });
  scene = new Scene(); cam = new PerspectiveCamera(FOV, 1, 1, 3000); cielo = new HemisphereLight(0xfff6ec, 0x9a8a86, 2.5); scene.add(cielo); const key = sol = new DirectionalLight(0xffeacb, 2.1); key.position.set(150, 240, 260); scene.add(key); const rim = new DirectionalLight(0xffd2a0, 1.5); rim.position.set(-220, 180, -200); scene.add(rim);
  const T = {}; F.forEach((f, i) => T[f] = tex(ims[i])); T["el-tela"] = tex(ims[6], false); T["ella-tela"] = tex(ims[7], false); const buf = bytes(), H = window.MODELO3D.h.ch; him = person("him", H.him, buf, T); her = person("her", H.her, buf, T); window.MODELO3D.b = ""; bike = buildBike();
  helmet(him, 0xb01c18, 0xf3e7d3, [13, 15.6, 15.4, 0, 168, 2.8]); helmet(her, 0xf3e7d3, 0xb01c18, [12.2, 13.9, 14.6, 0, 160.5, -3.2]); for (const [P, me] of [[him, true], [her, false]]) { const N = me ? "el" : "ella"; try { P.monte = monte(P, me, { cuerpo: P.malla.body, cara: P.malla.head, botas: P.malla.bota, bolso: P.malla.bolso, map: T[N + "-ropa"], normal: T[N + "-tela"], rizos: me ? P.hair[0] : null }); } catch (e) { console.warn("Sin ropa de montaña:", e.message); } } bike.g.visible = false; R.compile(scene, cam); ready = true; return true;
}
const safe = f => (c, p) => { try { f(c, p); } catch (e) { ready = false; console.warn("Figuras 3D desactivadas:", e.message); } };
/** Conjunto de la pareja: "monte" o el de siempre. */
const viste = c => { for (const P of [him, her]) if (P && P.monte) P.monte(c === "monte"); };
window.Figuras = { luz, viste, get lienzo() { return R && R.domElement; }, ready: init().catch(e => (console.warn("Sin figuras 3D:", e.message), false)), couple: safe(couple), moto: safe(moto), comer: safe(comer), beso: safe(beso), get ok() { return ready; }, get nitidez() { return fino; } };
