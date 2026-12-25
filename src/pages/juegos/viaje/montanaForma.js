// v34 · Viaje del Rey Mono · la montaña de los 40 pasos: geometría. Un sendero de piedra sube en espiral por un peñón
// de azurita y malaquita (青绿山水) desde el Monte de Flores hasta el Templo del Oeste. Todo por código.
// Sitio de cada casilla: ángulo `fi`, radio y alto; el eje de la montaña es Y y el sendero gira hacia la derecha de quien mira.
import {
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, IcosahedronGeometry,
  LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, Quaternion, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { azar, oro, textura } from "../tablero/materiales.js";
import { ESPECIALES, META } from "../viajeLogica.js";

export const TAU = Math.PI * 2;
const R0 = 6.2, MENGUA = 2, PASO = 1.38, H0 = 0.14, SUBE = 0.2, FI0 = -Math.PI / 2;
export const ANCHO = 0.7; // medio ancho del sendero
export const CIMA = { r: 2.35, y: H0 + SUBE * 40 + 0.06 };

// s (casilla, con decimales) → ángulo: los pasos miden lo mismo aunque el radio mengüe
const TABLA = [0];
for (let i = 1; i <= 860; i++) TABLA.push(TABLA[i - 1] + (PASO / 20) / (R0 - (MENGUA * TABLA[i - 1]) / TAU));
const giroDe = (s) => { const q = Math.max(0, Math.min(859, s * 20)), i = Math.floor(q); return TABLA[i] + (TABLA[i + 1] - TABLA[i]) * (q - i); };
const pasoDe = (g) => { let a = 0, b = 860; while (b - a > 1) { const m = (a + b) >> 1; if (TABLA[m] <= g) a = m; else b = m; } return (a + (g - TABLA[a]) / (TABLA[a + 1] - TABLA[a] || 1)) / 20; };
const GFIN = giroDe(40);
const radioDe = (g) => R0 - (MENGUA * g) / TAU;
const altoDe = (g) => H0 + SUBE * pasoDe(g);

/** Punto cilíndrico → mundo. */
export const P = (fi, r, y, v = new Vector3()) => v.set(Math.cos(fi) * r, y, -Math.sin(fi) * r);
/** Sitio de una casilla (admite decimales; 40 = la explanada del templo). */
export function sitio(s) {
  if (s >= META) return { fi: FI0 + GFIN + 0.3, r: 1.5, y: CIMA.y };
  const g = giroDe(s);
  if (s > 39) { // el último paso sube a la explanada
    const a = giroDe(39), k = s - 39;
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
/** Relieve del peñón (0–1): contrafuertes anchos con aristas y repisas. Con caras planas parece roca tallada, como los pinos. */
function roca(fi, y) {
  const t = fi / TAU, a = ruido(t * 15 + y * 0.1, y * 0.3, 15), b = ruido(t * 34, y * 1.1 + 7, 34), c = ruido(t * 9, y * 0.55 + 20, 9), repisa = (y * 1.05 + a * 1.3) % 1;
  return Math.min(1.1, (1 - Math.abs(a * 2 - 1)) ** 1.2 * 0.5 + b * 0.24 + c * 0.32 + repisa * 0.16);
}
const TONOS = { ocre: new Color("#c08a4c"), malaquita: new Color("#3c9c78"), azurita: new Color("#1f63ad"), hondo: new Color("#123f78"), hierba: new Color("#79b252"), prado: new Color("#5aa04a"), losa: new Color("#ecd9aa") };
const c1 = new Color();
function tonoRoca(v, q) {
  if (v < 0.42) c1.lerpColors(TONOS.ocre, TONOS.malaquita, suave(v / 0.42)); else c1.lerpColors(TONOS.malaquita, TONOS.azurita, suave((v - 0.42) / 0.5 > 1 ? 1 : (v - 0.42) / 0.5));
  return c1.lerp(TONOS.hondo, Math.max(0, 0.62 - q) * 0.75).multiplyScalar(0.84 + q * 0.62);
}

/** Malla de (n+1)×(m+1) puntos: fn(i/n, j/m) → { p, c, uv? } */
function manto(n, m, fn) {
  const pos = [], col = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    const { p, c, u = [0, 0] } = fn(i / n, j / m);
    pos.push(p.x, p.y, p.z); col.push(c.r, c.g, c.b); uv.push(...u);
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new BufferGeometry();
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("color", new Float32BufferAttribute(col, 3)); g.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

function paredDe(g, v) {
  const a = [radioDe(g) - ANCHO, altoDe(g)], arriba = g + TAU <= GFIN ? [radioDe(g + TAU) + ANCHO, altoDe(g + TAU)] : [CIMA.r - 0.08, CIMA.y - 0.09];
  const y = mezcla(a[1], arriba[1], v), r = mezcla(a[0], arriba[0], v ** 1.35), q = roca(FI0 + g, y);
  return { r: r + (q - 0.55) * (q > 0.55 ? 0.95 : 1.8) * Math.sin(Math.PI * Math.min(1, v * 1.04)) ** 0.7, y, q };
}
/** Radio de la pared a la altura `sobre` por encima de la casilla s. */
export function pared(s, sobre) {
  const g = giroDe(Math.min(s, 39.5)), alto = (g + TAU <= GFIN ? altoDe(g + TAU) : CIMA.y) - altoDe(g);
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
const ORO = "#f0bb4a", LACA = "#b4142c", TEJA = "#e09a22", JADE = "#2f8f62", HUESO = "#f3e6c8", TRONCO = "#6b4128";

/** Lo que acompaña a cada casilla especial: detrás de ella, contra la pared. +z mira hacia fuera. */
const ADORNOS = {
  pagoda: () => [0, 1, 2].flatMap((i) => { const k = 1 - i * 0.22, y = i * 0.32; return [pieza(new CylinderGeometry(0.2 * k, 0.22 * k, 0.24, 6), LACA, [0, y + 0.12, 0]), pieza(tejado(0.36 * k, 0.16, y + 0.24, 0.08), i % 2 ? TEJA : JADE)]; }).concat(pieza(new ConeGeometry(0.035, 0.24, 8), ORO, [0, 1.12, 0])),
  linterna: () => [pieza(cil(0.03, 0.04, 1.1, 8), TRONCO, [-0.28, 0.55, 0]), pieza(cil(0.022, 0.022, 0.5, 6), TRONCO, [-0.08, 1.06, 0], [0, 0, Math.PI / 2]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.97, 0]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.61, 0]), pieza(new ConeGeometry(0.03, 0.2, 8), LACA, [0.12, 0.49, 0])],
  pozo: () => [pieza(torno([[0.2, 0], [0.3, 0], [0.32, 0.26], [0.24, 0.3], [0.2, 0.26], [0.2, 0]]), "#a99a86"), pieza(cil(0.2, 0.2, 0.02), "#0c2338", [0, 0.16, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [-0.25, 0.42, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [0.25, 0.42, 0]), pieza(tejado(0.4, 0.2, 0.74, 0.08, 0.28), LACA)],
  melocoton: () => [pieza(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0, 0), new Vector3(0.06, 0.3, 0), new Vector3(-0.04, 0.6, 0.02)]), 10, 0.055, 7), TRONCO), ...[[0, 0.82, 0, 0.3], [-0.27, 0.68, 0.04, 0.22], [0.26, 0.7, 0.05, 0.23], [0.05, 0.68, 0.2, 0.2]].map(([x, y, z, r], i) => pieza(new IcosahedronGeometry(r, 1), i % 2 ? "#f6a4b8" : "#f9bccb", [x, y, z])), ...[[-0.2, 0.55, 0.2], [0.18, 0.6, 0.28], [0.02, 0.86, 0.3]].map((p) => pieza(bola(0.075, 10), "#ffcf6a", p))],
  puente: () => [pieza(new TorusGeometry(0.42, 0.055, 8, 28, Math.PI), LACA, [0, 0.42, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [-0.42, 0.22, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [0.42, 0.22, 0]), pieza(tejado(0.6, 0.16, 0.9, 0.12, 0.2), JADE), pieza(bola(0.06, 10), ORO, [0, 1.08, 0]), pieza(new CapsuleGeometry(0.03, 0.8, 4, 8), ORO, [0, 0.62, 0], [0, 0, Math.PI / 2])],
  nube: () => [[0, 0.3, 0, 0.2], [-0.24, 0.24, 0, 0.15], [0.25, 0.25, 0, 0.16], [0.1, 0.42, -0.04, 0.15], [-0.42, 0.18, 0, 0.09], [0.44, 0.19, 0, 0.1]].map(([x, y, z, r], i) => pieza(bola(r, 16), i % 3 ? "#fff4d8" : "#ffe3a0", [x, y, z], [0, 0, 0], [1, 0.82, 0.8])),
  laberinto: () => [pieza(new TorusGeometry(0.4, 0.09, 6, 9, Math.PI), "#8b7a66", [0, 0.34, 0]), pieza(cil(0.09, 0.12, 0.4, 6), "#8b7a66", [-0.4, 0.17, 0]), pieza(cil(0.09, 0.12, 0.4, 6), "#8b7a66", [0.4, 0.17, 0]), pieza(new CircleGeometry(0.37, 20), "#0d0a18", [0, 0.36, -0.02]), ...[0.3, 0.21, 0.12].map((r) => pieza(new TorusGeometry(r, 0.018, 6, 26, 5.2), "#e9b84c", [0, 0.36, 0.01], [0, 0, r * 14]))],
  viento: () => [[0.3, 0.5, 0.02, 1], [0.21, 0.92, -0.06, -1], [0.16, 0.24, 0.1, 1]].map(([r, y, z, s], i) => pieza(new TubeGeometry(new CatmullRomCurve3(Array.from({ length: 22 }, (_, k) => { const q = k / 21, a = q * 7.2, R = r * (1 - q * 0.82); return q < 0.02 ? new Vector3(-s * 0.5, y - r * 0.98, z) : new Vector3(s * Math.sin(a) * R, y - Math.cos(a) * R, z); })), 60, 0.045 - i * 0.006, 8), ["#f4fbff", "#a9d0ee", "#ffe2a0"][i])),
};
function pino(s) { return [pieza(cil(0.03, 0.05, 0.7, 6), TRONCO, [0, 0.3 * s, 0], [0, 0, 0.1], s), ...[[0, 0.42, 0.34], [0.07, 0.6, 0.27], [0, 0.78, 0.18]].map(([x, y, r], i) => pieza(new IcosahedronGeometry(r, 1), ["#1f6b4c", "#2a7d56", "#378f60"][i], [x * s, y * s, 0], [0, i, 0], [s, s * 0.34, s]))]; }

/** Templo del Oeste sobre la explanada, mirando a la llegada. */
function templo() {
  const l = [pieza(new CylinderGeometry(1.02, 1.1, 0.16, 8), HUESO, [0, 0.08, 0]), pieza(new CylinderGeometry(0.9, 0.96, 0.12, 8), "#dcc698", [0, 0.22, 0])];
  [[0.62, 0.5, 0.28, 0.98, 0.34], [0.44, 0.4, 0.98, 0.7, 0.3], [0.28, 0.32, 1.56, 0.46, 0.34]].forEach(([a, h, y, t, th]) => {
    l.push(pieza(new CylinderGeometry(a * 0.86, a * 0.86, h, 4, 1), "#a3122a", [0, y + h / 2, 0], [0, Math.PI / 4, 0], [1.25, 1, 1.25]), pieza(tejado(t, th, y + h, 0.16), TEJA), pieza(tejado(t * 1.02, th * 0.2, y + h - 0.035, 0.16), JADE));
    for (const [x, z] of [[-1, 1], [1, 1], [-1, -1], [1, -1]]) l.push(pieza(cil(0.04, 0.045, h, 8), "#d8283f", [x * a * 0.98, y + h / 2, z * a * 0.98]));
  });
  l.push(pieza(cil(0.17, 0.17, 0.4, 20), "#ffd977", [0, 0.48, 0.63], [0, 0, 0], [1, 1, 0.2]), pieza(bola(0.11), ORO, [0, 2.36, 0]), pieza(new ConeGeometry(0.05, 0.36, 10), ORO, [0, 2.6, 0]));
  return l;
}

/** Atlas con la cara de las 40 losas. */
function carasLosas(px) {
  const C = 7, F = 6, KAI = "STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif";
  const TONO = { salida: "#2f8f52", nube: "#2b62a8", puente: "#1f7d6a", pagoda: "#2f7f4a", linterna: "#c8202f", pozo: "#4a4f5c", laberinto: "#8a5a1e", viento: "#4b3f86", melocoton: "#e0668a" };
  return { C, F, mapa: textura(C * px, F * px, (x) => {
    for (let n = 0; n < META; n++) {
      const cx = ((n % C) + 0.5) * px, cy = (Math.floor(n / C) + 0.5) * px, e = ESPECIALES[n], r = px / 2;
      x.save(); x.beginPath(); x.rect(cx - r, cy - r, px, px); x.clip();
      x.fillStyle = e ? "#f2c14e" : "#c99a45"; x.fillRect(cx - r, cy - r, px, px);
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
export function levantar(mundo, { movil }) {
  const r = azar(11), vc = { vertexColors: true, side: DoubleSide };
  // Trazos de pincel seco (皴法) sobre la roca, con alguna veta de oro
  const trazos = textura(1024, 1024, (x, w, h) => {
    x.fillStyle = "#e9e9e9"; x.fillRect(0, 0, w, h); x.lineCap = "round";
    const z = azar(17), repite = (f) => { for (const a of [-w, 0, w]) for (const b of [-h, 0, h]) { x.save(); x.translate(a, b); f(); x.restore(); } };
    for (let i = 0; i < 90; i++) { // aguadas de pigmento
      const a = z() * w, b = z() * h, R = 50 + z() * 130, claro = z() > 0.5, k = 0.1 + z() * 0.14, e = 0.35 + z() * 0.4;
      repite(() => { if (a < -R || a > w + R) return; x.translate(a, b); x.scale(1, e); const g = x.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, claro ? `rgba(255,255,240,${k * 1.6})` : `rgba(12,40,70,${k})`); g.addColorStop(1, "rgba(128,128,128,0)"); x.fillStyle = g; x.fillRect(-R, -R, R * 2, R * 2); });
    }
    for (let i = 0; i < 70; i++) { // vetas de estrato, casi horizontales; algunas de oro, como en 金碧山水
      const a = z() * w, b = z() * h, l = 60 + z() * 190, d = (z() - 0.5) * 26, dorada = z() < 0.22;
      x.strokeStyle = dorada ? "rgba(255,206,110,.75)" : z() < 0.5 ? "rgba(255,255,255,.28)" : "rgba(10,34,60,.17)"; x.lineWidth = dorada ? 2.2 : 2 + z() * 4;
      repite(() => { x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + l * 0.5, b + d, a + l, b + d * 0.3); x.stroke(); });
    }
  }, { repetir: 1 });
  const mPrado = new MeshStandardMaterial({ ...vc, roughness: 0.95, envMapIntensity: 0.4 });
  const mRoca = new MeshStandardMaterial({ ...vc, map: trazos, flatShading: true, roughness: 0.82, envMapIntensity: 0.55 }), mPieza = new MeshStandardMaterial({ ...vc, roughness: 0.55, envMapIntensity: 0.7 });
  const pon = (g, m, sombra = true) => { const o = new Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; mundo.add(o); return o; };
  const n = movil ? 230 : 320, blanco = new Color("#fff");
  // Pared entre vuelta y vuelta, falda hasta el prado
  const irregular = (i, j, k) => azarFijo(i * 1.7 + k, j * 2.3) - 0.5; // vértices movidos: facetas desiguales
  const nr = 250, tiembla = (u, v, n1, m1) => { const i = Math.round(u * n1), j = Math.round(v * m1); return i % n1 && j % m1 ? [u + (irregular(i, j, 0) * 0.8) / n1, v + (irregular(i, j, 5) * 0.7) / m1] : [u, v]; };
  pon(manto(nr, 11, (u0, v0) => { const [u, v] = tiembla(u0, v0, nr, 11), g = u * GFIN, q = paredDe(g, v); return { p: P(FI0 + g, q.r, q.y), c: tonoRoca(v, q.q).clone(), u: [(g / TAU) * 9, q.y * 0.24] }; }), mRoca);
  pon(manto(72, 7, (u0, v0) => {
    const [u, v] = tiembla(u0, v0, 72, 7), g = u * TAU, y1 = altoDe(g), y = mezcla(-0.1, y1 - 0.02, v), q = roca(FI0 + g, y), k = Math.sin(Math.PI * v) ** 0.7 * Math.min(1, y1 * 0.7);
    return { p: P(FI0 + g, radioDe(g) + ANCHO + (y1 - y) * 0.135 + (q - 0.55) * 0.7 * k, y), c: tonoRoca(mezcla(1, v, Math.min(1, y1 / 1.5)) * 0.95, q).clone(), u: [(g / TAU) * 9, y * 0.24] };
  }), mRoca);
  // Sendero: losas de piedra con hierba en los bordes
  const piedra = textura(256, 256, (x, w, h) => {
    x.fillStyle = "#fff"; x.fillRect(0, 0, w, h);
    const z = azar(4);
    for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(120,80,40,${z() * 0.09})`; x.fillRect(z() * w, z() * h, 2 + z() * 9, 1 + z() * 3); }
    x.strokeStyle = "rgba(96,62,26,.5)"; x.lineWidth = 5; for (const y of [0, 86, 170, 256]) { x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); }
    x.lineWidth = 3; for (const [a, b, c] of [[90, 0, 86], [170, 86, 170], [60, 170, 256]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(a, c); x.stroke(); }
  }, { repetir: 1 });
  pon(manto(n, 6, (u, v) => {
    const g = u * (GFIN + 0.02), k = Math.abs(v * 2 - 1), h = ruido((g / TAU) * 90, v * 3, 9999) * 0.2;
    return { p: P(FI0 + g, radioDe(g) + ANCHO - v * ANCHO * 2, altoDe(g) - k ** 4 * 0.03), c: c1.lerpColors(TONOS.losa, TONOS.hierba, Math.max(0, Math.min(1, (k - 0.72 + h) * 5))).clone(), u: [v * 1, pasoDe(g) * 1.02] };
  }), new MeshStandardMaterial({ ...vc, map: piedra, roughness: 0.9, envMapIntensity: 0.4 }), false);
  // Filete de oro en el borde, como el trazo de 金碧山水
  const borde = [];
  for (let i = 0; i <= 150; i++) { const g = (i / 150) * GFIN; borde.push(P(FI0 + g, radioDe(g) + ANCHO, altoDe(g) - 0.02, new Vector3())); }
  const mOro = oro({ roughness: 0.34 });
  pon(new TubeGeometry(new CatmullRomCurve3(borde), n * 2, 0.045, 6), mOro);
  // Prado de abajo y su roca, flotando sobre las nubes
  const orilla = (a) => 8.3 + ruido((a / TAU) * 14, 3, 14) * 1.3;
  pon(manto(90, 6, (u, v) => { const a = u * TAU, q = ruido((a / TAU) * 40, v * 9, 40); return { p: P(a, orilla(a) * (0.45 + 0.55 * v), -0.05 + q * 0.09 - v ** 6 * 0.2), c: c1.lerpColors(TONOS.hierba, TONOS.prado, q).clone() }; }), mPrado, false);
  pon(manto(90, 8, (u, v) => { const a = u * TAU, q = roca(a, v * 4 + 30), R = orilla(a) * (1 - v ** 0.8 * 0.72) + (q - 0.5) * 1.1 * Math.sin(Math.PI * v); return { p: P(a, R, -0.2 - v * 4.4), c: tonoRoca(0.75 - v * 0.7, q).clone(), u: [(a / TAU) * 12, v] }; }), mRoca, false);
  // Explanada
  pon(new CylinderGeometry(CIMA.r, CIMA.r + 0.06, 0.12, 56), new MeshStandardMaterial({ color: "#efdcae", roughness: 0.75 })).position.y = CIMA.y - 0.06;
  const aro = pon(new TorusGeometry(CIMA.r, 0.05, 8, 80), mOro); aro.rotation.x = Math.PI / 2; aro.position.y = CIMA.y;

  // Losas numeradas
  const { C, F, mapa } = carasLosas(movil ? 192 : 256), caras = [], cantos = [];
  for (let i = 0; i < META; i++) {
    const q = sitio(i), radio = ESPECIALES[i] ? 0.54 : 0.47, g = new CircleGeometry(radio, 36), uv = g.attributes.uv, m = new Matrix4();
    for (let k = 0; k < uv.count; k++) uv.setXY(k, ((i % C) + 0.03 + uv.getX(k) * 0.94) / C, 1 - (Math.floor(i / C) + 1 - 0.03 - uv.getY(k) * 0.94) / F);
    m.compose(P(q.fi, q.r, q.y + 0.106), new Quaternion().setFromEuler(new Euler(0, q.fi + Math.PI / 2, 0)), new Vector3(1, 1, 1)).multiply(new Matrix4().makeRotationX(-Math.PI / 2));
    caras.push(g.applyMatrix4(m));
    cantos.push(new CylinderGeometry(radio, radio + 0.03, 0.12, 36).translate(...P(q.fi, q.r, q.y + 0.045).toArray()));
  }
  pon(mergeGeometries(caras), new MeshStandardMaterial({ map: mapa, roughness: 0.5, envMapIntensity: 0.5 }), false);
  pon(mergeGeometries(cantos), mOro);

  // Adornos, pinos y templo
  const l = [], farolas = [];
  for (const [k, e] of Object.entries(ESPECIALES)) {
    if (!ADORNOS[e.tipo]) continue;
    const q = sitio(+k), R = q.r - 0.62;
    l.push(...enSitio(ADORNOS[e.tipo](), q.fi, R, q.y, +k > 35 ? 0.62 : 1)); // bajo la explanada no hay sitio para más
    if (e.tipo === "linterna") { const v = P(q.fi, R, q.y + 0.79, new Vector3()); v.add(new Vector3(-Math.sin(q.fi), 0, -Math.cos(q.fi)).multiplyScalar(0.12)); farolas.push(v); }
  }
  for (let i = 0; i < 40; i++) if (!ESPECIALES[i] && i % 2 && i < 38) { const q = sitio(i + 0.45), s = 0.75 + r() * 0.5; l.push(...enSitio(pino(s), q.fi, pared(i + 0.45, 0.2) + 0.12, q.y)); }
  for (let i = 0; i < 34; i++) { // bosquecillo del prado
    const a = FI0 + 0.95 + r() * (TAU - 1.45), R = 7.6 + r() * 1.1, s = 0.6 + r() * 0.8;
    if (r() < 0.35) l.push(...enSitio(ADORNOS.melocoton(), a, R, 0, s)); else l.push(...enSitio(pino(s * 1.1), a, R, 0));
  }
  for (const a of [-0.42]) l.push(...enSitio(ADORNOS.melocoton(), FI0 + a, 7.7, 0, 1.35));
  // Prado vivo: matas, flores, piedras y una charca al pie de la cascada
  const z = azar(23), FLOR = ["#fff6e2", "#ffd35e", "#ff9fb4", "#e9566f"];
  for (let i = 0; i < (movil ? 90 : 130); i++) {
    const a = z() * TAU, R = 6.15 + z() * 2.1, q = z(), s = 0.7 + z() * 0.7;
    if (R > orilla(a) - 0.25) continue;
    if (q < 0.5) l.push(...enSitio([-0.35, 0, 0.38].map((k) => pieza(new ConeGeometry(0.03, 0.24, 4), k ? "#4f9a3c" : "#8cc75a", [k * 0.14, 0.09, 0], [0, 0, -k])), a, R, 0, s));
    else if (q < 0.88) l.push(...enSitio([0, 1, 2].flatMap((k) => { const x = Math.cos(k * 2.1) * 0.13, y = Math.sin(k * 2.1) * 0.13; return [pieza(new SphereGeometry(0.052, 7, 5), FLOR[(i + (k > 1)) % 4], [x, 0.1, y], [0, 0, 0], [1, 0.55, 1]), pieza(new SphereGeometry(0.02, 5, 4), "#e89a1e", [x, 0.128, y])]; }), a, R, 0, s));
    else l.push(...enSitio([pieza(new IcosahedronGeometry(0.17, 0), "#b9ad97", [0, 0.05, 0], [q * 9, i, 0], [1.2, 0.7, 1]), pieza(new IcosahedronGeometry(0.1, 0), "#8f9a94", [0.19, 0.03, 0.06], [i, q, 0])], a, R, 0, s));
  }
  const T = sitio(META); l.push(...enSitio(templo(), T.fi, -0.55, CIMA.y));
  pon(juntar(l), mPieza);
  const mFarol = new MeshStandardMaterial({ color: "#e8263a", emissive: "#ff5a1e", emissiveIntensity: 1.1, roughness: 0.6 });
  pon(mergeGeometries(farolas.map((v) => new SphereGeometry(0.19, 18, 12).scale(1, 0.92, 1).translate(v.x, v.y, v.z))), mFarol, false);

  // Cortina de agua (水帘洞) detrás de la salida
  const agua = textura(128, 512, (x, w, h) => {
    const z = azar(9);
    x.fillStyle = "rgba(190,230,255,.34)"; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) { const a = z() * w, b = z() * h, g = 120 + z() * 300, k = 0.2 + z() * 0.4, an = 2 + z() * 7; for (const d of [0, -h]) { const s = x.createLinearGradient(0, b + d, 0, b + d + g); s.addColorStop(0, "rgba(255,255,255,0)"); s.addColorStop(0.4, `rgba(255,255,255,${k})`); s.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = s; x.fillRect(a, b + d, an, g); } }
    x.globalCompositeOperation = "destination-in"; const o = x.createLinearGradient(0, 0, w, 0); o.addColorStop(0, "transparent"); o.addColorStop(0.18, "#000"); o.addColorStop(0.82, "#000"); o.addColorStop(1, "transparent"); x.fillStyle = o; x.fillRect(0, 0, w, h);
  }, { repetir: 1 });
  const cascada = pon(manto(6, 16, (u, v) => { const g = (u - 0.5) * 0.2 + 0.0001, a = Math.max(0, g), q = paredDe(a, v); return { p: P(FI0 + g, Math.max(q.r + 0.16, mezcla(5.75, 5, v)), q.y), c: blanco, u: [u, v] }; }), new MeshStandardMaterial({ map: agua, transparent: true, depthWrite: false, side: DoubleSide, emissive: "#9fd8ff", emissiveMap: agua, emissiveIntensity: 0.5, roughness: 0.3 }), false);
  return { cascada: agua, mFarol, mallaCascada: cascada };
}
