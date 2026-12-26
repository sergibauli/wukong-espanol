// v41 · Viaje del Rey Mono: el cartel del reto 战. Los dos rivales entran cada uno por su lado y se miran a la cara.
import * as React from "react";
import { imagen } from "./personajes.js";

/** `d`: { a, b, ganador? } con `a` quien reta y `b` quien recibe el reto (jugadores). `ganador` = id, o -1 si empatan. */
export function Duelo({ d }) {
  const lado = (j, k) => (
    <div className={`vj-duelo__lado es-${k} es-${j.color}${d.ganador == null || d.ganador < 0 ? "" : d.ganador === j.id ? " es-gana" : " es-pierde"}`}>
      <img src={imagen(j.color)} alt="" /><b>{j.nombre}</b>
    </div>
  );
  return <div className="vj-duelo" aria-hidden="true">{lado(d.a, "izq")}{lado(d.b, "der")}<span className="vj-duelo__vs" translate="no">战</span></div>;
}
