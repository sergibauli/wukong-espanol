// Ahorcado · «La noche de los faroles»: el canal de fondo, la chispa que vuela de la tecla a su casilla, el farol que sube con
// la palabra resuelta y la suelta final con todas las de la ronda. El pórtico es components/juegos/tres/ahorcado.js.
import * as React from "react";
import { createPortal } from "react-dom";
import { ObjetoJuego } from "../../../components/juegos/tres/index.jsx";
import { Canal, FOTOS } from "./canal.js";
import "../../../styles/v38-juegos-ahorcado.css";

export const pocoMovimiento = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const FondoCanal = React.forwardRef(function FondoCanal({ luz = 1, gloria = 0 }, ref) {
  const lienzo = React.useRef(null), canal = React.useRef(null), [plano, setPlano] = React.useState(false);
  React.useEffect(() => {
    try { canal.current = new Canal(lienzo.current, { quieto: pocoMovimiento() }); } catch { setPlano(true); return undefined; }
    return () => { canal.current?.cerrar(); canal.current = null; };
  }, []);
  React.useEffect(() => { canal.current?.poner({ luz, gloria }); }, [luz, gloria]);
  React.useImperativeHandle(ref, () => ({ soplar: () => canal.current?.soplar(), celebrar: () => canal.current?.celebrar() }), []);
  return (
    <div className="ah-canal" style={{ "--movil": `url(${FOTOS.movil})`, "--ancha": `url(${FOTOS.ancha})`, "--luz": luz }}>
      {!plano && <canvas ref={lienzo} />}
    </div>
  );
});

let con3D = null;
const hayWebgl = () => {
  if (con3D === null) { const gl = document.createElement("canvas").getContext("webgl"); con3D = !!gl; gl?.getExtension("WEBGL_lose_context")?.loseContext(); }
  return con3D;
};
/** El pórtico; sin WebGL, una guirnalda con los seis faroles dibujados */
export function Portico({ encendidos = 6, fiesta = 0, derrota = false, demo = false, etiqueta }) {
  if (hayWebgl()) return <ObjetoJuego juego="ahorcado" valores={demo ? { modo: "demo" } : { modo: "juego", encendidos, fiesta, derrota }} etiqueta={etiqueta} />;
  return <div className="ah-guirnalda" role="img" aria-label={etiqueta} translate="no">{[..."加油好运常在"].map((l, i) => <span key={l} className={!derrota && i < encendidos ? "es-viva" : undefined} style={{ "--i": i }}><b>{l}</b></span>)}</div>;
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

/** Farol de papel con una palabra escrita */
function FarolPalabra({ es, zh, ...resto }) {
  const id = React.useId();
  return (
    <span className="ah-farol" {...resto}>
      <svg viewBox="0 0 200 230" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c43a17" /><stop offset=".45" stopColor="#f5842c" /><stop offset=".82" stopColor="#ffd27a" /><stop offset="1" stopColor="#fff2c4" /></linearGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a1408" stopOpacity=".62" /><stop offset=".22" stopColor="#7a1408" stopOpacity="0" /><stop offset=".78" stopColor="#7a1408" stopOpacity="0" /><stop offset="1" stopColor="#7a1408" stopOpacity=".62" /></linearGradient>
        </defs>
        <path id={`${id}c`} d="M40 208 C28 150 6 110 12 66 C18 24 58 8 100 8 C142 8 182 24 188 66 C194 110 172 150 160 208 Z" fill={`url(#${id}p)`} />
        <path d="M40 208 C28 150 6 110 12 66 C18 24 58 8 100 8 C142 8 182 24 188 66 C194 110 172 150 160 208 Z" fill={`url(#${id}l)`} />
        <path d="M76 208 C66 150 54 110 56 66 C58 34 78 12 100 8 M124 208 C134 150 146 110 144 66 C142 34 122 12 100 8" fill="none" stroke="#8a1d0a" strokeOpacity=".28" strokeWidth="1.6" />
        <ellipse cx="100" cy="208" rx="60" ry="8" fill="#fff6d0" /><ellipse cx="100" cy="208" rx="60" ry="8" fill="none" stroke="#a5561a" strokeWidth="2.5" />
      </svg>
      <b style={{ "--l": Math.max(5, ...es.split(/\s+/).map((p) => p.length)), "--r": es.length > 13 ? 0.78 : 1 }}>{es}{zh && <small lang="zh-CN">{zh}</small>}</b>
    </span>
  );
}

/** La palabra resuelta sube al cielo en su farol */
export function FarolQueSube({ palabra }) {
  if (!palabra || pocoMovimiento()) return null;
  return createPortal(<div className="ah-sube" aria-hidden="true" translate="no" key={palabra.es}><FarolPalabra {...palabra} /></div>, document.body);
}

/** Final: todas las palabras acertadas suben juntas. Un toque la salta. */
export function SueltaFinal({ palabras, alAcabar }) {
  const fin = React.useRef(alAcabar); fin.current = alAcabar;
  React.useEffect(() => { const t = setTimeout(() => fin.current(), 4300); return () => clearTimeout(t); }, []);
  return createPortal(
    <button type="button" className="ah-suelta" onClick={() => fin.current()} aria-label="Ver el resultado · 查看结果" autoFocus>
      {palabras.map((p, i) => <FarolPalabra key={p.es} {...p} style={{ "--i": i, "--x": palabras.length === 1 ? 0.5 : (i % 2 ? 0.74 : 0.26) + (((i * 7) % 5) - 2) * 0.025, "--xp": (i + 0.5) / palabras.length, "--y": ((i * 3) % 4) / 4, "--n": palabras.length }} />)}
    </button>,
    document.body,
  );
}

/** Antesala: el pórtico encendido sobre el canal */
export function EntradaCanal() {
  return <div className="ah-entrada"><FondoCanal gloria={0.7} /><div className="ah-entrada__puerta"><Portico demo etiqueta="Pórtico con seis faroles · 六盏灯笼的牌楼" /></div></div>;
}
