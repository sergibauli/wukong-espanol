// Qué se oye en una grabación corta: dónde hay voz (roca), dónde solo aire (viento) y cuántos golpes de lengua.
// Todo se calcula en el propio aparato, sin enviar el audio a ningún sitio. Solo se afirma lo que se puede medir bien.

export const HZ = 16000;
const PASO = 80; // 5 ms
export const POR_S = HZ / PASO; // valores por segundo

/** Un canal a 16 kHz, con el filtrado suficiente para no meter ruido al bajar de frecuencia. */
export const a16k = (buffer) => bajar(buffer.getChannelData(0), buffer.sampleRate);
export function bajar(x, hz) {
  const r = hz / HZ, n = Math.floor(x.length / r), o = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = Math.floor(i * r), b = Math.max(a + 1, Math.min(x.length, Math.floor((i + 1) * r)));
    let s = 0;
    for (let j = a; j < b; j++) s += x[j];
    o[i] = s / (b - a);
  }
  return o;
}
// Filtro de segundo orden (Butterworth)
function filtro(x, f, alto) {
  const w = (2 * Math.PI * f) / HZ, c = Math.cos(w), al = Math.sin(w) / Math.SQRT2, a0 = 1 + al;
  const b0 = (alto ? (1 + c) / 2 : (1 - c) / 2) / a0, b1 = (alto ? -(1 + c) : 1 - c) / a0, a1 = (-2 * c) / a0, a2 = (1 - al) / a0;
  const o = new Float32Array(x.length);
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < x.length; i++) {
    const y = b0 * x[i] + b1 * x1 + b0 * x2 - a1 * y1 - a2 * y2;
    x2 = x1; x1 = x[i]; y2 = y1; y1 = y; o[i] = y;
  }
  return o;
}
function fuerza(x, ancho) {
  const n = Math.floor(x.length / PASO), o = new Float32Array(n), m = ancho / 2;
  for (let i = 0; i < n; i++) {
    const c = i * PASO + PASO / 2, a = Math.max(0, c - m), b = Math.min(x.length, c + m);
    let s = 0;
    for (let j = a; j < b; j++) s += x[j] * x[j];
    o[i] = Math.sqrt(s / Math.max(1, b - a));
  }
  return o;
}
/** Periodicidad (0–1) de cada tramo: cerca de 1 si vibran las cuerdas vocales. Autocorrelación entre 70 y 400 Hz. */
function periodicidad(x) {
  const n = Math.floor(x.length / PASO), o = new Float32Array(n), M = 480, L0 = Math.floor(HZ / 400), L1 = Math.floor(HZ / 70);
  for (let i = 0; i < n; i++) {
    const a = i * PASO + PASO / 2 - M / 2;
    if (a < 0 || a + M + L1 >= x.length) continue;
    let mejor = 0, e0 = 1e-9;
    for (let j = 0; j < M; j += 2) e0 += x[a + j] ** 2;
    for (let l = L0; l <= L1; l += 2) {
      let s = 0, e = 1e-9;
      for (let j = 0; j < M; j += 2) { const v = x[a + j + l]; s += x[a + j] * v; e += v * v; }
      const r = s / Math.sqrt(e0 * e);
      if (r > mejor) mejor = r;
    }
    o[i] = mejor;
  }
  return o;
}
const cuantil = (x, q) => { const y = [...x].sort((a, b) => a - b); return y[Math.min(y.length - 1, Math.floor(y.length * q))] || 0; };

/**
 * @returns null si no hay voz clara, o { voz, aire (0–1, POR_S valores por segundo), a, b (primer y último valor con sonido), dura (s), medidas }
 */
