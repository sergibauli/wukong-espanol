// v38 · Sonidos de la guía, sintetizados: la cuenta contra el marco, la tablilla al posarse y las dos piezas que se sueldan.
let ctx = null;
const callado = () => {
  try {
    return localStorage.getItem("dele_sound_enabled") === "false";
  } catch {
    return false;
  }
};
function golpe(f, dura, fuerza, cuando = 0, tipo = "sine") {
  const t = ctx.currentTime + cuando;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(f * 1.5, t);
  o.frequency.exponentialRampToValueAtTime(f, t + 0.02);
  g.gain.setValueAtTime(fuerza, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dura);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dura + 0.02);
}
export function suena(que) {
  if (callado()) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume?.().catch?.(() => {});
    if (que === "cuenta") {
      golpe(1250, 0.05, 0.16, 0, "triangle");
      golpe(420, 0.07, 0.12);
    } else if (que === "tablilla") golpe(300, 0.1, 0.16, 0, "triangle");
    else if (que === "soldar") [660, 990, 1320].forEach((f, i) => golpe(f, 0.32, 0.07, i * 0.05));
    else if (que === "no") golpe(150, 0.16, 0.2, 0, "triangle");
  } catch {}
}
