// v48 · Viaje del Rey Mono · la voz de cada personaje y los golpes del dado, hechos al momento con WebAudio (sin descargas).
// Una «sílaba» es una garganta (onda con el tono en curva y vibrato) que pasa por dos resonancias, las de la vocal, más un poco de aire.
// Cada cual tiene su timbre: Yumimi, balido dulce; Rey Mono, «u-u-a-a» de mono; Luz, chillido con campanilla; Hoja, ocarina con hojas; Nube, soplo redondo.
let ctx = null, salida = null, ruido = null, sala = null, parche = null, fuerza = 1;
const VOCAL = { i: [330, 2500], e: [480, 2100], a: [820, 1350], o: [500, 950], u: [350, 780] }, ESCALA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]; // pentatónica: al andar, los pasos hacen melodía

export function montar(c, fin) { // aparte, para poder medirlo con un OfflineAudioContext
  ctx = c; salida = c.createDynamicsCompressor(); salida.threshold.value = -14; salida.ratio.value = 5; salida.attack.value = 0.003; salida.release.value = 0.16; const v = c.createGain(); v.gain.value = 0.8; salida.connect(v).connect(fin || c.destination);
  ruido = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  sala = c.createConvolver(); const n = Math.round(c.sampleRate * 2.6), eco = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const e = eco.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { y += ((Math.random() * 2 - 1) - y) * (0.34 - 0.26 * (i / n)); e[i] = y * (1 - i / n) ** 2.6; } } // un valle: el eco se va oscureciendo
  sala.buffer = eco; const r = c.createGain(); r.gain.value = 0.55; sala.connect(r).connect(v); parche = c.createWaveShaper(); parche.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 2.4)); parche.connect(salida); parche.connect(sala);
}
/** Un golpe de tambor gigante. Los altavoces del móvil no dan los graves de verdad: el parche satura y sus armónicos se oyen. */
function tambor(t, v = 1, f = 74, cola = 1.7) {
  const g = ctx.createGain(); g.gain.value = v; g.connect(parche); const sola = (tipo, fs, dur, vol) => { const e = ctx.createGain(); e.gain.setValueAtTime(0.0001, t); e.gain.linearRampToValueAtTime(vol, t + 0.004); e.gain.exponentialRampToValueAtTime(0.0008, t + dur); e.connect(g); onda(tipo, fs, t, dur, e); };
  sola("sine", [f * 2.3, f, f * 0.86], cola, 0.95); sola("sine", [f * 3.2, f * 1.59], cola * 0.5, 0.42); sola("triangle", [f * 4.4, f * 2.3], cola * 0.3, 0.3); sola("sine", [f * 5, f * 3.5], 0.18, 0.22);
  const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), e = ctx.createGain(); s.buffer = ruido; b.type = "lowpass"; b.frequency.setValueAtTime(3200, t); b.frequency.exponentialRampToValueAtTime(260, t + 0.12); e.gain.setValueAtTime(0.55, t); e.gain.exponentialRampToValueAtTime(0.0008, t + 0.16); s.connect(b).connect(e).connect(g); s.start(t, Math.random() * 0.5); s.stop(t + 0.2);
}
function listo() { try { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return false; montar(new C()); } if (ctx.state !== "running") ctx.resume?.().catch?.(() => {}); return true; } catch { return false; } }

