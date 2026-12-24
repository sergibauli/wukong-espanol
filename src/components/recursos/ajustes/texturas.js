// v34 · Dibujos del reloj: esmalte tabicado, esfera de porcelana, cielo de día y noche y el rollo del idioma.
import { CanvasTexture, SRGBColorSpace } from "three";
import { lienzo } from "../../tres/relieve.js";

const TAU = Math.PI * 2;
const pasar = (c, srgb = true) => { const t = new CanvasTexture(c); if (srgb) t.colorSpace = SRGBColorSpace; t.anisotropy = 8; return t; };

/** Esmalte tabicado (景泰蓝): lotos y zarcillos de hilo de oro. Devuelve el color y la máscara de metal. */
export function esmalte(ancho, alto, px, semilla = 1) {
  const c = lienzo(Math.round(ancho * px), Math.round(alto * px)), m = lienzo(c.width, c.height), a = c.getContext("2d"), b = m.getContext("2d");
  a.fillStyle = "#0d3f93"; a.fillRect(0, 0, c.width, c.height);
  b.fillStyle = "#003800"; b.fillRect(0, 0, c.width, c.height); // G = aspereza, B = metal
  for (const x of [a, b]) { x.scale(px, px); x.lineCap = x.lineJoin = "round"; }
  let s = semilla * 97; const az = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const hilo = (g, f) => { a.lineWidth = b.lineWidth = g; a.strokeStyle = "#ecbd58"; b.strokeStyle = "#0048ff"; for (const x of [a, b]) { x.beginPath(); f(x); x.stroke(); } };
  const mancha = (color, f) => { a.fillStyle = color; a.beginPath(); f(a); a.fill(); hilo(0.014, f); };
  const espiral = (x0, y0, r, giro, sentido) => (x) => { for (let i = 0; i <= 26; i++) { const t = i / 26, q = giro + sentido * t * 5.4, k = r * (1 - t * 0.86); x.lineTo(x0 + Math.cos(q) * k, y0 + Math.sin(q) * k); } };
  const flor = (x0, y0, r, tono) => {
    for (const [n, k, col] of [[8, 1, tono], [6, 0.62, "#fdf3e4"]]) for (let i = 0; i < n; i++) {
      const g = (i / n) * TAU + (n === 6 ? 0.3 : 0), px0 = x0 + Math.cos(g) * r * k * 0.55, py0 = y0 + Math.sin(g) * r * k * 0.55;
      mancha(col, (x) => x.ellipse(px0, py0, r * k * 0.5, r * k * 0.3, g, 0, TAU));
    }
    mancha("#f6cf62", (x) => x.arc(x0, y0, r * 0.2, 0, TAU));
  };
  const paso = 0.46, tonos = ["#e8486a", "#f39a3d", "#2fb7a8", "#e8486a"];
  const cx = ancho / 2, filas = Math.ceil(alto / paso) + 1, cols = Math.ceil(cx / paso) + 1;
  for (let j = 0; j < filas; j++) for (let i = 0; i < cols; i++) for (const l of i ? [-1, 1] : [1]) {
    const x = cx + l * i * paso, y = (j + (i % 2 ? 0.5 : 0)) * paso, t = tonos[(i + j * 2) % 4];
    for (let k = 0; k < 4; k++) hilo(0.02, espiral(x + Math.cos(k * 1.57 + 0.78) * 0.2, y + Math.sin(k * 1.57 + 0.78) * 0.2, 0.1, k * 1.57 + (l > 0 ? 0 : 1.5), l * (k % 2 ? 1 : -1)));
    for (let k = 0; k < 4; k++) { const g = k * 1.57, hx = x + Math.cos(g) * 0.2, hy = y + Math.sin(g) * 0.2; mancha(k % 2 ? "#27a89a" : "#4fae5a", (q) => q.ellipse(hx, hy, 0.055, 0.026, g + az() * 0.3 * l, 0, TAU)); }
    flor(x, y, 0.105, t);
  }
  return { map: pasar(c), orm: pasar(m, false) };
}

