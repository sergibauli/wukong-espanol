// v37 · Memory: el lienzo 3D (detrás de todo) y los botones reales de las cartas, colocados justo encima de cada una.
import * as React from "react";
import EscenaBase from "../../../components/tres/EscenaBase.jsx";
import crear from "./mesa.js";

const NADA = {};
/** Va en el fondo del marco. onAviso recibe lo que cuenta la escena: api, tamano, sitios, golpe, union, guardada. */
export default function LienzoMesa({ quieto, onAviso, onFallo }) {
  const raiz = React.useRef(null);
  const [lista, setLista] = React.useState(false);
  return (
    <div ref={raiz} className={`mm-lienzo${lista ? " is-lista" : ""}`}>
      <EscenaBase crear={crear} valores={NADA} raiz={raiz} quieto={quieto} alPasar={onAviso} alListo={() => setLista(true)} alFallar={onFallo} />
    </div>
  );
}
