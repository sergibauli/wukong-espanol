// v36 · El medallón de una unidad: aro de laca (de oro macizo cuando está hecha), el color de su nivel y su objeto asomando por encima.
import * as React from "react";
import { rutaMarco, rutaMedallon, rutaMini } from "./arte.js";

/** `luz` de 0 (por hacer: apagado) a 1 (hecha); entre medias, el aro se va llenando de oro con lo que se lleva hecho. */
export const Miniatura = React.memo(function Miniatura({ unidad, nivel, luz = 0, lado, diferida = false }) {
  const estado = luz >= 1 ? "hecha" : luz > 0 ? "curso" : "pendiente";
  const entero = rutaMedallon(unidad, estado);
  return (
    <span className="un36l-med" data-nivel={nivel} data-estado={estado} style={{ "--luz": luz, ...(lado && { width: lado, height: lado }) }} aria-hidden="true">
      {!entero && <i className="un36l-med__fondo" />}
      {!entero && <i className="un36l-med__aro" style={{ backgroundImage: `url("${rutaMarco(luz >= 1 ? "aro-oro" : "aro")}")` }} />}
      <img className={entero ? "es-entero" : undefined} src={entero || rutaMini(unidad)} alt="" width="112" height="112" decoding="async" loading={diferida ? "lazy" : "eager"} draggable="false" />
      {estado === "curso" && <i className="un36l-med__avance" />}
    </span>
  );
});
