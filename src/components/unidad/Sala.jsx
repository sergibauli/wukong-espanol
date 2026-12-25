// v34 · Marco de una sala: capa a pantalla completa con su escena, la barra y la hoja de papel donde se estudia.
// Se entra por la puerta pulsada y «atrás» la cierra (useCapaAtras).
//   · Teléfono: escena arriba, papel debajo.  · Tableta: además, las seis salas en una fila.
//   · PC: la escena llena un lateral con las seis salas y el papel ocupa todo el alto de la ventana.
import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, CheckIcon } from "lucide-react";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { stopSpeak } from "../lesson/fx.js";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { EscenaSala } from "./EscenasSala.jsx";
import { LagoSala } from "./lago/Lago.jsx";
import { Hojas } from "./Fachada.jsx";
import { cruzarPuerta } from "./entrarSala.js";
import { useDobleToque, useVerTraduccion } from "./Traduccion.jsx";
import { SALAS, salaDe } from "./salas.js";

// Las seis salas, para pasar de una a otra sin salir
function Directorio({ sala, estados, onCambiar }) {
  return (
    <nav className="un34u-directorio" aria-label="Salas de la clase · 本课六个环节">
      {SALAS.map((x) => (
        <button key={x.id} type="button" aria-current={x.id === sala ? "page" : undefined} onClick={() => x.id !== sala && onCambiar(x.id)}>
          <i translate="no" aria-hidden="true">
            {x.sello}
          </i>
          <span>
            <b>
              {x.es} <span lang="zh">{x.zh}</span>
            </b>
            <small>{estados[x.id]?.cuenta}</small>
          </span>
          {estados[x.id]?.hecho && <CheckIcon size={18} strokeWidth={3.4} aria-label="Hecha · 已完成" />}
        </button>
      ))}
    </nav>
  );
}

function Interior({ s, hecho, alSalir, directorio, children }) {
  const doble = useDobleToque();
  return (
    <>
      <span className="un34u-sala__velo" aria-hidden="true" />
      <header className="un34u-sala__barra">
        <button type="button" className="un34u-sala__atras" onClick={alSalir} aria-label="Volver a la clase · 返回">
          <ArrowLeftIcon size={24} />
        </button>
        <div>
          <h2>
            {s.es} <span lang="zh">{s.zh}</span>
          </h2>
          <p>
            {s.lugar} <span lang="zh">{s.lugarZh}</span>
          </p>
        </div>
        {hecho && (
          <span className="un34u-estampa barra" translate="no" title="Sala sellada · 已完成">
            成
          </span>
        )}
      </header>
      {directorio}
      <div className="un34u-sala__papel" id="u-panel" {...doble}>
        {children}
      </div>
      <div className="un34u-umbral" aria-hidden="true" hidden>
        <Hojas />
      </div>
    </>
  );
}

// Con la sala ya abierta, la pantalla de detrás (que no se ve) deja de pintarse y de animarse
const taparFondo = (si) => document.documentElement.classList.toggle("sala-abierta", si);

/** `origen` = rect del vano por el que se entra (null si se llega por enlace o desde otra sala). */
export function SalaCapa({ sala, origen, estados, ancha, nivel, tapada, rectDe, onCambiar, onCerrada, children }) {
  const s = salaDe(sala);
  const verTraduccion = useVerTraduccion();
  const raiz = React.useRef(null);
  const saliendo = React.useRef(false);
  const mov = React.useRef(null);
  const salir = () => {
    if (saliendo.current) return undefined;
    saliendo.current = true;
    mov.current?.cancelar();
    taparFondo(false);
    cruzarPuerta(raiz.current, { origen: rectDe(sala), reves: true }).fin.then(onCerrada);
    return undefined;
  };
  useCapaAtras(true, salir);
  useModalAccesible(raiz, { enfocar: true, onEscape: () => !document.documentElement.classList.contains("lp-abierta") && salir() });
  const primera = React.useRef(true);
  React.useLayoutEffect(() => {
    const entrada = (mov.current = cruzarPuerta(raiz.current, { origen: primera.current ? origen : null }));
    primera.current = false;
    let dentro = true;
    entrada.fin.then(() => dentro && !saliendo.current && taparFondo(true));
    return () => {
      dentro = false;
      mov.current?.cancelar();
      stopSpeak(); // al salir o cambiar de sala se calla la frase que sonaba
    };
  }, [sala]);
  React.useEffect(() => () => taparFondo(false), []);
  // `light-page`: el papel de las salas usa los estilos de contenido de la app; fuera del marco tapa también la navegación
  return createPortal(
    <div className="light-page" style={{ display: "contents" }}>
    <div ref={raiz} className={`un34u un34u-sala un34u-sala--capa gm-no-adapt ${ancha ? "un34u-sala--ancha" : ""} ${verTraduccion ? "con-zh" : ""}`} data-sala={sala} data-nivel={nivel} style={{ "--muro": s.muro, "--luz": s.luz }} role="dialog" aria-modal="true" aria-label={`${s.es} · ${s.zh}`}>
      {sala === "guia" ? <EscenaSala /> : <LagoSala nivel={nivel} sala={sala} tapado={tapada} />}
      <Interior key={sala} s={s} hecho={estados[sala].hecho} alSalir={salir} directorio={ancha && <Directorio sala={sala} estados={estados} onCambiar={onCambiar} />}>
        {children}
      </Interior>
    </div>
    </div>,
    document.body,
  );
}
