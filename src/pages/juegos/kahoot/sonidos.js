// Sonidos del plató, hechos al momento con Web Audio (sin ficheros): tambor, gong, redoble, aplausos…
// `abrir()` se llama dentro del toque en «Jugar»: en iPhone y WeChat solo así suena lo demás.
let ctx = null, sal = null, ruidoB = null, mudo = false;

export function abrir() {
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      const c = ctx.createDynamicsCompressor();
      sal = ctx.createGain(); sal.gain.value = 0.75; sal.connect(c); c.connect(ctx.destination);
      ruidoB = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
      const d = ruidoB.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume();
  } catch { ctx = null; }
}
export const silenciar = (s) => { mudo = s; };
const listo = () => ctx && !mudo && ctx.state === "running";

function tono(f0, f1, dur, vol, { tipo = "sine", en = 0, ataque = 0.004 } = {}) {
  const t = ctx.currentTime + en, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.6);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(sal); o.start(t); o.stop(t + dur + 0.02);
}
function ruido(dur, vol, { f0 = 1200, f1 = f0, q = 0.8, en = 0, ataque = 0.004, tipo = "bandpass" } = {}) {
  const t = ctx.currentTime + en, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruidoB; f.type = tipo; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(sal); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
const si = (fn) => (...a) => { if (listo()) fn(...a); };

export const tambor = si((fuerza = 1, en = 0) => { tono(128, 48, 0.34, 0.5 * fuerza, { en }); ruido(0.05, 0.16 * fuerza, { f0: 900, en }); });
export const aro = si((en = 0) => { tono(820, 640, 0.05, 0.09, { tipo: "triangle", en }); ruido(0.03, 0.07, { f0: 3200, en }); });
export const gong = si((fuerza = 1) => {
  [[92, 3.2, 0.3], [138, 2.6, 0.2], [187, 2.3, 0.15], [251, 1.9, 0.1], [334, 1.4, 0.07], [472, 1, 0.05]].forEach(([f, d, v], i) => tono(f * 1.02, f, d, v * fuerza, { ataque: 0.008 + i * 0.012 }));
  ruido(0.9, 0.08 * fuerza, { f0: 3800, f1: 900, ataque: 0.05 });
});
export const redoble = si((ms) => { const n = Math.round(ms / 55); for (let i = 0; i < n; i++) tambor(0.22 + (0.5 * i) / n, (i * 55) / 1000); });
export const zas = si((en = 0) => ruido(0.26, 0.13, { f0: 500, f1: 3600, q: 1.4, en, ataque: 0.09 }));
export const golpe = si((en = 0) => { tono(180, 60, 0.18, 0.32, { en }); ruido(0.07, 0.14, { f0: 1800, en }); });
export const encierra = si(() => { tono(300, 210, 0.12, 0.2, { tipo: "triangle" }); redoble(380); });
export const acierto = si((racha = 1) => {
  const base = 523.25 * 2 ** (Math.min(racha - 1, 7) / 12); // cada acierto seguido suena medio tono más alto
  [1, 1.25, 1.5, 2].forEach((r, i) => { tono(base * r, base * r, 0.5, 0.12, { tipo: "triangle", en: i * 0.065 }); tono(base * r * 2, base * r * 2, 0.3, 0.035, { en: i * 0.065 }); });
});
export const fallo = si(() => { tono(196, 92, 0.7, 0.2, { tipo: "triangle" }); tono(185, 87, 0.7, 0.09, { tipo: "sawtooth" }); ruido(0.16, 0.2, { f0: 2600, f1: 700 }); });
export const aplausos = si((s = 1.6, vol = 1) => { for (let i = 0; i < 46 * s; i++) ruido(0.035, (0.03 + Math.random() * 0.05) * vol, { f0: 900 + Math.random() * 1500, en: Math.random() ** 1.4 * s, q: 1.2 }); });
export const ficha = si((i = 0) => tono(660 * 2 ** (i / 12), 660 * 2 ** (i / 12), 0.14, 0.09, { tipo: "triangle" }));
export const cohete = si(() => { ruido(0.12, 0.2, { f0: 260, f1: 90, tipo: "lowpass", en: 0.02 }); ruido(0.7, 0.05, { f0: 5200, f1: 2600, en: 0.12, ataque: 0.1 }); });
export const fanfarria = si(() => {
  [[0, 392], [0.14, 523], [0.28, 659], [0.42, 784]].forEach(([en, f]) => { tono(f, f, 0.32, 0.1, { tipo: "sawtooth", en, ataque: 0.02 }); tono(f / 2, f / 2, 0.32, 0.12, { tipo: "triangle", en }); });
  [523, 659, 784, 1046].forEach((f) => tono(f, f, 1.5, 0.065, { tipo: "sawtooth", en: 0.62, ataque: 0.03 })); tambor(1, 0.62);
});
