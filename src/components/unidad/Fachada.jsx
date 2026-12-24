// v34 · El pabellón de la clase: seis puertas con volumen. Cada una tiene su tablilla (匾), sus hojas de celosía y su sello.
// La que toca ahora está entreabierta y deja salir la luz de dentro; las terminadas llevan el sello estampado.
import * as React from "react";
import { SALAS } from "./salas.js";

// Hojas de la puerta. Todas las medidas van en --u, así la misma pieza sirve pequeña en la fachada y enorme al cruzarla
export function Hojas() {
  return ["izq", "der"].map((lado) => (
    <span key={lado} className={`un34u-hoja ${lado}`} aria-hidden="true">
      <i className="un34u-hoja__celosia" />
      <i className="un34u-hoja__tabla" />
      <i className="un34u-hoja__aldaba" />
      <i className="un34u-hoja__sombra" />
    </span>
  ));
}

const TEJAS = { A1: ["#3f9a68", "#1d6339", "#0f3a22"], A2: ["#d9822b", "#a3481a", "#5e240b"], B1: ["#4f7f9a", "#2a4f66", "#142c3b"], B2: ["#8a4fa3", "#55256b", "#2c0f3a"] };

function Tejado({ nivel }) {
  const [a, b, c] = TEJAS[nivel] || TEJAS.A1;
  const n = 25;
  return (
    <svg className="un34u-tejado" viewBox="0 0 360 46" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <linearGradient id="un34utj" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <path d="M0 33C22 30 44 20 58 6h244c14 14 36 24 58 27l-7 9H7z" fill="url(#un34utj)" />
      {Array.from({ length: n }, (_, i) => {
        const x0 = 60 + (i * 240) / (n - 1);
        const x1 = 8 + (i * 344) / (n - 1);
        return (
          <g key={i}>
            <path d={`M${x0} 6Q${x0 + (x1 - x0) * 0.35} 24 ${x1} 39`} stroke={c} strokeOpacity=".65" strokeWidth="2.4" fill="none" />
            <path d={`M${x0 + 2.4} 6Q${x0 + 2.4 + (x1 - x0) * 0.35} 24 ${x1 + 2.6} 39`} stroke="#fff" strokeOpacity=".16" strokeWidth="1.3" fill="none" />
            <circle cx={x1} cy="39.6" r="3.5" fill={b} stroke="#f2c14e" strokeWidth="1" />
          </g>
        );
      })}
      <path d="M54 6h252" stroke="#f2c14e" strokeWidth="5" strokeLinecap="round" />
      <path d="M54 4.6h252" stroke="#fff3c4" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M50 8c-3-8 5-9 6-3M310 8c3-8-5-9-6-3" stroke="#f2c14e" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M2 34c-4-6 1-12 5-8M358 34c4-6-1-12-5-8" stroke="#f2c14e" strokeWidth="2.6" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function Puerta({ s, i, e = {}, activa, toca, recien, fija, onEntrar }) {
  const clases = ["un34u-puerta", activa && "abierta", toca && "toca", e.hecho && "sellada", recien && "recien"].filter(Boolean).join(" ");
  return (
    <button
      type="button"
      id={`tab-${s.id}`}
      className={clases}
      style={{ "--i": i, "--muro": s.muro, "--luz": s.luz }}
      {...(fija ? { role: "tab", "aria-selected": activa, "aria-controls": "u-panel", tabIndex: activa ? 0 : -1 } : { "aria-haspopup": "dialog" })}
      aria-label={`${s.es} · ${s.zh}. ${e.cuenta || ""}${e.hecho ? ". Sellada · 已完成" : toca ? ". Toca ahora · 现在学" : ""}`}
      onClick={(ev) => onEntrar(s.id, ev.currentTarget.querySelector(".un34u-vano"))}
    >
      <span className="un34u-tablilla" translate="no" aria-hidden="true">
        {s.sello}
      </span>
      <span className="un34u-vano" aria-hidden="true">
        <i className="un34u-vano__luz" />
        <Hojas />
        {e.hecho && (
          <span className="un34u-estampa" translate="no">
            成
          </span>
        )}
      </span>
      <span className="un34u-rotulo" aria-hidden="true">
        <b>
          {s.es} <span lang="zh">{s.zh}</span>
        </b>
        <small>{e.cuenta}</small>
      </span>
    </button>
  );
}

/**
 * `forma`: "pisos" (teléfono, 3×2) · "columna" (ordenador, 2×3) · "calle" (tableta, 6 en fila).
 * Con `fija` las puertas son pestañas (la sala está al lado); sin ella abren la sala a pantalla completa.
 */
export const Fachada = React.memo(function Fachada({ forma, nivel, estados, activa, toca, recien, onEntrar }) {
  const fija = forma !== "pisos";
  const raiz = React.useRef(null);
  const teclas = (ev) => {
    if (!fija) return;
    const i = SALAS.findIndex((s) => s.id === activa);
    const salto = { ArrowRight: 1, ArrowDown: forma === "columna" ? 2 : 1, ArrowLeft: -1, ArrowUp: forma === "columna" ? -2 : -1 }[ev.key];
    const j = ev.key === "Home" ? 0 : ev.key === "End" ? SALAS.length - 1 : salto ? i + salto : -1;
    if (j < 0 || j >= SALAS.length || (salto && j === i)) return;
    ev.preventDefault();
    const boton = raiz.current.querySelector(`#tab-${SALAS[j].id}`);
    boton?.focus();
    onEntrar(SALAS[j].id, boton?.querySelector(".un34u-vano"));
  };
  return (
    <div className={`un34u-fachada un34u-fachada--${forma}`} data-nivel={nivel} id="u-pestanas">
      <Tejado nivel={nivel} />
      <div ref={raiz} className="un34u-puertas" role={fija ? "tablist" : "group"} aria-label="Salas de la clase · 本课六个环节" onKeyDown={teclas}>
        {SALAS.map((s, i) => (
          <Puerta key={s.id} s={s} i={i} e={estados[s.id]} activa={fija && activa === s.id} toca={toca === s.id} recien={recien === s.id} fija={fija} onEntrar={onEntrar} />
        ))}
      </div>
    </div>
  );
});
