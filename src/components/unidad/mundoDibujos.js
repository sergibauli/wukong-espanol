// v34 · Dibujos sueltos del mundo de la guía. Cada uno se pinta una vez en su lienzo y luego solo se copia.
export const azar = (a, b) => a + Math.random() * (b - a);
export const entre = (x, a, b) => Math.min(b, Math.max(a, x));

export function dibujo(w, h, pintar) {
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  if (pintar) pintar(c.getContext("2d"), c.width, c.height);
  return c;
}
/** Punto de luz: centro blanco y halo del color dado. */
export const luz = (color, r = 32, nucleo = 0.18) =>
  dibujo(r * 2, r * 2, (g) => {
    const d = g.createRadialGradient(r, r, 0, r, r, r);
    d.addColorStop(0, "#fff");
    d.addColorStop(nucleo, color);
    // Se apaga hacia su propio color: hacia «transparent» dejaría un cerco oscuro
    d.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = d;
    g.fillRect(0, 0, r * 2, r * 2);
  });
/** Resplandor sin núcleo, para lo que ilumina alrededor. */
export const halo = (color, r = 64) =>
  dibujo(r * 2, r * 2, (g) => {
    const d = g.createRadialGradient(r, r, 0, r, r, r);
    d.addColorStop(0, color);
    d.addColorStop(0.35, color.replace(/[\d.]+\)$/, (a) => `${parseFloat(a) * 0.42})`));
    d.addColorStop(1, color.replace(/[\d.]+\)$/, "0)"));
    g.fillStyle = d;
    g.fillRect(0, 0, r * 2, r * 2);
  });
/** Haz de luz con los bordes difuminados: nace arriba, en el centro, y se abre al bajar. */
export const haz = (color, boca = 0.1) =>
  dibujo(128, 256, (g, w, h) => {
    const [r, v, a] = color.split(",").map(Number);
    const m = g.createImageData(w, h);
    for (let y = 0; y < h; y++) {
      const k = y / h;
      const s = (boca + k * (0.3 - boca * 0.4)) * w * 0.62;
      const f = Math.min(1, k * 9) * (1 - k) ** 1.5;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const lado = 1 - Math.abs(x - w / 2) / (w / 2);
        m.data.set([r, v, a, 255 * f * Math.exp(-(((x - w / 2) / s) ** 2)) * Math.min(1, lado * 4)], i);
      }
    }
    g.putImageData(m, 0, 0);
  });
/** Nubes altas y finas, peinadas por el viento. */
export const cirros = () =>
  dibujo(640, 200, (g, w, h) => {
    const p = halo("rgba(255,244,236,.5)", 32);
    for (let i = 0; i < 9; i++) {
      const [x0, y0] = [azar(0.16, 0.8) * w, azar(0.2, 0.8) * h];
      const curva = azar(-0.3, 0.3);
      for (let j = 0; j < 26; j++) {
        const k = j / 25 - 0.5;
        const an = azar(60, 150) * (1 - Math.abs(k) * 1.4);
        const y = y0 + k * k * curva * h + azar(-7, 7);
        const x = x0 + k * 210;
        g.globalAlpha = 0.16 * Math.max(0, Math.min(1, x / 80, (w - x) / 80, y / 40, (h - y) / 40));
        if (an > 8) g.drawImage(p, x - an / 2, y - an * 0.05, an, an * 0.1);
      }
    }
  });
export const petalo = (a, b) =>
  dibujo(40, 40, (g) => {
    const d = g.createLinearGradient(6, 6, 34, 34);
    d.addColorStop(0, a);
    d.addColorStop(1, b);
    g.fillStyle = d;
    g.beginPath();
    g.moveTo(20, 3);
    g.bezierCurveTo(37, 10, 35, 30, 20, 37);
    g.bezierCurveTo(5, 30, 3, 10, 20, 3);
    g.fill();
  });
export const farolillo = () =>
  dibujo(120, 150, (g) => {
    const h = g.createRadialGradient(60, 78, 8, 60, 78, 60);
    h.addColorStop(0, "rgba(255,170,60,.75)");
    h.addColorStop(1, "rgba(255,170,60,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 120, 150);
    const papel = g.createLinearGradient(0, 40, 0, 106);
    papel.addColorStop(0, "#e2571d");
    papel.addColorStop(0.6, "#ffa63d");
    papel.addColorStop(1, "#fff1b8");
    g.fillStyle = papel;
    g.beginPath();
    g.moveTo(42, 104);
    g.bezierCurveTo(26, 72, 34, 42, 60, 40);
    g.bezierCurveTo(86, 42, 94, 72, 78, 104);
    g.closePath();
    g.fill();
    g.fillStyle = "#fff7d0";
    g.beginPath();
    g.ellipse(60, 104, 18, 4, 0, 0, 7);
    g.fill();
  });
/** Luna llena con su halo. */
export const luna = () =>
  dibujo(320, 320, (g) => {
    const h = g.createRadialGradient(160, 160, 40, 160, 160, 160);
    h.addColorStop(0, "rgba(214,226,255,.62)");
    h.addColorStop(0.4, "rgba(170,195,255,.2)");
    h.addColorStop(1, "rgba(150,180,255,0)");
    g.fillStyle = h;
    g.fillRect(0, 0, 320, 320);
    const d = g.createRadialGradient(146, 142, 6, 160, 160, 48);
    d.addColorStop(0, "#fffdf2");
    d.addColorStop(1, "#dfe6fb");
    g.fillStyle = d;
    g.beginPath();
    g.arc(160, 160, 46, 0, 7);
    g.fill();
    g.fillStyle = "rgba(150,165,205,.28)";
    for (const [x, y, r] of [[146, 148, 11], [172, 140, 7], [165, 176, 13], [142, 178, 6], [186, 166, 6]]) {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
  });
/** Cielo estrellado, más denso arriba y con una vía láctea en diagonal. */
export const estrellas = (w, h) =>
  dibujo(w, h, (g) => {
    for (let i = 0; i < 640; i++) {
      const via = i % 3 === 0;
      const x = Math.random() * w;
      const y = via ? h * 0.52 - (x / w) * h * 0.36 + azar(-1, 1) * azar(0, 1) * h * 0.16 : Math.random() ** 1.6 * h * 0.85;
      g.globalAlpha = azar(0.25, 1) * (1 - y / h);
      g.fillStyle = ["#fff", "#cfe0ff", "#ffe9c4"][i % 3];
      const r = via ? azar(0.4, 0.9) : azar(0.4, 1.3);
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    }
  });
export function cargar(ruta) {
  const i = new Image();
  i.decoding = "async";
  i.src = ruta;
  return i;
}
export const lista = (i) => i && (i.naturalWidth === undefined ? i.width > 0 : i.complete && i.naturalWidth > 0);