const nudo = (t, dur, v, sube = 0.02, cae = 0.6) => { const vol = v * fuerza; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + sube); g.gain.setValueAtTime(vol, t + Math.max(sube, dur * (1 - cae))); g.gain.exponentialRampToValueAtTime(0.0008, t + dur); g.connect(salida); return g; };
const curva = (p, puntos, t, dur) => { p.setValueAtTime(puntos[0], t); puntos.slice(1).forEach((f, i) => p.exponentialRampToValueAtTime(f, t + (dur * (i + 1)) / (puntos.length - 1))); };
const onda = (tipo, f, t, dur, destino, { vib = 0, ritmo = 6, desafina = 0 } = {}) => { const o = ctx.createOscillator(); o.type = tipo; curva(o.frequency, f, t, dur); o.detune.value = desafina; if (vib) { const l = ctx.createOscillator(), g = ctx.createGain(); l.frequency.value = ritmo; g.gain.value = vib; l.connect(g).connect(o.detune); l.start(t); l.stop(t + dur + 0.05); } o.connect(destino); o.start(t); o.stop(t + dur + 0.05); };
const aire = (t, dur, vol, f, q = 1, tipo = "bandpass") => { const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(); s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q; curva(b.frequency, [].concat(f, f).slice(0, Array.isArray(f) ? f.length : 2), t, dur); s.connect(b).connect(nudo(t, dur, vol, Math.min(0.03, dur / 3), 0.7)); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05); };
/** Sílaba: `f` tono en curva (Hz), `v` vocales por las que pasa («ua»). */
function silaba(t, dur, f, v, { tipo = "sawtooth", vol = 0.3, vib = 25, ritmo = 7, soplo = 0.02, puro = 0.35 } = {}) {
  const g = nudo(t, dur, vol, 0.018, 0.55), garganta = ctx.createGain();
  [0, 1].forEach((k) => { const b = ctx.createBiquadFilter(), n = ctx.createGain(); b.type = "bandpass"; b.Q.value = k ? 7 : 4; curva(b.frequency, [...v, ...v].slice(0, Math.max(2, v.length)).map((x) => VOCAL[x][k]), t, dur); n.gain.value = k ? 1.3 : 2; garganta.connect(b).connect(n).connect(g); });
  onda(tipo, f, t, dur, garganta, { vib, ritmo }); onda(tipo, f, t, dur, garganta, { vib, ritmo, desafina: 9 });
  if (puro) { const p = ctx.createGain(); p.gain.value = puro; p.connect(g); onda("sine", f, t, dur, p, { vib, ritmo }); }
  if (soplo) aire(t, dur, soplo, 3200, 0.7);
}
const campana = (t, f, vol = 0.14, dur = 0.9) => [[1, 1], [2.76, 0.42], [5.4, 0.18]].forEach(([m, a]) => onda("sine", [f * m, f * m], t, dur / Math.sqrt(m), nudo(t, dur / Math.sqrt(m), vol * a, 0.004, 0.98)));
const flauta = (t, dur, f, vol = 0.2) => { onda("sine", f, t, dur, nudo(t, dur, vol, 0.03, 0.4), { vib: 22, ritmo: 5.5 }); onda("triangle", f.map((x) => x * 2), t, dur, nudo(t, dur, vol * 0.16, 0.03, 0.4)); aire(t, dur, vol * 0.13, f.map((x) => x * 2), 3); };
const madera = (t, f, vol = 0.24) => { onda("sine", [f, f * 0.82], t, 0.07, nudo(t, 0.07, vol, 0.002, 0.95)); aire(t, 0.025, vol * 0.5, f * 2.2, 2); };
const nota = (f, k) => f * 2 ** (ESCALA[k % ESCALA.length] / 12);

