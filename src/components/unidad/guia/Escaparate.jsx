// v38 · Lo que se ve en cada hueco del escenario: la vaporera que se destapa, la prenda que gira en su percha o la ventana que se abre a la habitación.
import * as React from "react";
import { fotoDe } from "../palabras/piezas.js";
import PIES from "../palabras/pies.json";
import { Img } from "./piezas.jsx";

const COL = 6, MS = 1500;
// pies.json: cuánto hay que bajar el objeto para que apoye y, si no son 36, cuántas vistas tiene su vuelta ([pie, vistas])
const medidas = (n) => {
  const [pie = 0, vistas = 36] = [].concat(PIES[n] ?? 0);
  return { pie, vistas };
};
const sinGiro = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;

/** Una vuelta entera del objeto (tira de 24 o 36 vistas): se baja al tocarlo y se suelta al acabar. */
function Objeto({ nombre, gira }) {
  const caja = React.useRef(null), { pie, vistas } = medidas(nombre), filas = vistas / COL;
  React.useEffect(() => {
    if (!gira || sinGiro()) return undefined;
    const el = caja.current, capa = el.lastElementChild, tira = new Image();
    let cuadro = 0, vivo = true;
    const fin = () => {
      delete el.dataset.gira;
      capa.style.backgroundImage = "";
    };
    tira.src = fotoDe(nombre, "-giro");
    tira.decode().then(() => {
      if (!vivo) return;
      capa.style.backgroundImage = `url("${tira.src}")`;
      el.dataset.gira = "";
      const t0 = performance.now();
      const paso = (t) => {
        const u = Math.min(1, Math.max(0, t - t0) / MS), k = Math.round((1 - (1 - u) ** 2.4) * vistas);
        if (u >= 1) return fin();
        capa.style.backgroundPosition = `${((k % COL) / (COL - 1)) * 100}% ${((Math.floor(k / COL) % filas) / (filas - 1)) * 100}%`;
        cuadro = requestAnimationFrame(paso);
      };
      cuadro = requestAnimationFrame(paso);
    }, () => {});
    return () => {
      vivo = false;
      cancelAnimationFrame(cuadro);
      fin();
    };
  }, [gira, nombre, vistas, filas]);
  return (
    <span className="un38e-objeto" ref={caja} style={{ "--pie": pie, "--filas": filas }}>
      <img src={fotoDe(nombre)} alt="" loading="lazy" decoding="async" draggable={false} />
      <i />
    </span>
  );
}

const HUECO = {
  comida: ({ o, on }) => (
    <>
      <Img n="vaporera" />
      <Objeto nombre={o.nombre} gira={on} />
      <Img n="vaporera-frente" />
      <Img n="vaporera-tapa" className="un38e-tapa" />
      {on && o.humea && <span className="un38e-vapor"><i /><i /><i /></span>}
    </>
  ),
  ropa: ({ o, on }) => (
    <>
      {o.percha ? <Img n="percha" className="un38e-percha" /> : <span className={o.bandeja ? "un38e-bandeja" : "un38e-cordon"} />}
      <Objeto nombre={o.nombre} gira={on} />
    </>
  ),
  casa: ({ o, on }) => (
    <span className="un38e-ventana">
      <Img n={`cuarto-${o.cuarto}`} />
      {o.nombre && <Objeto nombre={o.nombre} gira={on} />}
      <s /><s />
    </span>
  ),
};
// Con dos nombres muy largos («mesilla / mesita de noche») la etiqueta pone el primero; los dos se leen en la lista de abajo
export function Hueco({ tema, objeto, x, on }) {
  const Que = HUECO[tema];
  return (
    <span className="un38e-hueco" data-percha={objeto.percha || undefined} data-bandeja={objeto.bandeja || undefined}>
      <span className="un38e-caja" aria-hidden="true"><Que o={objeto} on={on} /></span>
      <span className="un38e-etiqueta" key={String(on)} data-on={on || undefined}>
        {on && <b data-largo={x.es.length > 13 || undefined}>{(x.es.length > 22 ? x.es.split("/")[0].trim() : x.es).replace(/\//g, "/\u200b")}</b>}
        <em lang="zh">{x.zh}</em>
      </span>
    </span>
  );
}
