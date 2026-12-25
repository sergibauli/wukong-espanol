/**
 * Texturas procedurales «de verdad» del circuito (asfalto, hierba, roca, follaje, agua): color + relieve, repetibles sin costuras.
 * Se generan en el navegador: no pesan nada en la descarga.
 */
import * as THREE from 'three';

export type Lienzo = CanvasRenderingContext2D;

export function azar(semilla: number): () => number {
  let s = semilla >>> 0 || 1;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Ruido fractal de S×S (0–1) que se repite sin costura; `celdas` = manchas de la primera octava. */
export function ruidoRepetible(S: number, celdasX: number, celdasY: number, octavas: number, semilla: number): Float32Array {
  const out = new Float32Array(S * S);
  let amp = 1;
  let total = 0;
  for (let o = 0; o < octavas; o++) {
    const nx = Math.min(S, celdasX << o);
    const ny = Math.min(S, celdasY << o);
    const r = azar(semilla + o * 977);
    const red = Float32Array.from({ length: nx * ny }, r);
    for (let y = 0; y < S; y++) {
      const fy = (y / S) * ny;
      const y0 = Math.floor(fy);
      let ty = fy - y0;
      ty = ty * ty * (3 - 2 * ty);
      const f0 = (y0 % ny) * nx;
      const f1 = ((y0 + 1) % ny) * nx;
      for (let x = 0; x < S; x++) {
        const fx = (x / S) * nx;
        const x0 = Math.floor(fx);
        let tx = fx - x0;
        tx = tx * tx * (3 - 2 * tx);
        const xa = x0 % nx;
        const xb = (x0 + 1) % nx;
        const a = red[f0 + xa] + (red[f0 + xb] - red[f0 + xa]) * tx;
        const b = red[f1 + xa] + (red[f1 + xb] - red[f1 + xa]) * tx;
        out[y * S + x] += (a + (b - a) * ty) * amp;
      }
    }
    total += amp;
    amp *= 0.5;
  }
  for (let i = 0; i < out.length; i++) out[i] /= total;
  return out;
}

export function lienzo(w: number, h = w): { cv: HTMLCanvasElement; c: Lienzo } {
  const cv = document.createElement('canvas');
  cv.width = w;
  cv.height = h;
  const c = cv.getContext('2d', { willReadFrequently: true });
  if (!c) throw new Error('2D canvas not available');
  return { cv, c };
}

export function textura(cv: HTMLCanvasElement, { color = true, repetir = true } = {}): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(cv);
  if (repetir) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

/** Mapa de normales a partir de una altura repetible. */
export function normalesDe(alt: Float32Array, S: number, fuerza: number): THREE.CanvasTexture {
  const { cv, c } = lienzo(S);
  const img = c.createImageData(S, S);
  for (let y = 0; y < S; y++) {
    for (let x = 0; x < S; x++) {
      const dx = (alt[y * S + ((x + 1) % S)] - alt[y * S + ((x + S - 1) % S)]) * fuerza;
      const dy = (alt[((y + 1) % S) * S + x] - alt[((y + S - 1) % S) * S + x]) * fuerza;
      const l = 1 / Math.hypot(dx, dy, 1);
      const i = (y * S + x) * 4;
      img.data[i] = (-dx * l * 0.5 + 0.5) * 255;
      img.data[i + 1] = (dy * l * 0.5 + 0.5) * 255;
      img.data[i + 2] = (l * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  c.putImageData(img, 0, 0);
  return textura(cv, { color: false });
}

export interface Capa {
  map: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
}

const rgb = (h: number): [number, number, number] => [(h >> 16) & 255, (h >> 8) & 255, h & 255];

/** Asfalto con árido, rodadas, parches y pintura gastada. u = a lo ancho, v = a lo largo (una baldosa = 8 m). */
export function asfalto(base: number, linea: number, pintura = true): Capa {
  const S = 1024;
  const { cv, c } = lienzo(S);
  const grano = ruidoRepetible(S, 512, 256, 2, 11);
  const mancha = ruidoRepetible(S, 4, 4, 5, 23);
  const grieta = ruidoRepetible(S, 7, 7, 4, 41);
  const alt = new Float32Array(S * S);
  const img = c.createImageData(S, S);
  const [r, g, b] = rgb(base);
  const rnd = azar(5);
  for (let i = 0; i < S * S; i++) {
    const u = (i % S) / S;
    const rodada = !pintura ? 0 : Math.exp(-(((u - 0.29) / 0.075) ** 2)) + Math.exp(-(((u - 0.71) / 0.075) ** 2));
    const borde = !pintura ? 0 : Math.max(0, 1 - Math.min(u, 1 - u) / 0.09);
    const piedra = (grano[i] - 0.5) * 0.3 + (rnd() < 0.04 ? 0.2 : 0) * grano[i];
    const gr = Math.abs(grieta[i] - 0.5) < 0.0035 && mancha[i] > 0.5 ? 1 : 0;
    const k = 1 + piedra + (mancha[i] - 0.5) * 0.3 - rodada * 0.2 + borde * 0.16 - gr * 0.4;
    alt[i] = grano[i] * 0.4 - gr * 0.4;
    img.data[i * 4] = Math.min(255, r * k * (1 + borde * 0.08));
    img.data[i * 4 + 1] = Math.min(255, g * k * (1 + borde * 0.04));
    img.data[i * 4 + 2] = Math.min(255, b * k);
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  if (!pintura) return { map: textura(cv), normalMap: normalesDe(alt, S, 2.2) };
  // pintura: bordes continuos y eje discontinuo, comidos por el árido
  const p = lienzo(S);
  p.c.fillStyle = `#${linea.toString(16).padStart(6, '0')}`;
  p.c.fillRect(S * 0.035, 0, S * 0.02, S);
  p.c.fillRect(S * 0.945, 0, S * 0.02, S);
  p.c.fillRect(S * 0.491, S * 0.06, S * 0.018, S * 0.34);
  p.c.fillRect(S * 0.491, S * 0.56, S * 0.018, S * 0.34);
  const pi = p.c.getImageData(0, 0, S, S);
  for (let i = 0; i < S * S; i++) if (pi.data[i * 4 + 3]) pi.data[i * 4 + 3] = 235 * Math.min(1, Math.max(0, (mancha[i] * 0.7 + grano[i] * 0.45 - 0.22) * 4));
  p.c.putImageData(pi, 0, 0);
  c.drawImage(p.cv, 0, 0);
  return { map: textura(cv), normalMap: normalesDe(alt, S, 2.2) };
}

/** Césped segado: miles de briznas sobre tierra. */
export function cesped(claro = '#8cc63f', medio = '#5a9a2c', oscuro = '#2f6a1e'): Capa {
  const S = 512;
  const { cv, c } = lienzo(S);
  c.fillStyle = medio;
  c.fillRect(0, 0, S, S);
  const n = ruidoRepetible(S, 5, 5, 4, 71);
  const rnd = azar(17);
  c.lineCap = 'round';
  for (let i = 0; i < 15000; i++) {
    const x = rnd() * S;
    const y = rnd() * S;
    const v = n[(y | 0) * S + (x | 0)] + (rnd() - 0.5) * 0.5 + (i / 15000 - 0.5) * 0.35;
    c.strokeStyle = v > 0.6 ? claro : v > 0.42 ? medio : oscuro;
    c.globalAlpha = 0.55 + rnd() * 0.4;
    c.lineWidth = 1 + rnd() * 1.4;
    const a = -Math.PI / 2 + (rnd() - 0.5) * 2.2;
    const l = 5 + rnd() * 10;
    for (const ox of x < 16 ? [0, S] : x > S - 16 ? [0, -S] : [0]) for (const oy of y < 16 ? [0, S] : y > S - 16 ? [0, -S] : [0]) {
      c.beginPath();
      c.moveTo(x + ox, y + oy);
      c.quadraticCurveTo(x + ox + Math.cos(a) * l * 0.5, y + oy + Math.sin(a) * l * 0.6, x + ox + Math.cos(a) * l, y + oy + Math.sin(a) * l);
      c.stroke();
    }
  }
  const d = c.getImageData(0, 0, S, S).data;
  const alt = new Float32Array(S * S);
  for (let i = 0; i < alt.length; i++) alt[i] = d[i * 4 + 1] / 255;
  return { map: textura(cv), normalMap: normalesDe(alt, S, 1.6) };
}

/** Roca caliza con estratos y grietas (gris neutro: el color lo da cada montaña). */
export function roca(): Capa {
  const S = 512;
  const { cv, c } = lienzo(S);
  const a = ruidoRepetible(S, 4, 4, 7, 3);
  const vert = ruidoRepetible(S, 14, 3, 5, 9); // chorreras verticales
  const est = ruidoRepetible(S, 2, 12, 5, 15); // estratos
  const alt = new Float32Array(S * S);
  const img = c.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const cresta = 1 - Math.abs(vert[i] - 0.5) * 2;
    alt[i] = a[i] * 0.9 + est[i] * 0.5 + (1 - cresta ** 10) * 0.3;
    const v = Math.min(255, Math.max(30, 255 * (0.34 + a[i] * 0.42 + est[i] * 0.34 - cresta ** 14 * 0.12)));
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v * 0.985;
    img.data[i * 4 + 2] = v * 0.955;
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return { map: textura(cv), normalMap: normalesDe(alt, S, 9) };
}

/** Rizos de agua: solo relieve. */
export function rizos(): THREE.CanvasTexture {
  const S = 256;
  return normalesDe(ruidoRepetible(S, 6, 6, 4, 33), S, 5);
}

function hoja(c: Lienzo, x: number, y: number, ang: number, largo: number, ancho: number, color: string, nervio: string): void {
  c.save();
  c.translate(x, y);
  c.rotate(ang);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(0, 0);
  c.quadraticCurveTo(largo * 0.35, -ancho, largo, 0);
  c.quadraticCurveTo(largo * 0.35, ancho, 0, 0);
  c.fill();
  c.strokeStyle = nervio;
  c.lineWidth = Math.max(0.6, ancho * 0.14);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(largo * 0.92, 0);
  c.stroke();
  c.restore();
}

/** Extiende el color bajo lo transparente para que al alejarse no salga un cerco oscuro. */
function follaje(cv: HTMLCanvasElement, c: Lienzo, media: string): THREE.CanvasTexture {
  const W = cv.width;
  const H = cv.height;
  const img = c.getImageData(0, 0, W, H);
  const m = parseInt(media.slice(1), 16);
  const [r, g, b] = rgb(m);
  for (let i = 0; i < img.data.length; i += 4) {
    const a = img.data[i + 3] / 255;
    if (a < 0.6) {
      img.data[i] = r + (img.data[i] - r) * a;
      img.data[i + 1] = g + (img.data[i + 1] - g) * a;
      img.data[i + 2] = b + (img.data[i + 2] - b) * a;
    }
  }
  // Los datos van sin premultiplicar: el lienzo perdería el color de lo transparente
  const t = new THREE.DataTexture(new Uint8Array(img.data.buffer.slice(0)), W, H, THREE.RGBAFormat);
  t.flipY = true;
  t.colorSpace = THREE.SRGBColorSpace;
  t.generateMipmaps = true;
  t.minFilter = THREE.LinearMipmapLinearFilter;
  t.magFilter = THREE.LinearFilter;
  t.anisotropy = 4;
  t.needsUpdate = true;
  return t as unknown as THREE.CanvasTexture;
}

/** Rama de bambú: hojas largas que cuelgan. */
export function hojasBambu(): THREE.CanvasTexture {
  const S = 512;
  const { cv, c } = lienzo(S);
  const rnd = azar(61);
  const tonos = ['#3f7d22', '#5b9c2c', '#79b83a', '#9ccc4e', '#2f6420'];
  for (let k = 0; k < 9; k++) {
    let x = S * 0.5;
    let y = S * 0.3;
    let a = (k / 8) * Math.PI * 1.3 - Math.PI * 0.15;
    c.strokeStyle = '#6f8f3a';
    c.lineWidth = 3;
    for (let j = 0; j < 9; j++) {
      const nx = x + Math.cos(a) * 24;
      const ny = y + Math.sin(a) * 24 - 5;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(nx, ny);
      c.stroke();
      x = nx;
      y = ny;
      a += (Math.PI / 2 - a) * 0.12;
      for (let h = 0; h < 4; h++) hoja(c, x, y, a + (rnd() - 0.5) * 1.9, 42 + rnd() * 46, 5 + rnd() * 4, tonos[(rnd() * 5) | 0], 'rgba(230,255,170,.35)');
    }
  }
  return follaje(cv, c, '#4f8c28');
}

/** Racimo de copa de árbol. `tonos` de oscuro a claro; `flor` = pétalos en vez de hojas. */
export function hojasArbol(tonos: string[], flor = false): THREE.CanvasTexture {
  const S = 512;
  const { cv, c } = lienzo(S);
  const rnd = azar(tonos.length * 31 + (flor ? 7 : 0));
  const N = flor ? 1500 : 900;
  for (let i = 0; i < N; i++) {
    const k = i / N;
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * S * 0.41 * (0.82 + 0.18 * Math.sin(a * 5 + 1));
    const x = S / 2 + Math.cos(a) * r;
    const y = S / 2 + Math.sin(a) * r;
    const luz = Math.min(tonos.length - 1, Math.max(0, Math.floor((k * 0.75 + (0.5 - y / S) * 0.5 + rnd() * 0.35) * tonos.length)));
    if (flor) {
      const t = 6 + rnd() * 6;
      c.fillStyle = tonos[luz];
      for (let p = 0; p < 5; p++) {
        c.beginPath();
        c.ellipse(x + Math.cos((p / 5) * 6.283 + a) * t * 0.6, y + Math.sin((p / 5) * 6.283 + a) * t * 0.6, t * 0.55, t * 0.42, (p / 5) * 6.283 + a, 0, 7);
        c.fill();
      }
      c.fillStyle = '#c23a6a';
      c.fillRect(x - 1, y - 1, 2, 2);
    } else hoja(c, x, y, a + (rnd() - 0.5) * 1.6, 20 + rnd() * 20, 6 + rnd() * 5, tonos[luz], 'rgba(255,255,220,.22)');
  }
  return follaje(cv, c, tonos[Math.floor(tonos.length / 2)]);
}

/** Mata de hierba alta para plantar en tarjetas. */
export function mataHierba(): THREE.CanvasTexture {
  const { cv, c } = lienzo(256, 128);
  const rnd = azar(83);
  const tonos = ['#2f6a1e', '#4a8a26', '#6fae34', '#96cc4c', '#b7dd66'];
  for (let i = 0; i < 90; i++) {
    const x = 14 + rnd() * 228;
    const h = 45 + rnd() * 75;
    const d = (rnd() - 0.5) * 46;
    c.fillStyle = tonos[Math.min(4, ((i / 90) * 4 + rnd()) | 0)];
    c.beginPath();
    c.moveTo(x - 3, 128);
    c.quadraticCurveTo(x + d * 0.2, 128 - h * 0.6, x + d, 128 - h);
    c.quadraticCurveTo(x + d * 0.35 + 3, 128 - h * 0.55, x + 3.5, 128);
    c.fill();
  }
  for (let i = 0; i < 7; i++) {
    const x = 20 + rnd() * 216;
    const y = 14 + rnd() * 40;
    c.fillStyle = ['#fff4d6', '#ffd24a', '#ff9ab8'][i % 3];
    for (let p = 0; p < 5; p++) {
      c.beginPath();
      c.arc(x + Math.cos(p * 1.257) * 4, y + Math.sin(p * 1.257) * 4, 3, 0, 7);
      c.fill();
    }
  }
  return follaje(cv, c, '#5a9a2c');
}

/** Ríos de lava que bajan por la ladera (blanco = lava). */
export function vetasLava(): THREE.CanvasTexture {
  const S = 512;
  const { cv, c } = lienzo(S);
  const a = ruidoRepetible(S, 7, 3, 5, 52);
  const b = ruidoRepetible(S, 3, 3, 4, 88);
  const img = c.createImageData(S, S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const i = y * S + x;
    const ancho = 0.004 + 0.02 * (1 - y / S); // más anchos junto al cráter
    const v = Math.max(0, 1 - Math.abs(a[i] - 0.5) / ancho) * Math.min(1, Math.max(0, (b[i] - 0.4) * 7));
    img.data[i * 4] = 255 * Math.min(1, v * 1.4);
    img.data[i * 4 + 1] = 255 * v * v;
    img.data[i * 4 + 2] = 90 * v ** 4;
    img.data[i * 4 + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return textura(cv);
}

/** Calzada mojada de noche: luces de colores derramadas, bordes de neón y charcos lisos. `e` = calzada / ancho entre muros. */
export function neonMojado(e: number): { brillo: THREE.CanvasTexture; rugoso: THREE.CanvasTexture } {
  const S = 512;
  const { cv, c } = lienzo(S);
  c.fillStyle = '#000';
  c.fillRect(0, 0, S, S);
  c.globalCompositeOperation = 'lighter';
  const rnd = azar(29);
  for (let i = 0; i < 26; i++) {
    const x = (i % 2 ? 0.05 + rnd() * 0.3 : 0.65 + rnd() * 0.3) * S;
    const y = rnd() * S;
    const rx = (0.05 + rnd() * 0.09) * S;
    const ry = (0.05 + rnd() * 0.08) * S;
    const col = ['255,60,160', '40,220,255', '255,170,70', '150,90,255'][i % 4];
    for (const oy of [-S, 0, S]) {
      c.save();
      c.translate(x, y + oy);
      c.scale(rx, ry);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, `rgba(${col},.3)`);
      g.addColorStop(1, `rgba(${col},0)`);
      c.fillStyle = g;
      c.fillRect(-1, -1, 2, 2);
      c.restore();
    }
  }
  for (const [l, col] of [[-1, '#ff3fa0'], [1, '#3ff0ff']] as [number, string][]) {
    const x = S * (0.5 + (l * e) / 2);
    c.fillStyle = col;
    c.globalAlpha = 0.16;
    c.fillRect(x - 16, 0, 32, S);
    c.globalAlpha = 1;
    c.fillRect(x - 3, 0, 6, S);
  }
  // eje discontinuo: un trazo cada 6 m (la baldosa mide 60)
  c.fillStyle = '#dfe8ff';
  for (let k = 0; k < 10; k++) c.fillRect(S * 0.5 - 2, (k / 10) * S, 4, S * 0.045);
  const r = lienzo(S);
  const n = ruidoRepetible(S, 5, 5, 5, 64);
  const img = r.c.createImageData(S, S);
  for (let i = 0; i < S * S; i++) {
    const charco = Math.min(1, Math.max(0, (n[i] - 0.46) * 9));
    img.data[i * 4 + 1] = 255 * (0.5 - charco * 0.42);
    img.data[i * 4 + 3] = 255;
  }
  r.c.putImageData(img, 0, 0);
  return { brillo: textura(cv), rugoso: textura(r.cv, { color: false }) };
}
