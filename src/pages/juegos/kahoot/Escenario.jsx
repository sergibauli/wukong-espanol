// Pone el escenario 3D (escenario3d.js, se descarga aparte) detrás de la pregunta. Sin WebGL, con movimiento reducido o si tarda
// demasiado no sale nada: queda el telón en CSS con el gong de ObjetoJuego, la versión de siempre.
import * as React from "react";
import { puede3d } from "../../../components/tres/index.jsx";
import { sinMovimiento } from "../../../components/juegos/JuegoFx.jsx";
import { conReintento } from "../../../lib/perezosa.js";

export const hay3d = () => puede3d() && !sinMovimiento();

/** momento: { id, orden, datos: [] } → llama a esa orden del escenario · hueco: ref de la zona del gong · alEstar("3d" | "plano") */
export function Escenario({ momento, hueco, tension, latido, alEstar, alAvisar }) {
  const lienzo = React.useRef(null), e3 = React.useRef(null), ult = React.useRef(momento), avisa = React.useRef(alAvisar);
  const [listo, setListo] = React.useState(false);
  ult.current = momento; avisa.current = alAvisar;
  const medir = React.useCallback(() => {
    const h = hueco.current, c = lienzo.current; if (!h || !c || !e3.current) return;
    const a = h.getBoundingClientRect(), b = c.getBoundingClientRect(); if (a.width > 20 && a.height > 20) e3.current.hueco({ x: a.left - b.left, y: a.top - b.top, w: a.width, h: a.height });
  }, [hueco]);
  React.useEffect(() => {
    let vivo = true, e = null; const plano = () => { vivo = false; alEstar("plano"); }, tarde = setTimeout(() => { if (vivo && !e3.current) plano(); }, 9000);
    (async () => {
      const { Escenario: E } = await conReintento(() => import("./escenario3d.js")); if (!vivo) return;
      e = await E.crear(lienzo.current, { avisar: (q) => (q === "roto" ? alEstar("plano") : avisa.current?.(q)) }); await e.listoYa(); if (!vivo) return e.fuera();
      clearTimeout(tarde); e3.current = e; if (import.meta.env.DEV) window.__plato = e;
      medir(); e[ult.current.orden]?.(...(ult.current.datos || [])); e.fotograma(0.016); e.seguir(); setListo(true); alEstar("3d");
    })().catch((x) => { console.warn("Escenario 3D:", x); if (vivo) plano(); });
    return () => { vivo = false; clearTimeout(tarde); e?.fuera(); e3.current = null; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  React.useEffect(() => { e3.current?.[momento.orden]?.(...(momento.datos || [])); }, [momento]);
  React.useEffect(() => { e3.current?.tension(tension); }, [tension]);
  React.useEffect(() => { if (latido) e3.current?.latir(); }, [latido]);
  React.useEffect(() => {
    if (!listo) return undefined; const o = new ResizeObserver(medir); o.observe(lienzo.current); if (hueco.current) o.observe(hueco.current); return () => o.disconnect();
  }, [listo, medir, hueco]);
  return <canvas ref={lienzo} className={`jp34-escenario${listo ? " is-listo" : ""}`} aria-hidden="true" />;
}

const PORTADA = { orden: "antesala" };
const nada = () => {};
/** Portada del juego: el mismo escenario, con el telón que se abre y los faroles encendiéndose */
export function MundoKahoot({ alFallar }) {
  const hueco = React.useRef(null);
  return <div className="jp34-kq-mundo"><Escenario momento={PORTADA} hueco={hueco} tension={0} latido={0} alEstar={(x) => (x === "plano" ? alFallar() : nada())} /><div className="jp34-kq-mundo__hueco" ref={hueco} /></div>;
}
