// v34 · La medalla de cada unidad en dos dimensiones, dibujada con la misma receta que la de Three.js (tres/medallon.js):
// se calcula el relieve (canto acordonado, greca, motivo de la unidad y su número), se ilumina punto a punto y se guarda en un lienzo.
// Material según lo estudiado: piedra del nivel sin acuñar arriba y oro con esmalte hasta la altura del progreso.
// No importa three ni toca el DOM: corre en un worker (acunar.worker.js) o, si no se puede, en la propia página.
import { MOTIVOS } from "./motivos.js";

const TAU = Math.PI * 2;
const RADIO = 0.48; // radio de la medalla en fracciones del lienzo
// esmalte y piedra de cada nivel: jade, coral, lapislázuli y amatista
export const MATERIAL = {
  A1: { esmalte: [11, 128, 78], piedra: [136, 172, 146] },
  A2: { esmalte: [218, 80, 14], piedra: [205, 154, 122] },
  B1: { esmalte: [26, 80, 168], piedra: [142, 163, 194] },
  B2: { esmalte: [112, 46, 178], piedra: [174, 152, 199] },
};
const lienzo = (n) => {
  if (typeof document === "undefined") return new OffscreenCanvas(n, n);
  const cv = document.createElement("canvas");
  cv.width = cv.height = n;
  return cv;
};
const suave = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// Desenfoque de caja separable (dos pasadas ≈ gauss)
function borrar(src, n, r, veces = 2) {
  let a = src, b = new Float32Array(n * n);
  r = Math.max(1, Math.round(r));
  const w = 2 * r + 1;
  for (let v = 0; v < veces; v++) {
    for (const [paso, salto] of [[1, n], [n, 1]]) {
      for (let l = 0; l < n; l++) {
        let s = 0;
        const o = l * salto;
        for (let i = -r; i <= r; i++) s += a[o + Math.min(n - 1, Math.max(0, i)) * paso];
        for (let i = 0; i < n; i++) {
          b[o + i * paso] = s / w;
          s += a[o + Math.min(n - 1, i + r + 1) * paso] - a[o + Math.max(0, i - r) * paso];
        }
      }
      if (a === src) a = new Float32Array(n * n);
      [a, b] = [b, a];
    }
  }
  return a;
}
function mascara(n, pintar) {
  const x = lienzo(n).getContext("2d", { willReadFrequently: true });
  x.fillStyle = x.strokeStyle = "#fff";
  pintar(x);
  const d = x.getImageData(0, 0, n, n).data, m = new Float32Array(n * n);
  for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] / 255;
  return m;
}

// ---- La talla de cada unidad: motivo de trazo grueso, su silueta un escalón por debajo y el número en una cartela ----
const PLACA = { y: -0.655, w: 0.205, h: 0.118 }; // en radios de medalla, abajo, sobre la greca
const caja = (x, C, k, m = 0) => {
  const w = (PLACA.w + m) * k, h = (PLACA.h + m) * k, cy = C - PLACA.y * k;
  x.beginPath();
  x.moveTo(C - w + h, cy - h);
  x.lineTo(C + w - h, cy - h);
  x.arc(C + w - h, cy, h, -Math.PI / 2, Math.PI / 2);
  x.lineTo(C - w + h, cy + h);
  x.arc(C - w + h, cy, h, Math.PI / 2, Math.PI * 1.5);
  x.closePath();
};
export function tallar(n, k, unidad) {
  const C = n / 2, trazos = MOTIVOS[unidad], fina = k < 130; // en la moneda pequeña, trazo algo más grueso
  const motivo = mascara(n, (x) => {
    if (!trazos) {
      x.font = `800 ${0.62 * k}px Georgia, "Times New Roman", serif`;
      x.textAlign = "center";
      x.textBaseline = "middle";
      return void x.fillText(String(unidad), C, C);
    }
    const e = (0.88 * k) / 24;
    x.translate(C - 12 * e, C - 12 * e - 0.035 * k);
    x.scale(e, e);
    x.lineWidth = fina ? 2.35 : 2.05;
    x.lineCap = x.lineJoin = "round";
    for (const d of trazos) x.stroke(new Path2D(d));
  });
  // silueta: lo que el trazo encierra (se inunda desde fuera y queda lo que no se moja)
  const silueta = new Float32Array(n * n), mojado = new Uint8Array(n * n), pila = [0];
  mojado[0] = 1;
  while (pila.length) {
    const i = pila.pop(), x = i % n;
    for (const j of [x ? i - 1 : -1, x < n - 1 ? i + 1 : -1, i - n, i + n])
      if (j >= 0 && j < mojado.length && !mojado[j] && motivo[j] < 0.4) (mojado[j] = 1), pila.push(j);
  }
  for (let i = 0; i < silueta.length; i++) silueta[i] = mojado[i] ? 0 : 1;
  const placa = mascara(n, (x) => (caja(x, C, k), x.fill()));
  const cifra = mascara(n, (x) => {
    x.lineWidth = 0.03 * k;
    caja(x, C, k);
    x.stroke();
    x.font = `800 ${0.2 * k}px Georgia, "Times New Roman", serif`;
    x.textAlign = "center";
    const t = String(unidad), m = x.measureText(t);
    x.fillText(t, C, C - PLACA.y * k + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2);
  });
  return { motivo, silueta, placa, cifra };
}

