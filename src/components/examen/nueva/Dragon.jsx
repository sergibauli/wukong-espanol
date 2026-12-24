import * as React from "react";
import apagado from "../../../../public/theme/sala/comun/dragon-apagado.webp";
import encendido from "../../../../public/theme/sala/comun/dragon-encendido.webp";
import resplandor from "../../../../public/theme/sala/comun/dragon-resplandor.webp";

// El dragón es el progreso de la prueba: se enciende de la cabeza a la cola según lo contestado, y entre respuesta y
// respuesta está quieto. Es una lámina de 800×732 pensada para un rollo de 576×580; si el rollo es más ancho o más
// estrecho solo se estira el tramo recto del cuerpo (x 150–560): la cabeza, las curvas y la cola no se deforman.

// Eje del cuerpo, de la cabeza a la cola (en el lienzo de 1440×900 de la lámina)
const CAMINO = [[852, 214], [880.9, 230.5], [908.6, 248.7], [925.4, 277], [924.2, 310.1], [909, 339.5], [888.4, 365.5], [868, 391.6], [853.2, 421.1], [850.9, 454.1], [860.7, 485.6], [876.7, 514.7], [895.2, 542.3], [906.9, 573.3], [907.9, 606.5], [895.3, 637.1], [876.1, 663.9], [852.9, 687], [826.8, 707.8], [798.5, 726.1], [767, 738.8], [733.8, 746.2], [699.9, 747.8], [666.4, 743.4], [632.6, 741.1], [598.8, 743.4], [565, 747.1], [531.3, 752.4], [497.3, 756.8], [463.6, 754.8], [430.5, 749.5], [397.1, 748.5], [363.9, 751.9], [331.1, 750.5], [299.9, 742.5], [275.2, 723.2], [262, 694.2], [264, 660.9], [273.5, 628.7], [284.1, 597.4], [274, 566]].map(([x, y]) => [x - 200, y - 64]);
const [A, B, ANCHO, ALTO] = [150, 560, 800, 732];

/** La sala ancha (texto, dragón y pregunta en fila). Mismo corte que v34-dele-nueva-sala.css */
const ANCHA = "(min-aspect-ratio: 1/1) and (min-width: 900px) and (min-height: 521px)";
export function useSalaAncha() {
  return React.useSyncExternalStore(
    (oye) => {
      const m = window.matchMedia(ANCHA);
      m.addEventListener("change", oye);
      return () => m.removeEventListener("change", oye);
    },
    () => window.matchMedia(ANCHA).matches,
  );
}

/** Lo decorativo, cuando el navegador ya ha pintado el examen */
export function useLuego() {
  const [ya, setYa] = React.useState(false);
  React.useEffect(() => {
    const idle = window.requestIdleCallback;
    const id = idle ? idle(() => setYa(true), { timeout: 1500 }) : window.setTimeout(() => setYa(true), 400);
    return () => (idle ? window.cancelIdleCallback(id) : window.clearTimeout(id));
  }, []);
  return ya;
}

function Lamina({ src, k, id }) {
  const f = (B - A + k) / (B - A);
  const imagen = <image href={src} width={ANCHO} height={ALTO} />;
  return (
    <>
      <g clipPath={`url(#${id}-cola)`}>{imagen}</g>
      <g transform={`translate(${A} 0) scale(${f} 1) translate(${-A} 0)`} clipPath={`url(#${id}-recto)`}>{imagen}</g>
      <g transform={`translate(${k} 0)`} clipPath={`url(#${id}-cabeza)`}>{imagen}</g>
    </>
  );
}

/** progreso: 0–1. Va dentro de la caja del rollo (posición relativa) y se ajusta a ella. */
export function Dragon({ progreso }) {
  const id = React.useId().replace(/[^\w]/g, "");
  const caja = React.useRef(null);
  const [m, setM] = React.useState(null);
  React.useLayoutEffect(() => {
    const padre = caja.current.parentElement;
    const medir = () => {
      const s = padre.clientHeight / 580;
      if (s > 0.2) setM({ s, k: Math.max(-230, Math.round(padre.clientWidth / s - 576)) });
    };
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(padre);
    return () => ojo.disconnect();
  }, []);
  const k = m?.k || 0;
  const puntos = CAMINO.map(([x, y]) => [x > B ? x + k : x > A ? A + ((x - A) * (B - A + k)) / (B - A) : x, y]);
  const largo = puntos.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - puntos[i][0], p[1] - puntos[i][1]), 0);
  const traza = `M${puntos.map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  const lleva = { strokeDasharray: `${largo} ${largo}`, strokeDashoffset: largo * (1 - Math.min(1, 0.03 + progreso * 0.97)) };
  const capa = m && { left: -70 * m.s, top: -62 * m.s, width: (ANCHO + k) * m.s, height: ALTO * m.s };
  return (
    <div ref={caja} className="de34n-dragon" aria-hidden="true" data-progreso={Math.round(progreso * 100)}>
      {m && (
        <>
          {/* la luz de la cabeza se apaga antes de llegar al texto: no le quita contraste */}
          <svg className="luz" style={{ ...capa, maskImage: `linear-gradient(90deg, #0000 ${(560 + k) * m.s}px, #000 ${(625 + k) * m.s}px)` }} viewBox={`0 0 ${ANCHO + k} ${ALTO}`} preserveAspectRatio="none">
            <defs>
              <mask id={`${id}-l`} maskUnits="userSpaceOnUse" x="-60" y="-60" width={ANCHO + k + 120} height={ALTO + 120}>
                <g filter={`url(#${id}-b)`}>
                  <circle cx={700 + k} cy="100" r="170" fill="#fff" />
                  <path className="de34n-traza" d={traza} strokeWidth="190" style={lleva} />
                </g>
              </mask>
            </defs>
            <g mask={`url(#${id}-l)`}><Lamina src={resplandor} k={k} id={id} /></g>
          </svg>
          <svg style={capa} viewBox={`0 0 ${ANCHO + k} ${ALTO}`} preserveAspectRatio="none">
            <defs>
              <clipPath id={`${id}-cola`}><rect x="-60" y="-60" width={A + 60.5} height={ALTO + 120} /></clipPath>
              <clipPath id={`${id}-recto`}><rect x={A} y="-60" width={B - A} height={ALTO + 120} /></clipPath>
              <clipPath id={`${id}-cabeza`}><rect x={B - 0.5} y="-60" width={ANCHO - B + 60} height={ALTO + 120} /></clipPath>
              <filter id={`${id}-b`} x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="9" /></filter>
              <mask id={`${id}-m`} maskUnits="userSpaceOnUse" x="-60" y="-60" width={ANCHO + k + 120} height={ALTO + 120}>
                <g filter={`url(#${id}-b)`}>
                  <circle cx={700 + k} cy="100" r="135" fill="#fff" />
                  <path className="de34n-traza" d={traza} strokeWidth="104" style={lleva} />
                </g>
              </mask>
            </defs>
            <Lamina src={apagado} k={k} id={id} />
            <g mask={`url(#${id}-m)`}><Lamina src={encendido} k={k} id={id} /></g>
          </svg>
        </>
      )}
    </div>
  );
}
