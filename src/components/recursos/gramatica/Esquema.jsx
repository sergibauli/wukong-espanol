// Lámina del tema: elige el esquema vivo según su familia.
import * as React from "react";
import { ESQUEMAS } from "./esquemas.js";
import Casas from "./familias/Casas.jsx";
import Ensamble from "./familias/Ensamble.jsx";
import { Clausulas, Concordancia, Orden, Reves, Viaje } from "./familias/Frases.jsx";
import Tiempo, { Salto } from "./familias/Tiempo.jsx";
import { Boca, Escalera, Mapa, Mascaras, Puentes, Rueda } from "./familias/Dibujos.jsx";

const FAMILIAS = { casas: Casas, tiempo: Tiempo, salto: Salto, ensamble: Ensamble, concordancia: Concordancia, orden: Orden, reves: Reves, viaje: Viaje, clausulas: Clausulas, boca: Boca, mascaras: Mascaras, escalera: Escalera, mapa: Mapa, puentes: Puentes, rueda: Rueda };

export default function Esquema({ id }) {
  const e = ESQUEMAS[id], Familia = FAMILIAS[e.familia];
  return <Familia e={e} key={id} />;
}