/** Esfera de porcelana con las doce horas */
export function esfera(S = 768) {
  const c = lienzo(S), x = c.getContext("2d"), r = S / 2;
  x.translate(r, r); x.scale(r, r);
  const g = x.createRadialGradient(-0.2, -0.25, 0.1, 0, 0, 1); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.75, "#fbeed4"); g.addColorStop(1, "#ecd5a6");
  x.fillStyle = g; x.fillRect(-1, -1, 2, 2);
  x.strokeStyle = "#16357c"; x.lineWidth = 0.014; x.beginPath(); x.arc(0, 0, 0.94, 0, TAU); x.stroke(); x.lineWidth = 0.007; x.beginPath(); x.arc(0, 0, 0.86, 0, TAU); x.stroke();
  for (let i = 0; i < 60; i++) { const a = (i / 60) * TAU, k = i % 5 === 0; x.fillStyle = k ? "#c8102e" : "#16357c"; x.beginPath(); x.arc(Math.cos(a) * 0.9, Math.sin(a) * 0.9, k ? 0.026 : 0.01, 0, TAU); x.fill(); }
  x.fillStyle = "#122c68"; x.textAlign = "center"; x.textBaseline = "alphabetic"; x.font = '700 0.27px "Source Serif 4", Georgia, serif';
  // los lienzos no dibujan bien tipos de menos de 1 px: se escribe a tamaño real
  x.save(); x.scale(1 / r, 1 / r); x.font = `700 ${0.27 * r}px "Source Serif 4", Georgia, serif`;
  for (let h = 1; h <= 12; h++) { const a = (h / 12) * TAU; x.fillText(String(h), Math.sin(a) * 0.68 * r, (-Math.cos(a) * 0.68 + 0.09) * r); }
  x.restore();
  // rosetón de esmalte en el centro
  x.fillStyle = "#1a4ba3"; x.beginPath(); x.arc(0, 0, 0.4, 0, TAU); x.fill(); x.strokeStyle = "#d9a441"; x.lineWidth = 0.022; x.stroke();
  for (const [n, d, a, b, col] of [[12, 0.27, 0.1, 0.045, "#39b3a6"], [8, 0.15, 0.1, 0.05, "#f3e4c2"]]) for (let i = 0; i < n; i++) { const q = (i / n) * TAU; x.fillStyle = col; x.lineWidth = 0.01; x.beginPath(); x.ellipse(Math.cos(q) * d, Math.sin(q) * d, a, b, q, 0, TAU); x.fill(); x.stroke(); }
  return pasar(c);
}

/** Disco del cielo: media vuelta de día, media de noche */
export function cielo(S = 512) {
  const c = lienzo(S), x = c.getContext("2d"), r = S / 2;
  x.translate(r, r); x.scale(r, r);
  const dia = x.createLinearGradient(0, -1, 0, 0.1); dia.addColorStop(0, "#3f9ee0"); dia.addColorStop(0.7, "#a9dcf0"); dia.addColorStop(1, "#ffc37a");
  const noche = x.createLinearGradient(0, 1, 0, -0.1); noche.addColorStop(0, "#081a4c"); noche.addColorStop(0.7, "#1c3a86"); noche.addColorStop(1, "#7a4a86");
  x.fillStyle = noche; x.fillRect(-1, -1, 2, 2); x.fillStyle = dia; x.fillRect(-1, -1, 2, 1);
  for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, l = i % 2 ? 0.4 : 0.34; x.fillStyle = "#ffdf7a"; x.beginPath(); x.moveTo(Math.cos(a - 0.12) * 0.22, -0.61 + Math.sin(a - 0.12) * 0.22); x.lineTo(Math.cos(a) * l, -0.61 + Math.sin(a) * l); x.lineTo(Math.cos(a + 0.12) * 0.22, -0.61 + Math.sin(a + 0.12) * 0.22); x.fill(); }
  x.fillStyle = "#ffb52e"; x.beginPath(); x.arc(0, -0.61, 0.23, 0, TAU); x.fill(); x.fillStyle = "#ffe28a"; x.beginPath(); x.arc(-0.03, -0.64, 0.16, 0, TAU); x.fill();
  x.fillStyle = "#fff6d8"; x.beginPath(); x.arc(0, 0.61, 0.24, 0, TAU); x.fill(); x.fillStyle = "#e6d3a0"; for (const [a, b, k] of [[-0.08, 0.55, 0.05], [0.09, 0.65, 0.065], [-0.04, 0.73, 0.035]]) { x.beginPath(); x.arc(a, b, k, 0, TAU); x.fill(); }
  x.fillStyle = "#ffe9a8"; for (const [a, b, k] of [[-0.55, 0.3, 0.03], [-0.42, 0.62, 0.022], [-0.7, 0.55, 0.02], [0.5, 0.35, 0.026], [0.62, 0.6, 0.03], [0.4, 0.78, 0.02], [-0.3, 0.86, 0.022], [0.3, 0.18, 0.018], [-0.28, 0.2, 0.018]]) { x.beginPath(); for (let i = 0; i < 8; i++) { const q = (i / 8) * TAU, m = i % 2 ? k * 0.4 : k * 1.5; x.lineTo(a + Math.cos(q) * m, b + Math.sin(q) * m); } x.fill(); }
  return pasar(c);
}