export function analizar(muestras) {
  const x = muestras, limpio = filtro(x, 60, true), bajo = filtro(limpio, 900, false), alto = filtro(limpio, 2200, true);
  const total = fuerza(limpio, 160), grave = fuerza(bajo, 200), agudo = fuerza(alto, 128), per = periodicidad(bajo), n = total.length;
  if (n < 20) return null;
  const pico = cuantil(total, 0.985), suelo = Math.max(1e-4, cuantil(total, 0.1));
  if (pico < 0.006 || pico < suelo * 3.5) return null;
  const umbral = Math.max(suelo * 2.6, pico * 0.035), sueloGrave = Math.max(1e-4, cuantil(grave, 0.1)), picoGrave = cuantil(grave, 0.985);
  const sueloAgudo = Math.max(5e-5, cuantil(agudo, 0.1));
  const sonora = new Uint8Array(n);
  for (let i = 0; i < n; i++) sonora[i] = per[i] > 0.62 && grave[i] > Math.max(sueloGrave * 3, picoGrave * 0.04) ? 1 : 0;
  // un hueco o un acierto suelto de menos de 15 ms no cuenta
  for (let i = 1; i < n - 1; i++) if (sonora[i] !== sonora[i - 1] && sonora[i] !== sonora[i + 1]) sonora[i] = sonora[i - 1];
  // la sílaba es el tramo con más energía; lo que quede separado más de 0,3 s fuera de él es ruido
  const suena = (i) => total[i] > umbral || (sonora[i] && total[i] > umbral * 0.6);
  let m = 0;
  for (let i = 0; i < n; i++) if (total[i] > total[m]) m = i;
  let a = m, b = m, calla = 0;
  for (let i = m; i >= 0 && calla < 60; i--) if (suena(i)) { a = i; calla = 0; } else calla++;
  calla = 0;
  for (let i = m; i < n && calla < 60; i++) if (suena(i)) { b = i; calla = 0; } else calla++;
  const voz = new Float32Array(n), aire = new Float32Array(n), picoAgudo = Math.max(cuantil(agudo, 0.985), pico * 0.12);
  for (let i = 0; i < n; i++) {
    const dentro = i >= a && i <= b;
    voz[i] = dentro && sonora[i] ? Math.min(1, total[i] / pico) : 0;
    aire[i] = dentro && !sonora[i] ? Math.min(1, Math.max(0, agudo[i] - sueloAgudo * 1.5) / picoAgudo) : 0;
  }
  return { voz, aire, a, b, dura: (b - a + 1) / POR_S, corte: x.reduce((k, v) => k + (Math.abs(v) > 0.985), 0) > 40, medidas: medir({ total, grave, agudo, sonora, a, b, n, pico, picoGrave, sueloAgudo, x: limpio }) };
}

function medir({ total, grave, agudo, sonora, a, b, pico, picoGrave, sueloAgudo, x }) {
  const ms = 1000 / POR_S;
  // la vocal: primer tramo sonoro fuerte de 40 ms o más
  let v = a;
  for (; v <= b; v++) {
    let k = 0;
    while (v + k <= b && sonora[v + k] && grave[v + k] > picoGrave * 0.3) k++;
    if (k * ms >= 40) break;
    v += k;
  }
  if (v > b) return { vocal: false };
  // hacia atrás desde la vocal: voz seguida (floja) o aire
  let i = v;
  while (i > a && sonora[i - 1]) i--;
  const antes = (v - i) * ms, llegaVoz = i;
  let j = i - 1, ruido = 0, hueco = 0;
  for (; j >= a && hueco * ms < 25; j--) if (agudo[j] > sueloAgudo * 3 || total[j] > pico * 0.03) { ruido += hueco + 1; hueco = 0; } else hueco++;
  // golpes: valles rápidos de la fuerza dentro del tramo sonoro
  const g = golpes(x, a, b);
  return { vocal: true, antes, soplo: ruido * ms, inicioVoz: llegaVoz, inicioVocal: v, golpes: g.n, ritmo: g.ritmo, sorda: sonora.slice(a, b + 1).reduce((s, q) => s + !q, 0) * ms };
}

