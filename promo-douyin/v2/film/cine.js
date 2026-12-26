import * as M from "./motor.js";
import { MUNDOS } from "./mundos.js";
import { ESCENAS } from "./guion.js";
const fuentes = async () => { const s = [...new Set((await (await fetch("./guion.js")).text()) + (await (await fetch("./efectos-dos.js")).text()) + "，。！？·¡¿ÁÉÍÓÚÑáéíóúñü¥0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz")].join(""); await Promise.all([["400", M.HY], ["400", M.MS], ["900", M.NT], ["900", M.CZ]].map(([p, f]) => document.fonts.load(`${p} 40px ${f}`, s))); };
await fuentes(); const vivos = {}, mv = {};
const mundoDe = (n) => (mv[n] ||= MUNDOS[n]());
async function monta(i) { if (vivos[i]) return vivos[i]; const d = ESCENAS[i], E = M.nuevaEscena(d); E.mundo = mundoDe(d.mundo); E.pon = (n) => (E.mundo = mundoDe(n)); for (const n of d.mundos || []) mundoDe(n); E.c = (d.clips || []).map(([n, k]) => M.clip(n, k)); await d.monta(E); await M.todoListo(); return (vivos[i] = E); }
window.ESCENAS = ESCENAS.map(({ id, ini, fin }) => ({ id, ini, fin })); window.FPS = 30;
window.pintar = async (T) => {
  let i = ESCENAS.findIndex((e) => T < e.fin); if (i < 0) i = ESCENAS.length - 1; const e = ESCENAS[i], sig = ESCENAS[i + 1], q = sig?.paso; for (const j in vivos) if (+j < i - 1) delete vivos[j];
  const A = await monta(i); let B = null, k = null, tb = 0, x = {};
  if (q && T > e.fin - q.dur) { B = await monta(i + 1); const p = M.lim((T - e.fin + q.dur) / q.dur); k = { k: q.fn ? q.fn(p) : p, modo: q.modo || 0, c: q.c, mez: p }; tb = T - sig.ini; if (q.extra) x = q.extra(p); }
  for (const [Z, z] of [[A, T - e.ini], [B, tb]]) if (Z?.marcos) await Promise.all(Z.marcos(z).map((f, j) => Z.c[j].pon(f)));
  M.pintaTodo(A, T - e.ini, B, tb, k, T, x); M.R.getContext().finish();
};
window.LISTO = true;