const VOZ = {
  jade: { // Yumimi
    elige: (t) => { silaba(t, 0.2, [520, 640], "ui", { vib: 60, ritmo: 13 }); silaba(t + 0.21, 0.42, [620, 900, 820], "ie", { vib: 70, ritmo: 12 }); },
    acierta: (t) => { [600, 720, 960].forEach((f, i) => silaba(t + i * 0.13, i < 2 ? 0.12 : 0.36, [f, f * 1.12], i < 2 ? "i" : "ie", { vib: i < 2 ? 10 : 65, ritmo: 12 })); },
    falla: (t) => silaba(t, 0.62, [640, 560, 410], "ieu", { vib: 90, ritmo: 9, vol: 0.24 }),
    golpe: (t) => silaba(t, 0.22, [880, 520], "ie", { vib: 90, ritmo: 18 }),
    paso: (t, k) => { onda("sine", [nota(330, k) * 1.25, nota(330, k)], t, 0.1, nudo(t, 0.1, 0.26, 0.004, 0.95)); aire(t, 0.05, 0.05, 900, 1); },
  },
  oro: { // Rey Mono
    elige: (t) => { silaba(t, 0.13, [300, 420], "u"); silaba(t + 0.15, 0.13, [340, 470], "u"); silaba(t + 0.31, 0.3, [470, 760, 620], "ua", { vib: 45, ritmo: 16, soplo: 0.05 }); },
    acierta: (t) => { [380, 430, 500, 590].forEach((f, i) => silaba(t + i * 0.105, 0.1 + (i === 3) * 0.2, [f, f * 1.45, f * 1.2], i % 2 ? "a" : "ua", { soplo: 0.05, vib: 30, ritmo: 18 })); },
    falla: (t) => { silaba(t, 0.18, [420, 330], "ou"); silaba(t + 0.22, 0.42, [360, 210], "uou", { vib: 40, ritmo: 6 }); },
    golpe: (t) => silaba(t, 0.26, [820, 480, 390], "ia", { soplo: 0.08, vib: 60, ritmo: 22 }),
    paso: (t, k) => { madera(t, nota(520, k)); madera(t + 0.055, nota(780, k), 0.09); },
  },
  laca: { // Luz
    elige: (t) => { [0, 2, 4].forEach((n, i) => campana(t + i * 0.08, nota(1046, n), 0.12)); silaba(t + 0.2, 0.26, [760, 1180, 1040], "ei", { tipo: "triangle", puro: 0.7, vib: 30, ritmo: 11 }); },
    acierta: (t) => { silaba(t, 0.12, [820, 1200], "i", { tipo: "triangle", puro: 0.7 }); silaba(t + 0.15, 0.22, [960, 1460], "i", { tipo: "triangle", puro: 0.7 }); [0, 2, 3, 5].forEach((n, i) => campana(t + 0.1 + i * 0.07, nota(1318, n), 0.11)); },
    falla: (t) => { silaba(t, 0.4, [860, 700, 540], "iu", { tipo: "triangle", puro: 0.7, vib: 50, ritmo: 8 }); campana(t + 0.06, 740, 0.1); campana(t + 0.24, 587, 0.1); },
    golpe: (t) => silaba(t, 0.18, [1300, 760], "i", { tipo: "triangle", puro: 0.7 }),
    paso: (t, k) => campana(t, nota(1046, k), 0.12, 0.4),
  },
  hoja: { // Hoja
    elige: (t) => { flauta(t, 0.14, [587, 587]); flauta(t + 0.15, 0.14, [784, 784]); flauta(t + 0.3, 0.42, [880, 1175, 1175]); aire(t, 0.5, 0.05, [2600, 6000], 1.5); },
    acierta: (t) => { [784, 988, 784, 988, 1318].forEach((f, i) => flauta(t + i * 0.07, i < 4 ? 0.075 : 0.38, [f, f])); aire(t, 0.45, 0.06, [3000, 7000], 1.5); },
    falla: (t) => { flauta(t, 0.24, [784, 698]); flauta(t + 0.26, 0.5, [622, 494]); },
    golpe: (t) => { flauta(t, 0.2, [1318, 620]); aire(t, 0.3, 0.12, [5000, 1800], 1); },
    paso: (t, k) => { aire(t, 0.09, 0.13, [4200, 2400], 1.2); onda("triangle", [nota(392, k), nota(392, k)], t, 0.1, nudo(t, 0.1, 0.16, 0.004, 0.95)); },
  },
  lapis: { // Nube
    elige: (t) => { silaba(t, 0.5, [440, 700, 660], "uo", { tipo: "sine", puro: 0.8, soplo: 0.09, vib: 30, ritmo: 5 }); silaba(t + 0.06, 0.5, [660, 1050, 990], "u", { tipo: "sine", puro: 0.4, soplo: 0, vib: 30, ritmo: 5, vol: 0.16 }); },
    acierta: (t) => { [523, 659, 880].forEach((f, i) => { onda("sine", [f * 0.7, f * 1.3], t + i * 0.1, 0.09, nudo(t + i * 0.1, 0.09, 0.24, 0.006, 0.9)); }); silaba(t + 0.3, 0.42, [700, 1050, 980], "uo", { tipo: "sine", puro: 0.8, soplo: 0.09, vib: 35, ritmo: 6 }); },
    falla: (t) => { silaba(t, 0.7, [620, 520, 330], "ou", { tipo: "sine", puro: 0.8, soplo: 0.12, vib: 25, ritmo: 4 }); },
    golpe: (t) => { aire(t, 0.3, 0.2, [900, 3200], 0.8); silaba(t, 0.2, [900, 500], "o", { tipo: "sine", puro: 0.8 }); },
    paso: (t, k) => onda("sine", [nota(420, k) * 0.7, nota(420, k) * 1.5], t, 0.085, nudo(t, 0.085, 0.24, 0.006, 0.9)),
  },
};
const PAREJO = { jade: 1.9, oro: 0.85, laca: 1.3, hoja: 1.6, lapis: 0.55 }; // para que todos suenen igual de fuerte
/** Dice algo el personaje `color`: elige, acierta, falla, golpe, gana o paso (con `k`, cuántos lleva). */
export function voz(color, que, k = 0) {
  const v = VOZ[color]; if (!v || !listo()) return; const t = ctx.currentTime + 0.01;
  fuerza = que === "paso" ? 2 : PAREJO[color];
  try { if (que === "gana") { v.elige(t); v.acierta(t + 0.7); v.acierta(t + 1.35); } else v[que]?.(t, k); } catch { /* sin voz se juega igual */ } fuerza = 1;
}
/** La garganta del dragón: dos cuerdas graves que saturan, batidas unas 26 veces por segundo como un gruñido, y tres resonancias que se abren y se cierran. Los medios llevan el rugido: el altavoz del móvil no da los graves. `frio`: el de hielo, más agudo y con más aire. */
function bramido(t, dur, vol, frio = false) {
  const m = frio ? 1.28 : 1, sale = nudo(t, dur, vol, Math.min(0.16, dur * 0.2), 0.62), sat = ctx.createWaveShaper(), bate = ctx.createGain(), l = ctx.createOscillator(), lg = ctx.createGain(); sat.curve = Float32Array.from({ length: 257 }, (_, i) => Math.tanh((i / 128 - 1) * 3.2));
  bate.gain.value = 0.62; l.type = "triangle"; curva(l.frequency, [19, 31, 17], t, dur); lg.gain.value = 0.42; l.connect(lg).connect(bate.gain); l.start(t); l.stop(t + dur + 0.05); sat.connect(bate);
  [[340, 760, 300, 3, 1.5], [820, 1500, 640, 4, 0.8], [2100, 2900, 1700, 5, 0.32]].forEach(([a, b, c, q, g]) => { const f = ctx.createBiquadFilter(), n = ctx.createGain(); f.type = "bandpass"; f.Q.value = q; curva(f.frequency, [a * m, b * m, c * m], t, dur); n.gain.value = g; bate.connect(f).connect(n).connect(sale); });
  [[84, 142, 66], [126, 205, 97]].forEach((f) => onda("sawtooth", f.map((x) => x * m), t, dur, sat, { vib: 70, ritmo: 11 }));
  const s = ctx.createBufferSource(), n = ctx.createGain(); s.buffer = ruido; s.loop = true; n.gain.value = frio ? 0.5 : 0.34; s.connect(n).connect(sat); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
}
/** El dado: sube (carga y despegue), choca (0 fuerte, 1 y 2 rebotes), punto (cada punto que se enciende), seis (tres tambores que cierran el «六六六»). También el tambor del reto (uno) y duelo (gong y redoble). */
export function golpeDado(que, k = 0) {
  if (!listo()) return; const t = ctx.currentTime + 0.005;
  try {
    if (que === "sube") { aire(t, 0.42, 0.13, [300, 2600], 1.4); onda("sine", [90, 240], t, 0.42, nudo(t, 0.42, 0.2, 0.2, 0.2)); aire(t + 0.42, 0.7, 0.22, [3600, 500], 0.9); onda("sawtooth", [180, 520, 240], t + 0.42, 0.6, nudo(t + 0.42, 0.6, 0.035, 0.05, 0.7)); }
    else if (que === "choca" && !k) { onda("sine", [150, 42], t, 0.55, nudo(t, 0.55, 0.62, 0.003, 0.95)); aire(t, 0.35, 0.34, [2400, 180], 0.6, "lowpass"); [196, 311, 466, 622].forEach((f, i) => onda("sine", [f, f * 0.995], t, 1.5 - i * 0.2, nudo(t, 1.5 - i * 0.2, 0.09 / (1 + i * 0.5), 0.004, 0.99))); }
    else if (que === "choca") { madera(t, 380 - k * 40, 0.3); onda("sine", [130, 70], t, 0.13, nudo(t, 0.13, 0.32, 0.003, 0.95)); }
    else if (que === "punto") campana(t, nota(784, k), 0.13, 0.7);
    else if (que === "agujero") { onda("sine", [240, 38], t, 1.5, nudo(t, 1.5, 0.4, 0.25, 0.8)); onda("sawtooth", [70, 34, 58], t, 1.6, nudo(t, 1.6, 0.05, 0.4, 0.8)); aire(t, 1.5, 0.26, [180, 1900], 1.2); [660, 990, 1320].forEach((f, i) => onda("sine", [f, f * 0.5], t + 0.15 + i * 0.12, 1.1, nudo(t + 0.15 + i * 0.12, 1.1, 0.05, 0.1, 0.9))); }
    else if (que === "estela") { aire(t, 0.75, 0.3, [600, 2200, 500], 0.8); aire(t, 0.6, 0.12, [2600, 5200], 0.9); }
    else if (que === "fuego") { bramido(t, 1.7, 0.5, !!k); aire(t, 1.5, 0.5, [500, 1500], 0.7); aire(t, 1.6, 0.42, [160, 420], 0.8, "lowpass"); aire(t + 0.05, 1.2, 0.16, [2600, 5200], 0.9); onda("sine", [70, 48], t, 1.4, nudo(t, 1.4, 0.4, 0.08, 0.7)); }
    else if (que === "grune") { bramido(t, 0.6, 0.2, !!k); [[70, 96, 52], [104, 140, 76]].forEach((f, i) => onda("sawtooth", f, t, 0.5, nudo(t, 0.5, 0.05 - i * 0.015, 0.25, 0.7))); aire(t, 0.45, 0.14, [300, 800], 1); }
    else if (que === "ruge") { bramido(t, 1.25, 0.6, !!k); [[62, 118, 44], [93, 171, 60], [41, 78, 30]].forEach((f, i) => onda("sawtooth", f, t, 1.15, nudo(t, 1.15, 0.075 - i * 0.015, 0.22, 0.75))); aire(t, 1.1, 0.3, [260, 950], 1.1); aire(t + 0.12, 0.9, 0.16, [1500, 420], 0.8); }
    else if (que === "tambor") tambor(t, 0.95 + k * 0.1, 70, 2);
    else if (que === "seis") { tambor(t, 0.8, 82, 1.1); [[1.5, 0.75], [1.72, 0.85], [2.0, 1.15]].forEach(([s, v], i) => tambor(t + s, v, i < 2 ? 92 : 66, i < 2 ? 0.6 : 2.2)); [98, 196, 294, 440].forEach((f, i) => onda("sine", [f, f * 0.99], t + 2, 1.9 - i * 0.25, nudo(t + 2, 1.9 - i * 0.25, 0.13 / (1 + i * 0.5), 0.005, 0.99))); }
    else if (que === "duelo") { [98, 147, 233, 349, 523].forEach((f, i) => onda("sine", [f, f * 0.985], t, 2 - i * 0.25, nudo(t, 2 - i * 0.25, 0.17 / (1 + i * 0.7), 0.005, 0.99))); tambor(t, 1.1, 66, 1.8); [0.42, 0.68, 0.88, 1.02, 1.13, 1.22, 1.3].forEach((s, i) => tambor(t + s, 0.42 + i * 0.06, i % 2 ? 104 : 90, 0.4)); tambor(t + 1.52, 1.25, 62, 2.4); } // golpe, redoble que se acelera y remate
  } catch { /* sin sonido se juega igual */ }
}

