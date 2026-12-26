/* Retoques sobre los personajes ya cargados: gesto, pantalón, pelo y piel. Las medidas van en centímetros, en la pose de origen. */
import { Vector3, Mesh, Quaternion, Matrix4 } from "three";
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), suave = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mezcla = (a, b, k) => a + (b - a) * k;
const RUIDO = `
float hz(float n){return fract(sin(n*127.1)*43758.5453);} float hz2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float rd(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(hz(i),hz(i+1.),f);}
float rd2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz2(i),hz2(i+vec2(1,0)),f.x),mix(hz2(i+vec2(0,1)),hz2(i+vec2(1,1)),f.x),f.y);}`;
/** Añade a un material la posición de origen (vO) y trozos de sombreador. */
function parche(m, id, { vert = "", color = "", normal = "", fin = "" }) {
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvO=position;" + vert);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 vO;" + RUIDO).replace("#include <color_fragment>", "#include <color_fragment>\n" + color).replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n" + normal).replace("#include <opaque_fragment>", fin + "\n#include <opaque_fragment>");
  }; m.customProgramCacheKey = () => id; m.needsUpdate = true;
}
const LUZ = `vec3 V=normalize(vViewPosition); float fr=pow(1.-saturate(dot(normal,V)),3.);`;
export function materiales(m, who) {
  const el = who === "him";
  // piel: tono más claro y rosado, y la luz que se cuela por los bordes
  const PIEL = el ? `{vec3 c=diffuseColor.rgb;float mx=max(c.r,max(c.g,c.b)),sa=(mx-min(c.r,min(c.g,c.b)))/max(mx,.001);float k=smoothstep(.12,.3,mx)*step(c.b,c.g)*smoothstep(.25,.42,sa)*(1.-smoothstep(.86,.95,sa));diffuseColor.rgb=mix(c,c*vec3(1.09,1.17,1.3),k);}` : "";
  // lados cortos: el pelo rapado que une los rizos con la patilla
  const RAPADO = `{float g=rd2(vec2(vO.z*9.,vO.y*7.))*.55+rd2(vec2(vO.z*26.,vO.y*17.))*.45;float y=vO.y-161.;float zf=5.4+y*.12-smoothstep(3.,0.,y)*3.2;float k=smoothstep(zf+.7,zf-.7,vO.z+(g-.5)*1.3)*smoothstep(-1.2,4.5,y+(g-.5)*2.)*step(3.,abs(vO.x));k*=1.-smoothstep(7.1,7.7,abs(vO.x))*smoothstep(5.,2.5,y);k=max(k,smoothstep(171.5,173.,vO.y+(g-.5)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.017,.013,.011)*(.6+g),k*(.62+.38*g));}`;
  parche(m.head, "cara" + who, { color: PIEL + (el ? RAPADO : ""), fin: LUZ + `outgoingLight+=diffuseColor.rgb*vec3(.34,.15,.10)*fr+diffuseColor.rgb*vec3(.05,.016,.008);` }); m.head.roughness = .6;
  parche(m.body, "ropa" + who, { color: PIEL, fin: LUZ + `outgoingLight+=diffuseColor.rgb*fr*.22;` });
  // melena: mechones, raya y brillo a lo ancho, como el pelo liso de verdad
  if (m.melena) parche(m.melena, "melena", {
    color: `float arr=smoothstep(.55,.95,abs(normalize(cross(dFdx(vO),dFdy(vO))).y)); float hc=mix(atan(vO.x,vO.z+4.)*9.,vO.z*1.05+20.*sign(vO.x),arr); float hy=vO.y*.05+vO.x*.03; float h1=rd2(vec2(hc*2.1,hy)),h2=rd2(vec2(hc*7.5+3.,hy*1.6)),h3=rd2(vec2(hc*21.,hy*2.4)); float mech=h1*.4+h2*.35+h3*.25; diffuseColor.rgb=vec3(.0125,.0082,.0062)*(.35+1.55*mech); float raya=(1.-smoothstep(.04,.17,abs(vO.x)))*arr*smoothstep(-3.,1.,vO.z); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.27,.2),raya*.55);`,
    normal: `{vec3 lado=normalize(cross(normal,normalize((viewMatrix*vec4(0.,1.,.001,0.)).xyz)));normal=normalize(normal+lado*((h1-.5)*.5+(h2-.5)*.42+(h3-.5)*.3));}`,
    fin: LUZ + `{vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),de=normalize((viewMatrix*vec4(1.,0.,0.,0.)).xyz);vec3 T=mix(up,de*sign(vO.x),arr);T=normalize(T-normal*dot(T,normal)); vec3 L=normalize((viewMatrix*vec4(.42,.74,.52,0.)).xyz),H=normalize(L+V); vec3 T1=normalize(T+normal*(-.12+(mech-.5)*.55)),T2=normalize(T+normal*(.16+(h2-.5)*.6)); float a=dot(T1,H),b=dot(T2,H),luzp=smoothstep(-.25,.6,dot(normal,L)); float s1=pow(max(0.,1.-a*a),46.),s2=pow(max(0.,1.-b*b),14.); float ex=clamp(dot(reflectedLight.directDiffuse,vec3(14.)),.35,1.6); outgoingLight+=(vec3(.15,.135,.125)*s1*(.2+1.1*h3)+vec3(.032,.021,.015)*s2)*luzp*ex;}`
  });
  if (m.melena) { m.melena.roughness = 1; m.melena.metalness = 0; }
  if (m.rizos && el) { parche(m.rizos, "rizos", { vert: "transformed+=normal*.085;", color: `diffuseColor.rgb=diffuseColor.rgb*vec3(.72,.66,.62)*(.75+.7*rd2(vO.xy*3.));` }); m.rizos.roughness = .48; }
}
export function retoca(who, malla, bones, map, rizos) {
  const el = who === "him", sitio = (mm, b) => new Vector3().setFromMatrixPosition(mm.skeleton.boneInverses[bones.indexOf(b)].clone().invert());
  // gesto: media sonrisa y entrecejo relajado
  const h = malla.head, p = h.geometry.attributes.position, uv = h.geometry.attributes.uv, ojo = sitio(h, map.LEye), M = new Vector3(); let n = 0;
  for (let i = 0; i < p.count; i++) if (Math.abs(uv.getX(i) - .4995) < .012 && Math.abs(1 - uv.getY(i) - .4) < .014) { M.x += p.getX(i); M.y += p.getY(i); M.z += p.getZ(i); n++; } M.multiplyScalar(1 / Math.max(1, n));
  const ox = Math.abs(ojo.x), bell = (x, y, cx, cy, r) => Math.exp(-((x - cx) ** 2 + (y - cy) ** 2) / r / r);
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i); if (z < M.z - 7) continue; const s = Math.sign(x) || 1, a = Math.abs(x), co = bell(a, y, 2.55, M.y + .05, 1.15), me = bell(a, y, 3.9, M.y + 2.5, 1.7), ce = bell(a, y, 1.5, ojo.y + 2, 1.1), cf = bell(a, y, 4.6, ojo.y + 2.1, 1.2);
    y += co * (el ? .3 : .4) + me * .14 + ce * (el ? .12 : .3) - cf * (el ? 0 : .12); x += s * co * .2; z += me * .22 - co * .08; p.setXYZ(i, x, y, z);
  } p.needsUpdate = true;
  // pantalón: recto y con caída, no una falda. Se acerca a la pierna según baja
  // (la ropa de montaña y de boda se corta sobre la malla original: esta va aparte)
  const b = malla.body, fina = b.geometry.clone(), q = fina.attributes.position, si = b.geometry.attributes.skinIndex, sw = b.geometry.attributes.skinWeight, P = {}; for (const S of ["L", "R"]) P[S] = ["Thigh", "Calf", "Foot"].map(k => sitio(b, map[S + "_" + k]));
  const pierna = new Set(["L_Thigh", "R_Thigh", "L_Calf", "R_Calf", "L_Foot", "R_Foot", "L_Toe0", "R_Toe0"].map(k => bones.indexOf(map[k]))), alto = P.L[0].y - 6;
  for (let i = 0; i < q.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (pierna.has(si.getComponent(i, k))) w += sw.getComponent(i, k); const y = q.getY(i); if (w < .5 || y > alto) continue;
    const x = q.getX(i), z = q.getZ(i), [t, c, f] = P[x > 0 ? "L" : "R"], k = y > c.y ? (t.y - y) / (t.y - c.y) : (c.y - y) / (c.y - f.y), A = y > c.y ? t : c, B = y > c.y ? c : f, cx = mezcla(A.x, B.x, clamp(k, 0, 1)), cz = mezcla(A.z, B.z, clamp(k, 0, 1)), e = suave(alto, c.y - 4, y), g = 1 - e * (el ? .2 : .25);
    q.setXYZ(i, cx + (x - cx) * g, y, cz + (z - cz) * g);
  } b.userData.fina = fina; b.userData.base = b.geometry;
  if (rizos) capa(rizos, new Vector3(0, 1, 0).applyQuaternion(sitioGiro(h, map.Head, bones)));
}
const sitioGiro = (mm, b, bones) => new Quaternion().setFromRotationMatrix(mm.skeleton.boneInverses[bones.indexOf(b)]);
/** Segunda capa de rizos, girada sobre la vertical de la cabeza, para que no se vea el cuero cabelludo entre mechones. */
function capa(r, eje) {
  r.geometry.computeBoundingBox(); const c = r.geometry.boundingBox.getCenter(new Vector3()), d = new Mesh(r.geometry, r.material); d.frustumCulled = false; d.matrixAutoUpdate = false;
  d.matrix.makeTranslation(c.x + eje.x * .5, c.y + eje.y * .5, c.z + eje.z * .5).multiply(new Matrix4().makeRotationAxis(eje.normalize(), .38)).multiply(new Matrix4().makeScale(.92, .92, .92)).multiply(new Matrix4().makeTranslation(-c.x, -c.y, -c.z)); r.add(d);
}
