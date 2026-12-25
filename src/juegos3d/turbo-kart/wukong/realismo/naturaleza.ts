/** Relieve y plantas de los circuitos: picos kársticos, islas de roca, bambú, árboles de copa tupida y hierba alta. */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { fbm2, smoothstep } from '../../core/math';
import { azar } from './texturas';

export interface TonosRoca {
  roca: number;
  sombra: number;
  verde: number;
}

/** Pinta por pendiente: vegetación en lo llano, roca en lo vertical; más oscuro en los huecos. */
function pintar(geo: THREE.BufferGeometry, t: TonosRoca, desde = 0.06): void {
  geo.computeVertexNormals();
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const col = new Float32Array(p.count * 3);
  const a = new THREE.Color(t.roca);
  const s = new THREE.Color(t.sombra);
  const v = new THREE.Color(t.verde);
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const r = fbm2(p.getX(i) * 3 + p.getY(i) * 2 + 9, p.getZ(i) * 3 + p.getY(i) * 5, 3);
    c.copy(a).lerp(s, smoothstep(0.62, 0.3, r));
    c.lerp(v, smoothstep(desde, desde + 0.26, n.getY(i) + (r - 0.5) * 0.9 + (fbm2(p.getX(i) * 9, p.getY(i) * 14 + p.getZ(i) * 9, 2) - 0.5) * 0.5));
    c.toArray(col, i * 3);
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
}

/** Pico kárstico de altura 1 y radio ~1 en la base: paredes casi verticales, hombros y cima redonda. */
export function picoKarst(semilla: number, t: TonosRoca, fino: boolean): THREE.BufferGeometry {
  const seg = fino ? 44 : 26;
  const geo = new THREE.CylinderGeometry(1, 1, 1, seg, seg, true);
  const p = geo.attributes.position;
  const filas = seg + 1;
  for (let i = 0; i < p.count; i++) {
    const fila = Math.floor(i / filas);
    const k = 1 - fila / seg; // 0 abajo, 1 arriba
    const a = ((i % filas) / seg) * Math.PI * 2;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    // perfil: falda ancha, pared, hombro y cúpula
    const cup = k > 0.8 ? Math.sqrt(Math.max(0, 1 - ((k - 0.8) / 0.2) ** 2)) : 1;
    let r = (0.46 + 0.54 * (1 - k) ** 2.6) * cup;
    const grande = fbm2(cx * 1.1 + semilla * 3.1, cz * 1.1 + k * 1.3 + semilla, 3) - 0.5;
    const canal = fbm2(cx * 4.2 + semilla, cz * 4.2 + k * 0.9, 3) - 0.5;
    const repisa = fbm2(k * 13 + semilla * 5, cx * 0.8 + cz * 0.6, 3) - 0.5;
    r *= 1 + grande * 0.95 + canal * 0.5 + repisa * 0.32;
    p.setXYZ(i, cx * r + grande * 0.25 * k, k * (0.96 + 0.1 * grande) + (k > 0.8 ? canal * 0.05 : 0), cz * r);
  }
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 5, uv.getY(i) * 5);
  pintar(geo, t);
  return geo;
}

/** Isla flotante de radio 1: cima llana con hierba y roca que se afila hacia abajo. */
export function islaRoca(semilla: number, t: TonosRoca, fino: boolean): THREE.BufferGeometry {
  const seg = fino ? 32 : 20;
  const anillos = fino ? 26 : 16;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  for (let j = 0; j <= anillos; j++) {
    const v = j / anillos;
    for (let i = 0; i <= seg; i++) {
      const a = (i / seg) * Math.PI * 2;
      const cx = Math.cos(a);
      const cz = Math.sin(a);
      const borde = 1 + (fbm2(cx * 1.6 + semilla * 7, cz * 1.6, 3) - 0.5) * 0.34;
      let r: number;
      let y: number;
      if (v < 0.3) {
        r = (v / 0.3) * borde;
        y = 0.02 - (v / 0.3) ** 5 * 0.05;
      } else {
        const k = (v - 0.3) / 0.7;
        const n = fbm2(cx * 3.2 + semilla, cz * 3.2 + k * 3, 4) - 0.5;
        r = borde * (1 - k) ** 0.72 * (1 + n * 0.75) * (1 + 0.1 * Math.sin(k * 3.1));
        y = -0.03 - k * 1.5 + n * 0.14;
      }
      pos.push(cx * r, y, cz * r);
      uv.push((i / seg) * 5, v < 0.3 ? r * 1.5 : v * 4);
      if (j < anillos && i < seg) {
        const q = j * (seg + 1) + i;
        const w = q + seg + 1;
        idx.push(q, q + 1, w, w, q + 1, w + 1);
      }
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  pintar(geo, t, 0.45);
  return geo;
}

/** Caña de bambú de 13,5 m con nudos. */
export function canaBambu(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  for (let k = 0; k < 15; k++) {
    const y = k * 0.9;
    const r = 0.13 * (1 - k / 26);
    pts.push(new THREE.Vector2(r * 1.02, y), new THREE.Vector2(r * 0.93, y + 0.42), new THREE.Vector2(r, y + 0.82), new THREE.Vector2(r * 1.28, y + 0.87));
  }
  return new THREE.LatheGeometry(pts, 7);
}

/** Tarjetas de hojas con normales hacia fuera (la copa se sombrea como un volumen, no como cartones). */
function tarjetas(lista: { p: THREE.Vector3; t: number; q: THREE.Quaternion; n: THREE.Vector3 }[]): THREE.BufferGeometry {
  const partes = lista.map(({ p, t, q, n }) => {
    const g = new THREE.PlaneGeometry(t, t).applyQuaternion(q).translate(p.x, p.y, p.z);
    const no = g.attributes.normal;
    for (let i = 0; i < 4; i++) no.setXYZ(i, n.x, n.y, n.z);
    return g;
  });
  const g = mergeGeometries(partes) as THREE.BufferGeometry;
  for (const x of partes) x.dispose();
  return g;
}

/** Copa del bambú (base en y = 0, para colocar en lo alto de la caña). */
export function copaBambu(): THREE.BufferGeometry {
  const r = azar(9);
  return tarjetas(
    Array.from({ length: 11 }, (_, k) => {
      const a = k * 2.4;
      const y = -6 + k * 0.72;
      const d = 0.9 + r() * 0.5;
      const n = new THREE.Vector3(Math.cos(a), 0.7, Math.sin(a)).normalize();
      return { p: new THREE.Vector3(Math.cos(a) * d, y, Math.sin(a) * d), t: 3.4 + r() * 1.1, q: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, a + r() * 1.5, (r() - 0.5) * 0.5)), n };
    }),
  );
}

