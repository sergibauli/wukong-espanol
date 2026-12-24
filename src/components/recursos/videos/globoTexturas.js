// v34 · Pinturas de la esfera armilar: globo lacado con tierras de pan de oro, limbos graduados y bronce viejo.
import { alfaDe, desenfocar, lienzo, normales, respiro, ruido, textura } from "../../tres/relieve.js";
import { costa, LAGOS, PAISES, TIERRAS } from "./tierras.js";

const trazar = (x, pts, W, H) => {
  x.beginPath();
  for (const [a, b] of pts) x.lineTo(((a + 180) / 360) * W, ((90 - b) / 180) * H);
  x.closePath();
};

/** Globo en proyección equirrectangular → { color, orm, normal, marca } (marca: qué país es cada píxel, en rojo). */
export async function pintarGlobo(W) {
  const H = W / 2, n = W * H, e = W / 2048;
  const cT = lienzo(W, H), x = cT.getContext("2d", { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = "#fff"; x.lineJoin = "round"; x.lineWidth = 2.4 * e;
  for (const p of TIERRAS) { trazar(x, costa(p), W, H); x.fill(); x.stroke(); }
  x.globalCompositeOperation = "destination-out";
  for (const p of LAGOS) { trazar(x, costa(p), W, H); x.fill(); }
  const tierra = alfaDe(cT);
  await respiro();

  // Lo que va inciso: paralelos, meridianos y olas en el mar; montañas y fronteras en la tierra
  const cL = lienzo(W, H), l = cL.getContext("2d", { willReadFrequently: true });
  l.strokeStyle = "rgba(255,255,255,.34)"; l.lineWidth = 1.5 * e;
  for (let g = -150; g <= 180; g += 30) { l.beginPath(); l.moveTo(((g + 180) / 360) * W, H * 0.06); l.lineTo(((g + 180) / 360) * W, H * 0.94); l.stroke(); }
  for (let g = -60; g <= 60; g += 30) { l.beginPath(); l.moveTo(0, ((90 - g) / 180) * H); l.lineTo(W, ((90 - g) / 180) * H); l.stroke(); }
  l.strokeStyle = "rgba(255,255,255,.62)"; l.lineWidth = 2.6 * e; l.setLineDash([12 * e, 7 * e]);
  for (const g of [23.4, -23.4]) { l.beginPath(); l.moveTo(0, ((90 - g) / 180) * H); l.lineTo(W, ((90 - g) / 180) * H); l.stroke(); }
  l.setLineDash([]); l.strokeStyle = "rgba(255,255,255,.2)"; l.lineWidth = 1.2 * e;
  const o = 21 * e; // olas 青海波
  for (let j = 7; j * o * 0.5 < H * 0.9; j++) for (let i = 0; i * o * 2 < W + o * 2; i++) for (const r of [1, 0.66, 0.33]) {
    l.beginPath(); l.arc(i * o * 2 + (j % 2) * o, j * o * 0.5, o * r, Math.PI, 0); l.stroke();
  }
  const lineas = alfaDe(cL);
  await respiro();

  const cP = lienzo(W, H), q = cP.getContext("2d", { willReadFrequently: true });
  Object.values(PAISES).forEach(({ lineas: ls }, i) => { q.fillStyle = `rgb(${(i + 1) * 50},0,0)`; for (const p of ls) { trazar(q, costa(p), W, H); q.fill(); } });
  const pais = q.getImageData(0, 0, W, H).data;
  // Filo de las fronteras, para que el país se lea aunque no esté elegido
  q.clearRect(0, 0, W, H); q.strokeStyle = "#fff"; q.lineWidth = 3 * e; q.lineJoin = "round";
  for (const { lineas: ls } of Object.values(PAISES)) for (const p of ls) { trazar(q, costa(p), W, H); q.stroke(); }
  const filo = alfaDe(cP);
  await respiro();

  const bordes = desenfocar(tierra, W, H, 3.2 * e, 2), ancho = desenfocar(tierra, W, H, 11 * e, 2);
  await respiro();
  const monte = ruido(W, H, 26, 5, 5), pan = ruido(W, H, 9, 11, 6);
  await respiro();
  const color = new Uint8Array(n * 4), orm = new Uint8Array(n * 4), marca = new Uint8Array(n * 4), alt = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = tierra[i], k = i * 4, v = pan[i], m = Math.abs(monte[i] - 0.5) * 2;
    // laca verde azulada, más honda lejos de la costa
    const mar = 0.62 + 0.75 * ancho[i] + (v - 0.5) * 0.3, L = lineas[i] * (1 - t);
    const oro = (0.96 + (v - 0.5) * 0.42 + (0.2 - m) * 0.2) * (1 - 0.55 * filo[i] * t);
    const M = [8 * mar + 190 * L, 78 * mar + 122 * L, 86 * mar + 30 * L], T = [255 * oro, 200 * oro, 104 * oro];
    for (let c = 0; c < 3; c++) color[k + c] = Math.min(255, M[c] * (1 - t) + T[c] * t);
    color[k + 3] = orm[k + 3] = marca[k + 3] = 255;
    orm[k] = 255;
    orm[k + 1] = 255 * ((0.2 + 0.1 * v) * (1 - t) + (0.4 + 0.2 * (v - 0.35) + 0.08 * m) * t);
    orm[k + 2] = 255 * Math.min(1, 0.05 + L * 1.6 + t);
    alt[i] = e * (bordes[i] * 9 + t * Math.max(0, 1 - m * 4) * 3.2 + t * v * 2 - t * filo[i] * 2.4 - L * 0.8);
    marca[k] = pais[k + 3] > 200 && t > 0.4 ? pais[k] : 0;
  }
  const r = {
    color: textura(color, W, H, { srgb: true, aniso: 8 }), orm: textura(orm, W, H, { aniso: 8 }),
    normal: textura(normales(alt, W, H, 1), W, H, { aniso: 8 }), marca: textura(marca, W, H),
  };
  for (const t of Object.values(r)) t.wrapS = 1000; // RepeatWrapping: sin costura en el antimeridiano
  return r;
}

const TERMINOS = "春分 清明 谷雨 立夏 小满 芒种 夏至 小暑 大暑 立秋 处暑 白露 秋分 寒露 霜降 立冬 小雪 大雪 冬至 小寒 大寒 立春 雨水 惊蛰".split(" ");
const RAMAS = [..."子丑寅卯辰巳午未申酉戌亥"];
/** Limbo graduado: rayas de grado incisas y los 24 términos solares o las 12 ramas. u = vuelta, v = ancho. */
export function pintarLimbo(W, H, tipo) {
  const c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true });
  x.fillStyle = "#fff";
  x.fillRect(0, H * 0.06, W, H * 0.035); x.fillRect(0, H * 0.905, W, H * 0.035);
  if (tipo !== "liso") x.fillRect(0, H * 0.36, W, H * 0.02);
  for (let g = 0; g < 360; g++) {
    const l = g % 15 === 0 ? 0.3 : g % 5 === 0 ? 0.2 : 0.12;
    x.fillRect((g / 360) * W - (g % 5 ? 0.6 : 1.1), H * 0.06, g % 5 ? 1.2 : 2.2, H * (tipo === "liso" ? l * 2 : l));
  }
  const L = tipo === "terminos" ? TERMINOS : tipo === "ramas" ? RAMAS : [];
  x.textAlign = "center"; x.textBaseline = "middle"; x.font = `700 ${H * (tipo === "ramas" ? 0.5 : 0.42)}px "STKaiti","KaiTi","Kaiti SC","Noto Serif SC",serif`;
  L.forEach((s, i) => x.fillText(s, ((i + 0.5) / L.length) * W, H * 0.65));
  return grabado(c, 0.9);
}

