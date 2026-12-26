// v40 · Ruleta · sonidos hechos al momento (Web Audio, sin ficheros): lengüeta contra clavijas, viento del giro, gong y fuego.
let ctx = null, sal = null, soplo = null, mudo = false;
export function abrir() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)(); const c = ctx.createDynamicsCompressor();
      sal = ctx.createGain(); sal.gain.value = 0.7; sal.connect(c); c.connect(ctx.destination);
      soplo = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate); const d = soplo.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
  } catch { ctx = null; }
}
export const silenciar = (s) => { mudo = s; };
const si = (fn) => (...a) => { if (ctx && !mudo && ctx.state === "running") fn(...a); };
function tono(f0, f1, dur, vol, { tipo = "sine", en = 0, ataque = 0.003 } = {}) {
  const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur, vol, { f0 = 1200, f1 = f0, q = 0.8, en = 0, ataque = 0.003, tipo = "bandpass" } = {}) {
  const t = ctx.currentTime + en, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = soplo; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(sal); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
/** Clavija: a toda velocidad es un repiqueteo ligero; al frenar, cada golpe pesa más y suena más hondo */
export const clavija = si((vel) => { const k = Math.min(1, Math.abs(vel) / 9), v = 0.2 - 0.12 * k; tono(620 + 900 * k, 380 + 500 * k, 0.05 + 0.04 * (1 - k), v, { tipo: "triangle" }); ruido(0.025, v * 0.8, { f0: 2400 + 1600 * k }); });
export const arranque = si(() => { tono(150, 96, 0.4, 0.14, { tipo: "sawtooth", ataque: 0.1 }); ruido(1.5, 0.2, { f0: 260, f1: 2600, q: 0.6, en: 0.32, ataque: 0.35 }); tono(110, 46, 0.4, 0.4, { en: 0.34 }); });
export const freno = si(() => { ruido(0.7, 0.12, { f0: 3800, f1: 900, q: 5, ataque: 0.04 }); tono(720, 240, 0.6, 0.04, { tipo: "sawtooth" }); });
export const parada = si(() => { [[98, 2.6, 0.32], [147, 2.1, 0.2], [199, 1.8, 0.14], [268, 1.4, 0.09], [391, 1, 0.05]].forEach(([f, d, v], i) => tono(f * 1.02, f, d, v, { ataque: 0.006 + i * 0.01 })); ruido(0.7, 0.07, { f0: 3600, f1: 900, ataque: 0.04 }); });
export const letra = si((i) => { const f = 523.25 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, i)] / 12); tono(f, f, 0.4, 0.11, { tipo: "triangle" }); tono(f * 2, f * 2, 0.25, 0.04); ruido(0.18, 0.035, { f0: 6000 }); });
export const fallo = si(() => { tono(170, 74, 0.32, 0.3, { tipo: "triangle" }); for (let i = 0; i < 4; i++) ruido(0.03, 0.12 - i * 0.025, { f0: 1500, en: i * 0.055 }); });
export const fuego = si((fuerza = 1) => { ruido(0.5, 0.26 * fuerza, { f0: 420, f1: 90, tipo: "lowpass" }); for (let i = 0; i < 26; i++) ruido(0.03, (0.02 + Math.random() * 0.05) * fuerza, { f0: 2600 + Math.random() * 4200, en: 0.05 + Math.random() ** 1.5 * 1.3 }); });
export const cohete = si(() => { ruido(0.5, 0.18, { f0: 240, f1: 70, tipo: "lowpass" }); ruido(0.8, 0.04, { f0: 5200, f1: 2400, en: 0.1, ataque: 0.1 }); });
