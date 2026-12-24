// v34 · Carpintería del farol de palacio (宫灯): molduras hexagonales, tejado de tejas vidriadas, celosías, marcos y borlas.
import { BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, LatheGeometry, Shape, SphereGeometry, TorusGeometry, Vector2, Vector3 } from "three";
import { mergeGeometries, toCreasedNormals } from "three/addons/utils/BufferGeometryUtils.js";
import { rectangulo, tubo } from "../generador/formas.js";

const G = Math.PI / 180, T30 = Math.tan(30 * G);
export const LADO = 2, APO = LADO * Math.cos(30 * G);
const V = (a) => new Vector3(...a);
export const unir = (gs) => mergeGeometries(gs.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (k !== "position" && k !== "normal") q.deleteAttribute(k); return q; }));

/** Torno de planta hexagonal: perfil [[apotema, y], …]; `alza(apotema, k)` sube los puntos (k = 0 en la cara, 1 en la esquina). */
export function hexagono(perfil, { sub = 2, alza } = {}) {
  const n = 6 * sub, p = [], ind = [], m = perfil.length;
  for (let i = 0; i <= n; i++) {
    const g = (i / n) * 360, r = ((g % 60) + 60) % 60, d = r > 30 ? r - 60 : r, k = Math.tan(Math.abs(d) * G) / T30;
    for (const [a, y] of perfil) { const R = a / Math.cos(d * G); p.push(Math.sin(g * G) * R, y + (alza ? alza(a, k) : 0), Math.cos(g * G) * R); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j, b = a + m; ind.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(new Float32Array(p), 3));
  g.setIndex(ind);
  return toCreasedNormals(g.toNonIndexed(), 0.5);
}

/** Tejado curvo con las esquinas respingonas. Devuelve faldón, tejas, remates dorados y las puntas de donde cuelgan las borlas. */
export const Y_ALERO = 2.17;
const cubierta = [[0.3, 0.66], [0.5, 0.48], [0.8, 0.31], [1.15, 0.18], [1.55, 0.09], [1.98, 0.045]].map(([a, y]) => [a, y + Y_ALERO]);
const alza = (a, k) => 0.34 * k ** 3.2 * Math.max(0, (a - 0.7) / 1.28) ** 1.7;
const yDe = (a) => { let i = 1; while (i < cubierta.length - 1 && cubierta[i][0] < a) i++; const [p, q] = [cubierta[i - 1], cubierta[i]], t = (a - p[0]) / (q[0] - p[0]); return p[1] + (q[1] - p[1]) * t; };
export function tejado() {
  const faldon = hexagono([...cubierta, [2.0, Y_ALERO + 0.0], [1.94, Y_ALERO - 0.05], [1.6, Y_ALERO - 0.04]], { sub: 10, alza });
  const tejas = [], discos = [];
  for (let i = -5; i <= 5; i++) {
    const t = i * 0.205, a0 = Math.max(0.36, Math.abs(t) / T30 + 0.05), pts = [];
    for (let j = 0; j <= 9; j++) { const a = a0 + (2.0 - a0) * (j / 9), k = Math.min(1, Math.abs(t) / (a * T30)); pts.push(V([t, yDe(a) + alza(a, k) + 0.008, a])); }
    tejas.push(tubo(new CatmullRomCurve3(pts), 16, 8, () => 0.036));
    const f = pts[9], d = unir([new SphereGeometry(0.03, 14, 10).scale(1, 1, 0.8), new TorusGeometry(0.041, 0.011, 8, 22)]).translate(f.x, f.y, f.z + 0.014);
    discos.push(d);
  }
  const una = unir(tejas), dis = unir(discos), T = [], D = [], puntas = [];
  for (let i = 0; i < 6; i++) { T.push(una.clone().rotateY(i * 60 * G)); D.push(dis.clone().rotateY(i * 60 * G)); }
  for (let i = 0; i < 6; i++) {
    const g = (30 + i * 60) * G, pts = [];
    for (let j = 0; j <= 10; j++) { const a = 0.32 + 1.66 * (j / 10), R = a / Math.cos(30 * G); pts.push(V([0, yDe(a) + alza(a, 1) + 0.035, R])); }
    // la cumbrera se prolonga en una voluta de dragón
    const f = pts[10]; pts.push(V([0, f.y + 0.09, f.z + 0.12]), V([0, f.y + 0.23, f.z + 0.15]), V([0, f.y + 0.3, f.z + 0.06]), V([0, f.y + 0.24, f.z + 0.0]));
    D.push(tubo(new CatmullRomCurve3(pts), 70, 10, (t) => (t < 0.72 ? 0.05 : 0.05 * (1 - (t - 0.72) * 2.3))).rotateY(g));
    D.push(new SphereGeometry(0.062, 16, 12).translate(0, f.y - 0.03, f.z + 0.05).rotateY(g), new TorusGeometry(0.036, 0.01, 8, 20).rotateY(Math.PI / 2).translate(0, f.y - 0.12, f.z + 0.05).rotateY(g));
    puntas.push(V([Math.sin(g) * (f.z + 0.05), f.y - 0.155, Math.cos(g) * (f.z + 0.05)]));
  }
  return { faldon, tejas: unir(T), oro: unir(D), puntas };
}

const extruir = (formas, fondo, bisel = 0.006) => new ExtrudeGeometry(formas, { depth: fondo, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 8 });
export function marco(w, h, g, fondo, r = 0.02, bisel = 0.008) {
  const f = rectangulo(-w / 2 - g, -h / 2 - g, w + 2 * g, h + 2 * g, r);
  f.holes.push(new Shape(rectangulo(-w / 2, -h / 2, w, h).getPoints()));
  return extruir(f, fondo, bisel);
}
/** Celosía 步步锦: recuadros encadenados, abiertos para que se vean pasar las sombras. */
export function celosia(w, h, g = 0.022) {
  const f = [], barra = (x, y, a, b) => f.push(rectangulo(x, y, a, b)), n = 3, u = w / n;
  for (let i = 0; i < n; i++) {
    const x = -w / 2 + i * u, m = u * 0.09, v = h * 0.15;
    barra(x + m, -h / 2 + v, u - 2 * m, g); barra(x + m, h / 2 - v - g, u - 2 * m, g);
    barra(x + m, -h / 2 + v, g, h - 2 * v); barra(x + u - m - g, -h / 2 + v, g, h - 2 * v);
    barra(x, -g / 2, m, g); barra(x + u - m, -g / 2, m, g);
    barra(x + u / 2 - g / 2, h / 2 - v, g, v); barra(x + u / 2 - g / 2, -h / 2, g, v);
    if (i) barra(x - g / 2, -h / 2, g, h);
  }
  return extruir(f, 0.026, 0.004);
}
/** Cantonera dorada con nube ruyi calada; esquina inferior izquierda en el origen. */
export function cantonera(t = 0.24) {
  const s = new Shape(), g = 0.05;
  s.moveTo(-g, -g); s.lineTo(t, -g); s.quadraticCurveTo(t + 0.03, 0.01, t - 0.03, 0.03);
  s.bezierCurveTo(t * 0.7, 0.0, t * 0.62, 0.07, t * 0.42, 0.05); s.bezierCurveTo(t * 0.62, 0.16, t * 0.16, 0.62 * t, 0.05, t * 0.42);
  s.bezierCurveTo(0.07, t * 0.62, 0, t * 0.7, 0.03, t - 0.03); s.quadraticCurveTo(0.01, t + 0.03, -g, t); s.closePath();
  const o = new Shape(); o.absarc(0.035, 0.035, 0.022, 0, 7); s.holes.push(o);
  return extruir(s, 0.014, 0.007);
}
/** Remate de la columna: 雀替, ménsula calada a cada lado. */
export function mensula() {
  const s = new Shape();
  s.moveTo(0, 0); s.lineTo(0.34, 0); s.bezierCurveTo(0.3, -0.05, 0.24, -0.02, 0.2, -0.06); s.bezierCurveTo(0.16, -0.12, 0.1, -0.08, 0.08, -0.14); s.bezierCurveTo(0.03, -0.18, 0.05, -0.24, 0, -0.27); s.closePath();
  const o = new Shape(); o.absarc(0.07, -0.06, 0.03, 0, 7); s.holes.push(o);
  return extruir(s, 0.02, 0.005);
}

/** Borla de seda: la cuelga su propio origen. [oro, jade, seda] */
export function borla(L = 1, talla = 1) {
  const e = talla, y0 = -L * 0.3;
  const oro = unir([
    new CylinderGeometry(0.008, 0.008, L * 0.34, 6).translate(0, y0 / 2 - 0.02, 0),
    new SphereGeometry(0.042 * e, 16, 12).translate(0, y0 - 0.09 * e, 0),
    new CylinderGeometry(0.05 * e, 0.062 * e, 0.05 * e, 20).translate(0, y0 - 0.15 * e, 0),
  ]);
  const jade = new TorusGeometry(0.05 * e, 0.02 * e, 10, 28).translate(0, y0 + 0.02 * e, 0);
  const p = [[0.05, 0], [0.075, -0.04], [0.082, -0.1], [0.072, -0.16], [0.08, -0.4], [0.1, -0.68], [0.09, -0.69]], k = (L * 0.7 - 0.17 * e) / 0.69;
  const seda = new LatheGeometry(p.map(([r, y]) => new Vector2(r * e, y * k)), 60), q = seda.attributes.position;
  for (let i = 0; i < q.count; i++) { const a = Math.atan2(q.getZ(i), q.getX(i)), f = 1 - 0.14 * Math.abs(Math.sin(a * 15)); q.setX(i, q.getX(i) * f); q.setZ(i, q.getZ(i) * f); q.setY(i, q.getY(i) + y0 - 0.17 * e); }
  seda.computeVertexNormals();
  return [oro, jade.toNonIndexed(), seda];
}

/** Candado chino de latón (铜锁): cuerpo de caja con flecos y barra. */
export function candado() {
  const c = extruir([rectangulo(-0.27, -0.13, 0.54, 0.26, 0.05)], 0.1, 0.02);
  const barra = tubo(new CatmullRomCurve3([[-0.2, 0.1, 0.05], [-0.2, 0.27, 0.05], [-0.12, 0.34, 0.05], [0.12, 0.34, 0.05], [0.2, 0.27, 0.05], [0.2, 0.1, 0.05]].map(V)), 60, 12, () => 0.032);
  const o = new Shape(); o.absarc(0, 0.02, 0.05, 0, 7);
  return { cuerpo: unir([c, barra, ...[-1, 1].map((s) => new CylinderGeometry(0.15, 0.15, 0.05, 28).scale(0.5, 1, 1).rotateZ(Math.PI / 2).translate(s * 0.27, 0, 0.05))]), ojo: unir([extruir([o, rectangulo(-0.018, -0.08, 0.036, 0.1)], 0.004, 0).translate(0, 0, 0.123)]) };
}
