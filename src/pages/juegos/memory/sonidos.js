// v37 · Memory: sonidos sintetizados (sin ficheros). Papel y laca al mover cartas; cuerda pulsada (古筝) que sube una nota
// de la escala pentatónica con cada pareja seguida. Respetan el botón de silencio (dele_sound_enabled).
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
export const son = {
  cohete() { if (!listo()) return; soplo(0, 0.5, 260, 90, 0.16, 0.7); soplo(0.12, 0.45, 5200, 2600, 0.035, 0.8); },
  voltear() { if (listo()) { soplo(0, 0.17, 900, 3600, 0.16); tono(0.02, 420, 620, 0.06, 0.05); } },
  golpe(f = 1) { if (listo()) { tono(0, 150, 62, 0.13, 0.26 * f); soplo(0, 0.05, 1500, 500, 0.24 * f, 0.7); } },
  union(racha = 1) { if (listo()) { const i = Math.min(racha - 1, NOTAS.length - 3); tono(0, 190, 70, 0.2, 0.24); cuerda(0.01, NOTAS[i]); cuerda(0.08, NOTAS[i + 1], 0.13); cuerda(0.16, NOTAS[i + 2], 0.13); if (racha >= 3) for (let k = 0; k < 5; k++) tono(0.24 + k * 0.05, 1760 + k * 330, 1760 + k * 330, 0.35, 0.028); } },
  fallo() { if (listo()) { tono(0, 208, 190, 0.16, 0.2, "triangle"); tono(0.13, 165, 146, 0.24, 0.2, "triangle"); } },
  album() { if (listo()) tono(0, 1175, 1175, 0.3, 0.05), tono(0.06, 1568, 1568, 0.4, 0.04); },
  final() { if (listo()) { NOTAS.slice(0, 9).forEach((f, i) => cuerda(i * 0.075, f, 0.12)); [293.7, 440, 587.3, 740].forEach((f) => cuerda(0.82, f, 0.12)); tono(0.82, 98, 73, 1.6, 0.3); } },
};

/* Música de fondo improvisada: 古筝 muy suave en la escala pentatónica. Se llena con las parejas (0 a 1) y, al quedar
   dos por encontrar, entran los tambores. `callada()` dice si toca esperar (pausa). */
const ESCALA = [146.8, 164.8, 185, 220, 246.9, 293.7, 329.6, 370, 440, 493.9, 587.3];
let reloj = null, pulso = 0, grado = 5, lleno = 0, tension = false;
export const musica = {
  poner(parte, quedan) { lleno = parte; tension = quedan > 0 && quedan <= 2; },
  sonar(callada) {
    this.parar();
    reloj = setInterval(() => {
      if (document.hidden || callada() || !listo()) return;
      const i = pulso++, fuerte = i % 8 === 0;
      if (fuerte) { cuerda(0, ESCALA[[0, 3, 1, 4][(i / 8) % 4]] / 2, 0.055); grado = 5; }
      if (i % 2 === 0 ? Math.random() < 0.75 : Math.random() < 0.15 + lleno * 0.5) {
        grado = Math.max(2, Math.min(ESCALA.length - 1, grado + Math.round(Math.random() * 4 - 2)));
        cuerda(Math.random() * 0.02, ESCALA[grado], 0.034 + lleno * 0.014);
        if (lleno > 0.4 && Math.random() < 0.4) cuerda(0.19, ESCALA[Math.max(0, grado - 2)], 0.026);
      }
      if (tension ? i % 2 === 0 : lleno > 0.6 && i % 4 === 0) { tono(0, 96, 52, 0.26, tension ? 0.15 : 0.08); if (tension && i % 8 === 6) tono(0.19, 112, 60, 0.18, 0.12); }
    }, 380);
  },
  parar() { clearInterval(reloj); reloj = null; pulso = 0; },
};
