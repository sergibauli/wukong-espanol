// v34 · El taller de papel recortado de Unidades. Cada capa se pinta UNA vez en su lienzo (color, fibra, canto iluminado y dos
// sombras) y después solo se mueve con transform. Aquí están los colores de cada nivel, el pintor de figuras y los paisajes.
import { pieza } from "./piezas.js";

/** e0: la luz de dentro · e1…e6: los papeles, de dentro afuera. Los mismos valores están en v34-unidades-presentacion.css. */
export const MUNDO = {
  A1: ["#fff0bd", "#a5d39c", "#58ad83", "#268a69", "#0f6a56", "#0a4a40", "#052c2a"],
  A2: ["#fff0c4", "#ffbe62", "#f07f38", "#c93b34", "#8e1c40", "#541142", "#2a0830"],
  B1: ["#eef5f2", "#a6ccda", "#579ac8", "#2c6cb0", "#1e4e95", "#133367", "#0a1c42"],
  B2: ["#ffedcf", "#ffb582", "#e35f82", "#a53189", "#692396", "#401770", "#1f0a46"],
};
const SOMBRA = "24, 8, 48";

export const azarDe = (s) => {
  let a = (s * 7919 + 11) % 2147483647;
  return () => (a = (a * 16807) % 2147483647) / 2147483647;
};
export const mezcla = (a, b, k) => {
  const v = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const [m, n] = [v(a), v(b)];
  return `#${m.map((x, i) => Math.round(x + (n[i] - x) * k).toString(16).padStart(2, "0")).join("")}`;
};

let fibra = null;
function tejido(g) {
  if (!fibra) {
    const r = azarDe(5);
    fibra = document.createElement("canvas");
    fibra.width = fibra.height = 128;
    const c = fibra.getContext("2d"), d = c.createImageData(128, 128);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = r();
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v > 0.5 ? 255 : 0;
      d.data[i + 3] = Math.abs(v - 0.5) * 30;
    }
    c.putImageData(d, 0, 0);
    c.lineWidth = 0.7;
    for (let i = 0; i < 34; i++) {
      const x = r() * 128, y = r() * 128;
      c.strokeStyle = `rgba(255,255,255,${0.05 + r() * 0.1})`;
      c.beginPath();
      c.moveTo(x, y);
      c.quadraticCurveTo(x + r() * 18 - 9, y + r() * 18 - 9, x + r() * 30 - 15, y + r() * 30 - 15);
      c.stroke();
    }
  }
  return g.createPattern(fibra, "repeat");
}
export const lienzo = (c, w, h, q) => {
  c.width = Math.max(1, Math.round(w * q));
  c.height = Math.max(1, Math.round(h * q));
  const g = c.getContext("2d");
  g.setTransform(q, 0, 0, q, 0, 0);
  return g;
};
const escala = (g) => {
  const m = g.getTransform();
  return Math.hypot(m.a, m.b);
};

const sombra = (g, a, borrosa, cae, u) => {
  g.shadowColor = `rgba(${SOMBRA}, ${a})`;
  g.shadowBlur = borrosa * u;
  g.shadowOffsetY = cae * u;
};
// Los personajes de los diálogos (public/dialogo), recortados con su canto de papel blanco. `alto`: en unidades de pieza.
export const PERSONAJES = {
  chico: { alto: 124, w: 566 }, maestro: { alto: 130, w: 447 }, senora: { alto: 130, w: 403 }, vendedor: { alto: 118, w: 676 },
};
export const CAJA_PJ = { h: 150, y: 138 };
/** Una pieza sola en su lienzo, con margen para la sombra. Caja de 150 × 140 unidades; el suelo, a 122. */
export const CAJA = { w: 150, h: 140, x: 75, y: 122 };
/** Las palabras y los globos largos necesitan un lienzo más ancho */
export const anchoPieza = (clave) => (/^(palabra|globo):/.test(clave) ? Math.max(CAJA.w, clave.split(":")[1].length * (clave[0] === "p" ? 40 : 18) + 70) : CAJA.w);


