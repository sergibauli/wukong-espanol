// Trozos del guion con pausa de lectura y reloj propio desde 0: viaje.html?lista=pausas-guion.js&lento=1&pieza=dicc|tesoros|torre|juegos
// Cada pieza empieza donde empieza su escena y añade pulsos enteros. «pausa» reparte un trozo quieto en más tiempo; las chispas siguen a su paso.
import { ESCENAS as G } from "./guion.js"; const B = 1.875 / 4, X = 1.875, pieza = new URLSearchParams(location.search).get("pieza") || "dicc";
const de = (id) => G.findIndex((e) => e.id === id);
const pausa = (e, W) => { const m = (t) => { let d = 0; for (const [a, b, x] of W) { if (t < a + d) break; const n = b - a + x; if (t < a + d + n) return a + ((t - a - d) * (b - a)) / n; d += x; } return t - d; }, mc = e.marcos, p = e.pinta;
  return { ...e, marcos: mc && ((t) => mc(m(t))), pinta(E, t) { const o = m(t); E.tv = t; p.call(this, E, o); if (t !== o) for (const g of [E.g, E.tx]) g?.traverse((q) => { const u = q.material?.uniforms?.uT; if (u) u.value += t - o; }); } }; };
// [escena, pulsos que gana, función que la cambia]
const RU = [[4 * X + 2.3, 4 * X + 2.45, 2 * B], [4 * X + 3.4, 4 * X + 3.55, 2 * B]], SO = [[6 * X + 5.3, 6 * X + 5.42, 4 * B]];
const P = { dicc: ["diccionario", 7], tesoros: ["tesoros", 8], torre: ["torre", 4], juegos: ["jugando", 8, (e) => pausa(e, [...RU, ...SO])] }[pieza];
const i = de(P[0]), a = G[i], k = a.ini, MAS = P[1] * B, s = G[i + 1];
export const ESCENAS = [{ ...(P[2] ? P[2](a) : a), ini: 0, fin: a.fin - k + MAS, paso: undefined }, { ...s, ini: s.ini - k + MAS, fin: s.fin - k + MAS }];
