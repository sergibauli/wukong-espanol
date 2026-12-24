// Brújula 司南 del diagnóstico: el mango de la cuchara señala el nivel; sin nivel, reposa en la linde B2 | A1.
// Envuelve el objeto 3D (components/tres/sinan.js) y enseña su foto (esperasDele.jsx) mientras carga o si no hay WebGL.
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { esperaSinan } from "./esperasDele.jsx";
import { LEVELS } from "../../lib/progresoDele.js";
import { perezosaAdorno } from "../../lib/perezosa.js";

const Pieza = perezosaAdorno(() => import("../tres/ObjetoSinan.jsx"));
export const NOMBRE_NIVEL = { A1: ["Acceso", "入门级"], A2: ["Plataforma", "基础级"], B1: ["Umbral", "进阶级"], B2: ["Avanzado", "高阶级"] };
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ángulo de la aguja: gira siempre por el lado corto. */
function useGiro(indice) {
  const [giro, setGiro] = React.useState(indice == null ? -45 : indice * 90);
  React.useEffect(() => {
    if (indice == null) return;
    setGiro((g) => g + ((((indice * 90 - g) % 360) + 540) % 360) - 180);
  }, [indice]);
  return giro;
}

/** Sello de la pregunta: el dial de la brújula en pequeño, sin textos; se enciende el cuarto del nivel. */
export function SelloNivel({ nivel }) {
  const indice = LEVELS.indexOf(nivel), giro = useGiro(indice);
  return (
    <svg viewBox="0 0 96 96" className="de34d-sello" aria-hidden="true">
      <circle cx="48" cy="48" r="46" fill="#5b3a1c" stroke="#f2c14e" strokeWidth="3" />
      {LEVELS.map((n, i) => <path key={n} className={i === indice ? "on" : ""} d="M48 48L18.3 18.3A42 42 0 0 1 77.7 18.3z" transform={`rotate(${i * 90} 48 48)`} />)}
      <circle cx="48" cy="48" r="23" fill="#3a2413" stroke="#f2c14e" strokeWidth="2" />
      <g style={{ transform: `rotate(${giro}deg)` }}>
        <path d="M48 9l7 12-3.6-.6L53.5 36a13.5 13.5 0 1 1-11 0l2.1-15.6L41 21z" fill="#fff3d6" stroke="#2a1208" strokeWidth="2.5" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

/**
 * <BrujulaNivel nivel="A2" modo="libre" alLlegar={fn} />
 * - modo "libre": se toca y se gira, y vuelve a su nivel (sin nivel, a la linde B2 | A1)
 * - modo "fin": da varias vueltas, se clava en `nivel` y llama a alLlegar
 */
export function BrujulaNivel({ nivel, modo, alLlegar }) {
  const caja = React.useRef(null), ref = React.useRef(alLlegar);
  ref.current = alLlegar;
  const llegar = React.useCallback(() => ref.current?.(), []);
  const indice = nivel ? LEVELS.indexOf(nivel) : null;
  React.useEffect(() => {
    if (modo !== "fin") return undefined;
    // sin 3D gira el dibujo; con 3D avisa la cuchara al clavarse (y si la pestaña se oculta, el resultado no se pierde)
    const id = setTimeout(llegar, sinMovimiento() ? 0 : caja.current?.querySelector(".tres-sinan.listo") ? 7000 : 2500);
    return () => clearTimeout(id);
  }, [modo, llegar]);
  const zh = nivel && NOMBRE_NIVEL[nivel][1];
  return (
    <div ref={caja} className="de34d-brujula">
      <Objeto
        Pieza={Pieza}
        clase="sinan"
        valores={{ modo, nivel: indice, alLlegar: llegar }}
        espera={esperaSinan(indice, modo)}
        etiqueta={nivel ? `Brújula antigua: señala ${nivel}. Hacer girar · 司南指向${nivel} ${zh}，点击转动` : "Brújula antigua: aún no señala ningún nivel. Hacer girar · 司南，还没有指向任何级别，点击转动"}
      />
    </div>
  );
}
