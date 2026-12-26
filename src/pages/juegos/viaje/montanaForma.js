// v34 · Viaje del Rey Mono · la montaña de los 40 pasos: geometría. Un sendero de piedra sube en espiral por un peñón
// de roca pintada desde el Monte de Flores hasta el Templo del Oeste. Los árboles y los templos son ilustraciones (estampas.js).
// Sitio de cada casilla: ángulo `fi`, radio y alto; el eje de la montaña es Y y el sendero gira hacia la derecha de quien mira.
import {
  BufferGeometry, CapsuleGeometry, CatmullRomCurve3, CircleGeometry, Color, ConeGeometry, CylinderGeometry, DoubleSide, Euler, Float32BufferAttribute, IcosahedronGeometry,
  LatheGeometry, Matrix4, Mesh, MeshStandardMaterial, MirroredRepeatWrapping, Quaternion, RepeatWrapping, SphereGeometry, SRGBColorSpace, TextureLoader, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { azar, oro, textura } from "../tablero/materiales.js";
import { plantar } from "./estampas.js";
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
/** Relieve del peñón (0–1): columnas verticales con grietas, como los picos de Zhangjiajie. */
function roca(fi, y) {
  const t = fi / TAU, a = ruido(t * 15 + y * 0.05, y * 0.12, 15), b = ruido(t * 41, y * 0.35 + 7, 41), c = ruido(t * 9, y * 0.5 + 20, 9), d = ruido(t * 110, y * 0.8 + 3, 110);
  return Math.min(1.1, (1 - Math.abs(a * 2 - 1)) ** 0.9 * 0.42 + b * 0.32 + c * 0.24 + d * 0.12);
}
const TONOS = { musgo: new Color("#86b452"), hierba: new Color("#9ccb62"), prado: new Color("#5e9f48"), losa: new Color("#f3e2b6") };
const c1 = new Color();
/** Sombra en las grietas y musgo en lo alto y al pie: multiplica a la textura. */
function tonoRoca(v, q) {
  const s = 0.5 + 0.62 * suave(Math.min(1, Math.max(0, (q - 0.12) / 0.6))), musgo = Math.max(0, 1 - Math.abs(v - 1) * 9) * 0.75 + Math.max(0, 1 - v * 7) * 0.6;
  return c1.setRGB(s, s, s * 0.98).lerp(TONOS.musgo, Math.min(0.75, musgo));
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

// Inscripciones talladas en el acantilado (摩崖石刻): casilla, medio ancho en pasos, texto. La roca se alisa debajo.
const TALLAS = [[5.6, 1.35, "花果山"], [13.6, 1.75, "平步青云"], [22.4, 1.75, "天道酬勤"]], TY = [1.72, 2.72];
const tallada = (s, m = 0) => TALLAS.some(([c, a]) => Math.abs(s - c) < a + m);
function liso(s, sobre) { let k = 0; for (const [c, a] of TALLAS) k = Math.max(k, suave(Math.min(1, Math.max(0, (a + 0.45 - Math.abs(s - c)) / 0.4)))); return k * suave(Math.min(1, Math.max(0, (sobre - TY[0] + 0.4) / 0.35))) * suave(Math.min(1, Math.max(0, (TY[1] + 0.4 - sobre) / 0.35))); }

function paredDe(g, v) {
  const a = [radioDe(g) - ANCHO, altoDe(g)], arriba = g + TAU <= GFIN ? [radioDe(g + TAU) + ANCHO, altoDe(g + TAU)] : [CIMA.r - 0.08, CIMA.y - 0.09];
  const y = mezcla(a[1], arriba[1], v), r = mezcla(a[0], arriba[0], v ** 1.35), q = mezcla(roca(FI0 + g, y), 0.6, liso(pasoDe(g), y - a[1]) * 0.93);
  return { r: r + (q - 0.55) * (q > 0.55 ? 0.35 : 1.7) * Math.sin(Math.PI * Math.min(1, v * 1.04)) ** 0.7, y, q };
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
  linterna: () => [pieza(cil(0.03, 0.04, 1.1, 8), TRONCO, [-0.28, 0.55, 0]), pieza(cil(0.022, 0.022, 0.5, 6), TRONCO, [-0.08, 1.06, 0], [0, 0, Math.PI / 2]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.97, 0]), pieza(cil(0.1, 0.1, 0.04), ORO, [0.12, 0.61, 0]), pieza(new ConeGeometry(0.03, 0.2, 8), LACA, [0.12, 0.49, 0])],
  pozo: () => [pieza(torno([[0.2, 0], [0.3, 0], [0.32, 0.26], [0.24, 0.3], [0.2, 0.26], [0.2, 0]]), "#a99a86"), pieza(cil(0.2, 0.2, 0.02), "#0c2338", [0, 0.16, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [-0.25, 0.42, 0]), pieza(cil(0.025, 0.025, 0.7, 6), TRONCO, [0.25, 0.42, 0]), pieza(tejado(0.4, 0.2, 0.74, 0.08, 0.28), LACA)],
  puente: () => [pieza(new TorusGeometry(0.42, 0.055, 8, 28, Math.PI), LACA, [0, 0.42, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [-0.42, 0.22, 0]), pieza(cil(0.055, 0.07, 0.44), LACA, [0.42, 0.22, 0]), pieza(tejado(0.6, 0.16, 0.9, 0.12, 0.2), JADE), pieza(bola(0.06, 10), ORO, [0, 1.08, 0]), pieza(new CapsuleGeometry(0.03, 0.8, 4, 8), ORO, [0, 0.62, 0], [0, 0, Math.PI / 2])],
};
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
export function levantar(mundo, { movil, base = "./", alCargar }) {
  const r = azar(11), vc = { vertexColors: true, side: DoubleSide };
  const mapaRoca = new TextureLoader().load(`${base}juegos/viaje/roca.webp`, alCargar); mapaRoca.colorSpace = SRGBColorSpace; mapaRoca.wrapS = RepeatWrapping; mapaRoca.wrapT = MirroredRepeatWrapping; mapaRoca.anisotropy = 8;
  const pasto = textura(512, 512, (x, w, h) => { // hierba a pinceladas
    x.fillStyle = "#e2e2d6"; x.fillRect(0, 0, w, h); const z = azar(31); x.lineCap = "round";
    for (let i = 0; i < 5200; i++) { const a = z() * w, b = z() * h, l = 7 + z() * 15, q = z(); x.strokeStyle = q < 0.4 ? `rgba(70,110,40,${0.1 + z() * 0.2})` : q < 0.8 ? `rgba(255,255,205,${0.12 + z() * 0.25})` : `rgba(150,190,90,${0.2 + z() * 0.2})`; x.lineWidth = 1.2 + z() * 2.2; x.beginPath(); x.moveTo(a, b); x.quadraticCurveTo(a + (z() - 0.5) * 7, b - l * 0.6, a + (z() - 0.5) * 14, b - l); x.stroke(); }
  }, { repetir: 1 });
  const mPrado = new MeshStandardMaterial({ ...vc, map: pasto, roughness: 0.95, envMapIntensity: 0.4 });
  const mRoca = new MeshStandardMaterial({ ...vc, map: mapaRoca, roughness: 0.92, envMapIntensity: 0.7 }), mPieza = new MeshStandardMaterial({ ...vc, roughness: 0.55, envMapIntensity: 0.7 });
  const pon = (g, m, sombra = true) => { const o = new Mesh(g, m); o.castShadow = sombra; o.receiveShadow = true; mundo.add(o); return o; };
  const n = movil ? 230 : 320, blanco = new Color("#fff");
  // Pared entre vuelta y vuelta, falda hasta el prado
  const nr = movil ? 380 : 560;
  pon(manto(nr, 16, (u, v) => { const g = u * GFIN, q = paredDe(g, v); return { p: P(FI0 + g, q.r, q.y), c: tonoRoca(v, q.q).clone(), u: [(g / TAU) * 4, q.y * 0.27] }; }), mRoca);
  pon(manto(nr >> 1, 10, (u, v) => {
    const g = u * TAU, y1 = altoDe(g), y = mezcla(-0.1, y1 - 0.02, v), q = roca(FI0 + g, y), k = Math.sin(Math.PI * v) ** 0.7 * Math.min(1, y1 * 0.7);
    return { p: P(FI0 + g, radioDe(g) + ANCHO + (y1 - y) * 0.135 + (q - 0.55) * 0.6 * k, y), c: tonoRoca(y1 < 1.2 ? 0.5 : v, q).clone(), u: [(g / TAU) * 4, y * 0.27] };
  }), mRoca);
  // Inscripciones: hundidas en la piedra, pintadas de bermellón y perfiladas de oro
  const letras = textura(1024, 1024, (x, w) => {
    const z = azar(17), f = w / 4; x.textAlign = "center"; x.textBaseline = "middle"; x.lineJoin = "round"; x.font = `700 ${f * 0.8}px STKaiti, KaiTi, 'Kaiti SC', 'Noto Serif SC', serif`;
    TALLAS.forEach(([, , t], i) => [...t].forEach((c, k) => { const a = ((k + 0.5) / t.length) * w, b = (i + 0.53) * f; x.save(); x.translate(a, b); x.scale(t.length === 4 ? 1.1 : 1.25, 1); x.lineWidth = 20; x.strokeStyle = "rgba(38,18,8,.6)"; x.strokeText(c, -3, -5); x.lineWidth = 11; x.strokeStyle = "#ffd77a"; x.strokeText(c, 0, 0); x.fillStyle = "#c0172b"; x.fillText(c, 0, 0); x.restore(); }));
    x.globalCompositeOperation = "destination-out"; for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(0,0,0,${z() * 0.5})`; x.fillRect(z() * w, z() * w, 1 + z() * 4, 2 + z() * 14); } // desgaste
  });
  const mTalla = new MeshStandardMaterial({ map: letras, emissive: "#ffb060", emissiveMap: letras, emissiveIntensity: 0.1, transparent: true, depthWrite: false, roughness: 0.6, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  TALLAS.forEach(([s, a], i) => pon(manto(40, 10, (u, v) => { const p = s - a + u * a * 2, q = sitio(p), sobre = mezcla(TY[0], TY[1], v); return { p: P(q.fi, pared(p, sobre) + 0.05, q.y + sobre), c: blanco, u: [u, 1 - (i + 1 - v) / 4] }; }), mTalla, false));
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
  // Barandilla lacada con remates de oro
  const postes = [], riel = [[], []];
  const FINB = giroDe(38.7);
  for (let g = 0.12; g < FINB; g += 0.98 / radioDe(g)) { const a = P(FI0 + g, radioDe(g) + ANCHO - 0.03, altoDe(g), new Vector3()).toArray(); postes.push(pieza(cil(0.04, 0.045, 0.36, 8), "#c21f36", [a[0], a[1] + 0.18, a[2]]), pieza(bola(0.062, 10), ORO, [a[0], a[1] + 0.4, a[2]])); }
  for (let i = 0; i <= 200; i++) { const g = 0.12 + (i / 200) * (FINB - 0.12); [0.3, 0.15].forEach((h, k) => riel[k].push(P(FI0 + g, radioDe(g) + ANCHO - 0.03, altoDe(g) + h, new Vector3()))); }
  riel.forEach((l, k) => postes.push(pieza(new TubeGeometry(new CatmullRomCurve3(l), n * 2, k ? 0.016 : 0.026, 5), k ? "#a3172c" : "#d42a42")));
  pon(juntar(postes), mPieza);
  // Prado de abajo y su roca, flotando sobre las nubes
  const orilla = (a) => 8.3 + ruido((a / TAU) * 14, 3, 14) * 1.3;
  pon(manto(90, 6, (u, v) => { const a = u * TAU, q = ruido((a / TAU) * 40, v * 9, 40); return { p: P(a, orilla(a) * (0.45 + 0.55 * v), -0.05 + q * 0.09 - v ** 6 * 0.2), c: c1.lerpColors(TONOS.hierba, TONOS.prado, q).clone(), u: [Math.cos(a) * orilla(a) * (0.45 + 0.55 * v) * 0.3, Math.sin(a) * orilla(a) * (0.45 + 0.55 * v) * 0.3] }; }), mPrado, false);
  pon(manto(90, 8, (u, v) => { const a = u * TAU, q = roca(a, v * 4 + 30), R = orilla(a) * (1 - v ** 0.8 * 0.72) + (q - 0.5) * 1.1 * Math.sin(Math.PI * v); return { p: P(a, R, -0.2 - v * 4.4), c: tonoRoca(1 - v * 0.7, q).clone(), u: [(a / TAU) * 4, v * 0.95] }; }), mRoca, false);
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
  // Bosque ilustrado: abajo cerezos y bambú, a media altura pinos, arriba otoño
  const bosque = [], planta = (n, fi, R, y, alto, mas) => { const v = P(fi, R, y, new Vector3()); bosque.push({ n, x: v.x, y: v.y, z: v.z, fi, alto, espejo: r() < 0.5, luz: 0.94 + r() * 0.12, mece: 0.012, ...mas }); }, uno = (l) => l[Math.floor(r() * l.length)];
  const lumbres = []; // de noche se encienden: [sitio, tamaño, color]
  const LUGAR = { pagoda: ["pagoda", 1.55], laberinto: ["cueva", 1.5], melocoton: ["cerezo", 1.95], nube: ["nube", 0.62] };
  for (const [k, e] of Object.entries(ESPECIALES)) { const l = LUGAR[e.tipo], q = sitio(+k), bajo = +k > 35 ? 0.66 : 1; if (l && e.tipo !== "nube" && e.tipo !== "melocoton") lumbres.push([P(q.fi, q.r - 0.3, q.y + 0.5, new Vector3()), 1.7, e.tipo === "laberinto" ? "#ffb45a" : "#8dffd0"]); if (l) planta(l[0], q.fi, q.r - (e.tipo === "nube" ? 0.45 : 0.62), q.y + (e.tipo === "nube" ? 0.12 : -0.04), l[1] * bajo, e.tipo === "melocoton" ? { espejo: false } : { mece: 0, espejo: false, brilla: e.tipo !== "nube" }); }
  const techo = (s) => { const g = giroDe(s); return (g + TAU <= GFIN ? altoDe(g + TAU) : CIMA.y) - altoDe(g); }; // hueco hasta el sendero de arriba
  for (let i = 0; i < 38; i++) if (!ESPECIALES[i] && i % 2 && techo(i) > 1.7 && !tallada(i + 0.45)) { const q = sitio(i + 0.45); planta(i < 12 ? uno(["pino1", "pino2", "bambu", "cerezo2"]) : i < 26 ? uno(["pino1", "pino2", "pino3"]) : uno(["pino2", "pino3", "naranjo"]), q.fi, q.r - 0.66, q.y - 0.06, 1.15 + r() * 0.6); }
  for (let i = 0; i < 34; i++) { const s = 1.7 + i * 0.95, hueco = techo(s) - 2.9, sobre = 1.7 + r() * hueco, q = sitio(s); if (hueco < 0.2) continue; const n = uno(["pino1", "pino2", "pino3"]), alto = 0.7 + r() * 0.6; if (!tallada(s, 0.5)) planta(n, q.fi, pared(s, sobre) + 0.05, q.y + sobre, alto); } // pinos agarrados a la pared
  for (let i = 0; i < 46; i++) { const a = FI0 + 0.75 + r() * (TAU - 1.3), R = 7.3 + r() * 1.25; planta(uno(["cerezo", "cerezo2", "pino1", "pino2", "bambu", "cerezo"]), a, Math.min(R, orilla(a) - 0.2), -0.06, 1.3 + r() * 1.1, { aparta: true }); }
  for (const [a, R, s] of [[-0.5, 7.5, 2.5], [-0.82, 8, 2]]) planta("cerezo", FI0 + a, R, -0.06, s, { aparta: true });
  // Pétalos caídos en el prado y en el sendero
  const petalos = []; for (let i = 0; i < (movil ? 160 : 320); i++) { const a = FI0 - 1.1 + r() * 2.6, R = 5.6 + r() * 2.7, g = a - FI0, camino = R < radioDe(Math.max(0, g)) + ANCHO; if (camino && (g < 0.05 || R < radioDe(g) - ANCHO + 0.1)) continue; const p = P(a, R, camino ? altoDe(g) + 0.012 : 0.05, new Vector3()); petalos.push(pieza(new CircleGeometry(0.045 + r() * 0.03, 6), uno(["#ffb3cb", "#ff94b6", "#ffe0ea"]), [p.x, p.y, p.z], [-Math.PI / 2, 0, r() * 6], [1, 0.65, 1])); }
  pon(juntar(petalos), new MeshStandardMaterial({ vertexColors: true, roughness: 0.8, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), false);
  // Prado vivo: matas, flores, piedras y una charca al pie de la cascada
  const z = azar(23), FLOR = ["#fff6e2", "#ffd35e", "#ff9fb4", "#e9566f"];
  for (let i = 0; i < (movil ? 110 : 190); i++) {
    const a = z() * TAU, R = 6.15 + z() * 2.1, q = z(), s = 0.7 + z() * 0.7;
    if (R > orilla(a) - 0.25) continue;
    if (q < 0.5) l.push(...enSitio([-0.35, 0, 0.38].map((k) => pieza(new ConeGeometry(0.03, 0.24, 4), k ? "#4f9a3c" : "#8cc75a", [k * 0.14, 0.09, 0], [0, 0, -k])), a, R, 0, s));
    else if (q < 0.88) l.push(...enSitio([0, 1, 2].flatMap((k) => { const x = Math.cos(k * 2.1) * 0.13, y = Math.sin(k * 2.1) * 0.13; return [pieza(new SphereGeometry(0.052, 7, 5), FLOR[(i + (k > 1)) % 4], [x, 0.1, y], [0, 0, 0], [1, 0.55, 1]), pieza(new SphereGeometry(0.02, 5, 4), "#e89a1e", [x, 0.128, y])]; }), a, R, 0, s));
    else l.push(...enSitio([pieza(new IcosahedronGeometry(0.17, 0), "#b9ad97", [0, 0.05, 0], [q * 9, i, 0], [1.2, 0.7, 1]), pieza(new IcosahedronGeometry(0.1, 0), "#8f9a94", [0.19, 0.03, 0.06], [i, q, 0])], a, R, 0, s));
  }
  planta("oeste", 0, 0, CIMA.y - 0.04, 3.5, { luz: 1.04, mece: 0, espejo: false, brilla: true });
  lumbres.push([new Vector3(0, CIMA.y + 1, 0), 5.6, "#ff9a3c"], [new Vector3(0, CIMA.y + 2.6, 0), 4.2, "#ffb65a"], ...farolas.map((v) => [v, 1.9, "#ff7a3a"]));
  pon(juntar(l), mPieza);
  const estampas = plantar(mundo, base, bosque, alCargar);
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
  return { estampas, lumbres, mapaRoca, cascada: agua, mFarol, mTalla, mallaCascada: cascada };
}