/** Dibujo blanco → bronce inciso con el fondo ennegrecido. */
function grabado(c, hondo) {
  const { width: W, height: H } = c, a = alfaDe(c), r = ruido(W, H, 7, 3, 5);
  const col = new Uint8Array(W * H * 4), orm = new Uint8Array(W * H * 4), alt = new Float32Array(W * H);
  for (let i = 0; i < a.length; i++) {
    const f = 0.95 + (r[i] - 0.5) * 0.35, k = i * 4, t = a[i];
    col[k] = (246 * (1 - t) + 34 * t) * f; col[k + 1] = (188 * (1 - t) + 14 * t) * f; col[k + 2] = (104 * (1 - t) + 6 * t) * f;
    col[k + 3] = orm[k] = orm[k + 3] = 255; orm[k + 1] = 255 * (0.3 + 0.2 * r[i] + 0.4 * t); orm[k + 2] = 255 * (1 - 0.7 * t);
    alt[i] = -t * 1.6 * hondo;
  }
  const o = { repetir: true, aniso: 8 };
  return { map: textura(col, W, H, { ...o, srgb: true }), orm: textura(orm, W, H, o), normal: textura(normales(alt, W, H), W, H, o) };
}

/** Bronce con pátina en las zonas mates; con escamas para los dragones. */
export function pintarBronce(S, escamas) {
  const r = ruido(S, S, 4, 17, 6), g = ruido(S, S, 9, 29, 4), col = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), alt = new Float32Array(S * S);
  const N = 8;
  for (let i = 0; i < r.length; i++) {
    let h = 0;
    if (escamas) { // tejas solapadas
      const u = ((i % S) / S) * N, v = (Math.floor(i / S) / S) * N;
      for (const d of [0, 1]) { const fy = v - d * 0.5, j = Math.floor(fy), fx = u + (d ? 0.5 : 0), dx = (fx % 1) - 0.5, dy = fy - j; const q = 1 - Math.hypot(dx * 1.7, (dy - 0.15) * 1.15); if (q > 0 && dy < 0.95) h = Math.max(h, q * (0.6 + dy * 0.4)); }
    }
    const p = Math.max(0, Math.min(1, (g[i] - 0.56) * 5)) * (escamas ? 0.35 : 0.3), f = (escamas ? 0.5 + 0.62 * h : 0.9) + (r[i] - 0.5) * 0.45, k = i * 4;
    const b = [214, 150, 74], v = [66, 112, 92];
    for (let c = 0; c < 3; c++) col[k + c] = Math.max(0, Math.min(255, (b[c] * (1 - p) + v[c] * p) * f));
    col[k + 3] = orm[k] = orm[k + 3] = 255; orm[k + 1] = 255 * (0.28 + 0.24 * r[i] + 0.3 * p); orm[k + 2] = 255 * (1 - 0.55 * p);
    alt[i] = h * S * 0.028 + r[i] * 1.2;
  }
  const o = { repetir: true };
  return { map: textura(col, S, S, { ...o, srgb: true }), orm: textura(orm, S, S, o), normal: textura(normales(alt, S, S), S, S, o) };
}