// ---------- Hojas grandes: montes, aros y crestas ----------
export function recorte(g, p, color, { sombra: s = 16, cae = 6, canto = 0.5, regla = "nonzero", luz, w, h }) {
  const u = escala(g);
  g.fillStyle = color;
  for (const [a, b, y] of [[0.34, s * 1.5, cae * 1.6], [0.4, s * 0.28, cae * 0.3]]) {
    g.save();
    sombra(g, a, b, y, u);
    g.fill(p, regla);
    g.restore();
  }
  g.save();
  g.clip(p, regla);
  if (luz) {
    const c = g.createRadialGradient(luz.x, luz.y, luz.r * 0.35, luz.x, luz.y, luz.r * 1.25);
    c.addColorStop(0, "rgba(255,240,190,.4)");
    c.addColorStop(0.55, "rgba(255,225,170,.08)");
    c.addColorStop(1, "rgba(10,0,40,.3)");
    g.fillStyle = c;
    g.fillRect(-w, -h, w * 3, h * 3);
  }
  g.fillStyle = tejido(g);
  g.fillRect(-w, -h, w * 3, h * 3);
  g.lineWidth = 3;
  g.strokeStyle = `rgba(255,214,128,${canto})`; // el canto, de pan de oro
  g.stroke(p);
  g.restore();
}
export const forma = (f) => {
  const p = new Path2D();
  f(p);
  return p;
};
export const nubeP = (p, x, y, s) => {
  p.moveTo(x - s * 1.5, y);
  p.arc(x - s * 1.1, y - s * 0.34, s * 0.42, Math.PI * 0.8, Math.PI * 1.6);
  p.arc(x - s * 0.3, y - s * 0.66, s * 0.62, Math.PI * 1.1, Math.PI * 1.85);
  p.arc(x + s * 0.6, y - s * 0.5, s * 0.48, Math.PI * 1.25, Math.PI * 1.95);
  p.arc(x + s * 1.2, y - s * 0.22, s * 0.32, Math.PI * 1.3, Math.PI * 0.4);
  p.closePath();
};
export const lomas = (W, y, am, n, r) =>
  forma((p) => {
    p.moveTo(-80, y + 1200);
    p.lineTo(-80, y);
    let x = -80;
    const paso = (W + 160) / n;
    for (let i = 0; i < n; i++) {
      const a = am * (0.5 + r() * 0.6);
      p.bezierCurveTo(x + paso * 0.28, y - a * 0.4, x + paso * 0.3, y - a, x + paso * 0.5, y - a);
      p.bezierCurveTo(x + paso * 0.7, y - a, x + paso * 0.72, y - a * 0.4, x + paso, y - am * 0.1 * r());
      x += paso;
    }
    p.lineTo(W + 80, y + 1200);
    p.closePath();
  });
export const picos = (W, y, am, n, r) =>
  forma((p) => {
    p.moveTo(-80, y + 1200);
    p.lineTo(-80, y);
    let x = -80;
    const paso = (W + 160) / n;
    for (let i = 0; i < n; i++) {
      const a = am * (0.45 + r() * 0.85);
      p.bezierCurveTo(x + paso * 0.18, y - a * 0.1, x + paso * 0.2, y - a * 0.95, x + paso * 0.42, y - a);
      p.bezierCurveTo(x + paso * 0.66, y - a * 1.02, x + paso * 0.62, y - a * 0.45, x + paso * 0.78, y - a * 0.4);
      p.quadraticCurveTo(x + paso * 0.9, y - a * 0.36, x + paso, y - am * 0.08 * r());
      x += paso;
    }
    p.lineTo(W + 80, y + 1200);
    p.closePath();
  });
export const olas = (W, y, s) =>
  forma((p) => {
    p.moveTo(-s, y + 1200);
    p.lineTo(-s, y);
    for (let x = -s; x < W + s; x += s) p.arc(x + s / 2, y, s * 0.52, Math.PI, 0);
    p.lineTo(W + s * 2, y + 1200);
    p.closePath();
  });
