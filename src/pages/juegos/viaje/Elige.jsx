// v68 · Antes de tirar en el duelo se elige la bola: cada una hace una cosa si se gana la ronda (reglas en `tactica`). Las esferas están vivas (orbes.js); sin WebGL o con «menos movimiento», quietas.
import * as React from "react";
import { ORBES, Orbes } from "./orbes.js";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** Nombre [fuego, hielo] y efecto de cada bola, en español y chino. */
export const BOLAS = {
  ataque: { es: ["Bola de fuego", "Bola de hielo"], zh: ["火球", "冰球"], hace: ["Quita 1 vida", "对手 −1 命"] },
  tormenta: { es: ["Tormenta", "Ventisca"], zh: ["风暴", "暴雪"], hace: ["Quita 2… o las pierdes", "胜 −2 · 败 −2"] },
  escudo: { es: ["Escudo", "Escudo"], zh: ["护盾", "护盾"], hace: ["Ataca y te protege", "攻守兼备"] },
  loto: { es: ["Flor de loto", "Flor de loto"], zh: ["莲花", "莲花"], hace: ["Recupera 1 vida", "恢复 1 命"] },
  baston: { es: ["Bastón gigante", "Bastón gigante"], zh: ["金箍棒", "金箍棒"], hace: ["Quita 1 y rompe escudos", "−1 命 · 破盾"] },
  rayo: { es: ["Rayo", "Rayo"], zh: ["天雷", "天雷"], hace: ["Con 5 o 6 quita 2", "5、6点 −2 命"] },
  abanico: { es: ["Abanico", "Abanico"], zh: ["芭蕉扇", "芭蕉扇"], hace: ["Si pierdes, el otro repite", "输则对手重掷"] },
  espejo: { es: ["Espejo", "Espejo"], zh: ["八角镜", "八角镜"], hace: ["Si pierdes, devuelve el golpe", "输则反弹攻击"] },
  fenix: { es: ["Fénix", "Fénix"], zh: ["凤凰", "凤凰"], hace: ["Si caes, vuelves con 1", "倒下留 1 命"] },
};
const PINTADAS = new Set(["baston", "rayo", "abanico", "espejo", "fenix"]), UNA = new Set(["escudo", "loto", "baston", "abanico", "espejo", "fenix"]); // UNA: solo una vez por duelo
export const gasta = (id) => UNA.has(id);
export const fotoOrbe = (id, k) => `./juegos/viaje/orbe-${id}${id === "loto" || PINTADAS.has(id) ? "" : k ? "-hielo" : "-fuego"}.webp`;
/** La mano de quien tiene `vida` (de `tope`) y ya ha gastado `usadas`: la bola de siempre y otras tres al azar, para que cada turno sea distinto y quepan en el móvil. Con una sola vida siempre sale algo con lo que salvarse. */
export function posibles(vida, tope, usadas) {
  const hay = ORBES.filter((id) => id !== "ataque" && !usadas.has(id) && (id !== "loto" || vida < tope) && (id !== "fenix" || vida < 3)).map((id) => [Math.random() + (vida === 1 && ["loto", "escudo", "espejo", "fenix"].includes(id) ? -1 : 0), id]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(([, id]) => id);
  return ORBES.filter((id) => id === "ataque" || hay.includes(id));
}
/** Lo que elige la máquina. `suya` y `mia`: vidas; `sale`: lo que ya ha sacado el rival, si ha tirado antes. */
export function piensa(lista, mia, suya, sale) {
  const hay = (x) => lista.includes(x), azar = Math.random();
  if (sale === 5 && hay("rayo") && mia > 1) return "rayo"; // si gana, será con un 6
  if (sale >= 4 && hay("abanico")) return "abanico"; if (sale >= 5 && hay("espejo") && azar < 0.6) return "espejo";
  if (sale >= 5 && hay("escudo")) return "escudo"; if (sale != null && sale <= 2 && suya > 1 && azar < 0.75 && hay("tormenta")) return "tormenta";
  if (mia === 1) { if (hay("fenix") && azar > 0.45) return "fenix"; if (hay("espejo") && azar > 0.3) return "espejo"; if (hay("loto") && azar < 0.6) return "loto"; if (hay("escudo") && azar < 0.8) return "escudo"; return "ataque"; }
  if (hay("rayo") && sale === 4) return "rayo"; if (hay("baston") && azar > 0.55) return "baston";
  if (mia === 2 && hay("loto") && azar < 0.3) return "loto"; return suya > 1 && mia > 2 && azar < 0.35 && hay("tormenta") ? "tormenta" : "ataque";
}
/** Cómo acaba la ronda para quien gana (con un `sale` en el dado) y quien pierde: { quita, cura, para, poder, devuelve }. `poder`: baston | rayo | falla (el rayo sin un 5 ni un 6), lo que cae sobre quien pierde. `devuelve`: quien pierde tenía el espejo y el golpe se vuelve contra quien ganó. */
export function tactica(gana, pierde, sale) {
  const acierta = sale >= 5, base = gana === "loto" ? 0 : gana === "rayo" ? (acierta ? 2 : 0) : gana === "tormenta" ? 2 : 1, cura = gana === "loto" ? 1 : 0;
  if (pierde === "espejo" && base) return { cura: 0, para: false, poder: null, devuelve: true, quita: 1 };
  const para = pierde === "escudo" && gana !== "baston", poder = para ? null : gana === "baston" ? "baston" : gana === "rayo" ? (acierta ? "rayo" : "falla") : null;
  return { cura, para, poder, devuelve: false, quita: para ? 0 : Math.max(base, pierde === "tormenta" ? 2 : 0) };
}

export function Elige({ lista, k, alElegir }) {
  const lienzo = React.useRef(null), caja = React.useRef(null), sobre = React.useRef(-1), [elegida, elegir] = React.useState(null), [vivo, ponVivo] = React.useState(!quieto()), va = React.useRef(null); va.current = elegida;
  React.useEffect(() => {
    if (!vivo) return; let o, r = 0; try { o = new Orbes(lienzo.current); } catch { ponVivo(false); return; } const t0 = performance.now(), viva = lista.map(() => 0);
    const pinta = (ahora) => {
      if (!lienzo.current || !caja.current) return; const t = (ahora - t0) / 1000, m = lienzo.current.getBoundingClientRect(), bs = [...caja.current.querySelectorAll(".vj-bola__hueco")];
      o.pintar(bs.map((b, i) => { if (PINTADAS.has(lista[i])) return null; const q = b.getBoundingClientRect(), sel = va.current === lista[i]; viva[i] += ((sel || sobre.current === i ? 1 : 0.25) - viva[i]) * 0.12; const nace = Math.min(1, Math.max(0, t * 2.6 - i * 0.28)), e = nace ? 1 - Math.exp(-6 * nace) * Math.cos(nace * 9) : 0; return { x: q.left - m.left + q.width / 2, y: q.top - m.top + q.height / 2 + Math.sin(t * 1.7 + i * 1.3) * 3, r: Math.max(1, (q.width / 2) * 0.80 * e * (1 + 0.07 * viva[i])), tipo: ORBES.indexOf(lista[i]), k, viva: viva[i] }; }).filter(Boolean), t); r = requestAnimationFrame(pinta);
    }; r = requestAnimationFrame(pinta); return () => { cancelAnimationFrame(r); o.soltar(); };
  }, [vivo]); // eslint-disable-line react-hooks/exhaustive-deps
  const toca = (id) => { if (elegida) return; elegir(id); setTimeout(() => alElegir(id), quieto() ? 60 : 520); };
  return (
    <div ref={caja} className={`vj-elige ${k ? "es-hielo" : "es-fuego"}${elegida ? " es-elegida" : ""}`} role="group" aria-label="Elige tu bola · 选择你的法球">
      <p className="vj-elige__lema"><b>Elige tu bola</b><span lang="zh-CN">选择法球</span></p>
      <div className="vj-elige__fila" style={{ "--n": lista.length }}>
        {lista.map((id, i) => { const b = BOLAS[id]; return (
          <button key={id} type="button" className={`vj-bola es-${id}${elegida === id ? " es-si" : ""}`} style={{ "--i": i }} autoFocus={!i} disabled={!!elegida && elegida !== id} onClick={() => toca(id)} onPointerEnter={() => { sobre.current = i; }} onPointerLeave={() => { sobre.current = -1; }} onFocus={() => { sobre.current = i; }}>
            <span className="vj-bola__hueco">{(!vivo || PINTADAS.has(id)) && <img src={fotoOrbe(id, k)} alt="" />}</span>
            <b>{b.es[k]}</b><i lang="zh-CN">{b.zh[k]}</i><span className="vj-bola__hace">{b.hace[0]}<small lang="zh-CN">{b.hace[1]}</small></span>
          </button>); })}
      </div>
      {vivo && <canvas ref={lienzo} aria-hidden="true" />}
    </div>
  );
}
