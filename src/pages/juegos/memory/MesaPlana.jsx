// v37 · Memory sin WebGL: la misma mesa en CSS. Las cartas giran, las parejas se van y dejan ver el cuadro.
import * as React from "react";

// Guiones blandos entre sílabas: en una carta estrecha «Encantado» parte como «Encan-tado»
const V = "aeiouáéíóúü", C = "bcdfghjklmnñpqrstvwxyz";
const silabas = (t) => t.replace(new RegExp(`([${V}][${C}]??)(?=(?:[bcdfgkpt][rl]|ch|ll|rr|qu|[${C}])[${V}])`, "gi"), (m, a, i) => (/\S{7,}/.test(t.slice(Math.max(0, t.lastIndexOf(" ", i) + 1)).split(" ")[0]) && i - t.lastIndexOf(" ", i) > 1 ? `${a}\u00AD` : a));

/** Mayor letra que cabe en la carta sin partir palabras; solo si ni a 13 px cabe se parte por sílabas */
function ajustarLetra(u) {
  const caja = u.parentElement;
  u.style.hyphens = "none";
  for (let t = Math.min(40, Math.round(caja.clientHeight * 0.4)); t >= 13; t--) {
    u.style.fontSize = `${t}px`;
    if (u.scrollWidth <= caja.clientWidth - 12 && u.offsetHeight <= caja.clientHeight - 10) return;
  }
  u.style.hyphens = "manual";
}

export function CartaPlana({ carta, vista, mal, ancho }) {
  const ref = React.useRef(null);
  React.useLayoutEffect(() => { if (vista) ajustarLetra(ref.current); }, [vista, ancho]);
  return (
    <span className={`mm-plana${vista ? " is-vista" : ""}${mal ? " is-mal" : ""}`} aria-hidden="true">
      <i translate="no">忆</i>
      <b lang={carta.es ? "es" : "zh-CN"} translate="no" className={carta.es ? undefined : "is-zh"}><u ref={ref}>{vista ? (carta.es ? silabas(carta.texto) : carta.texto) : ""}</u></b>
    </span>
  );
}

/** La pareja unida en el centro: palabra, dibujo y significado */
export function DuoPlano({ duo }) {
  return (
    <div className="mm-duo" aria-hidden="true" translate="no">
      {duo.figura && <img src={duo.figura} alt="" />}
      <b lang="es">{duo.es}</b>
      <b lang="zh-CN">{duo.zh}</b>
    </div>
  );
}