// Los golpes del choque. Los graves van por el parche, que los satura: así se oyen también en el altavoz del móvil
const COMBATE = {
  /** Se junta la energía: sube y sube hasta que la suelta. `k`: 0 fuego, 1 hielo. `seg`, lo que dura. */
  carga: (t, k, seg) => { onda("sawtooth", [55, 82, 165], t, seg, nudo(t, seg, 0.07, seg * 0.8, 0.12)); onda("sine", k ? [420, 700, 1680] : [180, 300, 760], t, seg, nudo(t, seg, 0.09, seg * 0.85, 0.1), { vib: 40, ritmo: 17 }); aire(t, seg, 0.2, k ? [900, 1800, 6400] : [220, 520, 2600], 1.1); },
  lanza: (t, k) => { aire(t, 0.42, 0.5, k ? [6200, 1500] : [3400, 420], 0.7); onda("sine", [260, 70], t, 0.3, nudo(t, 0.3, 0.4, 0.004, 0.9)); onda("sawtooth", [700, 130], t, 0.24, nudo(t, 0.24, 0.06, 0.004, 0.9)); if (k) campana(t, 1760, 0.06, 0.5); },
  /** `f`, de 0 a 1: lo fuerte que da. */
  impacto: (t, k, f) => { tambor(t, 0.9 + 0.4 * f, 62 - 10 * f, 0.7 + 0.7 * f); aire(t, 0.05, 0.6, 5200, 0.6, "highpass"); aire(t, 0.4 + 0.5 * f, 0.5, [3000, 140], 0.6, "lowpass"); if (k) [1568, 2093, 2794, 3520].forEach((n, i) => campana(t + 0.01 + i * 0.035, n, 0.07 + 0.04 * f, 0.55)); else aire(t + 0.05, 0.7 + 0.4 * f, 0.26, [900, 260], 0.8); for (let i = 0; i < 3 + 4 * f; i++) madera(t + 0.16 + i * 0.07 + Math.random() * 0.05, 210 + Math.random() * 260, 0.1); },
  remate: (t, k) => { aire(t, 0.03, 0.8, 6000, 0.5, "highpass"); tambor(t, 1.5, 46, 2.6); tambor(t + 0.03, 0.8, 88, 0.9); COMBATE.impacto(t + 0.42, k, 1); aire(t + 0.42, 2, 0.4, [1400, 90], 0.6, "lowpass"); onda("sine", [120, 28], t, 1.9, nudo(t, 1.9, 0.5, 0.005, 0.9)); [98, 147, 233].forEach((n, i) => onda("sine", [n, n * 0.985], t + 0.02, 2.2, nudo(t + 0.02, 2.2, 0.12 / (1 + i * 0.6), 0.005, 0.99))); },
  cae: (t, k, f) => { onda("sine", [120, 46], t, 0.22, nudo(t, 0.22, 0.4 + 0.25 * f, 0.003, 0.95)); aire(t, 0.3, 0.24, [900, 160], 0.6, "lowpass"); madera(t + 0.06, 240, 0.12); },
  para: (t) => { tambor(t, 0.8, 84, 0.6); [392, 587, 880, 1245].forEach((n, i) => campana(t, n, 0.13 / (1 + i * 0.3), 1.3)); aire(t, 0.3, 0.3, [4200, 900], 0.8); },
  rebota: (t) => { [1318, 1976, 2637].forEach((n, i) => campana(t + i * 0.03, n, 0.1, 0.8)); onda("sine", [180, 620], t, 0.25, nudo(t, 0.25, 0.2, 0.01, 0.6)); },
};
/** Un sonido del choque: carga, lanza, impacto, remate, cae, para (el escudo) o rebota (el espejo). `k`: 0 fuego, 1 hielo. Devuelve cómo callarlo, por si se salta la escena. */
export function combate(que, k = 0, f = 0.5) {
  if (!listo()) return () => {}; const antes = salida, g = ctx.createGain(); g.connect(antes);
  try { salida = g; COMBATE[que]?.(ctx.currentTime + 0.005, k, f); } catch { /* sin sonido se juega igual */ } finally { salida = antes; }
  const c = ctx; setTimeout(() => g.disconnect(), 6000); return () => { try { g.gain.setTargetAtTime(0, c.currentTime, 0.03); } catch { /* ya no suena */ } };
}