export const tejado = (p, x, y, s, pisos) => {
  for (let i = 0; i < pisos; i++) {
    const w = s * (1 - i * 0.17), b = y - i * s * 0.6;
    p.rect(x - w * 0.62, b - s * 0.42, w * 1.24, s * 0.46);
    p.moveTo(x - w * 1.16, b - s * 0.5);
    p.quadraticCurveTo(x - w * 0.7, b - s * 0.44, x - w * 0.56, b - s * 0.76);
    p.lineTo(x + w * 0.56, b - s * 0.76);
    p.quadraticCurveTo(x + w * 0.7, b - s * 0.44, x + w * 1.16, b - s * 0.5);
    p.lineTo(x + w, b - s * 0.36);
    p.lineTo(x - w, b - s * 0.36);
    p.closePath();
  }
};
export const farol = (g, x, y, s, e, op, techo = -20) => {
  const halo = g.createRadialGradient(x, y, s * 0.5, x, y, s * 3);
  halo.addColorStop(0, "rgba(255,205,110,.6)");
  halo.addColorStop(1, "rgba(255,190,90,0)");
  g.fillStyle = halo;
  g.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
  g.save();
  g.strokeStyle = e[5];
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, techo);
  g.lineTo(x, y);
  g.stroke();
  g.restore();
  recorte(g, forma((p) => p.ellipse(x, y, s, s * 1.12, 0, 0, 7)), "#e8433f", { ...op, luz: { x, y, r: s } });
  recorte(g, forma((p) => p.ellipse(x, y, s * 0.46, s * 1.1, 0, 0, 7)), "#ff8a4a", { ...op, sombra: 3, cae: 0 });
  recorte(g, forma((p) => (p.rect(x - s * 0.5, y - s * 1.24, s, s * 0.22), p.rect(x - s * 0.5, y + s * 1.02, s, s * 0.22))), "#ffc83f", { ...op, sombra: 4 });
  g.fillStyle = "#ffc83f";
  for (const d of [-0.2, 0, 0.2]) g.fillRect(x + s * d - 1.2, y + s * 1.24, 2.4, s * 0.7);
};
export const cana = (g, x, y0, alto, w, inc, e, r, op) => {
  g.save();
  g.translate(x, y0);
  g.rotate(inc);
  const n = Math.ceil(alto / (w * 5)), t = alto / n;
  for (let i = 0; i < n; i++) recorte(g, forma((p) => p.roundRect(-w / 2, -(i + 1) * t + 2, w, t - 3, w * 0.24)), i % 2 ? e[3] : mezcla(e[3], e[2], 0.45), { ...op, sombra: 7, cae: 2 });
  for (let i = 1; i < n; i++)
    for (const l of [-1, 1]) {
      if (r() < 0.35 || (op.hojas && l > 0 && r() < 0.6)) continue;
      for (const a of [0.1, 0.62, -0.4]) {
        g.save();
        g.translate((l * w) / 2, -i * t);
        g.rotate(l * a);
        const L = w * (3.4 + r() * 1.8) * l * (op.hojas || 1);
        recorte(g, forma((p) => (p.moveTo(0, 0), p.quadraticCurveTo(L * 0.4, -w * 0.62, L, w * 0.25), p.quadraticCurveTo(L * 0.4, w * 0.6, 0, 0))), a > 0.5 ? e[4] : e[3], { ...op, sombra: 6, cae: 2 });
        g.restore();
      }
    }
  g.restore();
};
export const pino = (g, x, y, s, e, r, op) => {
  recorte(g, forma((p) => (p.moveTo(x - s * 0.1, y), p.quadraticCurveTo(x + s * 0.12, y - s * 0.8, x - s * 0.06, y - s * 1.7), p.lineTo(x + s * 0.06, y - s * 1.7), p.quadraticCurveTo(x + s * 0.3, y - s * 0.8, x + s * 0.14, y), p.closePath())), "#74391f", op);
  for (const [dx, dy, k] of [[-0.62, -0.95, 0.62], [0.66, -1.2, 0.58], [-0.3, -1.55, 0.66], [0.2, -1.95, 0.56]]) recorte(g, forma((p) => nubeP(p, x + s * dx, y + s * dy + s * 0.2, s * k * 0.62)), mezcla(e[4], "#0f6a50", 0.5 + r() * 0.3), op);
};

/** Contorno de festones alrededor de una ventana; `cuadra` < 1 la hace más cuadrada. */
export function festones(cx, cy, rx, ry, paso, r, cuadra) {
  const fino = [];
  let largo = 0;
  for (let i = 0; i <= 720; i++) {
    const a = (i / 720) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const p = [cx + Math.sign(c) * Math.abs(c) ** cuadra * rx, cy + Math.sign(s) * Math.abs(s) ** cuadra * ry];
    if (i) largo += Math.hypot(p[0] - fino[i - 1][0], p[1] - fino[i - 1][1]);
    fino.push([...p, largo]);
  }
  const n = Math.max(9, Math.round(largo / paso)), pts = [], giro = r() * (largo / n);
  for (let i = 0; i < n; i++) {
    const m = (((giro + ((i + (r() - 0.5) * 0.3) / n) * largo) % largo) + largo) % largo;
    pts.push(fino.find((f) => f[2] >= m) || fino[720]);
  }
  return forma((p) => {
    pts.forEach((a, i) => {
      const b = pts[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], cuerda = Math.hypot(dx, dy) || 1, R = cuerda * 0.54;
      const h = Math.sqrt(Math.max(0, R * R - (cuerda / 2) ** 2));
      const mx = (a[0] + b[0]) / 2 - (dy / cuerda) * h, my = (a[1] + b[1]) / 2 + (dx / cuerda) * h;
      p.arc(mx, my, R, Math.atan2(a[1] - my, a[0] - mx), Math.atan2(b[1] - my, b[0] - mx));
    });
    p.closePath();
  });
}

// ---------- Diorama pequeño: una unidad entera en una ventana de papel ----------
