// v37 · Sopa de letras: sonido sintetizado (sin ficheros). Cada ficha que toca el dedo pulsa una cuerda de guzheng, una nota más
// arriba en la escala pentatónica; al encontrar la palabra suena el arpegio, más agudo cuanto mayor es la racha.
let ctx = null, salida = null;
const encendido = () => {
  try { return localStorage.getItem("dele_sound_enabled") !== "false"; } catch { return true; }
};
function audio() {
  if (!encendido()) return null;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume?.()?.catch?.(() => {});
    if (!salida) {
      salida = ctx.createGain(); salida.gain.value = 0.5;
      // sala: un eco corto que redondea la cuerda
      const eco = ctx.createDelay(0.5), vuelta = ctx.createGain(), filtro = ctx.createBiquadFilter();
      eco.delayTime.value = 0.17; vuelta.gain.value = 0.26; filtro.type = "lowpass"; filtro.frequency.value = 2600;
      salida.connect(ctx.destination); salida.connect(eco); eco.connect(filtro).connect(vuelta).connect(eco); vuelta.connect(ctx.destination);
    }
    return ctx;
  } catch { return null; }
}
const PENTA = [0, 2, 4, 7, 9];
const nota = (i, base = 293.66) => base * 2 ** ((PENTA[((i % 5) + 5) % 5] + 12 * Math.floor(i / 5)) / 12);

const cuerdas = new Map();
/** Cuerda pulsada (Karplus-Strong): se calcula una vez por nota */
function cuerda(c, f) {
  const k = Math.round(f);
  if (cuerdas.has(k)) return cuerdas.get(k);
  const sr = c.sampleRate, N = Math.max(2, Math.round(sr / f)), n = Math.round(sr * 0.9), b = c.createBuffer(1, n, sr), d = b.getChannelData(0), anillo = Float32Array.from({ length: N }, () => Math.random() * 2 - 1);
  for (let i = 1; i < N; i++) anillo[i] = anillo[i] * 0.6 + anillo[i - 1] * 0.4;
  for (let i = 0; i < n; i++) { const j = i % N, s = anillo[j]; anillo[j] = (s + anillo[(j + 1) % N]) * 0.4975; d[i] = s * Math.min(1, i / 40) * Math.min(1, (n - i) / 2000); }
  cuerdas.set(k, b);
  return b;
}
function pulsar(f, cuando = 0, vol = 0.5) {
  const c = audio(); if (!c) return;
  const s = c.createBufferSource(), g = c.createGain(); s.buffer = cuerda(c, f); g.gain.value = vol; s.connect(g).connect(salida); s.start(c.currentTime + cuando);
}
function tono(f0, f1, dur, vol, tipo = "sine", cuando = 0) {
  const c = audio(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + cuando;
  o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(salida); o.start(t); o.stop(t + dur + 0.02);
}
export const sonido = {
  paso: (i, racha = 0) => pulsar(nota(i + Math.min(racha, 5)), 0, 0.42),
  casi: () => tono(1760, 1980, 0.16, 0.05),
  hallada: (racha = 1) => { [0, 2, 4, 5, 7].forEach((k, i) => pulsar(nota(k + Math.min(racha - 1, 6)), i * 0.055, 0.5)); tono(150, 62, 0.3, 0.32); },
  fallo: () => { tono(170, 92, 0.2, 0.26, "triangle"); tono(121, 70, 0.26, 0.16, "triangle", 0.05); },
  posar: () => tono(420, 180, 0.05, 0.05, "triangle"),
  abrir: () => { for (let i = 0; i < 16; i++) pulsar(nota(i, 220), i * 0.075, 0.42); [0, 2, 4, 7, 9].forEach((k) => pulsar(nota(k, 293.66), 1.32, 0.5)); tono(74, 48, 1.8, 0.5, "sine", 1.3); },
};
