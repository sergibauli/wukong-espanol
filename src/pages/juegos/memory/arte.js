// v37 · Memory: texturas dibujadas (las fichas, en fichas.js): hojas de bambú para la sombra,
// chispas y halos. Todo sale de un lienzo 2D (mismas técnicas que la portada: components/juegos/tres/taller.js).
import { CanvasTexture, SRGBColorSpace } from "three";
import { lienzo } from "../../../components/tres/relieve.js";
import { dado } from "../../../components/juegos/tres/taller.js";

const marco = (x, a, b, w, h, r) => { const p = new Path2D(); p.roundRect(a, b, w, h, r); x.stroke(p); };
/** Reparte el texto en las líneas que dejan la letra más grande. */
export function componer(x, texto, fuente, maxW, maxH, tope, es) {
  const partes = es ? texto.split(/\s+/) : texto.match(/\.+|…+|./gu); // «在...之间»: los puntos no se parten
  const opciones = [];
  for (let n = 1; n <= Math.min(es ? 3 : 4, partes.length); n++) {
    const lineas = [], por = partes.length / n;
    for (let i = 0; i < n; i++) lineas.push(partes.slice(Math.round(i * por), Math.round((i + 1) * por)).join(es ? " " : ""));
    x.font = fuente(100);
    const w = Math.max(...lineas.map((l) => x.measureText(l).width));
    opciones.push({ lineas, tam: Math.min(tope, (maxW / w) * 100, maxH / (n * (es ? 1.08 : 1.14))) });
  }
  // una línea más solo si de verdad agranda la letra
  return opciones.reduce((a, b) => (b.tam > a.tam * 1.12 ? b : a));
}

/** Sombra de hojas de bambú: gris; se multiplica sobre la luz de la mesa. Repetible. */
export function hojas(S = 144) { // pequeña a propósito: al ampliarla queda borrosa, como una sombra lejana
  const c = lienzo(S), x = c.getContext("2d"), az = dado(21);
  x.fillStyle = "#fff"; x.fillRect(0, 0, S, S);
  for (let k = 0; k < 15; k++) {
    const ox = az() * S, oy = az() * S, g = az() * 6.28;
    for (let i = 0; i < 4 + az() * 3; i++) {
      const a = g + (i - 2) * 0.42 + az() * 0.2, l = S * (0.13 + az() * 0.1), w = l * 0.11;
      for (const dx of [-S, 0, S]) for (const dy of [-S, 0, S]) {
        x.save(); x.translate(ox + dx, oy + dy); x.rotate(a); x.fillStyle = `rgba(0,0,0,${0.42 + 0.3 * (i % 2)})`;
        x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * 0.35, -w, l, 0); x.quadraticCurveTo(l * 0.35, w, 0, 0); x.fill(); x.restore();
      }
    }
  }
  const t = new CanvasTexture(c); t.wrapS = t.wrapT = 1000; return t; // RepeatWrapping
}

/** Punto de luz con cuatro puntas finas. */
export function chispa() {
  const S = 64, c = lienzo(S), x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "#fff"); g.addColorStop(0.18, "rgba(255,255,255,.85)"); g.addColorStop(0.45, "rgba(255,255,255,.18)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g; x.fillRect(0, 0, S, S);
  return new CanvasTexture(c);
}

/** Aura rectangular con el tamaño de la carta. */
export function aura(cw, ch) {
  const S = 128, k = 88, W = Math.round(cw >= ch ? S : (S * (cw + 0.45)) / (ch + 0.45)), H = Math.round(ch >= cw ? S : (S * (ch + 0.45)) / (cw + 0.45)), c = lienzo(W, H), x = c.getContext("2d");
  const u = W / (cw + 0.45), b = 0.225 * u;
  x.strokeStyle = "#fff"; x.lineJoin = "round";
  for (let i = 0; i < 16; i++) { x.globalAlpha = 0.035 + i * 0.008; x.lineWidth = b * 1.9 * (1 - i / 17); marco(x, b, b, W - 2 * b, H - 2 * b, (8 * W) / k); }
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

/** Rayos de oro que giran detrás de la pareja unida. */
export function rayos(S = 512) {
  const c = lienzo(S), x = c.getContext("2d"), az = dado(9), R = S / 2;
  x.translate(R, R);
  const g = x.createRadialGradient(0, 0, 0, 0, 0, R);
  g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(0.45, "rgba(255,255,255,.55)"); g.addColorStop(1, "rgba(255,255,255,0)");
  x.fillStyle = g;
  for (let i = 0; i < 30; i++) { const a = (i / 30) * 6.2832, w = 0.035 + az() * 0.055, l = R * (0.72 + az() * 0.28); x.globalAlpha = 0.45 + az() * 0.55; x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); x.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); x.fill(); }
  const h = x.createRadialGradient(0, 0, 0, 0, 0, R * 0.8);
  h.addColorStop(0, "rgba(255,255,255,.8)"); h.addColorStop(1, "rgba(255,255,255,0)");
  x.globalAlpha = 0.7; x.fillStyle = h; x.beginPath(); x.arc(0, 0, R, 0, 7); x.fill();
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t;
}

/** Un carácter convertido en puntos (de -0,5 a 0,5) para escribirlo con fuegos artificiales */
export function trazos(letra) {
  const n = 28, c = document.createElement("canvas"); c.width = c.height = n;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.font = `400 ${n * 0.95}px "PingFang SC", "Noto Sans SC", "Microsoft YaHei", sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(letra, n / 2, n / 2 + 1);
  const d = g.getImageData(0, 0, n, n).data, l = [];
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (d[(y * n + x) * 4 + 3] > 105) l.push([(x + 0.5) / n - 0.5, 0.5 - (y + 0.5) / n]);
  return l;
}