/** Golpes de la lengua (r, rr): cortes de 8–45 ms en la energía media, contados en la envolvente a 1 kHz. */
function golpes(x, a, b) {
  const banda = filtro(filtro(x.subarray(Math.max(0, (a - 6) * PASO), (b + 6) * PASO), 350, true), 3400, false), n = Math.floor(banda.length / 16), e = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    const p = Math.max(0, i * 16 - 56), q = Math.min(banda.length, i * 16 + 72);
    for (let j = p; j < q; j++) s += banda[j] ** 2;
    e[i] = 10 * Math.log10(s / (q - p) + 1e-10);
  }
  const suave = e.map((_, i) => { let s = 0, k = 0; for (let j = Math.max(0, i - 3); j <= Math.min(n - 1, i + 3); j++) (s += e[j]), k++; return s / k; });
  const alto = Math.max(...suave), sitios = [];
  for (let i = 8; i < n - 8; i++) {
    let min = true;
    for (let j = i - 7; j <= i + 7; j++) if (suave[j] < suave[i]) { min = false; break; }
    if (!min) continue;
    let iz = -99, de = -99; // cima a cada lado, a menos de 45 ms
    for (let j = 5; j <= 45; j++) { if (i - j >= 0) iz = Math.max(iz, suave[i - j]); if (i + j < n) de = Math.max(de, suave[i + j]); }
    if (iz - suave[i] > 3.2 && de - suave[i] > 3.2 && iz > alto - 24 && de > alto - 24) { sitios.push(i); i += 12; }
  }
  // seguidos, entre 15 y 60 ms: es una vibración
  let mejor = sitios.length ? 1 : 0, racha = 1, ini = 0, fin = 0;
  for (let k = 1; k < sitios.length; k++) { const d = sitios[k] - sitios[k - 1]; racha = d >= 15 && d <= 62 ? racha + 1 : 1; if (racha > mejor) (mejor = racha), (fin = sitios[k]), (ini = sitios[k - racha + 1]); }
  return { n: mejor, ritmo: mejor > 1 ? Math.round((1000 * (mejor - 1)) / (fin - ini)) : 0 };
}

/** En directo, los últimos ~30 ms: { fuerza (0–1), sonora }. Barato: una sola autocorrelación. */
export function instante(x) {
  const n = 512, a = x.length - n - 232;
  if (a < 0) return { fuerza: 0, sonora: false };
  let e = 0, media = 0;
  for (let j = 0; j < n; j++) media += x[a + j];
  media /= n;
  for (let j = 0; j < n; j++) e += (x[a + j] - media) ** 2;
  const fuerza = Math.sqrt(e / n);
  if (fuerza < 0.004) return { fuerza, sonora: false };
  let mejor = 0;
  for (let l = 40; l <= 228; l += 2) {
    let s = 0, k = 1e-9, m = 1e-9;
    for (let j = 0; j < n; j += 2) { const p = x[a + j] - media, q = x[a + j + l] - media; s += p * q; k += p * p; m += q * q; }
    mejor = Math.max(mejor, s / Math.sqrt(k * m));
  }
  return { fuerza, sonora: mejor > 0.55 };
}

/** WAV de 16 bits para volver a oír la grabación. */
export function aWav(x, hz) {
  const b = new DataView(new ArrayBuffer(44 + x.length * 2)), t = (p, s) => [...s].forEach((c, i) => b.setUint8(p + i, c.charCodeAt(0)));
  t(0, "RIFF"); b.setUint32(4, 36 + x.length * 2, true); t(8, "WAVEfmt "); b.setUint32(16, 16, true); b.setUint16(20, 1, true); b.setUint16(22, 1, true);
  b.setUint32(24, hz, true); b.setUint32(28, hz * 2, true); b.setUint16(32, 2, true); b.setUint16(34, 16, true); t(36, "data"); b.setUint32(40, x.length * 2, true);
  for (let i = 0; i < x.length; i++) b.setInt16(44 + i * 2, Math.max(-1, Math.min(1, x[i])) * 32767, true);
  return new Blob([b], { type: "audio/wav" });
}
