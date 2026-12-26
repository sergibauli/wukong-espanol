// v40 · Viaje del Rey Mono · el bosque en 3D: cerezos, arces y pinos de copa espesa (miles de ramitos con flores, hojas o agujas) que el
// viento mece. Cada especie es una sola malla y los troncos otra: cuatro dibujados en total, sin imágenes que descargar.
import { BufferAttribute, BufferGeometry, CanvasTexture, CatmullRomCurve3, Color, DoubleSide, Mesh, MeshDepthMaterial, MeshStandardMaterial, RGBADepthPacking, SRGBColorSpace, Vector3 } from "three";

const TAU = Math.PI * 2;
const lienzo = (dibuja) => { const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d"); let n = 7; dibuja(x, () => { n = (n * 16807) % 2147483647; return n / 2147483647; }); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = 4; return t; };
const RAMITO = {
  cerezo: (x, r) => { for (let i = 0; i < 15; i++) { const a = r() * TAU, d = 92 * Math.sqrt(r()), R = 33 + r() * 15; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * TAU); for (let k = 0; k < 5; k++) { x.rotate(TAU / 5); const g = x.createRadialGradient(0, 0, 2, 0, 0, R); g.addColorStop(0, "#f58fb4"); g.addColorStop(0.4, "#ffc6d9"); g.addColorStop(1, r() < 0.5 ? "#ffeaf1" : "#ffdce8"); x.fillStyle = g; x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(R * 0.6, -R * 0.45, R, -R * 0.4, R * 0.94, -1); x.lineTo(R * 0.84, 0); x.lineTo(R * 0.94, 1); x.bezierCurveTo(R, R * 0.4, R * 0.6, R * 0.45, 0, 0); x.fill(); } x.fillStyle = "#ffdf6a"; x.beginPath(); x.arc(0, 0, 3.6, 0, 7); x.fill(); x.restore(); } },
  arce: (x, r) => { for (let i = 0; i < 17; i++) { const a = r() * TAU, d = 92 * Math.sqrt(r()), R = 38 + r() * 16; x.save(); x.translate(128 + Math.cos(a) * d, 128 + Math.sin(a) * d); x.rotate(r() * TAU); x.fillStyle = ["#ff9a2e", "#f56a1c", "#e0401a", "#ffc24a"][i % 4]; x.beginPath(); for (let k = 0; k < 5; k++) { const b = -1.9 + k * 0.95, l = R * (k === 2 ? 1 : k % 2 ? 0.86 : 0.62); x.lineTo(Math.cos(b - 0.36) * l * 0.42, Math.sin(b - 0.36) * l * 0.42); x.lineTo(Math.cos(b) * l, Math.sin(b) * l); x.lineTo(Math.cos(b + 0.36) * l * 0.42, Math.sin(b + 0.36) * l * 0.42); } x.lineTo(-R * 0.3, 0); x.fill(); x.restore(); } },
  pino: (x, r) => { x.lineCap = "round"; for (let i = 0; i < 11; i++) { const cx = 60 + r() * 136, cy = 60 + r() * 136; for (let k = 0; k < 34; k++) { const a = r() * TAU, l = 26 + r() * 30; x.strokeStyle = ["#2f7d4c", "#3f9a58", "#1f5f3e", "#6cbf6c"][k % 4]; x.lineWidth = 3 + r() * 2.4; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * l, cy + Math.sin(a) * l); x.stroke(); } } },
};
// Tres valores por copa: sombra, medio y luz. Se leen como masas, no como confeti
const TINTE = { cerezo: ["#a0527e", "#f3a3bd", "#ffffff"], arce: ["#9c3a2a", "#f0a060", "#fff3da"], pino: ["#3c6a66", "#a8cfa0", "#f4ffdc"] };