// Greca (回纹) curvada: cada lado largo sigue el arco
function greca(x, C, k, N, r0, r1, g) {
  const gr = [[0, 4], [0, 0], [4, 0], [4, 4], [1.45, 4], [1.45, 1.55], [2.7, 1.55], [2.7, 2.7]];
  x.lineWidth = g * k;
  for (let i = 0; i < N; i++) {
    x.beginPath();
    gr.forEach(([u, v], j) => {
      const a = ((i + (u + 0.65) / 5.3) / N) * TAU, r = (r1 - ((r1 - r0) * v) / 4) * k;
      x[j ? "lineTo" : "moveTo"](C + Math.sin(a) * r, C - Math.cos(a) * r);
    });
    x.stroke();
  }
}

// Lo común a todas: aros, greca (回纹) y cordón. Se calcula una vez por tamaño.
const moldes = new Map();
function hacerMolde(n) {
  if (moldes.has(n)) return moldes.get(n);
  const C = n / 2, k = n * RADIO;
  const adorno = mascara(n, (x) => {
    const aro = (r, g) => ((x.lineWidth = g * k), x.beginPath(), x.arc(C, C, r * k, 0, TAU), x.stroke());
    aro(0.768, 0.036);
    aro(0.553, 0.034);
    greca(x, C, k, 18, 0.602, 0.72, 0.026);
  });
  const alto = new Float32Array(n * n), sA = borrar(adorno, n, 1, 1);
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const px = (x + 0.5 - C) / k, py = (C - y - 0.5) / k, r = Math.hypot(px, py), a = Math.atan2(px, py);
      let h = 0.022 * sA[i] + 0.03 * Math.cos(Math.min(1, r / 0.8) * 1.45);
      if (r < 0.53) h += 0.0011 * Math.sin(a * 32 + Math.sin(r * 30) * 1.7) * suave(0.08, 0.3, r); // guilloché
      if (r > 0.782) h = 0.03 * suave(0.03, 0, Math.abs(r - 0.795)) - 0.02 * suave(0.8, 0.82, r) * suave(0.9, 0.88, r);
      if (r > 0.88 && r < 0.91) h = 0.026;
      if (r >= 0.906) {
        const q = Math.min(1, Math.max(-1, (r - 0.953) / 0.047));
        h = 0.012 + 0.052 * Math.sqrt(Math.max(0, 1 - q * q)) * (0.62 + 0.42 * Math.sqrt(Math.abs(Math.sin((a * 52 + q * 2.1) * 0.5))));
      }
      alto[i] = h;
    }
  const molde = { adorno, alto };
  moldes.set(n, molde);
  return molde;
}

// Oro pulido: rampa de reflejo (sombra tostada → ámbar → oro → blanco cálido)
const ORO = [[46, 20, 6], [124, 68, 16], [206, 138, 40], [250, 200, 98], [255, 236, 178], [255, 253, 240]];
function rampa(v, c) {
  const t = Math.min(0.999, Math.max(0, v)) * (ORO.length - 1), i = Math.floor(t), f = t - i;
  return ORO[i][c] + (ORO[i + 1][c] - ORO[i][c]) * f;
}

