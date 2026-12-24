import * as React from "react";

// El progreso de la prueba: un hilo de oro recorre el filete del pergamino, de arriba a la izquierda a la boca del dragón,
// y lleva la perla en la punta. Solo se mueve al contestar. Va dentro de .de34n-centro, encima de la seda; las medidas son
// las de la lámina de 1440×900 (seda de 576×580) y se escalan con --e, la escala de las piezas en 9 trozos.

/** La sala ancha (mandos, pergamino y pregunta en fila). Mismo corte que v34-dele-nueva-sala.css */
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

/** progreso: 0–1, o null si no hay con qué medirlo (entonces solo asoma la cabeza) */
export function Perla({ progreso }) {
  const vara = React.useRef(null);
  const cabeza = React.useRef(null);
  const trazo = React.useRef(null);
  const [m, setM] = React.useState(null); // ancho y alto de la seda, escala de las piezas (e) y de la cabeza (h)
  const [punta, setPunta] = React.useState(null);
  React.useLayoutEffect(() => {
    // Se observa el hueco y no la seda: al cambiar de audio la seda es otra
    const hueco = vara.current.parentElement.parentElement;
    const medir = () => {
      const seda = hueco.querySelector(".de34n-rollo");
      if (seda?.offsetWidth && vara.current) setM({ x: seda.offsetLeft, y: seda.offsetTop, w: seda.offsetWidth, h: seda.offsetHeight, e: vara.current.offsetWidth / 100, c: cabeza.current.offsetWidth / 200 });
    };
    medir();
    const ojo = new ResizeObserver(medir);
    ojo.observe(hueco);
    return () => ojo.disconnect();
  }, []);
  let d = "";
  if (m) {
    const { w, h, e, c } = m;
    const der = w - 24 * e;
    const fin = c ? `V${60 * e + 50 * c}C${der} ${80 * c} ${w - 52 * c} ${88 * c} ${w - 62 * c} ${58 * c}` : `V${43 * e}`;
    d = `M${24 * e} ${43 * e}V${h - 44 * e}Q${24 * e} ${h - 26 * e} ${42 * e} ${h - 26 * e}H${der - 18 * e}Q${der} ${h - 26 * e} ${der} ${h - 44 * e}${fin}`;
  }
  const p = Math.max(0, Math.min(1, progreso || 0));
  React.useLayoutEffect(() => {
    if (d) setPunta(trazo.current.getPointAtLength(trazo.current.getTotalLength() * p));
  }, [d, p]);
  // Con todo contestado, el dragón se enciende un instante (no al abrir una prueba ya terminada)
  const [luce, setLuce] = React.useState(false);
  const antes = React.useRef(p);
  React.useEffect(() => {
    if (p === 1 && antes.current < 1) setLuce(true);
    antes.current = p;
  }, [p]);
  const lleva = { strokeDasharray: "1 1", strokeDashoffset: 1 - p };
  return (
    <div className="de34n-perla" aria-hidden="true" data-progreso={progreso === null ? undefined : Math.round(p * 100)} style={m ? { left: m.x, top: m.y, width: m.w, height: m.h } : undefined}>
      <i ref={vara} className="vara" />
      {d && progreso !== null && (
        <svg width={m.w} height={m.h}>
          <path ref={trazo} className="luz" d={d} pathLength="1" style={lleva} />
          <path className="oro" d={d} pathLength="1" style={lleva} />
          <path className="brillo" d={d} pathLength="1" style={lleva} />
        </svg>
      )}
      <i ref={cabeza} className="cabeza" data-luce={luce || undefined} onAnimationEnd={() => setLuce(false)} />
      {punta && progreso !== null && <i className="bola" style={{ transform: `translate(${punta.x}px, ${punta.y}px)` }} />}
    </div>
  );
}
