// v36 · Viaje del Rey Mono · templos, árboles y nubes: ilustraciones de la app de pie en el paisaje, siempre de cara a la cámara.
// Todas van en una sola malla con una sola textura (public/juegos/viaje/estampas.webp): un único dibujado.
import { BufferAttribute, BufferGeometry, DoubleSide, LinearMipmapLinearFilter, Mesh, MeshBasicMaterial, SRGBColorSpace, TextureLoader } from "three";
import { ESTAMPAS, HOJA } from "./estampasMapa.js";

const TAU = Math.PI * 2, vuelta = (a) => { a %= TAU; return a > Math.PI ? a - TAU : a < -Math.PI ? a + TAU : a; }, suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };

/** `lista`: [{ n, x, y, z, alto, fi, luz = 1, espejo, mece = 0, aparta }] · `aparta`: se agacha si queda entre la cámara y el sendero. */
export function plantar(mundo, base, lista, alCargar) {
  const N = lista.length, pos = new BufferAttribute(new Float32Array(N * 12), 3), uv = new Float32Array(N * 8), col = new Float32Array(N * 12), idx = [];
  lista.forEach((e, i) => {
    const [x, y, w, h] = ESTAMPAS[e.n], u0 = x / HOJA[0], u1 = (x + w) / HOJA[0], v0 = 1 - (y + h) / HOJA[1], v1 = 1 - y / HOJA[1], [a, b] = e.espejo ? [u1, u0] : [u0, u1], l = e.luz ?? 1;
    e.ancho = (e.alto * w) / h; e.fase = i * 1.7;
    uv.set([a, v0, b, v0, a, v1, b, v1], i * 8); col.set([l * 0.82, l * 0.82, l * 0.86, l * 0.82, l * 0.82, l * 0.86, l, l, l, l, l, l], i * 12); idx.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 1, i * 4 + 3, i * 4 + 2);
  });
  const col0 = col.slice(), g = new BufferGeometry(); g.setAttribute("position", pos); g.setAttribute("uv", new BufferAttribute(uv, 2)); g.setAttribute("color", new BufferAttribute(col, 3)); g.setIndex(idx);
  const tex = new TextureLoader().load(`${base}juegos/viaje/estampas.webp`, () => { o.visible = true; alCargar?.(); }); tex.colorSpace = SRGBColorSpace; tex.anisotropy = 8; tex.minFilter = LinearMipmapLinearFilter;
  const o = new Mesh(g, new MeshBasicMaterial({ map: tex, vertexColors: true, alphaTest: 0.36, alphaToCoverage: true, side: DoubleSide, toneMapped: false })); o.frustumCulled = false; o.castShadow = true; o.visible = false; mundo.add(o);
  return {
    malla: o,
    /** `fi`: ángulo de la cámara · `t`: reloj de la brisa · `cerca` 0–1: 0 en el plano general. */
    girar(fi, t = 0, cerca = 1) {
      const p = pos.array;
      for (let i = 0; i < N; i++) {
        // las del sendero solo giran un poco hacia la cámara: más, y media copa se metería en la roca
        const e = lista[i], a = e.aparta ? fi : e.fi + Math.max(-0.35, Math.min(0.35, vuelta(fi - e.fi))), dx = -Math.sin(a), dz = -Math.cos(a), cx = Math.cos(a) * 0.32, cz = -Math.sin(a) * 0.32, k = e.aparta ? 1 - cerca * 0.72 * (1 - suave((Math.abs(vuelta(e.fi - fi)) - 0.45) / 0.45)) : 1, w = (e.ancho * k) / 2, h = e.alto * k, m = e.mece ? Math.sin(t * 1.3 + e.fase) * e.mece * h : 0, j = i * 12, X = e.x + (e.aparta ? 0 : cx), Z = e.z + (e.aparta ? 0 : cz); // las del sendero, un paso hacia la cámara: que la roca no les corte la copa
        p[j] = X - dx * w; p[j + 1] = e.y; p[j + 2] = Z - dz * w; p[j + 3] = X + dx * w; p[j + 4] = e.y; p[j + 5] = Z + dz * w;
        p[j + 6] = X + dx * (m - w); p[j + 7] = e.y + h; p[j + 8] = Z + dz * (m - w); p[j + 9] = X + dx * (m + w); p[j + 10] = e.y + h; p[j + 11] = Z + dz * (m + w);
      }
      pos.needsUpdate = true;
    },
    luz(k) { // los templos (`brilla`) están encendidos: la noche no los apaga
      o.material.color.setScalar(k); const c = col0;
      lista.forEach((e, i) => { if (!e.brilla) return; const q = Math.min(2.6, (0.94 + (1 - k) * 0.22) / k); for (let j = i * 12; j < i * 12 + 12; j++) col[j] = c[j] * q; }); g.attributes.color.needsUpdate = true;
    },
  };
}
