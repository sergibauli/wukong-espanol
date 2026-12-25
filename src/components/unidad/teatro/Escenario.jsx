// v38 · Diálogos: el teatro. Un solo escenario; las escenas de la clase son su programa y, al elegir otra, baja el telón y cambia el reparto.
// Planos, de atrás adelante: decorado → farolillos → reparto → telón → teatro (public/theme/teatro, transparente en la boca) → título en el tablero.
// Arte: scripts/teatro-arte/escena.py
import * as React from "react";
import { PlayIcon } from "lucide-react";
import { Telon } from "./Telon.jsx";
import { toca } from "./sonidos.js";
import { sinMovimiento } from "../entrarSala.js";

const ARTE = "./theme/teatro/";
export const quita = (e) => (e.currentTarget.style.visibility = "hidden");
const SITIOS = { 1: [50], 2: [29, 71], 3: [19, 50, 81] };

function Reparto({ reparto }) {
  const pos = SITIOS[reparto.length] || SITIOS[3];
  return reparto.slice(0, 3).map((a, k) => {
    const espejo = (pos[k] < 50 && a.mira === "izq") || (pos[k] > 50 && a.mira === "der");
    return (
      <span key={a.nombre} className="un38d-actor" style={{ left: `${pos[k]}%`, height: `${3350 / a.cabeza}%`, "--k": k, "--de": pos[k] < 50 ? -1 : 1, "--cara": `-${espejo ? 100 - a.cara : a.cara}%` }}>
        <img src={`./dialogo/${a.img}.webp`} alt="" draggable="false" className={espejo ? "es-espejo" : undefined} onError={quita} />
      </span>
    );
  });
}

/** `escena`: { id, titulo, zh, pie, fondo, reparto }. El teatro entero es el botón que la abre. */
export function Escenario({ escena, onAbrir }) {
  const ref = React.useRef(null);
  const [puesta, setPuesta] = React.useState(escena); // lo que hay en escena: cambia con el telón echado
  const [abierto, setAbierto] = React.useState(false);
  const igual = puesta.id === escena.id;
  React.useEffect(() => {
    if (!igual) return void setAbierto(false);
    const id = setTimeout(() => setAbierto(true), sinMovimiento() ? 0 : 260);
    return () => clearTimeout(id);
  }, [igual]);
  // Con el ratón, los planos se separan
  const mueve = (e) => {
    if (e.pointerType !== "mouse" || sinMovimiento()) return;
    const r = ref.current.getBoundingClientRect();
    ref.current.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
    ref.current.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
  };
  const vuelve = () => (ref.current.style.setProperty("--mx", 0), ref.current.style.setProperty("--my", 0));
  return (
    <div className="un38d-teatro">
      <button ref={ref} type="button" className="un38d-caja" data-abierto={(abierto && igual) || undefined} onClick={() => (toca("gong"), onAbrir(escena))} onPointerMove={mueve} onPointerLeave={vuelve}>
        <span className="un38d-boca" aria-hidden="true">
          <span className="un38d-decorado" style={{ backgroundImage: `url(./dialogo/${puesta.fondo}.webp)` }} />
          <span className="un38d-focos" />
          {[16, 38, 62, 84].map((x, i) => (
            <img key={x} className="un38d-farol" src={`${ARTE}farolillo.webp`} alt="" style={{ left: `${x}%`, "--i": i }} onError={quita} />
          ))}
          <span className="un38d-reparto" key={puesta.id}>
            <Reparto reparto={puesta.reparto} />
          </span>
          <Telon abierto={abierto && igual} dura={igual ? 1250 : 620} alLlegar={(a) => !a && !igual && setPuesta(escena)} />
        </span>
        <picture aria-hidden="true">
          <source media="(max-width: 640px) and (orientation: portrait)" srcSet={`${ARTE}teatro-alto.webp`} />
          <img className="un38d-marco" src={`${ARTE}teatro-ancho.webp`} alt="" draggable="false" onError={quita} />
        </picture>
        {[0, 1].map((i) => (
          <img key={i} className={`un38d-farol es-alero es-${i ? "der" : "izq"}`} src={`${ARTE}farolillo.webp`} alt="" aria-hidden="true" style={{ "--i": i * 2 }} onError={quita} />
        ))}
        <span className="un38d-candilejas" aria-hidden="true" />
        <span className="un38d-titulo" data-largo={escena.titulo.length > 22 || undefined}>
          <span>
            <b>{escena.titulo}</b>
            {escena.zh && <span lang="zh">{escena.zh}</span>}
            <small>
              {escena.pie}
              {escena.cuenta && <span> · {escena.cuenta}</span>}
            </small>
          </span>
          <i aria-hidden="true">
            <PlayIcon size={26} fill="currentColor" />
          </i>
        </span>
      </button>
    </div>
  );
}
