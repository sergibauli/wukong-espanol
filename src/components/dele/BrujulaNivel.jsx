// Brújula 司南 del diagnóstico: el mango de la cuchara señala el nivel; sin nivel, reposa en la linde B2 | A1.
// Envuelve el objeto 3D (components/tres/sinan.js) y pinta un SVG con el mismo dato mientras carga o si no hay WebGL.
import * as React from "react";
import { Objeto } from "../tres/index.jsx";
import { LEVELS } from "../../lib/progresoDele.js";

const Pieza = React.lazy(() => import("../tres/ObjetoSinan.jsx"));
export const NOMBRE_NIVEL = { A1: ["Acceso", "入门级"], A2: ["Plataforma", "基础级"], B1: ["Umbral", "进阶级"], B2: ["Avanzado", "高阶级"] };
const COLOR = { A1: "#12905a", A2: "#e2590c", B1: "#2a62c4", B2: "#7d38bf" };
const sinMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Ángulo de la aguja: gira siempre por el lado corto. */
function useGiro(indice, vueltas = 0) {
  const [giro, setGiro] = React.useState(indice == null ? -45 : indice * 90);
  React.useEffect(() => {
    if (indice == null) return;
    setGiro((g) => g + ((((indice * 90 - g) % 360) + 540) % 360) - 180 + vueltas * 360);
  }, [indice, vueltas]);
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

function BrujulaDibujada({ indice, modo }) {
  const giro = useGiro(indice, modo === "fin" ? 3 : 0);
  return (
    <svg viewBox="0 0 240 240" className={`de34d-svg ${modo}`}>
      <defs>
        <linearGradient id="de34d-tierra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#a5753f" /><stop offset=".5" stopColor="#5f4a2c" /><stop offset="1" stopColor="#3f5a49" /></linearGradient>
        <radialGradient id="de34d-cielo"><stop offset="0" stopColor="#e0b06a" /><stop offset=".37" stopColor="#b07f42" /><stop offset=".4" stopColor="#6b4b28" /><stop offset="1" stopColor="#4c5b45" /></radialGradient>
        <linearGradient id="de34d-iman" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#77737b" /><stop offset=".4" stopColor="#2a272c" /><stop offset="1" stopColor="#0e0c10" /></linearGradient>
      </defs>
      <rect x="8" y="12" width="224" height="224" rx="7" fill="#120205" opacity=".55" />
      <rect x="8" y="6" width="224" height="224" rx="7" fill="url(#de34d-tierra)" stroke="#d9a34b" strokeWidth="1.5" />
      <rect x="13" y="11" width="214" height="214" rx="4" fill="none" stroke="#e0b25c" />
      <circle cx="120" cy="118" r="105" fill="url(#de34d-cielo)" stroke="#e0b25c" strokeWidth="1.5" />
      {indice != null && <path d="M120 118L46 44A105 105 0 0 1 194 44z" fill="#ffb347" opacity={modo === "fin" ? 0.6 : 0.3} transform={`rotate(${indice * 90} 120 118)`} />}
      <circle cx="120" cy="118" r="64" fill="none" stroke="#e0b25c" /><circle cx="120" cy="118" r="41" fill="#c08c4a" stroke="#e0b25c" />
      <path d="M75 73L46 44M165 73l29-29M165 163l29 29M75 163l-29 29" stroke="#e0b25c" />
      {Array.from({ length: 24 }, (_, i) => <path key={i} d="M120 56v7" stroke="#2c1c0e" strokeWidth="2" transform={`rotate(${i * 15} 120 118)`} />)}
      {LEVELS.map((n, i) => {
        const x = [120, 202, 120, 38][i], y = [27, 115, 196, 115][i];
        return (
          <g key={n} textAnchor="middle" fill="#ffdc90">
            <text x={x} y={y + 5} fontSize="18" fontWeight="800" fontFamily="Cinzel, Georgia, serif">{n}</text>
            <text x={x} y={y + 17} fontSize="9.5" fontWeight="700">{NOMBRE_NIVEL[n][1]}</text>
            <circle cx={[120, 189, 120, 51][i]} cy={[49, 135, 187, 135][i] - (i % 2 ? 38 : 0)} r="3.4" fill={COLOR[n]} stroke="#ffd36e" />
          </g>
        );
      })}
      <g className="de34d-svg__cuchara" style={{ transform: `rotate(${giro}deg)` }}>
        <path d="M108 95C112 82 116 70 115 58q5-5 10 0c-1 12 3 24 7 37a27 27 0 1 1-24 0z" fill="url(#de34d-iman)" stroke="#0a080b" />
        <ellipse cx="120" cy="120" rx="20" ry="19" fill="#1c1a1e" /><path d="M103 116a18 17 0 0 1 24-13" stroke="#a5a0ac" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        <path d="M120 90V66m-4 2l4-8 4 8z" stroke="#ffc858" strokeWidth="1.6" fill="#ffc858" />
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
        alternativa={<BrujulaDibujada indice={indice} modo={modo} />}
        etiqueta={nivel ? `Brújula antigua: señala ${nivel}. Hacer girar · 司南指向${nivel} ${zh}，点击转动` : "Brújula antigua: aún no señala ningún nivel. Hacer girar · 司南，还没有指向任何级别，点击转动"}
      />
    </div>
  );
}
