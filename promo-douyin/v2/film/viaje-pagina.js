// Página del Viaje: mismo motor que cine.js, con su propia lista de escenas (viaje60.js y viaje60-fin.js) y su propio reloj.
import * as M from "./motor.js"; import { MUNDOS } from "./mundos.js";
const P = new URLSearchParams(location.search), lista = (P.get("lista") || "viaje60.js").split(","), ESCENAS = []; for (const l of lista) ESCENAS.push(...(await import("./" + l)).ESCENAS); ESCENAS.sort((a, b) => a.ini - b.ini);
{ let s = "，。！？·¡¿ÁÉÍÓÚÑáéíóúñü¥0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"; for (const l of [...lista, ...(lista.some((x) => x.startsWith("pausas")) ? ["guion.js", "efectos-dos.js", "escenas-uno.js", "viaje60.js", "viaje60-partida.js", "viaje60-ataque.js"] : [])]) s += await (await fetch("./" + l)).text(); s = [...new Set(s)].join(""); await Promise.all([["400", M.HY], ["400", M.MS], ["900", M.NT], ["900", M.CZ]].map(([p, f]) => document.fonts.load(`${p} 40px ${f}`, s))); }
const vivos = {}, mv = {}, mundoDe = (n) => (mv[n] ||= MUNDOS[n]());
async function monta(i) { if (vivos[i]) return vivos[i]; const d = ESCENAS[i], E = M.nuevaEscena(d); E.mundo = mundoDe(d.mundo); E.pon = (n) => (E.mundo = mundoDe(n)); E.c = (d.clips || []).map(([n, k]) => M.clip(n, k)); await d.monta(E); await M.todoListo(); return (vivos[i] = E); }
window.FPS = 30; window.ESCENAS = ESCENAS.map(({ id, ini, fin }) => ({ id, ini, fin }));
window.pintar = async (T) => { let i = ESCENAS.findIndex((e) => T < e.fin - 1e-6); if (i < 0) i = ESCENAS.length - 1; const e = ESCENAS[i], sig = ESCENAS[i + 1], q = sig?.paso; for (const j in vivos) if (+j < i - 1) delete vivos[j];
  const A = await monta(i); let B = null, k = null, tb = 0, x = {}; if (q && T > e.fin - q.dur) { B = await monta(i + 1); const p = M.lim((T - e.fin + q.dur) / q.dur); k = { k: q.fn ? q.fn(p) : p, modo: q.modo || 0, c: q.c, mez: p }; tb = T - sig.ini; if (q.extra) x = q.extra(p); }
  for (const [Z, z] of [[A, T - e.ini], [B, tb]]) if (Z?.marcos) await Promise.all(Z.marcos(z).map((f, j) => Z.c[j].pon(f)));
  M.pintaTodo(A, T - e.ini, B, tb, k, T, x); M.R.getContext().finish(); };
window.LISTO = true;
