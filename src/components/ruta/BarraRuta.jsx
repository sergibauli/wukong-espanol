import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { MUNDO_NIVEL } from "./CabeceraRuta.jsx";

// v30 · Tableta y ordenador: la cabecera de la ruta es una barra fija de 64 px sobre el mapa (dónde estoy y los
// cuatro niveles). Sustituye al dintel de los dragones y a las tablillas, que ocupaban 360 px y salían cortadas.
export function BarraRuta({ region, niveles, marcado, onCambiar, onIndice }) {
  const lista = React.useRef(null);
  const alTeclear = (e) => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!paso) return;
    e.preventDefault();
    const botones = [...lista.current.querySelectorAll("button")];
    botones[(botones.indexOf(document.activeElement) + paso + botones.length) % botones.length]?.focus();
  };
  return (
    <header className="cam-barra">
      <h1>
        <button type="button" onClick={onIndice} aria-haspopup="dialog" title="Todas las paradas · 所有单元">
          <b className="cam-barra__region">{region[0]}</b> <span lang="zh">{region[1]}</span>
          <ChevronDownIcon size={18} strokeWidth={3} aria-hidden="true" />
        </button>
      </h1>
      <nav ref={lista} aria-label="Niveles · 级别" onKeyDown={alTeclear}>
        {niveles.map((nivel) => {
          const mundo = MUNDO_NIVEL[nivel.key];
          const on = nivel.key === marcado;
          const pct = nivel.total ? (nivel.hechas / nivel.total) * 100 : 0;
          return (
            <button key={nivel.key} type="button" aria-pressed={on} className={on ? "on" : ""} style={{ "--c": mundo.c, "--d": mundo.d }} onClick={() => onCambiar(nivel.key)} title={`${nivel.region} · ${mundo.es} · ${mundo.zh}`} aria-label={`${nivel.key}, ${nivel.region}: ${nivel.hechas} de ${nivel.total} clases · 已完成${nivel.hechas}课`}>
              <b translate="no">{nivel.key}</b>
              <span>
                {nivel.hechas}/{nivel.total} <i lang="zh">课</i>
              </span>
              <i className="cam-barra__hilo" aria-hidden="true">
                <i style={{ transform: `scaleX(${pct / 100})` }} />
              </i>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
