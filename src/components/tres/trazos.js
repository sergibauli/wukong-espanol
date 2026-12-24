// v30 · Caligrafía propia dibujada trazo a trazo (sin fuentes): así el oro del medallón y la talla del sello
// salen iguales en todos los dispositivos, tengan o no una letra Kaiti instalada.
// Cada trazo es una lista de puntos [x, y, grosor] en una caja de 100 × 100; un punto repetido marca una esquina.

const PINCEL = {
  一: { alto: 0.42, trazos: [[[7, 56, 15], [16, 53, 11], [52, 49, 9], [82, 46, 12], [93, 50, 15]]] },
  二: { alto: 0.72, trazos: [[[22, 27, 13], [48, 23, 9], [72, 21, 12], [79, 24, 14]], [[5, 80, 15], [18, 77, 11], [54, 74, 9], [84, 72, 13], [95, 77, 16]]] },
  三: { alto: 0.95, trazos: [[[20, 18, 12], [48, 14, 9], [74, 12, 12], [80, 15, 13]], [[26, 49, 11], [50, 46, 8], [70, 45, 11], [75, 47, 12]], [[4, 84, 15], [18, 81, 11], [54, 78, 9], [84, 76, 13], [96, 81, 16]]] },
  四: { alto: 0.9, trazos: [[[14, 22, 13], [17, 48, 10], [21, 84, 12]], [[16, 25, 10], [50, 21, 9], [85, 18, 12], [85, 18, 13], [82, 48, 11], [78, 84, 12]], [[42, 24, 10], [40, 42, 9], [28, 62, 5]], [[58, 23, 10], [57, 46, 9], [62, 54, 9], [74, 52, 9]], [[22, 77, 10], [50, 75, 8], [77, 74, 10]]] },
  五: { alto: 0.95, trazos: [[[18, 17, 12], [48, 13, 9], [76, 11, 12], [82, 14, 13]], [[50, 16, 11], [45, 48, 9], [37, 84, 11]], [[22, 48, 11], [46, 45, 9], [73, 42, 12], [73, 42, 12], [70, 62, 10], [66, 84, 11]], [[3, 90, 14], [18, 87, 10], [54, 84, 9], [84, 82, 12], [97, 86, 16]]] },
  六: { alto: 0.95, trazos: [[[44, 5, 8], [53, 12, 13], [57, 21, 14]], [[4, 42, 15], [20, 39, 11], [54, 35, 9], [84, 32, 13], [96, 36, 16]], [[37, 52, 14], [30, 70, 11], [8, 94, 4]], [[60, 52, 8], [74, 70, 13], [90, 91, 17]]] },
  七: { alto: 1, trazos: [[[5, 52, 15], [20, 48, 11], [60, 40, 10], [86, 33, 13], [95, 34, 14]], [[42, 5, 15], [42, 40, 11], [43, 74, 11], [50, 87, 12], [68, 89, 12], [89, 86, 13], [92, 80, 11], [92, 66, 4]]] },
  八: { alto: 0.9, trazos: [[[36, 20, 14], [32, 46, 12], [22, 68, 9], [4, 88, 4]], [[52, 11, 10], [60, 34, 11], [74, 62, 14], [92, 84, 19], [98, 85, 9]]] },
  九: { alto: 1, trazos: [[[42, 5, 15], [40, 36, 12], [30, 66, 9], [6, 94, 4]], [[11, 37, 13], [34, 33, 10], [65, 28, 13], [65, 28, 13], [63, 52, 11], [62, 78, 11], [70, 89, 12], [88, 87, 13], [94, 80, 10], [94, 65, 4]]] },
  十: { alto: 1, trazos: [[[4, 49, 15], [18, 46, 11], [54, 42, 10], [84, 40, 13], [96, 44, 16]], [[49, 4, 15], [50, 14, 12], [50, 60, 11], [50, 96, 9]]] },
};

