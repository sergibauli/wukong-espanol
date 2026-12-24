// Trozo aparte: trae three y la escena del sistema de planetas solo cuando hace falta
import EscenaBase from "../tres/EscenaBase.jsx";
import crearSistema from "./sistema.js";

export default function ObjetoSistema(props) {
  return <EscenaBase crear={crearSistema} {...props} />;
}
