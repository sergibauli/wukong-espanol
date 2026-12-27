// v34 · Cielo del viaje: de la mañana del valle a las estrellas del templo, según lo alto que se esté (--alt de 0 a 1).
import * as React from "react";
import { tomarMontana } from "./escenario.js";
import { FICHAS } from "./personajes.js";
import { useSound } from "../../../lib/sound.jsx";
import { voz } from "./voces.js";
import "../../../styles/v34-juegos-viaje.css";

export const Cielo = React.forwardRef(function Cielo(_, ref) {
  return (
    <div className="vj-cielo" ref={ref} aria-hidden="true">
      <i className="vj-cielo__noche" /><i className="vj-cielo__lejos" /><i className="vj-cielo__tarde" /><i className="vj-cielo__estrellas" />
      <i className="vj-cielo__valle" />
    </div>
  );
});
export const seguirCielo = (el, m) => { const s = el?.style; s?.setProperty("--alt", (m.altura || 0).toFixed(3)); s?.setProperty("--giro", (m.giro || 0).toFixed(4)); s?.setProperty("--noche", Math.max(m.noche || 0, m.velo || 0).toFixed(2)); };

/** Mientras se prepara la torre: el cielo del propio juego, nítido, y una luz que late. Nada de capturas: al fundirse con el 3D parecían un vídeo malo. */
export const Subiendo = () => <div className="vj-sube"><i /><p>Subiendo al valle… <span lang="zh-CN">正在进山……</span></p></div>;

/** Entrada del juego: la misma montaña de la partida, con el personaje elegido en primer plano. Mientras carga, `Subiendo`.
 *  `modo`: configuración elegida · `mando.current.celebrar()`: la voltereta de antes de empezar. */
export function MundoViaje({ modo, mando }) {
  const caja = React.useRef(null), cielo = React.useRef(null), escena = React.useRef(null), [lista, setLista] = React.useState(false);
  const quienes = modo.modo === "varios" ? FICHAS.slice(0, modo.cuantos).map((f) => f.color).join() : modo.heroe, pedidos = React.useRef(quienes), puestos = React.useRef("");
  const { soundEnabled } = useSound(), suena = React.useRef(soundEnabled); suena.current = soundEnabled;
  const presentar = React.useCallback((ya) => { const m = escena.current, q = pedidos.current; if (!m || puestos.current === q) return; puestos.current = q; if (!ya && suena.current) voz(q.split(",").pop(), "elige"); m.presentar(q.split(",").map((color) => ({ color })), ya); }, []);
  React.useEffect(() => { pedidos.current = quienes; if (lista) presentar(); }, [quienes, lista, presentar]);
  React.useLayoutEffect(() => {
    const zona = caja.current, medir = () => { // lo que tapa el menú no cuenta: el personaje queda centrado en el hueco
      const z = zona.getBoundingClientRect(), p = zona.closest(".jp34-ante")?.querySelector(".jp34-ante__datos")?.getBoundingClientRect(); if (!p || !escena.current || !z.width) return;
      const va = zona.closest(".es-despedida"); escena.current.ponerLibre(va ? {} : p.width < z.width * 0.75 && p.left - z.left < 90 ? { izq: p.right - z.left } : { abajo: Math.max(0, z.bottom - p.top), arriba: 40 });
    };
    const soltar = tomarMontana(zona, { alSeguir: (m) => seguirCielo(cielo.current, m), alTener: (m) => { escena.current = m; m.ponerNoche(0); m.limpiarPergaminos(); medir(); puestos.current = ""; presentar(true); }, alListo: () => setLista(true) });
    const ro = new ResizeObserver(medir), datos = zona.closest(".jp34-ante")?.querySelector(".jp34-ante__datos"); ro.observe(zona); if (datos) ro.observe(datos);
    if (mando) mando.current = { celebrar: async () => { const m = escena.current; if (!m || !m.lista) return; medir(); if (suena.current) pedidos.current.split(",").forEach((c, i) => setTimeout(() => voz(c, "acierta"), i * 160)); await m.despedir(); } };
    return () => { ro.disconnect(); if (mando) mando.current = null; escena.current = null; soltar(); };
  }, [mando, presentar]);
  return (
    <div className={`vj-mundo${lista ? " es-lista" : ""}`} aria-hidden="true" ref={caja}>
      <Cielo ref={cielo} />
      <Subiendo />
    </div>
  );
}