// Letra de sello: líneas rectas de grosor constante (la talla con buril). Caja de 100 × 100.
const SELLO = {
  合: [[[50, 4], [28, 26], [4, 40]], [[50, 4], [72, 26], [96, 40]], [[28, 44], [72, 44]], [[18, 62], [82, 62], [82, 96], [18, 96], [18, 62]]],
  格: [[[2, 26], [44, 26]], [[23, 3], [23, 98]], [[22, 30], [14, 50], [2, 62]], [[24, 34], [34, 46], [44, 54]], [[64, 3], [58, 16], [46, 28]], [[60, 14], [90, 14], [78, 34], [48, 54]], [[60, 28], [76, 42], [98, 54]], [[56, 64], [90, 64], [90, 96], [56, 96], [56, 64]]],
  加: [[[4, 28], [50, 28], [50, 84], [40, 94], [32, 90]], [[27, 4], [27, 40], [20, 72], [4, 96]], [[66, 28], [96, 28], [96, 90], [66, 90], [66, 28]]],
  油: [[[8, 6], [24, 18]], [[3, 34], [19, 46]], [[4, 96], [14, 80], [24, 58]], [[40, 28], [94, 28], [94, 96], [40, 96], [40, 28]], [[67, 4], [67, 96]], [[40, 62], [94, 62]]],
};

function curva(p) {
  const out = [];
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], d = p[i + 2] || c;
    if (b[0] === c[0] && b[1] === c[1]) continue;
    // en una esquina (punto repetido) la tangente sale del propio segmento
    const n = 26;
    for (let k = 0; k <= n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const q = (j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3);
      out.push([q(0), q(1), q(2)]);
    }
  }
  return out;
}

const DIGITOS = ["", "一", "二", "三", "四", "五", "六", "七", "八", "九"];
/** 23 → «二十三» (1–99) */
export function numeroChino(n) {
  n = Math.round(n);
  if (!(n >= 1 && n <= 99)) return "";
  const d = Math.floor(n / 10), u = n % 10;
  return (d > 1 ? DIGITOS[d] : "") + (d ? "十" : "") + DIGITOS[u];
}

/** Pinta los caracteres en columna, centrados en (cx, cy) y ajustados a ancho × alto. */
export function pintarCaligrafia(ctx, texto, cx, cy, ancho, alto) {
  const letras = [...texto].filter((c) => PINCEL[c]);
  if (!letras.length) return false;
  const pesos = letras.map((c) => PINCEL[c].alto);
  const hueco = letras.length > 1 ? 0.3 : 0;
  const suma = pesos.reduce((a, b) => a + b, 0) + hueco * (letras.length - 1);
  // una sola letra es cuadrada; en columna se achatan, como en la letra de escribano
  const e = Math.min(alto / suma, ancho * 1.02);
  const an = Math.min(ancho, letras.length > 1 ? e * 1.9 : e);
  const nib = letras.length > 1 ? Math.min(e * 1.22, an * 0.86) : e;
  let y = cy - (suma * e) / 2;
  letras.forEach((c, i) => {
    const h = pesos[i] * e;
    const cajas = PINCEL[c].trazos;
    let y0 = Infinity, y1 = -Infinity;
    for (const t of cajas) for (const p of t) { y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    const fy = (v) => y + (letras.length === 1 && c === "一" ? h / 2 + ((v - 51) / 100) * e : ((v - y0) / Math.max(20, y1 - y0)) * h);
    for (const t of cajas) {
      for (const [px, py, g] of curva(t)) {
        const r = (Math.max(3, g) / 100) * nib * (letras.length > 1 ? 1.0 : 0.84);
        ctx.beginPath();
        // plumilla inclinada: da la entrada y la salida oblicuas del pincel
        ctx.ellipse(cx + ((px - 50) / 100) * an, fy(py), r, r * 0.72, -Math.PI / 4.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    y += h + hueco * e;
  });
  return true;
}

/** Talla de sello: caracteres en columna dentro de la caja (x, y, w, h). */
export function pintarTalla(ctx, texto, x, y, w, h, grosor) {
  const letras = [...texto].filter((c) => SELLO[c]);
  const hueco = h * 0.09;
  const a = (h - hueco * (letras.length - 1)) / letras.length;
  ctx.lineWidth = grosor;
  ctx.lineCap = "square";
  ctx.lineJoin = "miter";
  letras.forEach((c, i) => {
    const y0 = y + i * (a + hueco);
    for (const t of SELLO[c]) {
      ctx.beginPath();
      t.forEach(([px, py], k) => ctx[k ? "lineTo" : "moveTo"](x + (px / 100) * w, y0 + (py / 100) * a));
      const p = t[0], q = t[t.length - 1];
      if (p[0] === q[0] && p[1] === q[1]) ctx.closePath();
      ctx.stroke();
    }
  });
}
