// v38 · Gong, tambor, sello y puerta, sintetizados. Respetan el interruptor de sonido de la app.
let ctx = null;
const callado = () => {
  try {
    return localStorage.getItem("dele_sound_enabled") === "false";
  } catch {
    return false;
  }
};
const tono = (f, dura, fuerza, cuando = 0, tipo = "sine", cae = 1) => {
  const t = ctx.currentTime + cuando, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f, t);
  o.frequency.exponentialRampToValueAtTime(f * cae, t + dura);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(fuerza, t + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dura + 0.05);
};
const TOQUES = {
  gong: () => [[146, 0.12], [219, 0.07], [311, 0.05], [437, 0.03]].forEach(([f, v], i) => tono(f, 1.5 - i * 0.25, v, 0, "sine", 0.96)),
  sello: () => (tono(150, 0.16, 0.28, 0, "sine", 0.4), tono(900, 0.03, 0.05, 0, "square")),
  puerta: () => (tono(88, 0.7, 0.09, 0, "triangle", 1.25), tono(62, 0.5, 0.14, 0.5, "sine", 0.7)),
  tambor: () => [0, 0.26, 0.52, 0.65, 0.78].forEach((c, i) => tono(118, 0.34, i % 2 ? 0.2 : 0.32, c, "sine", 0.45)),
};
export function toca(que) {
  if (callado()) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume?.().catch?.(() => {});
    TOQUES[que]?.();
  } catch {}
}