/** Devuelve un lienzo de n × n px con la medalla { unidad, nivel, pct }. */
export function acunar({ unidad, nivel, pct, n }) {
  const { adorno, alto } = hacerMolde(n);
  const C = n / 2, k = n * RADIO, { esmalte, piedra } = MATERIAL[nivel] || MATERIAL.A1;
  const { motivo, silueta, placa, cifra } = tallar(n, k, unidad);
  const bisel = borrar(motivo, n, 0.014 * k), escalon = borrar(silueta, n, 0.014 * k), letra = borrar(cifra, n, 1, 1);
  const h = new Float32Array(n * n);
  for (let i = 0; i < h.length; i++) h[i] = (placa[i] > 0.5 ? 0.012 : alto[i]) + 0.05 * suave(0.2, 0.95, bisel[i]) + 0.012 * escalon[i] + 0.022 * letra[i];
  const hueco = borrar(h, n, 0.03 * k);
  const cv = lienzo(n);
  const ctx = cv.getContext("2d"), img = ctx.createImageData(n, n), d = img.data;
  const nivelOro = -1.03 + (2.06 * pct) / 100;
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const px = (x + 0.5 - C) / k, py = (C - y - 0.5) / k, r = Math.hypot(px, py);
      if (r > 1.012) continue;
      const i0 = x ? i - 1 : i, i1 = x < n - 1 ? i + 1 : i, j0 = y ? i - n : i, j1 = y < n - 1 ? i + n : i;
      let nx = -(h[i1] - h[i0]) * k * 0.62, ny = (h[j1] - h[j0]) * k * 0.62;
      const l = 1 / Math.hypot(nx, ny, 1);
      nx *= l; ny *= l;
      const nz = l;
      const luz = nx * -0.5 + ny * 0.62 + nz * 0.6; // ventana arriba a la izquierda
      const oc = Math.min(1, Math.max(0, (hueco[i] - h[i]) / 0.013)); // rincones
      const ang = Math.atan2(px, py), pulido = 0.09 * Math.cos(2 * (ang + 0.75)) * r;
      const num = Math.max(motivo[i], cifra[i]), aro = r > 0.782, greca = placa[i] > 0.5 ? 0 : adorno[i], met = Math.max(greca, num, aro ? 1 : 0);
      const canal = r > 0.812 && r < 0.888 ? 1 : 0;
      const oro = pct >= 100 ? 1 : pct <= 0 ? 0 : suave(nivelOro + 0.02, nivelOro - 0.02, py + 0.028 * Math.sin(px * 7 + unidad) + 0.014 * Math.sin(px * 17 + unidad * 2));
      const relleno = canal && pct > 0 && ((ang + TAU) % TAU) / TAU <= pct / 100 ? 1 : 0;
      const q = i * 4;
      const vO = 0.1 + 0.62 * luz + pulido + 0.9 * Math.pow(Math.max(0, luz - 0.72), 1.2) + (num > 0.5 ? 0.09 : 0) - 0.34 * oc - (met > 0.5 && !num && !aro ? 0.06 : 0);
      const brillo = Math.pow(Math.max(0, luz), 26) * 90 + 46 * suave(0.5, 0, Math.hypot(px + 0.2, py - 0.26));
      const veta = 1 + 0.045 * Math.sin(px * 9 + py * 13 + Math.sin(py * 7 + unidad) * 2.4) + 0.03 * Math.sin(px * 31 - py * 23);
      const vP = (0.46 + 0.62 * luz - 0.3 * oc) * veta * (0.5 + 0.04 * silueta[i] + 0.9 * num) * (num < 0.5 && aro ? 1.9 : num < 0.5 && greca > 0.5 ? 1.7 : 1) + 0.16 * num;
      for (let c = 0; c < 3; c++) {
        let metal = canal ? (relleno ? rampa(0.34 + 0.4 * Math.cos(((r - 0.85) / 0.038) * 1.4) + 0.16 * luz, c) : [74, 6, 18][c] * (0.5 + 0.6 * luz)) : rampa(vO, c) * met + (1 - met) * Math.min(255, esmalte[c] * (r > 0.56 ? 0.52 : 1.05 - 0.55 * suave(0.1, 0.56, r) + 0.22 * silueta[i]) * (0.42 + 0.95 * luz) * (1 - 0.4 * oc) + brillo);
        const roca = Math.min(255, piedra[c] * vP + Math.pow(Math.max(0, luz), 30) * 40);
        // frente del oro: filo candente donde se paró la colada
        const filo = pct > 0 && pct < 100 && !canal ? oro * (1 - oro) * 4 : 0;
        d[q + c] = Math.min(255, (canal && relleno ? metal : metal * oro + roca * (1 - oro)) + filo * [90, 50, 10][c]);
      }
      d[q + 3] = 255 * suave(1.012, 0.994, r);
    }
  ctx.putImageData(img, 0, 0);
  return cv;
}

