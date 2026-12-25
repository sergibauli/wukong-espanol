// v37 · Palabra desordenada: sonidos sintetizados (sin ficheros). Agua, burbujas y 古筝 que sube una nota con cada letra puesta.
// Respetan el botón de silencio (dele_sound_enabled).
let ctx = null, salida = null, ruido = null;
const suena = () => { try { return localStorage.getItem("dele_sound_enabled") !== "false"; } catch { return true; } };
function listo() {
  if (!suena()) return null;
  try {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      salida = ctx.createDynamicsCompressor(); salida.threshold.value = -16;
      const vol = ctx.createGain(); vol.gain.value = 0.85; salida.connect(vol).connect(ctx.destination);
      ruido = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
      const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === "suspended") ctx.resume?.().catch?.(() => {});
    return ctx;
  } catch { return null; }
}
const curva = (g, t, pico, sube, baja) => { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pico, t + sube); g.gain.exponentialRampToValueAtTime(0.0001, t + sube + baja); };
function soplo(cuando, dur, de, a, pico, q = 1.2) {
  const t = ctx.currentTime + cuando, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = ruido; f.type = "bandpass"; f.Q.value = q; f.frequency.setValueAtTime(de, t); f.frequency.exponentialRampToValueAtTime(a, t + dur);
  curva(g, t, pico, dur * 0.3, dur * 0.7); s.connect(f).connect(g).connect(salida); s.start(t, Math.random() * 0.1, dur + 0.05);
}
function tono(cuando, f0, f1, dur, pico, tipo = "sine") {
  const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo; o.frequency.setValueAtTime(f0, t); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur * 0.7);
  curva(g, t, pico, 0.004, dur); o.connect(g).connect(salida); o.start(t); o.stop(t + dur + 0.05);
}
const cuerda = (cuando, f, pico = 0.16) => { tono(cuando, f * 1.012, f, 1.3, pico, "triangle"); tono(cuando, f * 2, f * 2, 0.6, pico * 0.35); tono(cuando, f * 3.01, f * 3, 0.28, pico * 0.18); soplo(cuando, 0.03, 3800, 2200, pico * 0.4); };
const NOTAS = [293.7, 329.6, 370, 440, 493.9, 587.3, 659.3, 740, 880, 987.8];
const burbuja = (cuando, f, pico = 0.12) => tono(cuando, f, f * 1.9, 0.09, pico);
export const son = {
  gota() { if (listo()) { burbuja(0, 520 + Math.random() * 160, 0.1); burbuja(0.07, 760, 0.05); } },
  coge() { if (listo()) { soplo(0, 0.16, 700, 1900, 0.09, 0.8); burbuja(0.03, 430, 0.08); } },
  llega(n = 1) { if (listo()) { cuerda(0, NOTAS[Math.min(n - 1, NOTAS.length - 1)], 0.1); burbuja(0.02, 620, 0.06); } },
  vuelve() { if (listo()) { burbuja(0, 700, 0.08); soplo(0, 0.2, 1500, 500, 0.06, 0.8); } },
  salto(n = 5) { if (!listo()) return; for (let i = 0; i < n; i++) { const t = 0.12 + i * 0.075; soplo(t, 0.34, 700, 3200, 0.13, 0.7); cuerda(t, NOTAS[Math.min(i, NOTAS.length - 1)], 0.09); soplo(t + 0.95, 0.22, 2600, 700, 0.07, 0.7); } },
  puerta() { if (listo()) { [293.7, 440, 587.3, 740].forEach((f, i) => cuerda(i * 0.04, f, 0.1)); tono(0, 98, 73, 1.2, 0.22); } },
  fallo() { if (listo()) { tono(0, 208, 190, 0.16, 0.16, "triangle"); tono(0.13, 165, 146, 0.24, 0.16, "triangle"); soplo(0, 0.4, 900, 260, 0.1, 0.7); } },
};
