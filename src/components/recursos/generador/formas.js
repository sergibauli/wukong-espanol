// v34 · Geometría por código para las escenas de Generador y Consejos: barridos, paredes caladas y grano de metal.
import { BufferAttribute, BufferGeometry, ExtrudeGeometry, Mesh, Shape, Vector3 } from "three";
import { TessellateModifier } from "three/addons/modifiers/TessellateModifier.js";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { ruido, textura } from "../../tres/relieve.js";

const TAU = Math.PI * 2;
const T = new Vector3(), N = new Vector3(), B = new Vector3(), A = new Vector3();

/**
 * Tubo de sección libre a lo largo de una curva; se puede volver a trazar en cada fotograma sin crear memoria.
 * radio(t, ángulo, metros) → grosor. Los marcos se transportan de un punto a otro, así no se retuerce.
 */
export class Barrido {
  constructor(pasos, lados, radio) {
    Object.assign(this, { pasos, lados, radio });
    const n = (pasos + 1) * (lados + 1), ind = [], uv = new Float32Array(n * 2);
    for (let i = 0; i <= pasos; i++) for (let j = 0; j <= lados; j++) {
      const k = i * (lados + 1) + j;
      uv[k * 2] = j / lados; uv[k * 2 + 1] = i / pasos;
      if (i < pasos && j < lados) { const a = k, b = k + 1, c = k + lados + 1, d = c + 1; ind.push(a, b, c, b, d, c); }
    }
    this.geo = new BufferGeometry();
    this.geo.setAttribute("position", new BufferAttribute(new Float32Array(n * 3), 3));
    this.geo.setAttribute("uv", new BufferAttribute(uv, 2));
    this.geo.setIndex(ind);
  }
  /** puntos: pasos + 1 vectores ya repartidos por la curva */
  trazar(puntos) {
    const { pasos, lados, radio, geo } = this, p = geo.attributes.position.array;
    let largo = 0, k = 0;
    T.subVectors(puntos[1], puntos[0]).normalize();
    N.set(Math.abs(T.x) > 0.8 ? 0 : 1, 0, Math.abs(T.x) > 0.8 ? 1 : 0);
    for (let i = 0; i <= pasos; i++) {
      const c = puntos[i];
      if (i) largo += c.distanceTo(puntos[i - 1]);
      T.subVectors(puntos[Math.min(pasos, i + 1)], puntos[Math.max(0, i - 1)]).normalize();
      N.addScaledVector(T, -N.dot(T)).normalize();
      B.crossVectors(T, N);
      for (let j = 0; j <= lados; j++) {
        const a = (j / lados) * Math.PI * 2, r = radio(i / pasos, a, largo);
        const x = Math.cos(a) * r, y = Math.sin(a) * r;
        p[k++] = c.x + N.x * x + B.x * y; p[k++] = c.y + N.y * x + B.y * y; p[k++] = c.z + N.z * x + B.z * y;
      }
    }
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    // la costura comparte normal: sin esto se ve una raya a lo largo del tubo
    const m = geo.attributes.normal.array, f = (lados + 1) * 3;
    for (let i = 0; i <= pasos; i++) {
      const a = i * f, b = a + lados * 3;
      A.set(m[a] + m[b], m[a + 1] + m[b + 1], m[a + 2] + m[b + 2]).normalize();
      m[a] = m[b] = A.x; m[a + 1] = m[b + 1] = A.y; m[a + 2] = m[b + 2] = A.z;
    }
    geo.computeBoundingSphere();
    return this;
  }
}
export const tubo = (curva, pasos, lados, radio) => new Barrido(pasos, lados, radio).trazar(curva.getPoints(pasos)).geo;
/** Cuerda trenzada de tres cabos; `vueltas` = radios que avanza por vuelta */
export const cuerda = (r, vueltas = 5) => (_t, a, l) => r * (0.8 + 0.28 * Math.abs(Math.cos(1.5 * (a - ((l / r) * TAU) / vueltas))));