// ---- La misma talla para la medalla 3D: mapas PBR de la cara (radio RF), con los tonos de tres/medallon.js ----
export const RF = 0.785;
const mezcla = (a, b, t) => a + (b - a) * t;
const tono = { A1: [11, 122, 75], A2: [226, 89, 12], B1: [23, 74, 156], B2: [106, 42, 166] };
export function tallarCara({ unidad, nivel, n }) {
  const k = n / (2 * RF), C = n / 2, { motivo, silueta, placa, cifra } = tallar(n, k, unidad);
  const adorno = mascara(n, (x) => {
    const aro = (r, g) => ((x.lineWidth = g * k), x.beginPath(), x.arc(C, C, r * k, 0, TAU), x.stroke());
    aro(0.768, 0.036);
    aro(0.553, 0.03);
    greca(x, C, k, 18, 0.602, 0.72, 0.024);
  });
  const sA = borrar(adorno, n, n / 512), sM = borrar(motivo, n, 0.013 * k), sS = borrar(silueta, n, 0.016 * k), sC = borrar(cifra, n, 0.006 * k);
  const alt = new Float32Array(n * n);
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const px = (x + 0.5 - C) / k, py = (C - y - 0.5) / k, r = Math.hypot(px, py);
      const rayos = r < 0.54 ? 0.00075 * Math.sin(Math.atan2(px, py) * 44 + Math.sin(r * 30) * 1.7) * suave(0.05, 0.25, r) * (1 - silueta[i]) : 0;
      const base = 0.0275 * Math.cos(Math.min(1, r / 0.8) * 1.45);
      alt[i] = (placa[i] > 0.5 ? base : base + 0.02 * suave(0, 1, sA[i]) + rayos) + 0.046 * suave(0.15, 0.95, sM[i]) + 0.01 * sS[i] + 0.022 * suave(0.1, 0.95, sC[i]);
    }
  const hueco = borrar(alt, n, 0.022 * k), ESM = 0.62, e = tono[nivel] || tono.A1;
  const mapa = new Uint8Array(n * n * 4), orm = new Uint8Array(n * n * 4), nor = new Uint8Array(n * n * 4);
  for (let y = 0, i = 0; y < n; y++)
    for (let x = 0; x < n; x++, i++) {
      const q = i * 4, r = Math.hypot(x + 0.5 - C, y + 0.5 - C) / k, num = Math.max(motivo[i], cifra[i]), gr = placa[i] > 0.5 ? 0 : adorno[i], m = Math.max(gr, num);
      const oc = Math.min(1, Math.max(0, (hueco[i] - alt[i]) / 0.011));
      const es = (1 - 0.42 * oc) * (r > 0.56 ? 0.5 : 1.05 - 0.6 * suave(0.12, 0.6, r) + 0.24 * silueta[i]);
      const vieja = num > 0.02 ? 1 : 0;
      const o = [255 * mezcla(0.9, 1, vieja) * (1 - 0.38 * oc), 200 * mezcla(0.79, 1, vieja) * (1 - 0.62 * oc), 97 * mezcla(0.62, 1, vieja) * (1 - 0.7 * oc)];
      for (let c = 0; c < 3; c++) mapa[q + c] = Math.min(255, o[c] * m + e[c] * es * (1 - m));
      orm[q] = 255 * (1 - 0.45 * oc * (0.4 + 0.6 * m));
      orm[q + 1] = 255 * (m * (0.29 + 0.2 * oc) + (1 - m) * 0.2);
      orm[q + 2] = 255 * mezcla(ESM, 1, m);
      const xa = x ? i - 1 : i, xb = x < n - 1 ? i + 1 : i, ya = y ? i - n : i, yb = y < n - 1 ? i + n : i;
      const nx = (alt[xa] - alt[xb]) * 0.5 * k, ny = (alt[yb] - alt[ya]) * 0.5 * k, l = 127.5 / Math.sqrt(nx * nx + ny * ny + 1);
      nor[q] = 127.5 + nx * l;
      nor[q + 1] = 127.5 + ny * l;
      nor[q + 2] = 127.5 + l;
      mapa[q + 3] = orm[q + 3] = nor[q + 3] = 255;
    }
  return { n, k, alt, mapa, orm, nor };
}
