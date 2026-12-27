// v68 · Antes de tirar en el duelo se elige la bola: cada una hace una cosa si se gana la ronda (reglas en `tactica`). Las esferas están vivas (orbes.js); sin WebGL o con «menos movimiento», quietas.
import * as React from "react";
import { ORBES, Orbes } from "./orbes.js";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Nombre [fuego, hielo] y efecto de cada bola, en español y chino. */
export const BOLAS = {
  ataque: { es: ["Bola de fuego", "Bola de hielo"], zh: ["火球", "冰球"], hace: ["Quita 1 vida", "对手 −1 命"] },
  tormenta: { es: ["Tormenta", "Ventisca"], zh: ["风暴", "暴雪"], hace: ["Quita 2… o las pierdes", "赢 −2，输也 −2"] },
  escudo: { es: ["Escudo", "Escudo"], zh: ["护盾", "护盾"], hace: ["Ataca y te protege", "攻击，且不掉命"] },
  loto: { es: ["Flor de loto", "Flor de loto"], zh: ["莲花", "莲花"], hace: ["Recupera 1 vida", "恢复 1 命"] },
};
export const fotoOrbe = (id, k) => `./juegos/viaje/orbe-${id}${id === "loto" ? "" : k ? "-hielo" : "-fuego"}.webp`;
/** Lo que puede elegir quien tiene `vida` (de `tope`) y ya ha gastado `usadas`: el escudo y el loto valen una vez por duelo, y el loto solo si le falta vida. */
export const posibles = (vida, tope, usadas) => ORBES.filter((id) => id === "ataque" || id === "tormenta" || (!usadas.has(id) && (id !== "loto" || vida < tope)));
/** Lo que elige la máquina. `suya` y `mia`: vidas; `sale`: lo que ya ha sacado el rival, si ha tirado antes. */
export function piensa(lista, mia, suya, sale) {
  const hay = (x) => lista.includes(x), azar = Math.random();
  if (sale >= 5 && hay("escudo")) return "escudo"; if (sale != null && sale <= 2 && suya > 1 && azar < 0.75) return "tormenta";
  if (mia === 1) { if (hay("loto") && azar < 0.6) return "loto"; if (hay("escudo") && azar < 0.8) return "escudo"; return "ataque"; }
  if (mia === 2 && hay("loto") && azar < 0.3) return "loto"; return suya > 1 && mia > 2 && azar < 0.35 ? "tormenta" : "ataque";
}
/** Cómo acaba la ronda para quien gana y quien pierde: { quita, cura, para }. */
export function tactica(gana, pierde) { const para = pierde === "escudo", fuerte = gana === "tormenta" || pierde === "tormenta"; return { cura: gana === "loto" ? 1 : 0, para, quita: para ? 0 : gana === "loto" ? (pierde === "tormenta" ? 2 : 0) : fuerte ? 2 : 1 }; }

export function Elige({ lista, k, alElegir }) {
  const lienzo = React.useRef(null), caja = React.useRef(null), sobre = React.useRef(-1), [elegida, elegir] = React.useState(null), [vivo, ponVivo] = React.useState(!quieto()), va = React.useRef(null); va.current = elegida;
  React.useEffect(() => {
    if (!vivo) return; let o, r = 0; try { o = new Orbes(lienzo.current); } catch { ponVivo(false); return; } const t0 = performance.now(), viva = lista.map(() => 0);
    const pinta = (ahora) => {
      if (!lienzo.current || !caja.current) return; const t = (ahora - t0) / 1000, m = lienzo.current.getBoundingClientRect(), bs = [...caja.current.querySelectorAll(".vj-bola__hueco")];
      o.pintar(bs.map((b, i) => { const q = b.getBoundingClientRect(), sel = va.current === lista[i]; viva[i] += ((sel || sobre.current === i ? 1 : 0.25) - viva[i]) * 0.12; const nace = Math.min(1, Math.max(0, t * 2.6 - i * 0.28)), e = nace ? 1 - Math.exp(-6 * nace) * Math.cos(nace * 9) : 0; return { x: q.left - m.left + q.width / 2, y: q.top - m.top + q.height / 2 + Math.sin(t * 1.7 + i * 1.3) * 3, r: Math.max(1, (q.width / 2) * 0.80 * e * (1 + 0.07 * viva[i])), tipo: ORBES.indexOf(lista[i]), k, viva: viva[i] }; }), t); r = requestAnimationFrame(pinta);
    }; r = requestAnimationFrame(pinta); return () => { cancelAnimationFrame(r); o.soltar(); };
  }, [vivo]); // eslint-disable-line react-hooks/exhaustive-deps
  const toca = (id) => { if (elegida) return; elegir(id); setTimeout(() => alElegir(id), quieto() ? 60 : 520); };
  return (
    <div ref={caja} className={`vj-elige ${k ? "es-hielo" : "es-fuego"}${elegida ? " es-elegida" : ""}`} role="group" aria-label="Elige tu bola · 选择你的法球">
      <p className="vj-elige__lema"><b>Elige tu bola</b><span lang="zh-CN">选择法球</span></p>
      <div className="vj-elige__fila" style={{ "--n": lista.length }}>
        {lista.map((id, i) => { const b = BOLAS[id]; return (
          <button key={id} type="button" className={`vj-bola es-${id}${elegida === id ? " es-si" : ""}`} style={{ "--i": i }} autoFocus={!i} disabled={!!elegida && elegida !== id} onClick={() => toca(id)} onPointerEnter={() => { sobre.current = i; }} onPointerLeave={() => { sobre.current = -1; }} onFocus={() => { sobre.current = i; }}>
            <span className="vj-bola__hueco">{!vivo && <img src={fotoOrbe(id, k)} alt="" />}</span>
            <b>{b.es[k]}</b><i lang="zh-CN">{b.zh[k]}</i><span className="vj-bola__hace">{b.hace[0]}<small lang="zh-CN">{b.hace[1]}</small></span>
          </button>); })}
      </div>
      {vivo && <canvas ref={lienzo} aria-hidden="true" />}
    </div>
  );
}
