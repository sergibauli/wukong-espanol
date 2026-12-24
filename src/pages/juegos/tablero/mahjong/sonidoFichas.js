// Sonidos de las fichas, sintetizados: golpe de hueso contra hueso y campanilla de jade. Nada descargado.
let ctx = null;
function audio() {
  try {
    ctx ||= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

/** Clac: chasquido corto con dos resonancias secas. */
export function clac(fuerza = 0.6) {
  const a = audio();
  if (!a) return;
  const t = a.currentTime, buf = a.createBuffer(1, a.sampleRate * 0.05, a.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (a.sampleRate * 0.006));
  const golpe = a.createBufferSource(), sal = a.createGain();
  golpe.buffer = buf;
  sal.gain.value = 0.28 * fuerza;
  sal.connect(a.destination);
  for (const [f, q] of [[1900 + Math.random() * 250, 7], [3400, 9]]) {
    const filtro = a.createBiquadFilter();
    filtro.type = "bandpass";
    filtro.frequency.value = f;
    filtro.Q.value = q;
    const g = a.createGain();
    g.gain.value = 5;
    golpe.connect(filtro).connect(g).connect(sal);
  }
  golpe.start(t);
}

/** Jade: el choque y una nota limpia que se queda sonando un momento. */
export function sonarJade() {
  const a = audio();
  if (!a) return;
  clac(1);
  const t = a.currentTime;
  for (const [f, v, dur] of [[1318, 0.07, 0.7], [1975, 0.045, 0.5], [3322, 0.02, 0.3]]) {
    const o = a.createOscillator(), g = a.createGain();
    o.frequency.value = f;
    g.gain.setValueAtTime(v, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + dur);
  }
}