/** Árbol de copa redonda de ~7 m: tronco con ramas y copa por separado. */
export function arbol(semilla: number, fino: boolean): { tronco: THREE.BufferGeometry; copa: THREE.BufferGeometry } {
  const r = azar(semilla);
  const partes: THREE.BufferGeometry[] = [new THREE.CylinderGeometry(0.2, 0.36, 3, 8).translate(0, 1.5, 0)];
  const bolas: THREE.Vector4[] = [new THREE.Vector4(0, 5.4, 0, 1.9)];
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283 + r();
    const l = 1.7 + r() * 0.7;
    partes.push(new THREE.CylinderGeometry(0.06, 0.16, l * 1.5, 6).translate(0, l * 0.75, 0).rotateZ(-0.85).rotateY(-a).translate(0, 2.5, 0));
    bolas.push(new THREE.Vector4(Math.cos(a) * l * 1.05, 4 + r() * 0.7, Math.sin(a) * l * 1.05, 1.35 + r() * 0.35));
  }
  const tronco = mergeGeometries(partes.map((g) => g.toNonIndexed())) as THREE.BufferGeometry;
  for (const x of partes) x.dispose();
  const centro = new THREE.Vector3(0, 3.6, 0);
  const copa = tarjetas(
    bolas.flatMap((b) =>
      Array.from({ length: fino ? 9 : 6 }, () => {
        const v = new THREE.Vector3(r() - 0.5, r() - 0.4, r() - 0.5).normalize();
        const p = new THREE.Vector3(b.x, b.y, b.z).addScaledVector(v, b.w * 0.55);
        return { p, t: b.w * 1.75, q: new THREE.Quaternion().setFromEuler(new THREE.Euler((r() - 0.5) * 1.6, r() * 6.283, r() * 6.283)), n: p.clone().sub(centro).normalize() };
      }),
    ),
  );
  return { tronco, copa };
}

/** Mata de hierba: dos tarjetas cruzadas con la luz del suelo. */
export function mata(): THREE.BufferGeometry {
  const a = new THREE.PlaneGeometry(1.7, 0.85).translate(0, 0.4, 0);
  const b = a.clone().rotateY(Math.PI / 2);
  const g = mergeGeometries([a, b]) as THREE.BufferGeometry;
  const n = g.attributes.normal;
  for (let i = 0; i < n.count; i++) n.setXYZ(i, 0, 1, 0);
  a.dispose();
  b.dispose();
  return g;
}

/** Volcán de 200 m con barrancos y cráter roto (base en y = 0). */
export function volcan(fino: boolean): THREE.BufferGeometry {
  const nx = fino ? 120 : 64;
  const ny = fino ? 60 : 32;
  const geo = new THREE.CylinderGeometry(1, 1, 1, nx, ny, true);
  const p = geo.attributes.position;
  const fila = nx + 1;
  for (let i = 0; i < p.count; i++) {
    const k = 1 - Math.floor(i / fila) / ny;
    const a = ((i % fila) / nx) * Math.PI * 2;
    const cx = Math.cos(a);
    const cz = Math.sin(a);
    const barranco = Math.abs(fbm2(cx * 4.5 + 3, cz * 4.5 + k * 0.7, 4) - 0.5) * 2;
    const grueso = fbm2(cx * 1.4, cz * 1.4 + k * 2, 3) - 0.5;
    const r = (17 + 92 * (1 - k) ** 1.7) * (0.86 + barranco * 0.5 + grueso * 0.35);
    p.setXYZ(i, cx * r, k * 200 * (k > 0.97 ? 0.94 + barranco * 0.14 : 1), cz * r);
  }
  const uv = geo.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 3, uv.getY(i));
  pintar(geo, { roca: 0x7d5f56, sombra: 0x382a2a, verde: 0x8f5a45 }, 0.5);
  return geo;
}
