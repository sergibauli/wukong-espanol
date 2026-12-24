// Trozo aparte: trae three y la escena de la acuñación solo cuando el carrusel se para
import EscenaBase from "../tres/EscenaBase.jsx";
import crearAcunacion from "./acunacion.js";

export default function ObjetoAcunacion(props) {
  return <EscenaBase crear={crearAcunacion} {...props} />;
}
