// v38 · Examen: la puerta de la sala imperial. Cerrada mientras se elige, entornada si hay un examen a medias y, al empezar, se abre y se entra.
// La fachada es una imagen con el hueco transparente (public/theme/teatro/puerta.webp); detrás, la nave (salon.webp) y dos hojas que giran en 3D.
// Arte: scripts/teatro-arte/escena.py
import * as React from "react";
import { toca } from "./sonidos.js";
import { sinMovimiento } from "../entrarSala.js";
import { quita } from "./Escenario.jsx";

export const ARTE = "./theme/teatro/";

export function Puerta({ estado = "cerrada", children }) {
  return (
    <div className="un38d-puerta" data-estado={estado} aria-hidden="true" translate="no">
      <div className="un38d-fachada">
        <span className="un38d-vano">
          <img className="un38d-nave" src={`${ARTE}salon.webp`} alt="" draggable="false" onError={quita} />
          <span className="un38d-hoja">
            <img src={`${ARTE}hoja.webp`} alt="" draggable="false" onError={quita} />
          </span>
          <span className="un38d-hoja es-der">
            <img src={`${ARTE}hoja.webp`} alt="" draggable="false" onError={quita} />
          </span>
          <span className="un38d-rendija" />
        </span>
        <img className="un38d-muro" src={`${ARTE}puerta.webp`} alt="" draggable="false" onError={quita} />
        <span className="un38d-resplandor" />
      </div>
      {children}
    </div>
  );
}

/** Al empezar: las hojas se abren y la cámara entra, por encima del examen que ya está listo debajo (nunca lo retrasa ni bloquea un toque). */
export function EntradaExamen({ alAcabar }) {
  const ref = React.useRef(null);
  const fin = React.useRef(alAcabar);
  fin.current = alAcabar;
  React.useEffect(() => {
    if (sinMovimiento() || !ref.current?.animate) return void fin.current();
    toca("puerta");
    const id = requestAnimationFrame(() => ref.current?.setAttribute("data-va", ""));
    const t = setTimeout(() => fin.current(), 1350);
    return () => (cancelAnimationFrame(id), clearTimeout(t));
  }, []);
  return (
    <div className="un38d-entrada" ref={ref} aria-hidden="true">
      <Puerta estado="cerrada" />
    </div>
  );
}