/** Acumulador de geometría: sitio, normal, uv, color y el árbol al que pertenece (base + si se aparta). */
const bolsa = () => ({ p: [], n: [], u: [], c: [], t: [], i: [] });
function malla(b, material) {
  const g = new BufferGeometry(), at = (k, l, n) => g.setAttribute(k, new BufferAttribute(new Float32Array(l), n));
  at("position", b.p, 3); at("normal", b.n, 3); at("uv", b.u, 2); at("color", b.c, 3); at("aT", b.t, 4); g.setIndex(b.i);
  const o = new Mesh(g, material); o.frustumCulled = false; o.castShadow = o.receiveShadow = true; return o;
}
const v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), v4 = new Vector3(), col = new Color(), col2 = new Color();
/** Rama: tubo que se afina siguiendo una curva. */
function rama(b, base, puntos, r0, r1, color) {
  const c = new CatmullRomCurve3(puntos.map((p) => new Vector3(...p))), N = 7, L = 7, i0 = b.p.length / 3;
  for (let j = 0; j <= N; j++) {
    const t = j / N, p = c.getPoint(t), d = c.getTangent(t), r = (r0 + (r1 - r0) * t) * (j ? 1 : 1.5); v1.set(d.z, 0.01, -d.x).cross(d).normalize(); v2.crossVectors(d, v1).normalize();
    for (let k = 0; k <= L; k++) { const a = (k / L) * TAU; v3.copy(v1).multiplyScalar(Math.cos(a)).addScaledVector(v2, Math.sin(a)); b.p.push(base.x + p.x + v3.x * r, base.y + p.y + v3.y * r, base.z + p.z + v3.z * r); b.n.push(v3.x, v3.y, v3.z); b.u.push(k / L, t); col.set(color).multiplyScalar(0.8 + 0.35 * ((k * 3) % 4) / 4); b.c.push(col.r, col.g, col.b); b.t.push(base.x, base.y, base.z, base.w); }
  }
  for (let j = 0; j < N; j++) for (let k = 0; k < L; k++) { const a = i0 + j * (L + 1) + k; b.i.push(a, a + 1, a + L + 1, a + 1, a + L + 2, a + L + 1); }
}
/** Copa: ramitos repartidos por la superficie de una esfera achatada, con la luz de la esfera entera (así se ve mullida). */
function copa(b, base, c, R, chata, n, tam, tinte, r, alto) {
  for (let i = 0; i < n; i++) {
    const y = chata < 0.5 ? r() * 1.5 - 0.5 : r() * 1.75 - 0.75, a = r() * TAU, q = Math.sqrt(1 - Math.min(1, y * y)); v1.set(Math.cos(a) * q, y, Math.sin(a) * q); const k = R * (0.68 + r() * 0.36), px = base.x + c[0] + v1.x * k, py = base.y + c[1] + v1.y * k * chata, pz = base.z + c[2] + v1.z * k;
    v4.copy(v1); v4.y += 0.35; v4.normalize(); // luz
    v1.x += (r() - 0.5) * 1.1; v1.y += (r() - 0.5) * 1.1 + (chata < 0.5 ? 0.9 : 0); v1.z += (r() - 0.5) * 1.1; v1.normalize();
    v2.set(r() - 0.5, r() - 0.5, r() - 0.5).cross(v1).normalize(); v3.crossVectors(v1, v2); const s = tam * (0.75 + r() * 0.55), i0 = b.p.length / 3, k3 = Math.max(0, Math.min(1, 0.5 + y * 0.52 + (r() - 0.5) * 0.18 + ((py - base.y) / alto - 0.7) * 0.7));
    if (k3 < 0.5) col.set(tinte[0]).lerp(col2.set(tinte[1]), k3 * 2); else col.set(tinte[1]).lerp(col2.set(tinte[2]), k3 * 2 - 1);
    for (const [e, f] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { b.p.push(px + (v2.x * e + v3.x * f) * s, py + (v2.y * e + v3.y * f) * s, pz + (v2.z * e + v3.z * f) * s); b.n.push(v4.x, v4.y, v4.z); b.u.push((e + 1) / 2, (f + 1) / 2); b.c.push(col.r, col.g, col.b); b.t.push(base.x, base.y, base.z, base.w); }
    b.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
}
function arbol(troncos, hojas, { n: tipo, x, y, z, alto: H, aparta }, r, movil) {
  const base = { x, y, z, w: aparta ? 1 : 0 }, giro = r() * TAU, q = (k) => Math.round(k * (movil ? 0.5 : 1)), tam = movil ? 1.35 : 1, pol = (a, R, h) => [Math.cos(a + giro) * R * H, h * H, Math.sin(a + giro) * R * H], color = tipo === "pino" ? "#6a4630" : tipo === "arce" ? "#5d4032" : "#6b4238";
  if (tipo === "pino") {
    const e = [[0, 0, 0], pol(0, 0.1, 0.24), pol(2.6, 0.06, 0.5), pol(0.4, 0.05, 0.74), pol(0, 0, 0.93)]; rama(troncos, base, e, 0.042 * H, 0.012 * H, color);
    [[0.3, 0.27, 0.42, 0.25], [3.3, 0.25, 0.56, 0.23], [1.7, 0.17, 0.7, 0.2], [4.7, 0.15, 0.8, 0.17], [0, 0.02, 0.95, 0.18]].forEach(([a, R, h, s], i) => { const c = pol(a, R, h); if (i < 4) rama(troncos, base, [pol(a, 0.03, h - 0.12), pol(a, R * 0.5, h - 0.06), c], 0.016 * H, 0.006 * H, color); copa(hojas, base, c, s * H, 0.3, q(42), 0.09 * H * tam, TINTE.pino, r, H); });
    return;
  }
  rama(troncos, base, [[0, 0, 0], pol(0, 0.05, 0.16), pol(2.4, 0.03, 0.32), pol(1, 0.02, 0.48)], 0.05 * H, 0.026 * H, color);
  const n = 6; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + r() * 0.5, R = 0.24 + r() * 0.1, h = 0.56 + r() * 0.16, c = pol(a, R, h); rama(troncos, base, [pol(1, 0.02, 0.36 + r() * 0.08), pol(a, R * 0.5, 0.5), c], 0.02 * H, 0.007 * H, color); copa(hojas, base, c, (0.165 + r() * 0.045) * H, 0.74, q(38), 0.108 * H * tam, TINTE[tipo], r, H); }
  copa(hojas, base, pol(0, 0.03, 0.82), 0.22 * H, 0.74, q(54), 0.108 * H * tam, TINTE[tipo], r, H);
}

/** `lista`: [{ n: "cerezo"|"arce"|"pino", x, y, z, alto, aparta }]. `aparta`: se encoge si queda entre la cámara y el sendero. */
export function sembrar(mundo, lista, { movil, azar: r }) {
  const u = { gFi: { value: 0 }, gCerca: { value: 1 }, gT: { value: 0 } }, troncos = bolsa(), hojas = { cerezo: bolsa(), arce: bolsa(), pino: bolsa() };
  for (const e of lista) arbol(troncos, hojas[e.n], e, r, movil);
  const viva = (m, hoja) => {
    m.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, u);
      s.vertexShader = `attribute vec4 aT; uniform float gFi, gCerca, gT;\n${s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vec3 dA = transformed - aT.xyz; float hA = max(0., dA.y), olaA = sin(gT * 1.2 + aT.x * 1.7 + aT.z) * .022 * hA * hA;
        dA.x += olaA; dA.z += olaA * .6;${hoja ? " dA += vec3(sin(gT * 3.1 + position.x * 9. + position.y * 7.), sin(gT * 2.6 + position.z * 8.) * .6, cos(gT * 2.8 + position.y * 9.)) * .009;" : ""}
        if (aT.w > .5) { float d = abs(mod(atan(-aT.z, aT.x) - gFi + 3.14159, 6.28318) - 3.14159); dA *= 1. - gCerca * .74 * (1. - smoothstep(.45, .9, d)); }
        transformed = aT.xyz + dA;`)}`;
      if (hoja) s.fragmentShader = s.fragmentShader.replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n  normal = normalize(vNormal);").replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += diffuseColor.rgb * .16; // la luz atraviesa los pétalos");
    };
    m.customProgramCacheKey = () => `arbol${hoja}`; return m;
  };
  const poner = (b, m, mapa) => { if (!b.i.length) return; const o = malla(b, m); const s = viva(new MeshDepthMaterial({ depthPacking: RGBADepthPacking, map: mapa || null, alphaTest: mapa ? 0.4 : 0 }), false); s.customProgramCacheKey = () => `sombra${!!mapa}`; o.customDepthMaterial = s; mundo.add(o); };
  poner(troncos, viva(new MeshStandardMaterial({ vertexColors: true, roughness: 0.9, envMapIntensity: 0.5 }), false));
  for (const k in hojas) if (hojas[k].i.length) { const map = lienzo(RAMITO[k]); poner(hojas[k], viva(new MeshStandardMaterial({ map, vertexColors: true, alphaTest: 0.4, alphaToCoverage: true, side: DoubleSide, roughness: 0.8, envMapIntensity: 0.9 }), true), map); }
  return { /** `fi`: ángulo de la cámara · `t`: reloj de la brisa · `cerca`: 0 en el plano general. */ girar(fi, t = 0, cerca = 1) { u.gFi.value = fi; u.gT.value = t; u.gCerca.value = cerca; } };
}
