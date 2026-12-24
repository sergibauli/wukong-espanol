// Pinball del dragón · formas comunes de la máquina 3D: paso de coordenadas de la mesa lógica y piezas extruidas.
import { BufferGeometry, ExtrudeGeometry, Float32BufferAttribute, Shape } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/** 1 unidad de la mesa lógica (400 × 720) en unidades 3D. */
export const E = 1 / 40;
export const X = (x) => (x - 203) * E;
export const Z = (y) => (y - 360) * E;

/** Pieza dibujada en el plano de la mesa (x, y) → tumbada, con la cara de arriba en y = alto. */
export const girarAlSuelo = (g, alto) => g.rotateX(Math.PI / 2).translate(-203 * E, alto, -360 * E);

/** Forma cerrada a partir de puntos de la mesa. */
function poligono(puntos) {
  const s = new Shape();
  puntos.forEach(([x, y], i) => (i ? s.lineTo(x * E, y * E) : s.moveTo(x * E, y * E)));
  s.closePath();
  return s;
}

/** Placa con canto biselado, apoyada en y = 0 y en las coordenadas de su forma. */
export function placaDe(forma, alto, bisel = 0.03, pasos = 2) {
  const g = new ExtrudeGeometry(forma, { depth: alto - bisel * 2, bevelEnabled: true, bevelSize: bisel, bevelThickness: bisel, bevelSegments: pasos, curveSegments: 14 });
  return g.rotateX(Math.PI / 2).translate(0, alto - bisel, 0);
}

/** Lo mismo para un polígono dado en puntos de la mesa: queda en su sitio. */
export const placaEnMesa = (puntos, alto, bisel, pasos) => placaDe(poligono(puntos), alto, bisel, pasos).translate(-203 * E, 0, -360 * E);

/** Raíl de lomo redondo a lo largo de una línea de puntos de la mesa: radio en unidades de mesa, alto en 3D. */
export function barrer(puntos, radio, alto) {
  const r = radio * E, perfil = [[-r, 0], [-r, alto - r]];
  for (let i = 1; i < 6; i++) { const a = Math.PI - (Math.PI * i) / 6; perfil.push([Math.cos(a) * r, alto - r + Math.sin(a) * r]); }
  perfil.push([r, alto - r], [r, 0]);
  // Los extremos se redondean repitiendo el perfil cada vez más estrecho
  const linea = puntos.map(([x, y]) => [X(x), Z(y)]);
  const cerrada = Math.hypot(linea[0][0] - linea.at(-1)[0], linea[0][1] - linea.at(-1)[1]) < 1e-6;
  const anillos = [];
  const poner = (p, nx, nz, k, av, tx, tz) => anillos.push(perfil.map(([a, h]) => [p[0] + nx * a * k + tx * av, h > alto - r ? alto - r + (h - alto + r) * Math.max(k, 0.02) : h, p[1] + nz * a * k + tz * av]));
  linea.forEach((p, i) => {
    const a = linea[i - 1] || (cerrada ? linea.at(-2) : null), b = linea[i + 1] || (cerrada ? linea[1] : null);
    const u = a ? unidad(a, p) : unidad(p, b), v = b ? unidad(p, b) : u;
    let nx = -(u[1] + v[1]), nz = u[0] + v[0];
    const l = Math.hypot(nx, nz) || 1;
    nx /= l; nz /= l;
    const inglete = Math.min(1.7, 1 / Math.max(0.4, -u[1] * nx + u[0] * nz));
    if (!a) for (const [k, av] of [[0.02, -r], [0.7, -r * 0.7]]) poner(p, nx, nz, k, av, v[0], v[1]);
    poner(p, nx, nz, inglete, 0, 0, 0);
    if (!b) for (const [k, av] of [[0.7, r * 0.7], [0.02, r]]) poner(p, nx, nz, k, av, u[0], u[1]);
  });
  const pos = [], uv = [], ind = [], m = perfil.length;
  anillos.forEach((an, i) => {
    an.forEach((q, j) => { pos.push(...q); uv.push(j / m, i); });
    if (i) for (let j = 0; j < m - 1; j++) { const k = i * m + j; ind.push(k - m, k - m + 1, k, k - m + 1, k + 1, k); }
  });
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(ind);
  g.computeVertexNormals();
  return sinIndice(g);
}
const unidad = (a, b) => { const x = b[0] - a[0], z = b[1] - a[1], l = Math.hypot(x, z) || 1; return [x / l, z / l]; };

/** Sin índice y solo con posición, normal y uv: así se pueden fundir piezas de cualquier origen. */
export function sinIndice(g) {
  const s = g.index ? g.toNonIndexed() : g;
  for (const k of Object.keys(s.attributes)) if (!["position", "normal", "uv"].includes(k)) s.deleteAttribute(k);
  return s;
}

/** Funde piezas quietas del mismo material en una sola llamada de dibujo. */
export const fundir = (piezas) => mergeGeometries(piezas.map(sinIndice));
