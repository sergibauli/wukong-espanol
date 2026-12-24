// v34 · El medallón de una unidad: aro de laca (de oro macizo cuando está hecha), el color de su nivel y su objeto asomando por encima.
import * as React from "react";
import { rutaMarco, rutaMini } from "./arte.js";

const MARCOS = { "--aro": `url("${rutaMarco("aro")}")`, "--aro-oro": `url("${rutaMarco("aro-oro")}")` };
/** `luz` de 0 (por hacer: apagado) a 1 (hecha); entre medias, el aro se va llenando de oro con lo que se lleva hecho. */
export const Miniatura = React.memo(function Miniatura({ unidad, nivel, luz = 0, lado, diferida = false }) {
  const estado = luz >= 1 ? "hecha" : luz > 0 ? "curso" : "pendiente";
  return (
    <span className="un34p-med" data-nivel={nivel} data-estado={estado} style={{ ...MARCOS, "--luz": luz, ...(lado && { width: lado, height: lado }) }} aria-hidden="true">
      <i className="un34p-med__fondo" />
      <i className="un34p-med__aro" />
      {estado === "curso" && <i className="un34p-med__avance" />}
      <img src={rutaMini(unidad)} alt="" width="112" height="112" decoding="async" loading={diferida ? "lazy" : "eager"} draggable="false" />
    </span>
  );
});
