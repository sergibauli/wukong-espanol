import * as React from "react";
import { useClima } from "../examen/nueva/Ambiente.jsx";
import { useAgua } from "../dele/PaisajeNivel.jsx";
import { MUNDOS } from "./mundosPuerta.js";
import "../../styles/v34-marco-puerta.css";

// Fondo del acceso: el mundo que había tras la puerta, vivo. El agua ondea, la luz respira, la vista sigue al ratón y
// cada mundo tiene lo suyo (luciérnagas, farolillos que suben, bruma y grullas, chispas). La nieve la pone la web.
const AVES = { b1: 5, b2: 3 };

/** Sin venir de la portada, el mundo depende de la hora: bambú por la mañana, río y palacio por la tarde, farolillos de noche. */
export function mundoDeLaHora(hora = new Date().getHours()) {
  if (hora >= 6 && hora < 12) return "aprende";
  if (hora >= 12 && hora < 17) return "escucha";
  if (hora >= 17 && hora < 20) return "habla";
  return "juega";
}

export function MundoVivo({ mundo, llega = false }) {
  const { arte, acceso } = MUNDOS[mundo];
  const base = `${import.meta.env.BASE_URL}theme/sala/${acceso}`;
  const caja = React.useRef(null), tierra = React.useRef(null), agua = React.useRef(null), clima = React.useRef(null);
  useClima(arte.toUpperCase(), tierra, clima, { nieve: 0, aves: AVES[acceso] || 0, recorrido: 22, zona: caja });
  useAgua(agua, acceso === "b2" ? null : `${base}/agua.webp`);
  return (
    <div ref={caja} className={`mk34-vivo ${llega ? "llega" : ""}`} data-mundo={mundo} aria-hidden="true">
      <div className="mk34-vivo-zoom">
        <div ref={tierra} className="mk34-vivo-tierra">
          <picture>
            <source media="(max-aspect-ratio: 1/1)" srcSet={`${base}/fondo-movil.webp`} />
            <img src={`${base}/fondo.webp`} alt="" draggable="false" fetchPriority="high" />
          </picture>
          {/* el agua está dibujada sobre la pintura apaisada: en vertical no casa */}
          <canvas ref={agua} className="mk34-vivo-agua" />
        </div>
      </div>
      <span className="mk34-vivo-mono">
        <img className="nube" src="./theme/puerta/nube.webp" alt="" />
        <img className="mono" src="./theme/bienvenida/mono.webp" alt="" draggable="false" onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
        <img className="nube ante" src="./theme/puerta/nube.webp" alt="" />
      </span>
      <i className="mk34-vivo-luz" />
      <canvas ref={clima} className="mk34-vivo-clima" />
      <i className="mk34-vivo-velo" />
      {llega && <span className="mk34-otro-destello" />}
    </div>
  );
}
