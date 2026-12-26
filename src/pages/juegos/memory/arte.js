// v37 · Memory: texturas dibujadas. Reverso de laca con oro en relieve, caras de papel, hojas de bambú para la sombra,
// chispas y halos. Todo sale de un lienzo 2D (mismas técnicas que la portada: components/juegos/tres/taller.js).
import { CanvasTexture, SRGBColorSpace } from "three";
import { lienzo, ruido } from "../../../components/tres/relieve.js";
import { dado, HANZI, incrustar, meandro, pincel, texCanvas } from "../../../components/juegos/tres/taller.js";

const marco = (x, a, b, w, h, r) => { const p = new Path2D(); p.roundRect(a, b, w, h, r); x.stroke(p); };
// «忆» a pincel
const YI = [[[16, 34, 5], [12, 45, 9], [11, 56, 5]], [[36, 28, 6], [42, 36, 9], [44, 44, 4]], [[27, 8, 9], [27.5, 30, 7], [27, 60, 7], [27, 95, 5]],
  [[50, 24, 9], [66, 21, 6], [84, 18, 9]], [[84, 18, 10], [70, 40, 7], [56, 62, 7], [49, 78, 9], [56, 87, 9], [76, 88, 8], [91, 85, 9], [93, 76, 7], [93, 66, 3]]];

/** Reverso: laca de cinabrio con greca, nubes ruyi y sol de pétalos en oro. `prop` = ancho / alto de la carta. */
export function dorso(prop) {
  const C = 384, W = prop < 1 ? C : Math.round(C * prop), H = prop < 1 ? Math.round(C / prop) : C;
  const c = lienzo(W, H), x = c.getContext("2d", { willReadFrequently: true }), cx = W / 2, cy = H / 2;
  x.strokeStyle = x.fillStyle = "#fff";
  x.lineWidth = 7; marco(x, 12, 12, W - 24, H - 24, 28);
  const a = 27, m = 27, nx = Math.round((W - 2 * m - 2 * a - 8) / a), ny = Math.round((H - 2 * m - 2 * a - 8) / a), ax = (W - 2 * m - 2 * a - 8) / nx, ay = (H - 2 * m - 2 * a - 8) / ny;
  for (let k = 0; k < 4; k++) {
    x.save(); x.translate(cx, cy); x.rotate((k * Math.PI) / 2);
    const [L, A, n, q] = k % 2 ? [H, W, ny, ay] : [W, H, nx, ax];
    meandro(x, -L / 2 + m + a + 4, -A / 2 + m, q, n, 4.4);
    x.lineWidth = 4.4; x.strokeRect(-L / 2 + m + 2, -A / 2 + m + 2, a - 5, a - 5); x.fillRect(-L / 2 + m + 9, -A / 2 + m + 9, a - 19, a - 19);
    x.restore();
  }
  x.lineWidth = 3.5; x.strokeRect(m + a + 9, m + a + 9, W - 2 * (m + a + 9), H - 2 * (m + a + 9));
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    x.save(); x.translate(cx + sx * (cx - m - a - 20), cy + sy * (cy - m - a - 20)); x.scale(-sx * 0.92, -sy * 0.92); x.lineWidth = 5; x.lineCap = "round";
    x.beginPath(); x.moveTo(2, 70); x.bezierCurveTo(4, 50, 26, 54, 25, 38); x.bezierCurveTo(24, 26, 10, 27, 11, 37); x.stroke();
    x.beginPath(); x.moveTo(70, 2); x.bezierCurveTo(50, 4, 54, 26, 38, 25); x.bezierCurveTo(26, 24, 27, 10, 37, 11); x.stroke();
    x.beginPath(); x.arc(13, 13, 7, 0, 7); x.fill(); x.restore();
  }
  // medallón con doce pétalos: se reconoce aunque la carta mida 60 px
  const R = 84;
  for (let i = 0; i < 12; i++) {
    x.save(); x.translate(cx, cy); x.rotate((i / 12) * 6.2832); x.translate(0, -R - 3); x.lineWidth = 4.5;
    x.beginPath(); x.moveTo(-17, 0); x.bezierCurveTo(-20, -15, -7, -22, 0, -29); x.bezierCurveTo(7, -22, 20, -15, 17, 0); x.stroke();
    x.beginPath(); x.arc(0, -9, 3.6, 0, 7); x.fill(); x.restore();
  }
  x.lineWidth = 8; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke();
  x.lineWidth = 3; x.beginPath(); x.arc(cx, cy, R - 14, 0, 7); x.stroke();
  pincel(x, YI, cx - 60, cy - 58, 1.16);
  const n = ruido(W, H, 5, 9, 4);
  return incrustar(c, (i) => {
    const px = i % W, py = Math.floor(i / W), u = Math.abs(((px + py) % 24) - 12), v = Math.abs((((px - py) % 24) + 24) % 24 - 12), dentro = Math.hypot(px - cx, py - cy) < R - 14;
    const k = 0.92 + n[i] * 0.3 - (dentro ? 0.4 : u < 1.6 || v < 1.6 ? 0.28 : u > 8 && v > 8 ? -0.16 : 0);
    return [182 * k, 10 * k, 26 * k];
  }, { alto: 0.008, ancho: 0.008 });
}