/** Seda del rollo con el idioma de ayuda */
export function rollo(W = 1024, H = 184) {
  const c = lienzo(W, H), t = pasar(c);
  t.userData.pintar = ({ nombre, es }) => {
    const x = c.getContext("2d");
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fff7e3"); g.addColorStop(1, "#f3dfb6"); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.fillStyle = "#9c1530"; x.fillRect(0, 0, W, 13); x.fillRect(0, H - 13, W, 13); x.fillStyle = "#e0ac48"; x.fillRect(0, 13, W, 4); x.fillRect(0, H - 17, W, 4);
    x.textBaseline = "alphabetic"; x.fillStyle = "#33170d";
    const f1 = '800 104px "Plus Jakarta Sans", "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif', f2 = '700 62px "Plus Jakarta Sans", sans-serif', b = es.toLowerCase();
    x.font = f1; const w1 = x.measureText(nombre).width; x.font = f2; const w2 = x.measureText(b).width, k = Math.min(1, (W - 130) / (w1 + w2 + 40)), x0 = (W - (w1 + w2 + 40) * k) / 2;
    x.save(); x.translate(x0, H / 2 + 36); x.scale(k, 1); x.font = f1; x.fillText(nombre, 0, 0); x.font = f2; x.fillStyle = "#9c1530"; x.fillText(b, w1 + 40, 0); x.restore();
    t.needsUpdate = true;
  };
  return t;
}

/** Celosía iluminada del fondo de los templetes */
export function celosia(S = 256) {
  const c = lienzo(S), x = c.getContext("2d"), g = x.createRadialGradient(S / 2, S * 0.55, 8, S / 2, S * 0.55, S * 0.7);
  g.addColorStop(0, "#ffe2a0"); g.addColorStop(0.6, "#f08c34"); g.addColorStop(1, "#8a2a12"); x.fillStyle = g; x.fillRect(0, 0, S, S);
  x.strokeStyle = "#3a0d08"; x.lineWidth = 7; const n = 5, p = S / n;
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { x.strokeRect(i * p, j * p, p, p); x.save(); x.translate((i + 0.5) * p, (j + 0.5) * p); x.rotate(Math.PI / 4); x.lineWidth = 4; x.strokeRect(-p * 0.26, -p * 0.26, p * 0.52, p * 0.52); x.restore(); }
  return pasar(c);
}

/** Sombra de contacto */
export function sombra() {
  const c = lienzo(256, 128), x = c.getContext("2d"); x.scale(1, 0.5);
  const g = x.createRadialGradient(128, 128, 30, 128, 128, 126); g.addColorStop(0, "rgba(16,0,4,.85)"); g.addColorStop(0.62, "rgba(16,0,4,.5)"); g.addColorStop(1, "rgba(16,0,4,0)"); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  return pasar(c);
}
