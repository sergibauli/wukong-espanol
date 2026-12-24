// Las montañas de voz. La voz levanta roca, el aire sin voz sopla como viento: así se ve de un vistazo si una «p» lleva soplo
// o si una «rr» tiene varios picos. Lienzo 2D (sin WebGL); la roca es una foto de la piedra del valle.
import { POR_S } from "../analisis.js";

const cargar = (src) => { const i = new Image(); i.decoding = "async"; i.src = src; return i; };
let FOTOS = null;
export const fotos = () => (FOTOS ??= { roca: cargar("./theme/valle/roca.webp"), pinos: [1, 2, 3].map((n) => cargar(`./theme/valle/pino${n}.webp`)), nube: cargar("./theme/puerta/nube.webp") });
const lista = (i) => i.complete && i.naturalWidth > 0;

// ruido fijo, para que la misma voz dé siempre la misma montaña
const az = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
const ruido = (x) => { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return az(i) * (1 - u) + az(i + 1) * u - 0.5; };
const en = (v, k) => { const i = Math.floor(k), f = k - i; return (v[i] || 0) * (1 - f) + (v[i + 1] || 0) * f; };

// Cierra los huecos de menos de 40 ms: dentro de una vocal no hay valles. En la «rr» no se usa: ahí los valles son los golpes de lengua
const R = 4;
const extremo = (v, f) => v.map((_, i) => { let x = v[i]; for (let j = Math.max(0, i - R); j <= Math.min(v.length - 1, i + R); j++) x = f(x, v[j]); return x; });
// Una sílaba, una montaña: se rellenan las bajadas de en medio para que no parezca que hay que decir dos cosas.
// Si entre medias hubo silencio de verdad (más de 100 ms), quedan dos montañas: el alumno ha dicho de más.
function unaSola(v) {
  const s = Float32Array.from(v), pinta = (a, b) => {
    let m = a;
    for (let i = a; i < b; i++) if (s[i] > s[m]) m = i;
    for (let i = a + 1; i < m; i++) s[i] = Math.max(s[i], s[i - 1]);
    for (let i = b - 2; i > m; i--) s[i] = Math.max(s[i], s[i + 1]);
  };
  let a = -1, nada = 0;
  for (let i = 0; i <= s.length; i++) {
    if (i < s.length && s[i] >= 0.08) { if (a < 0) a = i; nada = 0; }
    else if (a >= 0 && (++nada > 20 || i === s.length)) { pinta(a, i - nada + 1); a = -1; nada = 0; }
  }
  return s.map((_, i) => { let t = 0, n = 0; for (let j = Math.max(0, i - 7); j <= Math.min(s.length - 1, i + 7); j++) (t += s[j]), n++; return Math.min(t / n, s[i] > 0 ? 1 : 0); });
}
const rellenos = new WeakMap(), solas = new WeakMap();
export function sinHuecos(o, una) {
  if (una) {
    let u = solas.get(o.voz);
    if (!u) { const r = sinHuecos(o); solas.set(o.voz, (u = { voz: unaSola(r.voz), aire: r.aire })); }
    return { ...o, ...u };
  }
  let r = rellenos.get(o.voz);
  if (!r) { const voz = extremo(extremo(o.voz, Math.max), Math.min); rellenos.set(o.voz, (r = { voz, aire: o.aire.map((a, i) => (voz[i] > 0.12 ? 0 : a)) })); }
  return { ...o, ...r };
}

/** Altura 0–1 de la montaña en cada una de n columnas. */
export function perfil(o, n, total, detalle) {
  const h = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const t = (i / n) * total, k = o.a + t * POR_S;
    let s = 0, w = 0;
    for (let j = -3; j <= 3; j++) { const p = 1 - Math.abs(j) / 4; s += en(o.voz, k + j) * p; w += p; }
    const v = t > o.dura + 0.05 ? 0 : (s / w) ** 0.72;
    h[i] = v ? Math.max(0, v * (1 + detalle * (ruido(i / 17 + 3) * 0.16 + ruido(i / 6) * 0.08 + ruido(i / 2.3) * 0.04))) : 0;
  }
  return h;
}

