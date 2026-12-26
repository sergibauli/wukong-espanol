// v37 · Sonidos de UNO hechos al vuelo con WebAudio (sin ficheros): cada mundo suena a lo suyo cuando cae la carta.
// Quien llama comprueba antes que el sonido esté encendido.
let ctx = null, ruidoBase = null;
function audio() {
  try { ctx ||= new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === "suspended") ctx.resume(); } catch { ctx = null; }
  return ctx;
}
function salida(c, t, dura, vol, ataque = 0.006) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + ataque); g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  g.connect(c.destination);
  return g;
}
function nota(f, dura, vol, { a = f, tipo = "sine", en = 0 } = {}) {
  const c = audio(); if (!c) return;
  const t = c.currentTime + en, o = c.createOscillator();
  o.type = tipo; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(a, t + dura);
  o.connect(salida(c, t, dura, vol)); o.start(t); o.stop(t + dura + 0.02);
}
function aire(dura, vol, f, a, { q = 0.9, en = 0, ataque = dura * 0.3 } = {}) {
  const c = audio(); if (!c) return;
  if (!ruidoBase || ruidoBase.sampleRate !== c.sampleRate) { ruidoBase = c.createBuffer(1, c.sampleRate * 1.5, c.sampleRate); const d = ruidoBase.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const t = c.currentTime + en, s = c.createBufferSource(), b = c.createBiquadFilter();
  s.buffer = ruidoBase; b.type = "bandpass"; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(a, t + dura);
  s.connect(b); b.connect(salida(c, t, dura, vol, ataque)); s.start(t, Math.random() * 0.4); s.stop(t + dura + 0.02);
}

const MUNDO = {
  red: () => { aire(0.9, 0.16, 240, 900, { q: 0.6 }); for (const en of [0.1, 0.19, 0.27, 0.42]) aire(0.03, 0.12, 2600, 1800, { q: 3, en, ataque: 0.002 }); },
  green: () => { nota(880, 0.09, 0.13, { a: 760 }); nota(1180, 0.1, 0.1, { a: 1040, en: 0.09 }); aire(0.7, 0.05, 3200, 5200, { en: 0.08 }); },
  blue: () => { [[420, 980, 0], [520, 1240, 0.11], [700, 1500, 0.2]].forEach(([f, a, en]) => nota(f, 0.13, 0.1, { a, en })); aire(0.8, 0.09, 700, 260, { q: 0.7 }); },
  yellow: () => [[1047, 0], [1568, 0.05], [2093, 0.1], [2637, 0.16]].forEach(([f, en]) => nota(f, 1.1, 0.05, { en })),
};
export const sonar = {
  tirar: () => aire(0.3, 0.16, 900, 3600),
  robar: () => { aire(0.2, 0.13, 2200, 5200); nota(300, 0.06, 0.05, { a: 180, tipo: "triangle", en: 0.38 }); },
  caer: (color, fuerte) => { nota(150, 0.18, fuerte ? 0.4 : 0.26, { a: 52 }); aire(0.07, 0.16, 1400, 500, { ataque: 0.003 }); MUNDO[color]?.(); },
  castigo: (n) => { for (let i = 0; i < n; i++) { const en = 0.44 + i * 0.15; aire(0.16, 0.12, 1500, 4200, { en }); nota(210 - i * 12, 0.12, 0.14, { a: 90, tipo: "triangle", en: en + 0.1 }); } },
  // El dragón: ruge hondo al salir, ruge su vuelo y cae
  dragon: () => { nota(92, 1.1, 0.2, { a: 48, tipo: "sawtooth" }); nota(139, 0.9, 0.08, { a: 70, tipo: "sawtooth", en: 0.05 }); aire(1.5, 0.2, 160, 1300, { q: 0.7, ataque: 0.5 }); nota(70, 0.5, 0.42, { a: 34, en: 1.5 }); },
  sello: () => { nota(196, 0.5, 0.16, { a: 98, tipo: "triangle" }); aire(0.12, 0.16, 3000, 900, { ataque: 0.003 }); },
  giro: () => { aire(0.42, 0.13, 500, 3000); aire(0.42, 0.12, 3000, 500, { en: 0.3 }); },
  uno: () => [[131, 0.2], [196, 0.13], [277, 0.09], [392, 0.07], [587, 0.04]].forEach(([f, v]) => nota(f, 1.9, v, { a: f * 0.985 })),
};
