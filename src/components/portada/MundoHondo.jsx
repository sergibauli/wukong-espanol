import * as React from "react";
import { mundoHondo, pinturaDe } from "./mundoHondo.js";
import { MUNDOS } from "./mundosPuerta.js";
import "../../styles/v34-marco-mundo.css";

/** Sin haber elegido, el mundo depende de la hora: la escuela por la mañana, la campana por la tarde, el palacio al anochecer, la feria de noche. */
export function mundoDeLaHora(hora = new Date().getHours()) {
  if (hora >= 6 && hora < 12) return "aprende";
  if (hora >= 12 && hora < 17) return "escucha";
  if (hora >= 17 && hora < 20) return "habla";
  return "juega";
}

// Fondo a pantalla completa de la portada y del acceso. Debajo del lienzo queda la pintura fija: es lo que se ve
// si no hay WebGL o si el lienzo tarda en estar listo.
export function MundoHondo({ mundo, vista }) {
  const caja = React.useRef(null);
  const inicial = React.useRef(mundo);
  inicial.current = mundo;
  React.useLayoutEffect(() => mundoHondo()?.montar(caja.current, inicial.current, vista), [vista]);
  React.useEffect(() => { mundoHondo()?.elegir(mundo); }, [mundo]);
  return (
    <div className="mh" data-vista={vista} style={{ "--base": MUNDOS[mundo].base, "--cielo": MUNDOS[mundo].cielo, "--velo": MUNDOS[mundo].velo }} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" srcSet={pinturaDe(mundo, true)} />
        <img src={pinturaDe(mundo, false)} alt="" draggable="false" fetchPriority="high" />
      </picture>
      <div ref={caja} className="mh-caja" />
      <i className="mh-velo" />
    </div>
  );
}