/** Perfil de torno [[r, y], …] como función de la distancia recorrida: punto y normal hacia fuera. */
function recorrido(perfil) {
  const l = [0];
  for (let i = 1; i < perfil.length; i++) l.push(l[i - 1] + Math.hypot(perfil[i][0] - perfil[i - 1][0], perfil[i][1] - perfil[i - 1][1]));
  const total = l[l.length - 1], en = (s) => {
    s = Math.max(0, Math.min(total, s));
    let i = 1;
    while (i < l.length - 1 && l[i] < s) i++;
    const t = (s - l[i - 1]) / (l[i] - l[i - 1]), a = perfil[i - 1], b = perfil[i];
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  return {
    total,
    en(s) {
      const p = en(s), a = en(s - 0.03), b = en(s + 0.03), dr = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dr, dy) || 1;
      return [p[0], p[1], dy / m, -dr / m];
    },
  };
}

/** Curva un dibujo plano (x = arco, y = altura por el perfil) sobre un cuerpo de torno. */
export function curvar(formas, perfil, { fondo = 0.06, bisel = 0.01, radio, malla = 0.1, giro = 0, pliegue = 0.6 } = {}) {
  const r = recorrido(perfil);
  let g = new ExtrudeGeometry(formas, { depth: fondo, bevelEnabled: bisel > 0, bevelSize: bisel, bevelOffset: -bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 7 });
  g.deleteAttribute("uv"); g.deleteAttribute("normal"); g.clearGroups();
  g = new TessellateModifier(malla, 6).modify(g);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const [R, y, nr, ny] = r.en(p.getY(i)), a = p.getX(i) / radio + giro, d = p.getZ(i), q = R + nr * d;
    p.setXYZ(i, Math.sin(a) * q, y + ny * d, Math.cos(a) * q);
  }
  return toCreasedNormals(g, pliegue);
}
export const largoPerfil = (perfil) => recorrido(perfil).total;

export function rectangulo(x, y, w, h, r = 0) {
  const f = new Shape();
  if (!r) { f.moveTo(x, y); f.lineTo(x + w, y); f.lineTo(x + w, y + h); f.lineTo(x, y + h); f.closePath(); return f; }
  f.moveTo(x + r, y); f.lineTo(x + w - r, y); f.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); f.lineTo(x + w, y + h - r); f.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  f.lineTo(x + r, y + h); f.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); f.lineTo(x, y + r); f.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
  return f;
}

/** Grano repetible en una textura pequeña: R grueso, G medio, B fino. */
export function grano(S = 256) {
  const a = ruido(S, S, 4, 3, 5), b = ruido(S, S, 9, 8, 4), c = ruido(S, S, 32, 5, 2), o = new Uint8Array(S * S * 4);
  for (let i = 0; i < a.length; i++) { o[i * 4] = a[i] * 255; o[i * 4 + 1] = b[i] * 255; o[i * 4 + 2] = c[i] * 255; o[i * 4 + 3] = 255; }
  return textura(o, S, S, { repetir: true });
}

/** Junta las mallas hijas directas de un grupo que comparten material y no necesitan moverse por separado. */
export function fundir(grupo) {
  const lotes = new Map();
  for (const m of [...grupo.children]) {
    if (!m.isMesh || !m.castShadow) continue;
    if (!lotes.has(m.material)) lotes.set(m.material, []);
    lotes.get(m.material).push(m);
  }
  for (const [mat, mallas] of lotes) {
    if (mallas.length < 2) continue;
    const viejas = new Set(), partes = mallas.map((m) => {
      m.updateMatrix();
      viejas.add(m.geometry);
      const g = (m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(m.matrix);
      for (const k of Object.keys(g.attributes)) if (k !== "position" && k !== "normal") g.deleteAttribute(k);
      grupo.remove(m);
      return g;
    });
    const una = new Mesh(mergeGeometries(partes), mat);
    una.castShadow = una.receiveShadow = true;
    grupo.add(una);
    for (const g of [...partes, ...viejas]) g.dispose();
  }
}
