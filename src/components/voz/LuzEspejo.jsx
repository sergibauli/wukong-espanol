import * as React from "react";
import { recurso } from "../examen/SalaExamen.jsx";
import { nivelMicro } from "./pulso.js";

/** El espejo de bronce de la sala de examen, como fondo del micrófono: su relieve se enciende con el volumen real de la voz. */
export function LuzEspejo({ analizador }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || !analizador) return undefined;
    const memoria = {};
    let id, v = 0;
    const pintar = () => {
      id = requestAnimationFrame(pintar);
      v += (nivelMicro(analizador, memoria) - v) * 0.25;
      el.style.opacity = Math.min(1, 0.12 + v * 1.6).toFixed(2);
    };
    pintar();
    return () => {
      cancelAnimationFrame(id);
      el.style.opacity = 0;
    };
  }, [analizador]);
  return (
    <span className="vz34-e-espejo" aria-hidden="true" style={{ backgroundImage: `url(${recurso("theme/sala/comun/espejo.webp")})` }}>
      <i ref={ref} style={{ backgroundImage: `url(${recurso("theme/sala/comun/espejo-luz.webp")})` }} />
    </span>
  );
}
