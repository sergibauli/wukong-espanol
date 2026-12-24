// v34 · Trozo aparte con Three.js: solo se descarga al llegar a la primera palabra gigante de una guía.
import EscenaBase from "../../tres/EscenaBase.jsx";
import { crearPalabra } from "./palabraGigante.js";

export default function Palabra3D(props) {
  return <EscenaBase crear={crearPalabra} {...props} />;
}
