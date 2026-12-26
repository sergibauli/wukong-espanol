// v37 · El mundo que hay detrás de la mesa de UNO. Con WebGL, vivo (mundos.js); sin él, la pintura se abre en círculo con CSS.
import * as React from "react";
import { puede3d } from "../../../components/tres/index.jsx";
import { Mundos, rutaMundo } from "./mundos.js";

const quieto = () => !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** ref → { ir(palo, desde, grande, dura), mirar(x, y), conDragon(dragon, x, y) }. `inicial`: color con el que empieza. */
export const Mundo = React.forwardRef(function Mundo({ inicial, className = "" }, ref) {
  const lienzo = React.useRef(null), motor = React.useRef(null);
  const [plano, setPlano] = React.useState({ palo: inicial, previo: null, n: 0 });
  const [vivo, setVivo] = React.useState(false);
  React.useEffect(() => {
    if (!puede3d()) return undefined;
    let m;
    try { m = new Mundos(lienzo.current, { quieto: quieto() }); } catch (e) { console.warn("UNO, mundo plano:", e); return undefined; }
    motor.current = m;
    m.alListo = () => { setVivo(true); m.alListo = null; m.precargar(); };
    m.ir(plano.palo);
    if (import.meta.env.DEV) window.__mundo = m; // para las pruebas
    return () => { motor.current = null; m.destruir(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useImperativeHandle(ref, () => ({
    ir(palo, desde, grande, dura) {
      motor.current?.ir(palo, desde, grande, dura);
      setPlano((p) => (p.palo === palo ? p : { palo, previo: p.palo, n: p.n + 1, x: desde?.x, y: desde?.y }));
    },
    lento: () => (motor.current?.escala ?? 0) < 0.8, // el equipo va justo (o no hay WebGL): nada de adornos de más
    conDragon: (dragon, x, y) => motor.current?.conDragon(dragon, x, y),
    mirar: (x, y) => motor.current?.mirar(x, y),
  }), []);
  const alto = window.innerHeight > window.innerWidth * 1.05, foto = (k) => ({ backgroundImage: `url(${rutaMundo(k, alto)})` });
  return (
    <div className={`un-mundo ${className}`} data-palo={plano.palo} data-vivo={vivo ? "si" : undefined} aria-hidden="true">
      {!vivo && plano.previo && <i style={foto(plano.previo)} />}
      {!vivo && <i key={plano.n} className={plano.previo ? "es-nuevo" : ""} style={{ ...foto(plano.palo), "--x": `${plano.x ?? 0}px`, "--y": `${plano.y ?? 0}px` }} />}
      <canvas ref={lienzo} />
    </div>
  );
});
