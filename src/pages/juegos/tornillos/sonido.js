// v38 · Tornillos: sonidos hechos al momento (sin ficheros): trinquete, metal, vidrio y puerta.
let ctx = null, sala = null;
function audio() {
  try {
    if (localStorage.getItem("dele_sound_enabled") === "false") return null;
    ctx ??= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume?.()?.catch?.(() => {});
    if (!sala) { sala = ctx.createGain(); sala.gain.value = 0.5; sala.connect(ctx.destination); }
    return ctx;
  } catch { return null; }
}
function tono(f, dur, vol, { a = f, tipo = "sine", en = 0 } = {}) { const c = audio(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + en; o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(sala); o.start(t); o.stop(t + dur + 0.02); }
function roce(dur, vol, f, en = 0) { const c = audio(); if (!c) return; const n = Math.round(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), q = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; q.type = "bandpass"; q.frequency.value = f; q.Q.value = 1.4; g.gain.value = vol; s.connect(q).connect(g).connect(sala); s.start(c.currentTime + en); }
const NOTAS = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
export const sonido = {
  girar: () => { for (let i = 0; i < 6; i++) roce(0.03, 0.34, 2600 + i * 260, i * 0.034); },
  encaja: (i = 0) => { tono(NOTAS[Math.min(7, i)], 0.5, 0.26); tono(NOTAS[Math.min(7, i)] * 2.76, 0.16, 0.08); roce(0.05, 0.3, 3800); },
  suelto: () => { tono(330, 0.14, 0.16, { a: 250, tipo: "triangle" }); roce(0.05, 0.25, 2200); },
  no: () => { tono(196, 0.16, 0.2, { a: 150, tipo: "triangle" }); tono(147, 0.2, 0.16, { a: 110, tipo: "triangle", en: 0.07 }); },
  cae: () => { roce(0.5, 0.2, 900); [2093, 2637, 3136].forEach((f, i) => tono(f, 0.7, 0.05, { en: 0.05 + i * 0.05 })); },
  caja: (r = 0) => [0, 2, 4, 5].forEach((k, i) => tono(NOTAS[Math.min(7, k + Math.min(2, r))], 0.6, 0.22, { en: i * 0.07 })),
  puerta: () => { roce(1.5, 0.35, 320); tono(92, 1.6, 0.3, { a: 58 }); [0, 2, 3, 5, 7].forEach((k, i) => tono(NOTAS[k], 1.3, 0.16, { en: 0.7 + i * 0.1 })); },
};