/** Puntos en directo → el mismo formato que devuelve analizar(). */
export function enVivo(v) {
  const n = Math.ceil(v.t * POR_S) + 2, voz = new Float32Array(n), aire = new Float32Array(n), p = v.puntos, a = Math.floor((v.desde || v.t) * POR_S);
  let k = 0;
  for (let i = 0; i < n; i++) {
    const t = i / POR_S;
    while (k < p.length - 1 && p[k].t < t) k++;
    const q = p[k];
    if (q) (q.sonora ? voz : aire)[i] = Math.min(1, q.fuerza / Math.max(0.09, v.pico));
  }
  return { voz, aire, a, b: n, dura: v.habla ? Math.max(0, v.t - v.desde) : 0 };
}

/**
 * Pinta un fotograma. e: { modelo, mia, total, base (0–1 del alto), avanceModelo, avanceMia (s o null), brote (0–1 pinos), golpes (true en la rr: no tapar los valles), senal, t (s), quieto }
 * Devuelve la altura de la cresta para colocar al Rey Mono: cima(x 0–1) → y en px.
 */
export function pintar(c, e) {
  const p = c.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight;
  if (!p || !W || !H) return null;
  if (c.width !== Math.round(W * dpr) || c.height !== Math.round(H * dpr)) (c.width = Math.round(W * dpr)), (c.height = Math.round(H * dpr));
  p.setTransform(dpr, 0, 0, dpr, 0, 0);
  p.clearRect(0, 0, W, H);
  if (!e.golpes) e = { ...e, modelo: e.modelo && sinHuecos(e.modelo, e.una), mia: e.mia && sinHuecos(e.mia, e.una) };
  const F = fotos(), suelo = H * 0.93, alto = H * 0.82, paso = 2, n = Math.ceil(W / paso), y = (h) => suelo - h * alto;
  const trazo = (h, cerrar) => {
    const r = new Path2D();
    r.moveTo(0, cerrar ? H : y(h[0]));
    for (let i = 0; i < n; i++) r.lineTo(i * paso, y(h[i]));
    if (cerrar) (r.lineTo(W, H), r.closePath());
    return r;
  };
  const cresta = (h, dibujar) => { // solo donde hay montaña
    let dentro = false;
    p.beginPath();
    for (let i = 0; i < n; i++) if (h[i] > 0.015) (dentro ? p.lineTo(i * paso, y(h[i])) : p.moveTo(i * paso, y(h[i])), (dentro = true)); else dentro = false;
    dibujar();
  };
  const hm = e.modelo && perfil(e.modelo, n, e.total, 0.5), hy = e.mia && perfil(e.mia, n, e.total, 1);

  // el modelo: cordillera lejana, a la aguada
  if (hm) {
    const g = p.createLinearGradient(0, y(1), 0, suelo);
    g.addColorStop(0, "rgba(24,62,74,.86)"); g.addColorStop(0.55, "rgba(52,96,104,.55)"); g.addColorStop(1, "rgba(120,160,160,0)");
    p.fillStyle = g;
    p.fill(trazo(hm, true));
  }
  // tu voz: roca de verdad
  if (hy) {
    p.save();
    p.clip(trazo(hy, true));
    if (lista(F.roca)) {
      const w = F.roca.naturalWidth, k = (H * 1.02) / F.roca.naturalHeight, an = w * k;
      for (let x = 0, i = 0; x < W; x += an, i++) { p.save(); if (i % 2) { p.translate(x + an, 0); p.scale(-1, 1); } else p.translate(x, 0); p.drawImage(F.roca, 0, H - F.roca.naturalHeight * k, an, F.roca.naturalHeight * k); p.restore(); }
    } else { p.fillStyle = "#6d7b66"; p.fillRect(0, 0, W, H); }
    // la ladera que mira al sol se aclara y la otra se oscurece
    for (let i = 2; i < n - 2; i++) {
      if (hy[i] < 0.01) continue;
      const d = (hy[i + 2] - hy[i - 2]) * alto / (paso * 4), s = Math.max(-1, Math.min(1, -d / 1.6));
      p.fillStyle = s > 0 ? `rgba(255,214,150,${(s * 0.42).toFixed(3)})` : `rgba(8,28,34,${(-s * 0.5).toFixed(3)})`;
      p.fillRect(i * paso, y(hy[i]), paso, H);
    }
    p.restore();
    p.lineJoin = p.lineCap = "round";
    cresta(hy, () => { p.strokeStyle = "rgba(60,96,52,.9)"; p.lineWidth = 5; p.stroke(); p.strokeStyle = "rgba(255,236,190,.95)"; p.lineWidth = 1.6; p.stroke(); });
  }
  // el pie de todo se pierde en la niebla
  p.save();
  p.globalCompositeOperation = "destination-out";
  const f = p.createLinearGradient(0, H * 0.66, 0, suelo);
  f.addColorStop(0, "rgba(0,0,0,0)"); f.addColorStop(1, "rgba(0,0,0,1)");
  p.fillStyle = f;
  p.fillRect(0, H * 0.66, W, H);
  p.restore();

  // pinos: brotan en las cimas cuando sale bien
  if (hy && e.brote > 0) {
    const cimas = [];
    for (let i = 8; i < n - 8; i++) if (hy[i] > 0.3 && hy[i] >= Math.max(hy[i - 4], hy[i + 4], hy[i - 8], hy[i + 8]) && (!cimas.length || (i - cimas[cimas.length - 1]) * paso > 46)) cimas.push(i);
    cimas.slice(0, 7).forEach((i, k) => {
      const q = Math.max(0, Math.min(1, e.brote * 1.9 - k * 0.13)), foto = F.pinos[k % 3];
      if (!q || !lista(foto)) return;
      const s = Math.min(74, H * 0.26) * (0.75 + az(i) * 0.4) * (1 - (1 - q) ** 3);
      p.save(); p.translate(i * paso, y(hy[i]) + 4); if (k % 2) p.scale(-1, 1); p.drawImage(foto, -s * 0.36, -s * 0.97, s, s); p.restore();
    });
  }
  // la línea de oro del modelo, siempre por delante: es lo que hay que copiar
  if (hm) cresta(hm, () => { p.lineJoin = "round"; p.strokeStyle = "rgba(74,34,8,.75)"; p.lineWidth = 5; p.stroke(); p.strokeStyle = "#ffcf5c"; p.lineWidth = 2.6; p.stroke(); });

  // el viento: aire sin voz
  const viento = (o, color, y0, y1, fuerte) => {
    for (let i = 0; i < n; i += 5) {
      const k = o.a + ((i / n) * e.total) * POR_S, a = k > o.b ? 0 : en(o.aire, k);
      if (a < 0.08) continue;
      for (let j = 0; j < 3; j++) {
        const s = i * 3.7 + j * 11, fase = e.quieto ? 0.45 : (az(s) + e.t * (0.55 + az(s + 1) * 0.5)) % 1, l = (22 + 46 * a) * (0.6 + az(s + 2)), x = i * paso + (fase - 0.35) * 34, yy = y0 + (y1 - y0) * az(s + 3), alfa = Math.sin(Math.PI * fase) * Math.min(1, a * 1.3) * fuerte;
        p.strokeStyle = color; p.globalAlpha = alfa; p.lineWidth = 1.4 + 2.4 * az(s + 4); p.lineCap = "round";
        p.beginPath(); p.moveTo(x, yy); p.bezierCurveTo(x + l * 0.4, yy - 7, x + l * 0.7, yy + 6, x + l, yy - 3 - 5 * az(s + 5)); p.stroke();
      }
    }
    p.globalAlpha = 1;
  };
  if (e.modelo) viento(e.modelo, "#ffe7ad", H * 0.5, H * 0.62, hy ? 0.55 : 0.9);
  if (e.mia) viento(e.mia, e.senal === "soplo" && e.mal ? "#d8321c" : "#ffffff", H * 0.62, H * 0.84, 1);

  // por dónde va el sonido
  for (const [av, h, color] of [[e.avanceModelo, hm, "255,207,92"], [e.avanceMia, hy, "255,255,255"]]) {
    if (av == null || !h || av < 0 || av > e.total) continue;
    const x = (av / e.total) * W, g = p.createLinearGradient(x - 60, 0, x + 6, 0);
    g.addColorStop(0, `rgba(${color},0)`); g.addColorStop(1, `rgba(${color},.42)`);
    p.save(); p.clip(trazo(h, true)); p.fillStyle = g; p.fillRect(x - 60, 0, 66, suelo - 14); p.restore();
  }
  return { W, H, cima: (h, t) => { const u = h === "mia" ? hy : hm; return u ? y(u[Math.max(0, Math.min(n - 1, Math.round((t / e.total) * n)))]) : y(0.4); } };
}
