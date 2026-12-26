// v40 · Sonidos de la noche de los faroles hechos al vuelo con WebAudio (sin ficheros). Quien llama comprueba que el sonido esté encendido.
let ctx = null, base = null;
function audio() { try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch { ctx = null; } return ctx; }
function salida(c, t, dura, vol, ataque) { const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dura); g.connect(c.destination); return g; }
function nota(f, dura, vol, a = f, en = 0) { const c = audio(); if (!c) return; const t = c.currentTime + en, o = c.createOscillator(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + dura); o.connect(salida(c, t, dura, vol, 0.006)); o.start(t); o.stop(t + dura + 0.02); }
function aire(dura, vol, f, a, en = 0, ataque = dura * 0.35) {
  const c = audio(); if (!c) return;
  if (!base || base.sampleRate !== c.sampleRate) { base = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = base.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + en, s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = base; s.loop = true; b.type = "bandpass"; b.Q.value = 0.8; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(a, t + dura); s.connect(b); b.connect(salida(c, t, dura, vol, ataque)); s.start(t); s.stop(t + dura + 0.02);
}
export const sonar = {
  viento: () => aire(0.8, 0.09, 300, 900),
  agua: () => { aire(0.4, 0.13, 1500, 380, 0, 0.01); nota(300, 0.16, 0.12, 110); nota(520, 0.1, 0.05, 900, 0.12); },
  loto: (i) => nota([523, 587, 659, 784, 880, 1047][i % 6], 0.9, 0.05),
  prender: () => [0, 1, 2, 3, 4, 5].forEach((i) => nota(392 * 1.122 ** (i * 2), 0.8, 0.035, undefined, i * 0.13)),
  travesia: () => { aire(1.7, 0.08, 260, 700); aire(1.1, 0.05, 900, 400, 0.5); },
  cohete: (en) => { aire(0.4, 0.03, 900, 2400, en); nota(120, 0.5, 0.14, 45, en + 0.42); aire(0.9, 0.06, 2600, 700, en + 0.42, 0.01); },
};