let papelBase = null;
function papel(W, H) {
  if (papelBase?.width === W && papelBase.height === H) return papelBase;
  const c = lienzo(W, H), x = c.getContext("2d"), d = x.createImageData(W, H), n = ruido(W, H, 7, 6, 5), az = dado(3);
  for (let i = 0; i < n.length; i++) {
    const v = (n[i] - 0.5) * 18 + (az() - 0.5) * 6, b = Math.min(i % W, W - 1 - (i % W), Math.floor(i / W), H - 1 - Math.floor(i / W)), s = 18 * Math.exp(-b / 18);
    d.data.set([253 + v - s, 243 + v - s * 1.5, 221 + v - s * 2.4, 255], i * 4);
  }
  x.putImageData(d, 0, 0);
  return (papelBase = c);
}

/** Reparte el texto en las líneas que dejan la letra más grande. */
function componer(x, texto, fuente, maxW, maxH, tope, es) {
  const partes = es ? texto.split(/\s+/) : [...texto];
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

/** Cara de papel: español en tinta con filo rojo; chino en cinabrio con filo de jade. */
export function cara(texto, es, prop) {
  const C = 352, W = prop < 1 ? C : Math.round(C * prop), H = prop < 1 ? Math.round(C / prop) : C;
  const c = lienzo(W, H), x = c.getContext("2d"), tono = es ? "#a3141f" : "#1d6339";
  x.drawImage(papel(W, H), 0, 0);
  x.strokeStyle = x.fillStyle = tono;
  x.lineWidth = 7; marco(x, 15, 15, W - 30, H - 30, 20);
  x.lineWidth = 2; marco(x, 25, 25, W - 50, H - 50, 13);
  for (const [sx, sy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { x.save(); x.translate(sx ? W - 35 : 35, sy ? H - 35 : 35); x.scale(sx ? -1 : 1, sy ? -1 : 1); x.lineWidth = 3.5; x.beginPath(); x.moveTo(0, 30); x.lineTo(0, 0); x.lineTo(30, 0); x.moveTo(9, 20); x.lineTo(9, 9); x.lineTo(20, 9); x.stroke(); x.restore(); }
  const f = es ? (t) => `800 ${t}px "Plus Jakarta Sans", sans-serif` : (t) => `700 ${t}px ${HANZI}`;
  const { lineas, tam } = componer(x, texto, f, W - 78, H - 104, es ? 118 : 168, es);
  x.font = f(tam); x.textAlign = "center"; x.textBaseline = "alphabetic"; x.fillStyle = es ? "#24110b" : "#8f0c18";
  const paso = tam * (es ? 1.08 : 1.14), y0 = H / 2 - ((lineas.length - 1) * paso) / 2;
  lineas.forEach((l, i) => x.fillText(l, W / 2, y0 + i * paso + tam * 0.35));
  return texCanvas(c);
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
