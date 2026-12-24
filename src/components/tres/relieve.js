// v30 · Del dibujo al metal: convierte máscaras de canvas 2D en altura, normales y mapas PBR.
import { DataTexture, LinearFilter, LinearMipmapLinearFilter, RGBAFormat, RepeatWrapping, SRGBColorSpace, UnsignedByteType } from "three";

export function lienzo(w, h = w) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
}

/** Deja respirar al hilo principal entre pasos pesados. */
export const respiro = () => new Promise((r) => setTimeout(r, 0));

export function alfaDe(canvas) {
  const { width: w, height: h } = canvas;
  const d = canvas.getContext("2d").getImageData(0, 0, w, h).data;
  const a = new Float32Array(w * h);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3] / 255;
  return a;
}

// Distancia euclídea al exterior de la máscara (Felzenszwalb), en píxeles
export function distancia(mascara, w, h) {
  const INF = 1e12, n = Math.max(w, h);
  const g = new Float64Array(w * h);
  for (let i = 0; i < g.length; i++) g[i] = mascara[i] > 0.5 ? INF : 0;
  const f = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
  const pasada = (m, ini, salto) => {
    for (let i = 0; i < m; i++) f[i] = g[ini + i * salto];
    let k = 0;
    v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < m; q++) {
      let s;
      do {
        const p = v[k];
        s = (f[q] + q * q - f[p] - p * p) / (2 * q - 2 * p);
      } while (s <= z[k] && --k > -1);
      k++;
      v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < m; q++) {
      while (z[k + 1] < q) k++;
      g[ini + q * salto] = (q - v[k]) ** 2 + f[v[k]];
    }
  };
  for (let x = 0; x < w; x++) pasada(h, x, w);
  for (let y = 0; y < h; y++) pasada(w, y * w, 1);
  const o = new Float32Array(w * h);
  for (let i = 0; i < o.length; i++) o[i] = Math.sqrt(g[i]);
  return o;
}

export function desenfocar(src, w, h, r, veces = 1) {
  r = Math.max(1, Math.round(r));
  let a = Float32Array.from(src), b = new Float32Array(src.length);
  const n = 2 * r + 1;
  for (let v = 0; v < veces; v++) {
    for (let y = 0; y < h; y++) {
      const o = y * w;
      let s = a[o] * r;
      for (let i = 0; i <= r; i++) s += a[o + Math.min(i, w - 1)];
      for (let x = 0; x < w; x++) {
        b[o + x] = s / n;
        s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)];
      }
    }
    for (let x = 0; x < w; x++) {
      let s = b[x] * r;
      for (let i = 0; i <= r; i++) s += b[x + Math.min(i, h - 1) * w];
      for (let y = 0; y < h; y++) {
        a[x + y * w] = s / n;
        s += b[x + Math.min(h - 1, y + r + 1) * w] - b[x + Math.max(0, y - r) * w];
      }
    }
  }
  return a;
}

/** Altura (en píxeles) → bytes de mapa de normales, espacio tangente (+Y arriba, fila 0 = arriba del canvas). */
export function normales(alt, w, h, fuerza = 1) {
  const o = new Uint8Array(w * h * 4);
  for (let y = 0; y < h; y++) {
    const ya = Math.max(0, y - 1) * w, yb = Math.min(h - 1, y + 1) * w;
    for (let x = 0; x < w; x++) {
      const xa = Math.max(0, x - 1), xb = Math.min(w - 1, x + 1);
      const nx = (alt[y * w + xa] - alt[y * w + xb]) * 0.5 * fuerza;
      const ny = (alt[yb + x] - alt[ya + x]) * 0.5 * fuerza;
      const l = 1 / Math.sqrt(nx * nx + ny * ny + 1), i = (y * w + x) * 4;
      o[i] = 127.5 + nx * l * 127.5;
      o[i + 1] = 127.5 + ny * l * 127.5;
      o[i + 2] = 127.5 + l * 127.5;
      o[i + 3] = 255;
    }
  }
  return o;
}

/** Textura a partir de bytes RGBA con la fila 0 arriba. */
export function textura(bytes, w, h, { srgb = false, repetir = false, aniso = 4 } = {}) {
  const fila = w * 4, v = new Uint8Array(bytes.length);
  for (let y = 0; y < h; y++) v.set(bytes.subarray(y * fila, (y + 1) * fila), (h - 1 - y) * fila);
  const t = new DataTexture(v, w, h, RGBAFormat, UnsignedByteType);
  t.magFilter = LinearFilter;
  t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = aniso;
  if (srgb) t.colorSpace = SRGBColorSpace;
  if (repetir) t.wrapS = t.wrapT = RepeatWrapping;
  t.needsUpdate = true;
  return t;
}

/** Ruido de valor suave y repetible, 0–1. */
export function ruido(w, h, celdas, semilla = 1, octavas = 4) {
  const o = new Float32Array(w * h);
  let amp = 0.5, total = 0;
  let s = semilla * 7919 + 13;
  const az = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let k = 0; k < octavas; k++) {
    const c = celdas << k, g = Float32Array.from({ length: c * c }, az);
    for (let y = 0; y < h; y++) {
      const fy = (y / h) * c, iy = Math.floor(fy), ty = fy - iy, sy = ty * ty * (3 - 2 * ty);
      const a = (iy % c) * c, b = ((iy + 1) % c) * c;
      for (let x = 0; x < w; x++) {
        const fx = (x / w) * c, ix = Math.floor(fx), tx = fx - ix, sx = tx * tx * (3 - 2 * tx);
        const x0 = ix % c, x1 = (ix + 1) % c;
        const p = g[a + x0] + (g[a + x1] - g[a + x0]) * sx, q = g[b + x0] + (g[b + x1] - g[b + x0]) * sx;
        o[y * w + x] += amp * (p + (q - p) * sy);
      }
    }
    total += amp;
    amp /= 2;
  }
  for (let i = 0; i < o.length; i++) o[i] /= total;
  return o;
}
