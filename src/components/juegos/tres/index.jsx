// v34 · Objetos 3D de los juegos de palabras. Usan el motor único (components/tres): un solo contexto WebGL por pantalla.
// Cada objeto es un fichero con `export default crear(vista, valores)` (contrato en components/tres/EscenaBase.jsx) y se
// descarga aparte cuando entra en pantalla. Con `modo: "demo"` se presenta solo (antesala); con `modo: "juego"` lo gobierna la partida.
import * as React from "react";
import { Objeto } from "../../tres/index.jsx";
import "../../../styles/v34-juegos-palabras-objetos.css";
import { perezosaAdorno } from "../../../lib/perezosa.js";

const pieza = (cargar) =>
  perezosaAdorno(async () => {
    const [{ default: Base }, { default: crear }] = await Promise.all([import("../../tres/EscenaBase.jsx"), cargar()]);
    return { default: (p) => <Base crear={crear} {...p} /> };
  });

const PIEZAS = {
  ruleta: pieza(() => import("./ruleta.js")),
  ahorcado: pieza(() => import("./ahorcado.js")),
  memory: pieza(() => import("./memory.js")),
  sopa: pieza(() => import("./sopa.js")),
  scramble: pieza(() => import("./scramble.js")),
  kahoot: pieza(() => import("./kahoot.js")),
  teatro: pieza(() => import("./teatro.js")),
  mapa: pieza(() => import("./mapa.js")),
  uno: pieza(() => import("../../../pages/juegos/uno/unoObjeto.js")),
  pinball: pieza(() => import("../../../pages/juegos/pinballObjeto.js")),
  // del centro de juegos (catalogo.js reúne los siete y los dados)
  "palacio-palabras": pieza(() => import("./catalogo.js").then((m) => ({ default: m.PALACIO }))),
  "dragon-jade": pieza(() => import("./catalogo.js").then((m) => ({ default: m.DRAGON }))),
  "turbo-kart": pieza(() => import("./catalogo.js").then((m) => ({ default: m.KART }))),
  "fichas-palacio": pieza(() => import("./catalogo.js").then((m) => ({ default: m.FICHAS }))),
  "brisca": pieza(() => import("./catalogo.js").then((m) => ({ default: m.BRISCA }))),
  "viaje-mono": pieza(() => import("./catalogo.js").then((m) => ({ default: m.VIAJE }))),
  "pincel-magico": pieza(() => import("./catalogo.js").then((m) => ({ default: m.PINCEL }))),
  dados: pieza(() => import("./catalogo.js").then((m) => ({ default: m.DADOS }))),
  sello: pieza(() => import("./sello.js")), // genérico: ficha lacada con el carácter del juego
};

const DEMO = { modo: "demo" };

/**
 * <ObjetoJuego juego="ruleta" valores={{ modo: "juego", … }} etiqueta="…" onPulsar={…} onAviso={(aviso) => …} />
 * - `onAviso`: lo que el objeto comunica con vista.alPasar(…) (p. ej. { tipo: "lanzar" }); recibe también 1 | -1 con ← →
 */
export function ObjetoJuego({ juego, valores = DEMO, etiqueta, alternativa, onPulsar, onAviso, className = "", style }) {
  const clave = PIEZAS[juego] ? juego : "sello";
  return (
    <Objeto key={clave} Pieza={PIEZAS[clave]} clase="juego" className={`jp34-obj jp34-obj--${clave} ${className}`} style={style}
      valores={valores} etiqueta={etiqueta} alternativa={alternativa} onPulsar={onPulsar} onPasar={onAviso} />
  );
}
