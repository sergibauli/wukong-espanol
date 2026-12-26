// Ahorcado · «La noche de los faroles»: lo que une la partida con el canal en 3D (noche3d.js) y lo que se ve sin él: pintura de fondo,
// guirnalda de seis faroles, farol que sube y suelta final. También la chispa que vuela de la tecla a su casilla.
import * as React from "react";
import { createPortal } from "react-dom";
import { FOTOS } from "./canal.js";
import { FarolPalabra } from "./Faroles.jsx";
import "../../../styles/v38-juegos-ahorcado.css";
export { SueltaFinal } from "./Faroles.jsx";

export const pocoMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

let con3D = null;
const hayWebgl = () => {
  if (con3D === null) { const gl = document.createElement("canvas").getContext("webgl2"); con3D = !!gl; gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
  return con3D;
};

/**
 * El canal en 3D, a pantalla completa (noche3d.js se descarga aparte). Mientras llega, o sin WebGL, queda la pintura del canal y la
 * página enseña la `Guirnalda`. `hueco`: selector del sitio libre en el que deben verse la puerta y la barca. `alEstar(true)`: ya se ve.
 */
export const Escenario = React.forwardRef(function Escenario({ encendidos = 6, estado = "jugando", gloria = 0, viaje = 0, pose = "feliz", hueco, sonido = false, alEstar }, ref) {
  const caja = React.useRef(null), noche = React.useRef(null), datos = React.useRef({});
  datos.current = { encendidos, estado, gloria, viaje, pose, sonido, alEstar };
  React.useEffect(() => {
    if (!hayWebgl()) return undefined;
    let fuera = false, tomada = null;
    import("./noche3d.js").then((m) => {
      if (fuera) return undefined;
      tomada = m;
      return m.tomarNoche(pocoMovimiento()).then((n) => {
        if (fuera) return;
        noche.current = n; n.sonido = () => datos.current.sonido; n.nViaje = null; n.poner(datos.current);
        n.montar(caja.current, () => {
          const q = caja.current?.parentElement?.parentElement?.querySelector(hueco)?.getBoundingClientRect(), c = caja.current?.getBoundingClientRect();
          return q && q.width > 40 && q.height > 40 ? { x: q.left - c.left, y: q.top - c.top, w: q.width, h: q.height } : null;
        });
        datos.current.alEstar?.(true);
      });
    }).catch((e) => console.warn("El canal se queda en pintura:", e));
    return () => { fuera = true; if (noche.current) { noche.current.acabarGala(); noche.current.desmontar(); noche.current = null; } tomada?.soltarNoche(); };
  }, [hueco]);
  React.useEffect(() => { noche.current?.poner({ encendidos, estado, gloria, viaje, pose }); }, [encendidos, estado, gloria, viaje, pose]);
  React.useImperativeHandle(ref, () => ({
    acierto: (n) => noche.current?.acierto(n), fallo: () => noche.current?.fallo(), ganar: (p) => noche.current?.ganar(p),
    soltarTodas: (l) => noche.current?.soltarTodas(l), acabarGala: () => noche.current?.acabarGala(),
  }), []);
  return <div ref={caja} className="ah-canal" style={{ "--movil": `url(${FOTOS.movil})`, "--ancha": `url(${FOTOS.ancha})`, "--luz": encendidos / 6 }} />;
});

/** Los seis faroles dibujados: mientras llega el 3D y en equipos sin WebGL */
export const Guirnalda = ({ encendidos = 6 }) => <div className="ah-guirnalda" aria-hidden="true" translate="no">{[..."加油好运常在"].map((l, i) => <span key={l} className={i < encendidos ? "es-viva" : undefined} style={{ "--i": i }}><b>{l}</b></span>)}</div>;

/** Final de ronda en 3D: el cielo se llena con las palabras acertadas. Un toque lo salta. */
export function GalaCielo({ palabras, escenario, alAcabar }) {
  const fin = React.useRef(alAcabar); fin.current = alAcabar;
  React.useEffect(() => { const e = escenario.current; e?.soltarTodas(palabras); const t = setTimeout(() => fin.current(), 5200); return () => { clearTimeout(t); e?.acabarGala(); }; /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, []);
  return createPortal(<button type="button" className="ah-gala" onClick={() => fin.current()} aria-label={`Palabras de la ronda: ${palabras.map((p) => p.es).join(", ")}. Ver el resultado · 查看结果`} autoFocus><span>Toca para seguir · 点击继续</span></button>, document.body);
}

const centro = (r) => [r.left + r.width / 2, r.top + r.height / 2];
/** Luz que va de `de` a `a` (rectángulos) en arco */
function volar(de, a, clase, retraso = 0) {
  const [x0, y0] = centro(de), [x1, y1] = centro(a), s = document.createElement("i"), dx = x1 - x0, dy = y1 - y0, arco = Math.min(90, 30 + Math.hypot(dx, dy) * 0.22);
  s.className = `ah-vuelo ${clase}`; s.style.left = `${x0}px`; s.style.top = `${y0}px`; document.body.append(s);
  const punto = (t) => `translate(${dx * t}px, ${dy * t - Math.sin(t * Math.PI) * arco}px) scale(${0.6 + Math.sin(t * Math.PI) * 0.7})`;
  const an = s.animate([0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => ({ transform: punto(t), opacity: t === 1 ? 0.2 : 1 })), { duration: 360, delay: retraso, easing: "cubic-bezier(.4,0,.5,1)", fill: "both" });
  an.onfinish = an.oncancel = () => s.remove();
}
/** Acierto: una chispa por cada casilla que se descubre. Fallo: un soplo que sube hasta el farol que se apaga. */
export function lanzarLetra(caja, letra, casillas, farol) {
  if (!caja || pocoMovimiento()) return;
  const tecla = [...caja.querySelectorAll(".jp34-teclado button")].find((b) => b.textContent.trim() === letra)?.getBoundingClientRect();
  if (!tecla) return;
  if (casillas.length) {
    const todas = caja.querySelectorAll(".jp34-casilla");
    casillas.forEach((i, k) => todas[i] && volar(tecla, todas[i].getBoundingClientRect(), "es-chispa", k * 50));
    return;
  }
  const o = caja.querySelector(".jp34-letras__objeto").getBoundingClientRect(), ancho = Math.min(o.width, o.height * 1.05), x = o.left + o.width / 2 + ((farol + 0.5) / 6 - 0.5) * ancho * 0.72;
  volar(tecla, { left: x, top: o.top + o.height * 0.5, width: 0, height: 0 }, "es-soplo");
}

/** La palabra resuelta sube al cielo en su farol */
export function FarolQueSube({ palabra }) {
  if (!palabra || pocoMovimiento()) return null;
  return createPortal(<div className="ah-sube" aria-hidden="true" translate="no" key={palabra.es}><FarolPalabra {...palabra} /></div>, document.body);
}

/** Antesala: el mismo canal, con la barca esperando delante de la puerta */
export function EntradaCanal() {
  const [lista, setLista] = React.useState(false);
  return <div className="ah-entrada"><div className="ah-entrada__fondo"><Escenario gloria={0.7} hueco=".ah-entrada__puerta" alEstar={setLista} /></div><div className="ah-entrada__puerta" role="img" aria-label="Puerta con seis faroles sobre el canal · 运河上挂着六盏灯笼的牌楼">{!lista && <Guirnalda />}</div></div>;
}