// Frases en chino (scripts/frases-viaje.py): dos para celebrar un acierto y dos para reírse del rival que falla, «666» (¡qué crack!) al sacar un 6 y, en el duelo, un grito al atacar, otro al recibir, el de quien cae y el de quien gana. El texto sale en su bocadillo.
export const FRASES = { listo: ["我真聪明！", "我太聪明啦！"], tonto: ["你真笨！", "你好笨呀！"], seis: ["六六六！"] };
const grabadas = {};
const grabada = (f) => { if (!grabadas[f]) { const c = ctx; grabadas[f] = fetch(`./juegos/viaje/frases/${f}.mp3`).then((r) => { if (!r.ok) throw new Error(String(r.status)); return r.arrayBuffer(); }).then((d) => new Promise((ok, no) => c.decodeAudioData(d, ok, no))); grabadas[f].catch(() => { delete grabadas[f]; }); } return grabadas[f]; };
/** Dice en chino la frase `n` (0 o 1) de `tipo`, «listo» o «tonto», con la voz de `color`. `espera` en segundos. */
export async function decirChino(color, tipo, n, espera = 0) {
  if (!listo()) return; const f = `${color}${n + ({ tonto: 2, seis: 4, ataca: 5, duele: 6, cae: 7, vence: 8 }[tipo] || 0)}`, c = ctx, cuando = c.currentTime + espera;
  try {
    const b = await grabada(f);
    if (c.currentTime > cuando + 1.2) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; g.gain.value = 0.95; s.connect(g).connect(salida); s.start(Math.max(cuando, c.currentTime));
  } catch { /* queda el bocadillo */ }
}
/** Deja preparadas las frases de quienes juegan. */
export const prepararFrases = (colores) => { if (listo()) for (const c of colores) for (let i = 0; i < 9; i++) Promise.resolve(grabada(`${c}${i}`)).catch(() => {}); };
