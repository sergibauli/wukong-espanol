// v34 · Viaje del Rey Mono · la torre de los 60 pasos: geometría. Un sendero de piedra sube en espiral por un peñón
// de roca pintada desde el Monte de Flores hasta el loto de la cima. Los árboles están en naturaleza.js.
// Sitio de cada casilla: ángulo `fi`, radio y alto; el eje de la montaña es Y y el sendero gira hacia la derecha de quien mira.
import {
  BoxGeometry, BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, IcosahedronGeometry,
  LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, MirroredRepeatWrapping, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector2, Vector3, InstancedMesh, MeshLambertMaterial, MeshPhysicalMaterial, PlaneGeometry, ShaderMaterial,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { azar, oro, textura } from "../tablero/materiales.js";
import { sembrar } from "./naturaleza.js";
import { GLSL_LAVA, materialPiedra, relieve, uvPiedra } from "./piedra.js";
import { ESPECIALES, META, MUNDOS } from "../viajeLogica.js";

export const TAU = Math.PI * 2;
// MENGUA: con más, las últimas casillas quedarían debajo de la explanada y no se vería llegar
const R0 = 7.4, MAS = R0 - 6.2 /* lo que ensancha el valle */, MENGUA = 1.7, PASO = 1.38, H0 = 0.14, SUBE = 0.2, FI0 = -Math.PI / 2;
export const ANCHO = 0.7; // medio ancho del sendero
export const CIMA = { r: 2.35, y: H0 + SUBE * META + 0.06 };

// s (casilla, con decimales) → ángulo: los pasos miden lo mismo aunque el radio mengüe
const PUNTOS = (META + 3) * 20, TABLA = [0];
for (let i = 1; i <= PUNTOS; i++) TABLA.push(TABLA[i - 1] + (PASO / 20) / (R0 - (MENGUA * TABLA[i - 1]) / TAU));
const giroDe = (s) => { const q = Math.max(0, Math.min(PUNTOS - 1, s * 20)), i = Math.floor(q); return TABLA[i] + (TABLA[i + 1] - TABLA[i]) * (q - i); };
const pasoDe = (g) => { let a = 0, b = PUNTOS; while (b - a > 1) { const m = (a + b) >> 1; if (TABLA[m] <= g) a = m; else b = m; } return (a + (g - TABLA[a]) / (TABLA[a + 1] - TABLA[a] || 1)) / 20; };
const GFIN = giroDe(META);
const radioDe = (g) => R0 - (MENGUA * g) / TAU;
const altoDe = (g) => H0 + SUBE * pasoDe(g);

/** Punto cilíndrico → mundo. */
export const P = (fi, r, y, v = new Vector3()) => v.set(Math.cos(fi) * r, y, -Math.sin(fi) * r);
/** Sitio de una casilla (admite decimales; META = la explanada del loto). */
export function sitio(s) {
  if (s >= META) return { fi: FI0 + GFIN + 0.3, r: 1.5, y: CIMA.y };
  const g = giroDe(s);
  if (s > META - 1) { // el último paso sube a la explanada
    const a = giroDe(META - 1), k = s - META + 1;
    return { fi: FI0 + a + (GFIN + 0.3 - a) * k, r: radioDe(a) + (1.5 - radioDe(a)) * k, y: altoDe(a) + (CIMA.y - altoDe(a)) * k };
  }
  return { fi: FI0 + g, r: radioDe(g) + 0.06, y: altoDe(g) };
}

// Ruido de valor suave, periódico en el ángulo
const mezcla = (a, b, t) => a + (b - a) * t;
const suave = (t) => t * t * (3 - 2 * t);
const azarFijo = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
function ruido(x, y, per) {
  const i = Math.floor(x), j = Math.floor(y), a = suave(x - i), b = suave(y - j), m = (n) => ((n % per) + per) % per;
  return mezcla(mezcla(azarFijo(m(i), j), azarFijo(m(i + 1), j), a), mezcla(azarFijo(m(i), j + 1), azarFijo(m(i + 1), j + 1), a), b);
}
const liso01 = (x) => { const c = Math.max(0, Math.min(1, x)); return c * c * (3 - 2 * c); };
/** Relieve del peñón (0–1): los bloques tallados de piedra.js. */
const roca = (fi, y) => relieve((fi - FI0) / TAU, y);
const TONOS = { musgo: new Color("#86b452"), hierba: new Color("#9ccb62"), prado: new Color("#5e9f48"), losa: new Color("#f3e2b6"), canto: new Color("#cdbd8c") };
const c1 = new Color(), c2 = new Color();
/** Sombra violeta en las grietas, bajo el sendero de arriba y al pie, donde también hay musgo: multiplica al color de la piedra. */
function tonoRoca(v, q) {
  const s = 0.9 + 0.16 * q, tapa = suave(Math.min(1, Math.max(0, (v - 0.74) / 0.26))) * 0.8 + Math.max(0, 1 - v * 8) * 0.35;
  return c1.setRGB(s, s * 0.985, s * 0.97).multiply(c2.setRGB(1 - tapa * 0.66, 1 - tapa * 0.74, 1 - tapa * 0.52));
}

/** Malla de (n+1)×(m+1) puntos: fn(i/n, j/m) → { p, c, uv? } */
function manto(n, m, fn) {
  const pos = [], col = [], uv = [], idx = [], mun = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const { p, c, u = [0, 0], w } = fn(i / n, j / m);
    if (w != null) mun.push(w);
    pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); uv.push(...u);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("color", new Float32BufferAttribute(col, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  if (mun.length) g.setAttribute("aW", new Float32BufferAttribute(mun, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// Inscripciones talladas en el acantilado (摩崖石刻): casilla, medio ancho en pasos, texto. La roca se alisa debajo.
const TALLAS = [[5.6, 1.35, "花果山"]], TY = [1.72, 2.72];
const tallada = (s, m = 0) => TALLAS.some(([c, a]) => Math.abs(s - c) < a + m);
function liso(s, sobre) { let k = 0; for (const [c, a] of TALLAS) k = Math.max(k, suave(Math.min(1, Math.max(0, (a + 0.45 - Math.abs(s - c)) / 0.4)))); return k * suave(Math.min(1, Math.max(0, (sobre - TY[0] + 0.4) / 0.35))) * suave(Math.min(1, Math.max(0, (TY[1] + 0.4 - sobre) / 0.35))); }

// Pasada la última casilla, el sendero se estrecha y se funde con la explanada en vez de acabar en un corte
const REMATE = 0.95, fundeA = (g) => suave(Math.min(1, Math.max(0, (g - GFIN) / REMATE)));
const bordeDe = (g) => mezcla(radioDe(Math.min(g, GFIN)) + ANCHO, CIMA.r - 0.06, fundeA(g)), cotaDe = (g) => mezcla(altoDe(Math.min(g, GFIN)), CIMA.y - 0.1, fundeA(g));
function paredDe(g, v) {
  const a = [radioDe(g) - ANCHO, altoDe(g)], arriba = [bordeDe(g + TAU), cotaDe(g + TAU)];
  const y = mezcla(a[1] - 0.1, arriba[1], v), r = mezcla(a[0], arriba[0], v ** 1.35), q = mezcla(roca(FI0 + g, y), 0.6, liso(pasoDe(g), y - a[1]) * 0.93);
  return { r: r + (q - 0.5) * 0.95 * Math.sin(Math.PI * Math.min(1, v * 1.04)) ** 0.7, y, q };
}
/** Radio de la pared a la altura `sobre` por encima de la casilla s. */
export function pared(s, sobre) {
  const g = giroDe(Math.min(s, META - 0.5)), alto = (g + TAU <= GFIN ? altoDe(g + TAU) : CIMA.y) - altoDe(g);
  return alto < 0.4 ? radioDe(g) - ANCHO : paredDe(g, Math.min(0.95, sobre / alto)).r;
}

// --- piezas con color propio, todas en una sola malla ---
const _m = new Matrix4(), _q = new Quaternion(), _e = new Euler(), _v = new Vector3(), _s = new Vector3();
export function pieza(g, color, [x, y, z] = [0, 0, 0], [a, b, c] = [0, 0, 0], s = 1) {
  const n = g.index ? g.toNonIndexed() : g, q = new Color(color), l = n.attributes.position.count, col = new Float32Array(l * 3);
  for (const k of Object.keys(n.attributes)) if (k !== "position" && k !== "normal") n.deleteAttribute(k);
  for (let i = 0; i < l; i++) { col[i * 3] = q.r; col[i * 3 + 1] = q.g; col[i * 3 + 2] = q.b; }
  n.setAttribute("color", new Float32BufferAttribute(col, 3));
  return n.applyMatrix4(_m.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(a, b, c)), Array.isArray(s) ? _s.set(...s) : _s.setScalar(s)));
}
export const juntar = (l) => { const g = mergeGeometries(l); l.forEach((x) => x.dispose()); return g; };
const cil = (a, b, h, n = 14) => new CylinderGeometry(a, b, h, n);
const bola = (r, n = 14) => new SphereGeometry(r, n, Math.round(n * 0.7));
const torno = (p, n = 24) => new LatheGeometry(p.map(([a, b]) => new Vector2(a, b)).reverse(), n);
/** Tejado cuadrado de aleros curvos: medio lado `a`, alto `h`. */
function tejado(a, h, y, alza = 0.12, f = a) {
  const pos = [], idx = [], N = 32, M = 5;
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) {
    const t = j / M, q = (i / N) * 4, l = Math.floor(q) % 4, u = (q % 1) * 2 - 1, w = a * (0.1 + 0.9 * t), d = f * (0.1 + 0.9 * t), e = Math.abs(u) ** 5 * t ** 2;
    const [x, z] = [[u * w, d], [w, -u * d], [-u * w, -d], [-w, u * d]][l];
    pos.push(x * (1 + e * 0.1), y + h * (1 - t) ** 1.6 + e * alza, z * (1 + e * 0.1));
  }
  for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const p = j * (N + 1) + i; idx.push(p, p + N + 1, p + 1, p + 1, p + N + 1, p + N + 2); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** Estandarte ondeante acabado en dos puntas; el asta queda en x = 0. */
function estandarte() { const g = new PlaneGeometry(0.62, 0.52, 14, 4).translate(0.31, 0, 0), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / 0.62, v = p.getY(i) / 0.26; p.setXYZ(i, p.getX(i) - Math.max(0, u - 0.7) * (1 - Math.abs(v)) * 0.55, p.getY(i) * (1 - u * 0.12) - u * u * 0.07, Math.sin(u * 6.5) * 0.075 * u); } g.computeVertexNormals(); return g; }
const PISOS = [[0.1, 0.33], [0.5, 0.26], [0.88, 0.19]]; // pagoda: [alto del suelo, medio lado]
const ORO = "#f0bb4a", LACA = "#b4142c", TEJA = "#e09a22", JADE = "#2f8f62", HUESO = "#f3e6c8", TRONCO = "#6b4128";

/** Lo que acompaña a cada casilla especial: detrás de ella, contra la pared. +z mira hacia fuera. */
const ADORNOS = {
  pagoda: () => [pieza(cil(0.62, 0.68, 0.1, 4), "#cfc3a8", [0, 0.05, 0], [0, Math.PI / 4, 0]), ...PISOS.flatMap(([y, w]) => [pieza(cil(w * 1.24, w * 1.24, 0.28, 4), "#9d1a2c", [0, y + 0.14, 0], [0, Math.PI / 4, 0]), ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].flatMap(([a, b]) => [pieza(cil(0.025, 0.028, 0.28, 8), "#d8324a", [a * w * 0.95, y + 0.14, b * w * 0.95]), pieza(bola(0.03, 8), ORO, [a * (w + 0.2) * 1.1, y + 0.37, b * (w + 0.2) * 1.1])]), pieza(tejado(w + 0.2, 0.15, y + 0.27, 0.09), "#1f7f5e"), pieza(cil((w + 0.03) * 1.3, (w + 0.03) * 1.3, 0.03, 4), ORO, [0, y + 0.265, 0], [0, Math.PI / 4, 0])]), pieza(cil(0.012, 0.03, 0.26, 8), ORO, [0, 1.4, 0]), pieza(bola(0.055, 12), ORO, [0, 1.36, 0]), pieza(bola(0.035, 10), ORO, [0, 1.52, 0])],
  laberinto: () => [pieza(new TorusGeometry(0.52, 0.11, 16, 48), "#d9cdb4", [0, 0.66, 0]), pieza(new TorusGeometry(0.42, 0.022, 10, 48), ORO, [0, 0.66, 0.05]), pieza(new TorusGeometry(0.635, 0.014, 8, 48), ORO, [0, 0.66, 0]), pieza(cil(0.1, 0.13, 0.22, 4), "#b9ad94", [-0.45, 0.1, 0]), pieza(cil(0.1, 0.13, 0.22, 4), "#b9ad94", [0.45, 0.1, 0]), pieza(tejado(0.62, 0.17, 1.27, 0.1, 0.2), JADE), pieza(bola(0.06, 12), ORO, [0, 1.47, 0])],
  linterna: () => [pieza(cil(0.03, 0.04, 1.1, 8), TRONCO, [-0.28, 0.55, 0]), pieza(cil(0.022, 0.022, 0.5, 6), TRONCO, [-0.08, 1.06, 0], [0, 0, Math.PI / 2]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.97, 0]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.61, 0]), pieza(new ConeGeometry(0.03, 0.2, 8), LACA, [0.12, 0.49, 0])],
  pozo: () => [pieza(torno([[0.2, 0], [0.3, 0], [0.32, 0.26], [0.24, 0.3], [0.2, 0.26], [0.2, 0]]), "#a99a86"), pieza(cil(0.2, 0.2, 0.02), "#0c2338", [0, 0.16, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [-0.25, 0.42, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [0.25, 0.42, 0]), pieza(tejado(0.4, 0.2, 0.74, 0.08, 0.28), LACA)],
  // Tambor de guerra con dos estandartes cruzados
  reto: () => [pieza(cil(0.36, 0.36, 0.34, 28), LACA, [0, 0.66, 0], [Math.PI / 2, 0, 0]), pieza(cil(0.31, 0.31, 0.37, 28), HUESO, [0, 0.66, 0], [Math.PI / 2, 0, 0]), ...[-0.15, 0.15].map((z) => pieza(new TorusGeometry(0.355, 0.03, 8, 32), ORO, [0, 0.66, z])), ...[-1, 1].flatMap((k) => [pieza(cil(0.03, 0.035, 0.8, 8), TRONCO, [k * 0.2, 0.33, 0], [0, 0, k * 0.5]), pieza(cil(0.018, 0.022, 1.9, 8), ORO, [k * 0.42, 0.95, 0.06], [0, 0, -k * 0.16]), pieza(estandarte(), k < 0 ? "#e23a30" : "#2f7fe0", [k * 0.57 - (k > 0 ? 0.03 : 0), 1.5, 0.06], [0, Math.PI, k > 0 ? 0.16 : 0.16])])],
  // Estela con el talismán amarillo del hechizo
  hechizo: () => [pieza(cil(0.42, 0.5, 0.16, 4), "#b9ad94", [0, 0.08, 0], [0, Math.PI / 4, 0], [1, 1, 0.7]), pieza(new BoxGeometry(0.56, 1.0, 0.18), "#8d8fa3", [0, 0.64, 0]), pieza(tejado(0.46, 0.18, 1.14, 0.08, 0.2), JADE), pieza(bola(0.05, 10), ORO, [0, 1.35, 0]), pieza(new BoxGeometry(0.28, 0.66, 0.02), "#ffd34a", [0, 0.68, 0.1]), ...[0.86, 0.72, 0.58, 0.46].map((y, i) => pieza(new BoxGeometry([0.16, 0.05, 0.18, 0.05][i], 0.03, 0.02), LACA, [0, y, 0.112])), pieza(new BoxGeometry(0.03, 0.44, 0.02), LACA, [0, 0.66, 0.111])],
  // Espejo de bronce en su pie
  espejo: () => [pieza(cil(0.24, 0.34, 0.12, 24), TRONCO, [0, 0.06, 0]), pieza(cil(0.05, 0.07, 0.3, 10), ORO, [0, 0.25, 0]), pieza(new TorusGeometry(0.46, 0.06, 14, 48), ORO, [0, 0.86, 0]), pieza(cil(0.45, 0.45, 0.03, 40), "#1c6a60", [0, 0.86, -0.02], [Math.PI / 2, 0, 0]), ...[...Array(8)].map((_, i) => pieza(bola(0.045, 8), JADE, [Math.cos((i / 8) * TAU) * 0.46, 0.86 + Math.sin((i / 8) * TAU) * 0.46, 0.05]))],
  // Cofre entreabierto, lleno de oro
  cofre: () => [pieza(new BoxGeometry(0.84, 0.36, 0.5), "#9a2a1e", [0, 0.2, 0]), ...[-0.3, 0.3].flatMap((x) => [pieza(new BoxGeometry(0.08, 0.39, 0.53), ORO, [x, 0.2, 0]), pieza(cil(0.268, 0.268, 0.08, 24), ORO, [x, 0.46, -0.13], [0.55, 0, Math.PI / 2])]), pieza(new CylinderGeometry(0.25, 0.25, 0.84, 24, 1, false, 0, Math.PI), "#b3301f", [0, 0.46, -0.13], [-0.95, 0, Math.PI / 2]), pieza(bola(0.3, 20), "#ffcf4a", [0, 0.36, 0.02], [0, 0, 0], [1.2, 0.45, 0.72]), pieza(new BoxGeometry(0.13, 0.15, 0.04), ORO, [0, 0.29, 0.27]), ...[[-0.24, 0.51, 0.1], [0.05, 0.53, 0.08], [0.22, 0.49, 0.14]].map((p, i) => pieza(cil(0.07, 0.07, 0.02, 16), "#ffe28a", p, [1.1, i, 0.3]))],
  puente: () => [pieza(new TorusGeometry(0.42, 0.055, 8, 28, Math.PI), LACA, [0, 0.42, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [-0.42, 0.22, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [0.42, 0.22, 0]), pieza(tejado(0.6, 0.16, 0.9, 0.12, 0.2), JADE), pieza(bola(0.06, 10), ORO, [0, 1.08, 0]), pieza(new CapsuleGeometry(0.03, 0.8, 4, 8), ORO, [0, 0.62, 0], [0, 0, Math.PI / 2])],
};
/** Nube de una sola pieza: lóbulos fundidos (la mayor distancia, suavizada, a un puñado de esferas) y panza plana. */
function nubeSuave() {
  const g = new SphereGeometry(1, 56, 36), p = g.attributes.position, d = new Vector3(), L = [[0, 0.06, 0, 0.27], [-0.3, 0.01, 0.02, 0.2], [0.3, 0.03, 0, 0.22], [-0.52, -0.03, 0, 0.12], [0.55, -0.03, 0.02, 0.13], [0.13, 0.17, 0.02, 0.18]];
  for (let i = 0; i < p.count; i++) {
    d.fromBufferAttribute(p, i).normalize(); let s = 0.0001; for (const [x, y, z, R] of L) { const b = d.x * x + d.y * y + d.z * z, q = b * b - (x * x + y * y + z * z - R * R); if (q > 0 && b + Math.sqrt(q) > 0) s += Math.exp((b + Math.sqrt(q)) * 26); }
    const r = Math.log(s) / 26, y = d.y * r; p.setXYZ(i, d.x * r, y < -0.06 ? -0.06 + (y + 0.06) * 0.3 : y, d.z * r * 1.1);
  }
  g.computeVertexNormals(); return g;
}
/** Atlas con la cara de las losas. */
function carasLosas(px) {
  const C = 8, F = 8, KAI = "STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif";
  const TONO = { salida: "#2f8f52", nube: "#2b62a8", puente: "#1f7d6a", pagoda: "#2f7f4a", linterna: "#c8202f", pozo: "#4a4f5c", laberinto: "#8a5a1e", viento: "#4b3f86", melocoton: "#e0668a", reto: "#b3261e", hechizo: "#a8740a", espejo: "#15756a", cofre: "#8a3b12", meta: "#b4142c" };
  return { C, F, mapa: textura(C * px, F * px, (x) => {
    for (let n = 0; n <= META; n++) {
      const cx = ((n % C) + 0.5) * px, cy = (Math.floor(n / C) + 0.5) * px, e = n === META ? { tipo: "meta", sello: "终" } : ESPECIALES[n], r = px / 2;
      x.save(); x.beginPath(); x.rect(cx - r, cy - r, px, px); x.clip();
      x.fillStyle = e ? "#f2c14e" : "#dcc89c"; x.fillRect(cx - r, cy - r, px, px);
      const g = x.createRadialGradient(cx - r * 0.3, cy - r * 0.4, r * 0.1, cx, cy, r);
      if (e) { g.addColorStop(0, TONO[e.tipo]); g.addColorStop(1, TONO[e.tipo]); } else { g.addColorStop(0, "#fffdf4"); g.addColorStop(1, "#f0ddb2"); }
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 0.87, 0, 7); x.fill();
      x.strokeStyle = e ? "rgba(255,236,180,.75)" : "rgba(170,110,40,.5)"; x.lineWidth = px * 0.012; x.beginPath(); x.arc(cx, cy, r * 0.79, 0, 7); x.stroke();
      x.textAlign = "center"; x.textBaseline = "middle";
      if (e) {
        x.fillStyle = "#fff6df"; x.font = `700 ${px * 0.5}px ${KAI}`; x.fillText(e.sello, cx, cy + px * 0.09);
        if (n) { x.fillStyle = "#ffe9a6"; x.font = `800 ${px * 0.19}px 'Plus Jakarta Sans', sans-serif`; x.fillText(n, cx, cy - px * 0.27); }
      } else { x.fillStyle = "#8f0c21"; x.font = `700 ${px * 0.46}px Cinzel, serif`; x.fillText(n, cx, cy + px * 0.03); }
      x.restore();
    }
  }) };
}

const enSitio = (l, fi, r, y, s = 1) => { const m = new Matrix4().compose(P(fi, r, y, new Vector3()), new Quaternion().setFromEuler(new Euler(0, fi + Math.PI / 2, 0)), new Vector3(s, s, s)); return l.map((g) => g.applyMatrix4(m)); };

/** Levanta la montaña entera en `mundo`. Devuelve lo que se anima: { cascada, farolas, luzTemplo }. */
export function levantar(mundo, { movil, base = "./", alCargar }) {
  const r = azar(11), vc = { vertexColors: true, side: DoubleSide };
  const mapaRoca = new TextureLoader().load(`${base}juegos/viaje/roca.webp`, alCargar); mapaRoca.colorSpace = SRGBColorSpace; mapaRoca.wrapS = RepeatWrapping; mapaRoca.wrapT = MirroredRepeatWrapping; mapaRoca.anisotropy = 8;
  const pasto = textura(512, 512, (x, w, h) => { // hierba a pinceladas
    x.fillStyle = "#e2e2d6"; x.fillRect(0, 0, w, h); const z = azar(31); x.lineCap = "round";
    for (let i = 0; i < 5200; i++) { const a = z() * w, b = z() * h, l = 7 + z() * 15, q = z(); x.strokeStyle = q < 0.4 ? `rgba(70,110,40,${0.1 + z() * 0.2})` : q < 0.8 ? `rgba(255,255,205,${0.12 + z() * 0.25})` : `rgba(150,190,90,${0.2 + z() * 0.2})`; x.lineWidth = 1.2 + z() * 2.2; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (z() - 0.5) * 7, b - l * 0.6, a + (z() - 0.5) * 14, b - l); x.stroke(); }
  }, { repetir: 1 });
  const mPrado = new MeshStandardMaterial({ ...vc, map: pasto, roughness: 0.95, envMapIntensity: 0.4 });
  const brisa = { value: 0 }, mRoca = materialPiedra(brisa), mPieza = new MeshStandardMaterial({ ...vc, roughness: 0.55, envMapIntensity: 0.7 });
  const pon = (g, m, sombra = true) => { const o = new Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; mundo.add(o); return o; };
  const n = movil ? 300 : 430, blanco = new Color("#fff");
  // Pared entre vuelta y vuelta, falda hasta el prado
  const nr = movil ? 460 : 700;
  pon(manto(nr, movil ? 24 : 32, (u, v) => { const g = u * GFIN, q = paredDe(g, v); return { p: P(FI0 + g, q.r, q.y), c: tonoRoca(v, q.q).clone(), u: uvPiedra(g / TAU, q.y), w: pasoDe(g) + (q.q - 0.5) * 0.8 }; }), mRoca);
  pon(manto(nr >> 1, 22, (u, v) => {
    const g = u * TAU, y1 = altoDe(g), y = mezcla(-0.1, y1 - 0.02, v), q = roca(FI0 + g, y), k = Math.sin(Math.PI * v) ** 0.7 * Math.min(1, y1 * 0.7) * liso01((y1 - y - 0.24) / 0.7); // bajo la cornisa la roca se retira: la greca queda siempre limpia
    const cose = liso01((u - 0.88) / 0.12); // el final de la vuelta se cose con el arranque de la pared
    return { p: P(FI0 + g, mezcla(radioDe(g) + ANCHO + (y1 - y) * 0.135 + (q - 0.5) * 0.7 * k, paredDe(0, Math.max(0, Math.min(1, (y - H0 + 0.1) / (altoDe(TAU) - H0 + 0.1)))).r, cose), y), c: tonoRoca(y1 < 1.2 ? 0.5 : v, q).clone(), u: uvPiedra(g / TAU, y), w: 2 };
  }), mRoca);
  // Inscripciones: hundidas en la piedra, pintadas de bermellón y perfiladas de oro
  const letras = textura(1024, 1024, (x, w) => {
    const z = azar(17), f = w / 4; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.font = `700 ${f * 0.8}px STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif`;
    TALLAS.forEach(([, , t], i) => [...t].forEach((c, k) => { const a = ((k + 0.5) / t.length) * w, b = (i + 0.53) * f; x.save(); x.translate(a, b); x.scale(t.length === 4 ? 1.1 : 1.25, 1); x.lineWidth = 20; x.strokeStyle = "rgba(38,18,8,.6)"; x.strokeText(c, -3, -5); x.lineWidth = 5; x.strokeStyle = "rgba(255,214,140,.55)"; x.strokeText(c, 2, 3); x.fillStyle = "#8e2a2c"; x.fillText(c, 0, 0); x.restore(); }));
    x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${z() * 0.5})`; x.fillRect(z() * w, z() * w, 1 + z() * 4, 2 + z() * 14); } // desgaste
  });
  const mTalla = new MeshStandardMaterial({ map: letras, emissive: "#ffb060", emissiveMap: letras, emissiveIntensity: 0.1, transparent: true, depthWrite: false, roughness: 0.6, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  TALLAS.forEach(([s, a], i) => pon(manto(40, 10, (u, v) => { const p = s - a + u * a * 2, q = sitio(p), sobre = mezcla(TY[0], TY[1], v); return { p: P(q.fi, pared(p, sobre) + 0.05, q.y + sobre), c: blanco, u: [u, 1 - (i + 1 - v) / 4] }; }), mTalla, false));
  // Sendero: losas de piedra con hierba en los bordes
  const piedra = textura(256, 256, (x, w, h) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    const z = azar(4);
    for (const [a, b, c, d] of [[0, 0, 90, 86], [90, 0, 166, 86], [0, 86, 170, 84], [170, 86, 86, 84], [0, 170, 60, 86], [60, 170, 196, 86]]) { x.fillStyle = `rgba(150,100,50,${0.02 + z() * 0.09})`; x.fillRect(a, b, c, d); }
    x.strokeStyle = "rgba(96,62,26,.34)"; x.lineWidth = 3; for (const y of [0, 86, 170, 256]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.lineWidth = 3; for (const [a, b, c] of [[90, 0, 86], [170, 86, 170], [60, 170, 256]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, c); x.stroke(); }
  }, { repetir: 1 });
  pon(manto(n, 6, (u, v) => {
    const g = u * (GFIN + REMATE), dentro = Math.min(radioDe(Math.min(g, GFIN)) - ANCHO, CIMA.r - 0.1), k = Math.abs(v * 2 - 1), h = ruido((g / TAU) * 90, v * 3, 9999) * 0.2;
    return { p: P(FI0 + g, g > GFIN - 1 ? mezcla(bordeDe(g), mezcla(radioDe(Math.min(g, GFIN)) - ANCHO, dentro, suave(Math.max(0, Math.min(1, g - GFIN + 1)))), v) : radioDe(g) + ANCHO - v * ANCHO * 2, cotaDe(g) - k ** 4 * 0.03), c: c1.lerpColors(TONOS.losa, TONOS.canto, Math.max(0, Math.min(1, (k - 0.72 + h) * 5))).clone(), u: [v * 1, pasoDe(g) * 1.02] };
  }), new MeshStandardMaterial({ ...vc, map: piedra, roughness: 0.9, envMapIntensity: 0.4 }), false);
  // Cornisa: canto de piedra clara con una greca (回纹) tallada, bajo el filete
  const greca = textura(256, 64, (x, w, h) => {
    x.fillStyle = "#efe2c4"; x.fillRect(0, 0, w, h); x.fillStyle = "#cdb688"; x.fillRect(0, 0, w, 5); x.fillRect(0, h - 5, w, 5); x.lineWidth = 5.5; x.lineJoin = "miter"; x.strokeStyle = "#8d3a2a";
    for (let k = 0; k < 4; k++) { const a = k * 64; x.beginPath(); x.moveTo(a, 50); x.lineTo(a + 10, 50); x.lineTo(a + 10, 15); x.lineTo(a + 52, 15); x.lineTo(a + 52, 40); x.lineTo(a + 25, 40); x.lineTo(a + 25, 28); x.lineTo(a + 39, 28); x.stroke(); x.beginPath(); x.moveTo(a + 10, 50); x.lineTo(a + 64, 50); x.stroke(); }
  }, { repetir: 1 });
  pon(manto(n, 3, (u, v) => { const g = u * (GFIN + REMATE), k = [0, 0.05, 0.95, 1][Math.round(v * 3)], fuera = v < 0.1 ? -0.12 : 0.055; return { p: P(FI0 + g, bordeDe(g) + fuera, cotaDe(g) - 0.27 + k * 0.25), c: blanco, u: [pasoDe(Math.min(g, GFIN + 0.5)) * 0.62, k] }; }), new MeshStandardMaterial({ map: greca, side: DoubleSide, roughness: 0.62, envMapIntensity: 0.6 }), false);
  // Filete de oro en el borde, como el trazo de 金碧山水
  const borde = [];
  for (let i = 0; i <= 220; i++) { const g = (i / 220) * (GFIN + REMATE); borde.push(P(FI0 + g, bordeDe(g), cotaDe(g) - 0.02, new Vector3())); }
  const mOro = oro({ roughness: 0.34 });
  // Por el filete corre una luz (`pulso`: 0–1 a lo largo del camino; menos de 0, apagada)
  const pulso = { value: -1 }, mFilete = oro({ roughness: 0.34 }); mFilete.onBeforeCompile = (s) => { s.uniforms.pulso = pulso; s.vertexShader = `varying float vF;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vF = uv.x;")}`; s.fragmentShader = `varying float vF; uniform float pulso;\n${s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  if (pulso > 0.) { float a = pulso - vF; totalEmissiveRadiance += vec3(1., .72, .26) * (a > 0. ? exp(-a * 16.) * 3. : exp(a * 160.) * 3.); }")}`; };
  pon(new TubeGeometry(new CatmullRomCurve3(borde), n * 2, 0.07, 10), mFilete);
  // Prado de abajo y su roca, flotando sobre las nubes
  const orilla = (a) => 8.3 + MAS + ruido((a / TAU) * 14, 3, 14) * 1 + ruido((a / TAU) * 37, 8, 37) * 0.45;
  pon(manto(180, 6, (u, v) => { const a = u * TAU, q = ruido((a / TAU) * 40, v * 9, 40); return { p: P(a, orilla(a) * (0.45 + 0.55 * v), -0.05 + q * 0.09 - v ** 6 * 0.2), c: c1.lerpColors(TONOS.hierba, TONOS.prado, q).clone(), u: [Math.cos(a) * orilla(a) * (0.45 + 0.55 * v) * 0.3, Math.sin(a) * orilla(a) * (0.45 + 0.55 * v) * 0.3] }; }), mPrado, false);
  pon(manto(180, 8, (u, v) => { const a = u * TAU, q = roca(a, -0.2 - v * 4.4), R = orilla(a) * (1 - v ** 0.8 * 0.72) + (q - 0.5) * 1.1 * Math.sin(Math.PI * v); return { p: P(a, R, -0.2 - v * 4.4), c: tonoRoca(1 - v * 0.7, q).clone(), u: uvPiedra((a - FI0) / TAU, -0.2 - v * 4.4), w: 2 }; }), mRoca, false);
  // Hierba de verdad: miles de briznas en una sola pieza, mecidas por el viento
  const brizna = new PlaneGeometry(0.032, 1, 1, 3).translate(0, 0.5, 0), bp = brizna.attributes.position;
  for (let i = 0; i < bp.count; i++) { const v = bp.getY(i); bp.setX(i, bp.getX(i) * (1 - v * 0.92)); bp.setZ(i, v * v * 0.22); }
  const hierba = new InstancedMesh(brizna, new MeshLambertMaterial({ side: DoubleSide }), movil ? 6500 : 17000), rh = azar(41), hm = new Matrix4(), hq = new Quaternion(), he = new Euler(), hv = new Vector3(), hs = new Vector3(); let nh = 0;
  while (nh < hierba.count) {
    const a = rh() * TAU, frente = ((FI0 - a) % TAU + TAU) % TAU < 1.1, R = (frente ? 6.05 : 7.02) + MAS + rh() ** 0.8 * 2.4; if (R > orilla(a) - 0.16) continue;
    const mata = ruido((a / TAU) * 60, R * 2.2, 60), h = 0.05 + mata * 0.15 + rh() * 0.06; hm.compose(P(a, R, -0.04, hv), hq.setFromEuler(he.set((rh() - 0.5) * 0.5, rh() * TAU, (rh() - 0.5) * 0.5)), hs.set(0.8 + rh() * 0.5, h, 0.6)); hierba.setMatrixAt(nh, hm);
    hierba.setColorAt(nh++, c1.set("#4f9a2e").lerp(TONOS.hierba, rh() * 0.8).offsetHSL((rh() - 0.5) * 0.03, 0, (mata - 0.5) * 0.08));
  }
  hierba.material.onBeforeCompile = (s) => {
    s.uniforms.brisa = brisa; s.vertexShader = `uniform float brisa; varying float vAlto;\n${s.vertexShader.replace("#include <beginnormal_vertex>", "vec3 objectNormal = vec3(0., 1., 0.);").replace("#include <begin_vertex>", "#include <begin_vertex>\n  vAlto = position.y; vec2 lug = instanceMatrix[3].xz; float ola = sin(brisa * 1.5 + lug.x * 1.3 + lug.y * .9) * .6 + sin(brisa * 3.1 + lug.x * 4.) * .25; transformed.x += ola * position.y * position.y * .13; transformed.z += ola * position.y * position.y * .2;")}`;
    s.fragmentShader = `varying float vAlto;\n${s.fragmentShader.replace("#include <color_fragment>", "#include <color_fragment>\n  diffuseColor.rgb *= mix(.82, 1.45, vAlto);").replace("#include <normal_fragment_begin>", "#include <normal_fragment_begin>\n  normal = normalize(vNormal); // las dos caras reciben la luz de arriba")}`;
  };
  hierba.receiveShadow = true; hierba.frustumCulled = false; mundo.add(hierba);
  // Explanada
  const plaza = textura(1024, 1024, (x, w) => { // mosaico de jade con rosetón de oro
    const c = w / 2, z = azar(5), anillo = (a, b, n, tonos, giro = 0) => { for (let i = 0; i < n; i++) { const p = ((i + giro) / n) * TAU, q = ((i + 1 + giro) / n) * TAU; x.beginPath(); x.arc(c, c, b * c, p, q); x.arc(c, c, a * c, q, p, true); x.closePath(); x.fillStyle = tonos[i % tonos.length]; x.fill(); x.fillStyle = `rgba(${z() < 0.5 ? "60,30,10" : "255,250,225"},${z() * 0.16})`; x.fill(); x.strokeStyle = "rgba(96,62,28,.55)"; x.lineWidth = 2.5; x.stroke(); } };
    x.fillStyle = "#ead7a6"; x.fillRect(0, 0, w, w);
    anillo(0.9, 1, 48, ["#c8283c", "#a81d32"]); anillo(0.72, 0.9, 28, ["#f0dfb4", "#e4cd98"]); anillo(0.52, 0.72, 22, ["#ecd9aa", "#dfc68f"], 0.5); anillo(0.44, 0.52, 40, ["#1f8f6d", "#2fa883"]); anillo(0.22, 0.44, 14, ["#f0dfb4", "#e4cd98"]); anillo(0, 0.22, 8, ["#1f8f6d", "#d9a634"]);
    x.strokeStyle = "#d9a634"; x.lineWidth = 9; for (const q of [0.9, 0.52, 0.44, 0.22]) { x.beginPath(); x.arc(c, c, q * c, 0, TAU); x.stroke(); }
  }, { repetir: 1 });
  const mBorde = new MeshStandardMaterial({ color: "#e2c68c", roughness: 0.75 });
  pon(new CylinderGeometry(CIMA.r, CIMA.r + 0.06, 0.12, 56), [mBorde, new MeshStandardMaterial({ map: plaza, roughness: 0.6 }), mBorde]).position.y = CIMA.y - 0.06;
  const aro = pon(new TorusGeometry(CIMA.r, 0.05, 8, 80), mOro); aro.rotation.x = Math.PI / 2; aro.position.y = CIMA.y;

  // Losas numeradas
  const { C, F, mapa } = carasLosas(movil ? 192 : 256), caras = [], cantos = [];
  for (let i = 0; i <= META; i++) {
    const q = sitio(i), esp = i === META || ESPECIALES[i], radio = i === META ? 0.66 : esp ? 0.55 : 0.43, alza = esp ? 0.106 : 0.072, g = new CircleGeometry(radio, 36), uv = g.attributes.uv, m = new Matrix4();
    for (let k = 0; k < uv.count; k++) uv.setXY(k, ((i % C) + 0.03 + uv.getX(k) * 0.94) / C, 1 - (Math.floor(i / C) + 1 - 0.03 - uv.getY(k) * 0.94) / F);
    m.compose(P(q.fi, q.r, q.y + alza), new Quaternion().setFromEuler(new Euler(0, q.fi - 0.52 + Math.PI / 2, 0)) /* se leen desde la cámara */, new Vector3(1, 1, 1)).multiply(new Matrix4().makeRotationX(-Math.PI / 2));
    caras.push(g.applyMatrix4(m));
    cantos.push(pieza(new CylinderGeometry(radio, radio + 0.025, 0.12, 40), esp ? "#c98f35" : "#cdb88c", P(q.fi, q.r, q.y + alza - 0.061).toArray()));
  }
  // Cada losa se hunde al pisarla y se enciende un instante: `pisadas[casilla]` (0–1) lo mueve montana.js
  const pisadas = { value: new Float32Array(META + 1) }, pulsa = (m, cara) => { m.onBeforeCompile = (s) => { s.uniforms.pisadas = pisadas; s.vertexShader = `attribute float aL; uniform float pisadas[${META + 1}]; varying float vP;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vP = pisadas[int(aL + .5)]; transformed.y -= vP * .075;")}`; if (cara) s.fragmentShader = `varying float vP;\n${s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  totalEmissiveRadiance += (diffuseColor.rgb * .8 + vec3(.5, .3, .06)) * max(0., vP);")}`; }; m.customProgramCacheKey = () => `losa${cara}`; return m; };
  for (const l of [caras, cantos]) l.forEach((g, i) => g.setAttribute("aL", new Float32BufferAttribute(new Float32Array(g.attributes.position.count).fill(i), 1)));
  pon(mergeGeometries(caras), pulsa(new MeshPhysicalMaterial({ map: mapa, roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18, envMapIntensity: 0.6 }), true), false);
  pon(mergeGeometries(cantos), pulsa(new MeshStandardMaterial({ vertexColors: true, roughness: 0.42, envMapIntensity: 0.8 }), false));

  // Adornos, pinos y templo
  const l = [], farolas = [];
  for (const [k, e] of Object.entries(ESPECIALES)) {
    if (!ADORNOS[e.tipo]) continue;
    const q = sitio(+k), R = q.r - 0.62;
    l.push(...enSitio(ADORNOS[e.tipo](), q.fi, R, q.y, +k > META - 7 ? 0.85 : 1));
    if (e.tipo === "linterna") { const v = P(q.fi, R, q.y + 0.79, new Vector3()); v.add(new Vector3(-Math.sin(q.fi), 0, -Math.cos(q.fi)).multiplyScalar(0.12)); farolas.push(v); }
  }
  // Bosque ilustrado: abajo cerezos y bambú, a media altura pinos, arriba otoño
  const bosque = [], planta = (n, fi, R, y, alto, mas) => { const v = P(fi, R, y, new Vector3()); bosque.push({ n, x: v.x, y: v.y, z: v.z, fi, alto, espejo: r() < 0.5, luz: 0.94 + r() * 0.12, mece: 0.012, ...mas }); }, uno = (l) => l[Math.floor(r() * l.length)];
  const lumbres = []; // de noche se encienden: [sitio, tamaño, color]
  const nubes = [], portales = [], ventanas = [];
  for (const [k, e] of Object.entries(ESPECIALES)) {
    const q = sitio(+k), R = q.r - 0.62, s = +k > META - 7 ? 0.85 : 1;
    if (e.tipo === "melocoton") planta("cerezo", q.fi, R, q.y - 0.04, 1.9 * s);
    if (e.tipo === "pagoda") { for (const [y, w] of PISOS) for (let c = 0; c < 4; c++) ventanas.push(...enSitio([new PlaneGeometry(w * 1.15, 0.13).translate(0, y + 0.14, w * 0.9).rotateY((c * Math.PI) / 2)], q.fi, R, q.y, s)); lumbres.push([P(q.fi, R + 0.5, q.y + 0.6, new Vector3()), 1.8, "#ffa24a"]); }
    if (e.tipo === "laberinto") { portales.push(...enSitio([new CircleGeometry(0.42, 40).translate(0, 0.66, 0)], q.fi, R, q.y)); lumbres.push([P(q.fi, R + 0.3, q.y + 0.66, new Vector3()), 2, "#b06aff"]); }
    if (e.tipo === "espejo") { portales.push(...enSitio([new CircleGeometry(0.42, 40).translate(0, 0.86, 0.02)], q.fi, R, q.y, s)); lumbres.push([P(q.fi, R + 0.3, q.y + 0.86, new Vector3()), 2, "#4fe0c0"]); }
    if (e.tipo === "cofre") lumbres.push([P(q.fi, R + 0.3, q.y + 0.5, new Vector3()), 1.8, "#ffc04a"]);
    if (e.tipo === "nube") nubes.push(P(q.fi, q.r - 0.5, q.y + 0.42, new Vector3()));
  }
  const techo = (s) => { const g = giroDe(s); return (g + TAU <= GFIN ? altoDe(g + TAU) : CIMA.y) - altoDe(g); }; // hueco hasta el sendero de arriba
  for (let i = 0; i < META - 2; i++) if (!ESPECIALES[i] && !ESPECIALES[i + 1] && i % 15 !== 14 && techo(i) > 1.7 && !tallada(i + 0.45)) { const q = sitio(i + 0.45); planta(i < 15 ? "cerezo" : i < 30 ? "pino" : i < 45 ? "arce" : "cerezo", q.fi, q.r - 0.64, q.y - 0.04, 1.15 + r() * 0.3); }
  for (let i = 0; i < 15; i++) { const a = FI0 + 0.75 + r() * (TAU - 1.3), R = 7.3 + MAS + r() * 1.25; planta(uno(["cerezo", "cerezo", "pino"]), a, Math.min(R, orilla(a) - 0.2), -0.06, 1.3 + r() * 1.1, { aparta: true }); }
  for (const [a, R, s] of [[-0.5, 7.5 + MAS, 2.5], [-0.82, 8 + MAS, 2]]) planta("cerezo", FI0 + a, R, -0.06, s, { aparta: true });
  // Pétalos caídos en el prado y en el sendero
  const petalos = []; for (let i = 0; i < (movil ? 50 : 90); i++) { const a = FI0 - 1.1 + r() * 2.6, R = 5.6 + MAS + r() * 2.7, g = a - FI0, camino = R < radioDe(Math.max(0, g)) + ANCHO; if (camino && (g < 0.05 || R < radioDe(g) - ANCHO + 0.1)) continue; const p = P(a, R, camino ? altoDe(g) + 0.012 : 0.05, new Vector3()); petalos.push(pieza(new CircleGeometry(0.045 + r() * 0.03, 6), uno(["#ffb3cb", "#ff94b6", "#ffe0ea"]), [p.x, p.y, p.z], [-Math.PI / 2, 0, r() * 6], [1, 0.65, 1])); }
  pon(juntar(petalos), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false);
  // Prado vivo: matas, flores, piedras y una charca al pie de la cascada
  const z = azar(23), FLOR = ["#fff6e2", "#ffd35e", "#ff9fb4", "#e9566f"];
  for (let i = 0; i < (movil ? 36 : 60); i++) {
    const a = z() * TAU, R = 6.15 + MAS + z() * 2.1, q = z(), s = 0.7 + z() * 0.7;
    if (R > orilla(a) - 0.25) continue;
    if (q < 0.5) l.push(...enSitio([-0.35, 0, 0.38].map((k) => pieza(new ConeGeometry(0.03, 0.24, 4), k ? "#4f9a3c" : "#8cc75a", [k * 0.14, 0.09, 0], [0, 0, -k])), a, R, 0, s));
    else if (q < 0.88) l.push(...enSitio([0, 1, 2].flatMap((k) => { const x = Math.cos(k * 2.1) * 0.13, y = Math.sin(k * 2.1) * 0.13; return [pieza(new SphereGeometry(0.052, 7, 5), FLOR[(i + (k > 1)) % 4], [x, 0.1, y], [0, 0, 0], [1, 0.55, 1]), pieza(new SphereGeometry(0.02, 5, 4), "#e89a1e", [x, 0.128, y])]; }), a, R, 0, s));
    else l.push(...enSitio([pieza(new IcosahedronGeometry(0.17, 0), "#b9ad97", [0, 0.05, 0], [q * 9, i, 0], [1.2, 0.7, 1]), pieza(new IcosahedronGeometry(0.1, 0), "#8f9a94", [0.19, 0.03, 0.06], [i, q, 0])], a, R, 0, s));
  }
  lumbres.push([new Vector3(0, CIMA.y + 1, 0), 5, "#ff8a70"], ...farolas.map((v) => [v, 1.9, "#ff7a3a"]));
  // Arcos de entrada a cada mundo (牌坊), a caballo del sendero entre dos casillas
  const letreros = [];
  MUNDOS.slice(1).forEach((w, i) => {
    const g = giroDe(w.desde - 0.5), fi = FI0 + g, R = radioDe(g), y = altoDe(g) - 0.04;
    l.push(...enSitio([...[-0.78, 0.78].flatMap((z) => [pieza(cil(0.13, 0.16, 0.24, 12), "#cfc3a8", [0, 0.12, z]), pieza(cil(0.07, 0.08, 2.75, 14), LACA, [0, 1.38, z]), pieza(new TorusGeometry(0.085, 0.022, 8, 20), ORO, [0, 2.2, z], [Math.PI / 2, 0, 0])]),
      pieza(new BoxGeometry(0.13, 0.12, 1.96), LACA, [0, 2.3, 0]), pieza(new BoxGeometry(0.14, 0.03, 1.98), ORO, [0, 2.38, 0]), pieza(new BoxGeometry(0.1, 0.46, 1.04), ["#0e3f6b", "#7a1410", "#33246e"][i], [0, 2.63, 0]), pieza(tejado(0.42, 0.3, 2.84, 0.16, 1.16), ["#1f7f9a", "#c8451e", "#e0a02a"][i]), pieza(new CapsuleGeometry(0.045, 1.0, 4, 8), ORO, [0, 3.14, 0], [Math.PI / 2, 0, 0]), pieza(bola(0.08, 12), ORO, [0, 3.2, 0])], fi, R, y));
    for (const k of [-1, 1]) { const c = new PlaneGeometry(0.98, 0.4), u = c.attributes.uv; for (let n = 0; n < 4; n++) u.setY(n, 1 - (i + 1 - u.getY(n)) / 3); letreros.push(...enSitio([c.rotateY((k * Math.PI) / 2).translate(k * 0.056, 2.63, 0)], fi, R, y)); }
    lumbres.push([P(fi, R, y + 2.3, new Vector3()), 2.6, ["#6fd0ff", "#ff7a3a", "#c9a8ff"][i]]);
  });
  pon(juntar(l), mPieza);
  const rotulo = textura(512, 768, (x, w) => { x.textAlign = "center"; x.textBaseline = "middle"; x.font = "700 150px STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif"; MUNDOS.slice(1).forEach((m, i) => { x.fillStyle = "#ffd773"; x.fillText(m.zh, w / 2, (i + 0.54) * 256, w * 0.94); }); });
  pon(mergeGeometries(letreros), new MeshStandardMaterial({ map: rotulo, emissive: "#ffc860", emissiveMap: rotulo, emissiveIntensity: 0.55, transparent: true, depthWrite: false, roughness: 0.4 }), false);
  const estampas = sembrar(mundo, bosque, { movil, azar: azar(77) });
  const mVentana = new MeshStandardMaterial({ color: "#5a2a10", emissive: "#ffb250", emissiveIntensity: 0.9, roughness: 0.5, side: DoubleSide }); pon(mergeGeometries(ventanas), mVentana, false);
  // Portal del laberinto: un remolino de luz dentro de la puerta de luna
  const mPortal = new ShaderMaterial({ side: DoubleSide, uniforms: { t: brisa }, vertexShader: "varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec2 v; uniform float t; void main(){ float r = length(v) * 2., a = atan(v.y, v.x), e = a + 3.2 / (r + .25) - t * .9; float b = .5 + .5 * sin(e * 3.), h = .5 + .5 * sin(e * 7. + r * 9. + t); vec3 c = mix(vec3(.10,.03,.26), vec3(.46,.18,.92), b * (1. - r * .4)); c += vec3(1.,.72,.34) * pow(b, 7.) * (.35 + .65 * h); c += vec3(1.,.93,.78) * exp(-r * r * 14.) * (.9 + .1 * sin(t * 3.)); gl_FragColor = vec4(c * (1. - smoothstep(.85, 1., r) * .6), 1.);\n#include <colorspace_fragment>\n}" });
  if (portales.length) pon(mergeGeometries(portales), mPortal, false);
  // Nubes de las casillas: algodón de verdad, que respira
  const mNube = new MeshStandardMaterial({ color: "#fdfcff", roughness: 1, emissive: "#b9c3ee", emissiveIntensity: 0.22, envMapIntensity: 0.9 }), algodon = nubeSuave();
  const flotan = nubes.map((v, i) => { const o = pon(algodon, mNube); o.position.copy(v); o.userData = { y: v.y, f: i * 1.9 }; o.rotation.y = Math.atan2(v.x, v.z); return o; });
  const mFarol = new MeshStandardMaterial({ color: "#e8263a", emissive: "#ff5a1e", emissiveIntensity: 1.1, roughness: 0.6 });
  pon(mergeGeometries(farolas.map((v) => new SphereGeometry(0.19, 18, 12).scale(1, 0.92, 1).translate(v.x, v.y, v.z))), mFarol, false);

  // Cortina de agua (水帘洞) detrás de la salida
  const agua = textura(128, 512, (x, w, h) => {
    const z = azar(9);
    x.fillStyle = "rgba(190,230,255,.34)"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { const a = z() * w, b = z() * h, g = 120 + z() * 300, k = 0.2 + z() * 0.4, an = 2 + z() * 7; for (const d of [0, -h]) { const s = x.createLinearGradient(0, b + d, 0, b + d + g); s.addColorStop(0, "rgba(255,255,255,0)"); s.addColorStop(0.4, `rgba(255,255,255,${k})`); s.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = s; x.fillRect(a, b + d, an, g); } }
    x.globalCompositeOperation = "destination-in"; const o = x.createLinearGradient(0, 0, w, 0); o.addColorStop(0, "transparent"); o.addColorStop(0.18, "#000"); o.addColorStop(0.82, "#000"); o.addColorStop(1, "transparent"); x.fillStyle = o; x.fillRect(0, 0, w, h);
  }, { repetir: 1 });
  // El agua cae recta desde el saliente más alto de la pared: nunca se mete por dentro de la roca
  const saliente = (a, v) => { let m = 0; for (let k = v; k <= 1.001; k += 0.04) m = Math.max(m, paredDe(a, Math.min(1, k)).r); return m; };
  const caida = (g0) => manto(10, 48, (u, v) => { const g = g0 + (u - 0.5) * 0.2 + 0.0001, a = Math.max(0, g), q = paredDe(a, v); return { p: P(FI0 + g, g0 ? Math.max(saliente(a, v) + 0.1, radioDe(g) - ANCHO + 0.34 - v * 0.2 - v ** 8 * 0.14) : Math.max(saliente(a, v) + 0.12, mezcla(6.1, 5.45, v) + MAS), q.y), c: blanco, u: [u, v] }; });
  // Cascada de lava de las Montañas de Fuego
  const mLava = new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false, uniforms: { brisa }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 v; uniform float brisa; ${GLSL_LAVA} void main(){ float d = abs(v.x * 2. - 1.); vec2 q = vec2(v.x * 5., v.y * 5. + brisa * 1.1); float n = vn(q + vn(q * .7) * 1.2) * .6 + vn(q * vec2(2.6, 1.7) + vec2(0., brisa * 1.6)) * .4, borde = .80 + .16 * vn(vec2(v.y * 7. + brisa * 1.2, step(.5, v.x) * 9.)); float a = 1. - smoothstep(borde - .10, borde, d); vec3 c = lava(clamp(n * .9 + (1. - d) * .36, 0., 1.)); c += vec3(1., .45, .10) * smoothstep(.16, .0, v.y) * .5; gl_FragColor = vec4(c, a * smoothstep(1., .97, v.y)); \n#include <colorspace_fragment>\n}` });
  const SALTOS = [[0, 0], [19, 0], [25, 0], [36.45, 1]]; pon(caida(giroDe(36.45)), mLava, false).renderOrder = 1;
  // Donde cae: ondas que se abren y espuma (o chispas de fuego)
  const charcos = SALTOS.map(([s, f]) => { const g = giroDe(s) + 0.0001, c = P(FI0 + g, (s ? radioDe(g) - ANCHO + 0.36 : 6.12 + MAS), altoDe(g) + 0.035, new Vector3()), d = new CircleGeometry(0.62, 40).rotateX(-Math.PI / 2).rotateY(FI0 + g + Math.PI / 2).translate(c.x, c.y, c.z); d.setAttribute("aF", new Float32BufferAttribute(new Float32Array(d.attributes.position.count).fill(f), 1)); return d; });
  pon(mergeGeometries(charcos), new ShaderMaterial({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { brisa }, vertexShader: "attribute float aF; varying float f; varying vec2 v; void main(){ v = uv * 2. - 1.; f = aF; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 v; varying float f; uniform float brisa; ${GLSL_LAVA} void main(){ float r = length(v * vec2(1., 1.25)), a = atan(v.y, v.x), n = vn(vec2(a * 3., r * 4. - brisa * 1.6)) * .5 + vn(v * 7. + brisa * .5) * .5, on = pow(.5 + .5 * sin(r * 17. - brisa * 5. + n * 2.5), 3.), k = (1. - smoothstep(.45, 1., r)) * (.35 + .75 * n) + on * (1. - smoothstep(.55, 1., r)) * .5; vec3 agua = mix(vec3(.55, .84, .95), vec3(1.), smoothstep(.4, .8, k)); gl_FragColor = vec4(mix(agua, lava(clamp(k * 1.15, 0., 1.)) * 1.1, f), clamp(k * 1.25, 0., .92)); \n#include <colorspace_fragment>\n}` }), false).renderOrder = 1;
  // Cristales: jade en la cueva, amatista en el cielo. Crecen del pie de la pared y laten despacio
  const cristales = [[17, 0.8, "#2fe0c8"], [21, 0.62, "#2fe0c8"], [27, 0.9, "#2fe0c8"], [47, 1, "#8f6bff"], [49, 0.75, "#b08cff"], [54, 0.95, "#8f6bff"], [58, 0.7, "#c79cff"]].flatMap(([s, e, col], n) => { const q = sitio(s), rz = azar(60 + n);
    return enSitio([[0, 1.25, 0.17, 0, 0.1], [-0.22, 0.85, 0.13, 0.34, 0.2], [0.21, 0.95, 0.14, -0.28, 0.24], [-0.36, 0.5, 0.1, 0.62, 0.3], [0.37, 0.46, 0.1, -0.66, 0.26], [0.05, 0.42, 0.09, -0.1, 0.62]].map(([x, h, w, a, b]) => { const j = 0.85 + rz() * 0.3; return pieza(torno([[0, h * j], [w, h * j * 0.76], [w * 1.12, h * 0.3], [w * 0.8, 0], [0, 0]], 6), col, [x, -0.04, b * 0.35], [b, rz() * 2, a]); }), q.fi, q.r - 0.7, q.y, e); });
  const mCristal = new MeshPhysicalMaterial({ vertexColors: true, flatShading: true, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08, envMapIntensity: 1.5, transparent: true, opacity: 0.93 });
  mCristal.onBeforeCompile = (s) => { s.uniforms.brisa = brisa; s.vertexShader = `varying vec3 vC;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vC = position;")}`; s.fragmentShader = `varying vec3 vC; uniform float brisa;\n${s.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n  float bo = pow(1. - abs(dot(normal, normalize(vViewPosition))), 2.); totalEmissiveRadiance += vColor.rgb * (.22 + .16 * sin(brisa * 1.1 + vC.x * .8 + vC.z) + bo * .9) + vec3(1.) * pow(max(0., sin(vC.y * 5. + vC.x * 2. - brisa * 1.5)), 40.) * .5;")}`; };
  pon(juntar(cristales), mCristal);
  const cascada = pon(mergeGeometries([caida(0), caida(giroDe(19)), caida(giroDe(25))]), new MeshStandardMaterial({ map: agua, transparent: true, depthWrite: false, side: DoubleSide, emissive: "#9fd8ff", emissiveMap: agua, emissiveIntensity: 0.5, roughness: 0.3 }), false);
  // Dos velos de agua a distinta velocidad y espuma en los hilos más densos
  cascada.material.onBeforeCompile = (s) => { s.uniforms.brisa = brisa; s.vertexShader = `varying float vAlto;\n${s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\n  vAlto = uv.y;")}`; s.fragmentShader = `uniform float brisa; varying float vAlto;\n${s.fragmentShader.replace("#include <map_fragment>", "vec4 aA = texture2D(map, vMapUv), aB = texture2D(map, vec2(vMapUv.x * .9 + .05, vAlto * .55 + brisa * .78)); float espuma = smoothstep(.35, 1., aA.a * aB.a * 1.6); diffuseColor = vec4(mix(vec3(.66, .86, .98), vec3(1.), espuma), clamp(aA.a * .55 + aB.a * .5 + espuma * .4 + smoothstep(.10, .0, vAlto) * .4, 0., .96) * smoothstep(1., .96, vAlto));")}`; };
  return { brisa, pisadas, pulso, largoDe: (s) => giroDe(s) / (GFIN + REMATE), mVentana, flotan, estampas, lumbres, mapaRoca, cascada: agua, mFarol, mTalla, mallaCascada: cascada };
}
