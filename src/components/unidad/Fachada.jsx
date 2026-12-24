// v34 · El pabellón de la clase: seis salas a la vista. Cada puerta está abierta y enseña su interior; debajo, su nombre en
// grande sobre la placa de laca (匾). La que toca ahora brilla; las terminadas llevan el sello estampado.
import * as React from "react";
import { ChevronRightIcon } from "lucide-react";
import { EscenaSala } from "./EscenasSala.jsx";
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

// Los seis interiores son ~2.100 trazos: puestos de golpe, el móvil se quedaba parado al abrir la unidad.
// Entran de uno en uno, en fotogramas seguidos; mientras, se ve la luz de la sala.
function usePorTurnos(total) {
  const [listas, setListas] = React.useState(1);
  React.useEffect(() => {
    if (listas >= total) return undefined;
    const t = setTimeout(() => setListas((n) => n + 1), 24);
    return () => clearTimeout(t);
  }, [listas, total]);
  return listas;
}

const Puerta = React.memo(function Puerta({ s, i, e = {}, toca, recien, conEscena, onEntrar }) {
  const clases = ["un34u-puerta", toca && "toca", e.hecho && "sellada", recien && "recien"].filter(Boolean).join(" ");
  return (
    <button
      type="button"
      id={`tab-${s.id}`}
      className={clases}
      style={{ "--i": i, "--muro": s.muro, "--luz": s.luz }}
      aria-haspopup="dialog"
      aria-label={`${s.es} · ${s.zh}. ${e.cuenta || ""}${e.hecho ? ". Sellada · 已完成" : toca ? ". Toca ahora · 现在学" : ""}`}
      onClick={(ev) => onEntrar(s.id, ev.currentTarget.querySelector(".un34u-vano"))}
    >
      <span className="un34u-vano" aria-hidden="true">
        {conEscena && <EscenaSala sala={s.id} id="v" />}
        <i className="un34u-vano__luz" />
        <Hojas />
        {e.hecho && (
          <span className="un34u-estampa" translate="no">
            成
          </span>
        )}
      </span>
      <span className="un34u-rotulo" aria-hidden="true">
        <span className="un34u-tablilla" translate="no">
          {s.sello}
        </span>
        <span className="un34u-rotulo__txt">
          <b>
            {s.es} <span lang="zh">{s.zh}</span>
          </b>
          <small>{e.cuenta}</small>
        </span>
        <ChevronRightIcon size={24} strokeWidth={2.6} />
      </span>
    </button>
  );
});

/** Seis salas a la vista: cada puerta está abierta y enseña su interior. Al pulsarla se entra a pantalla completa. */
export const Fachada = React.memo(function Fachada({ nivel, estados, toca, recien, onEntrar }) {
  const listas = usePorTurnos(SALAS.length);
  return (
    <div className="un34u-fachada" data-nivel={nivel} id="u-pestanas">
      <Tejado nivel={nivel} />
      <div className="un34u-puertas" role="group" aria-label="Salas de la clase · 本课六个环节">
        {SALAS.map((s, i) => (
          <Puerta key={s.id} s={s} i={i} e={estados[s.id]} toca={toca === s.id} recien={recien === s.id} conEscena={i < listas} onEntrar={onEntrar} />
        ))}
      </div>
    </div>
  );
});
