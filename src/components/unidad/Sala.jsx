// v34 · Marco de una sala: escena de fondo, barra compacta y la hoja de papel donde se estudia.
//   · Teléfono: capa a pantalla completa; se entra por la puerta pulsada y «atrás» la cierra (useCapaAtras).
//   · Tableta y PC: vive junto al pabellón; al cambiar de sala sus puertas se abren a tamaño real.
import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon } from "lucide-react";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import { EscenaSala } from "./EscenasSala.jsx";
import { Hojas } from "./Fachada.jsx";
import { cruzarPuerta } from "./entrarSala.js";
import { SALAS, salaDe } from "./salas.js";

function Interior({ s, paso, hecho, alSalir, children }) {
  return (
    <>
      <EscenaSala sala={s.id} />
      <span className="un34u-sala__velo" aria-hidden="true" />
      <header className="un34u-sala__barra">
        {alSalir && (
          <button type="button" className="un34u-sala__atras" onClick={alSalir} aria-label="Volver a la clase · 返回">
            <ArrowLeftIcon size={24} />
          </button>
        )}
        <div>
          <h2>
            {s.es} <span lang="zh">{s.zh}</span>
          </h2>
          <p>
            Paso {paso} de 6 · {s.lugar} <span lang="zh">{s.lugarZh}</span>
          </p>
        </div>
        {hecho && (
          <span className="un34u-estampa barra" translate="no" title="Sala sellada · 已完成">
            成
          </span>
        )}
      </header>
      <div className="un34u-sala__papel" id="u-panel" {...(alSalir ? {} : { role: "tabpanel", "aria-labelledby": `tab-${s.id}` })}>
        {children}
      </div>
      <div className="un34u-umbral" aria-hidden="true" hidden>
        <Hojas />
      </div>
    </>
  );
}

const pasoDe = (id) => SALAS.findIndex((x) => x.id === id) + 1;

/** Teléfono: `origen` = rect del vano por el que se entra (null si se llega por enlace o desde otra sala). */
export function SalaCapa({ sala, origen, hecho, rectDe, onCerrada, children }) {
  const s = salaDe(sala);
  const raiz = React.useRef(null);
  const saliendo = React.useRef(false);
  const mov = React.useRef(null);
  const salir = () => {
    if (saliendo.current) return undefined;
    saliendo.current = true;
    mov.current?.cancelar();
    cruzarPuerta(raiz.current, { origen: rectDe(sala), reves: true }).fin.then(onCerrada);
    return undefined;
  };
  useCapaAtras(true, salir);
  useModalAccesible(raiz, { enfocar: true, onEscape: () => !document.documentElement.classList.contains("lp-abierta") && salir() });
  const primera = React.useRef(true);
  React.useLayoutEffect(() => {
    mov.current = cruzarPuerta(raiz.current, { origen: primera.current ? origen : null });
    primera.current = false;
    return () => mov.current?.cancelar();
  }, [sala]);
  // `light-page`: el papel de las salas usa los estilos de contenido de la app; fuera del marco tapa también la navegación
  return createPortal(
    <div className="light-page" style={{ display: "contents" }}>
    <div ref={raiz} className="un34u un34u-sala un34u-sala--capa gm-no-adapt" data-sala={sala} style={{ "--muro": s.muro, "--luz": s.luz }} role="dialog" aria-modal="true" aria-label={`${s.es} · ${s.zh}`}>
      <Interior key={sala} s={s} paso={pasoDe(sala)} hecho={hecho} alSalir={salir}>
        {children}
      </Interior>
    </div>
    </div>,
    document.body,
  );
}

export function SalaFija({ sala, hecho, children }) {
  const s = salaDe(sala);
  const raiz = React.useRef(null);
  const antes = React.useRef(sala);
  React.useLayoutEffect(() => {
    if (antes.current === sala) return undefined;
    antes.current = sala;
    return cruzarPuerta(raiz.current, { origen: null }).cancelar;
  }, [sala]);
  return (
    <section ref={raiz} className="un34u-sala un34u-sala--fija" data-sala={sala} style={{ "--muro": s.muro, "--luz": s.luz }}>
      <Interior key={sala} s={s} paso={pasoDe(sala)} hecho={hecho}>
        {children}
      </Interior>
    </section>
  );
}
