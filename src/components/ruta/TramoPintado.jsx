import * as React from "react";
import { trazado } from "./geometria.js";

/*
  v27 · Tramo pintado (scripts/tramos-ruta.py) recortado con una máscara que SIGUE EL CAMINO: el terreno pintado solo
  se ve junto al recorrido, las paradas y la peana del examen, y se funde en ~140 px con el paisaje del mundo que hay
  detrás. Así el tablero inclinado no tiene bordes ni «panel»: el camino se pinta sobre el mismo paisaje.
  La máscara son trazos concéntricos semitransparentes (sin filtros: se rasteriza una vez y es barata).
*/
const ANCHO_IMG = 760;
const ARRIBA_IMG = -70;
// Anchos de los trazos de la máscara (de fuera a dentro) y su opacidad
const BANDAS = [
  [430, 0.05],
  [405, 0.06],
  [380, 0.07],
  [355, 0.08],
  [330, 0.09],
  [307, 0.1],
  [285, 0.12],
  [264, 0.14],
  [245, 0.17],
  [227, 0.2],
  [210, 0.25],
  [194, 0.32],
  [178, 0.45],
  [150, 1],
];

// v29 · En móvil la máscara es más estrecha: a los lados del camino se ve el mundo pintado (no solo el terreno del tramo)
function useEstrecho() {
  const consulta = "(max-width: 700px)";
  const [estrecho, setEstrecho] = React.useState(() => typeof window !== "undefined" && window.matchMedia?.(consulta).matches);
  React.useEffect(() => {
    const mq = window.matchMedia?.(consulta);
    if (!mq) return undefined;
    const cambia = () => setEstrecho(mq.matches);
    mq.addEventListener?.("change", cambia);
    return () => mq.removeEventListener?.("change", cambia);
  }, []);
  return estrecho;
}

export function TramoPintado({ src, pts, forma, alto, carril, corte }) {
  const uid = React.useId().replace(/[^a-zA-Z0-9]/g, "");
  const k = useEstrecho() ? 0.6 : 1;
  const x0 = carril / 2 - ANCHO_IMG / 2;
  const h = alto + 220;
  const ultimo = pts.length - 1;
  const xe = forma?.entrada?.[0] ?? carril / 2;
  const camino = `M${xe} ${ARRIBA_IMG - 30} L${xe} 0 ${trazado(pts, ultimo, forma).replace(/^M[^C]*/, "")}`;
  const [ex, ey] = pts[ultimo];
  return (
    <svg className="ru-tramo-svg" width={ANCHO_IMG} height={h} viewBox={`${x0} ${ARRIBA_IMG} ${ANCHO_IMG} ${h}`} style={{ left: x0, top: ARRIBA_IMG, maskImage: corte ? `linear-gradient(#000 ${corte - ARRIBA_IMG - 90}px, transparent ${corte - ARRIBA_IMG + 6}px)` : undefined }} aria-hidden="true">
      <defs>
        <mask id={`${uid}m`} maskUnits="userSpaceOnUse" x={x0} y={ARRIBA_IMG} width={ANCHO_IMG} height={h}>
          {BANDAS.map(([anchoBase, op]) => { const ancho = anchoBase * k; return (
            <g key={anchoBase} opacity={op}>
              <path d={camino} fill="none" stroke="#fff" strokeWidth={ancho} strokeLinecap="round" strokeLinejoin="round" />
              {pts.slice(0, ultimo).map(([x, y], i) => (
                <circle key={i} cx={x} cy={y} r={ancho * 0.42} fill="#fff" />
              ))}
              {/* peana y pabellón del examen */}
              <ellipse cx={ex} cy={ey + 70} rx={ancho * 0.62} ry={ancho * 0.4} fill="#fff" />
            </g>
          ); })}
          {/* v34 · Las plataformas pintadas se quitan: las sustituyen las plazoletas con grosor de Sendero.jsx */}
          {pts.slice(0, ultimo).map(([x, y], i) => (
            <ellipse key={`h${i}`} cx={x} cy={y + 14} rx="58" ry="62" fill="#000" />
          ))}
          <ellipse cx={ex} cy={ey + 62} rx="146" ry="92" fill="#000" />
        </mask>
      </defs>
      <image href={src} x={x0} y={ARRIBA_IMG} width={ANCHO_IMG} height={h} preserveAspectRatio="none" mask={`url(#${uid}m)`} />
    </svg>
  );
}
