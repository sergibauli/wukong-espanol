// v60 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo); en apaisado,
// o si no hay vídeo, trae su propio campo: los escenarios campo-h o campo-v partidos en dos que chocan en el centro. Los rivales se mueven y arden (rivalesGL.js).
import * as React from "react";
import { Grieta } from "./Grieta.jsx";
import { Rivales } from "./rivalesGL.js";
import { HEROES, QUIEN } from "./personajes.js";
import "../../../styles/v67-viaje-tambor.css";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** El campo de batalla partido en dos: en apaisado, izquierda y derecha; en vertical, abajo y arriba. */
export const Mitades = () => <><i className="vj-mitad es-izq" /><i className="vj-mitad es-der" /></>;

/** La recta entre los dos rivales mientras cae el VS. */
const ENTRE = (W, H) => (W < H * 0.9 ? [0, H * 0.56, W, H * 0.44] : [W * 0.56, 0, W * 0.44, H]);

/** Los dos rivales en movimiento (rivalesGL.js), en el sitio que ocupa cada uno. Se prepara antes de que entren, para que no haya tirón. Si no se puede, `alFallar`: se quedan los dibujos. */
function Vivos({ paso, alListo, alFallar }) {
  const lienzo = React.useRef(null), entra = React.useRef(null), cae = React.useRef(null);
  if (paso > 0 && entra.current == null) entra.current = performance.now(); if (paso > 1 && cae.current == null) cae.current = performance.now();
  React.useEffect(() => {
    let r = 0, vale = true, vivos = null; const c = lienzo.current, cajas = [...c.parentNode.querySelectorAll(".vj-vs__cuerpo")];
    (async () => {
      const seres = await Promise.all(cajas.map(async (d) => { const img = d.querySelector("img:not([class])"); await img.decode(); const s = d.parentNode; return { img, caja: [s.offsetLeft + d.offsetLeft, s.offsetTop + d.offsetTop, d.offsetWidth, d.offsetHeight] }; }));
      if (!vale) return; vivos = new Rivales(c, seres); vivos.pintar(0, -1); alListo();
      const pinta = (ahora) => { if (entra.current != null) vivos.pintar(Math.max(0, ahora - entra.current) / 1000, cae.current == null ? -1 : (ahora - cae.current) / 1000 - 0.26); r = requestAnimationFrame(pinta); }; r = requestAnimationFrame(pinta);
    })().catch(() => vale && alFallar());
    return () => { vale = false; cancelAnimationFrame(r); vivos?.soltar(); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <canvas ref={lienzo} className="vj-vs__vivos" aria-hidden="true" />;
}

/** `paso`: 0 nada · 1 entran los dos rivales · 2 cae el VS · 3 el estallido del vídeo deja paso a su campo de batalla. `a` reta y va con el rojo (izquierda o abajo); `b`, con el azul (derecha o arriba). `campo`: su campo ya está puesto desde el principio, sin entrar. */
export function Versus({ a, b, paso = 2, solo, campo }) {
  const [vivos, pon] = React.useState(() => (quieto() ? "no" : "")); // "" se preparan · "si" · "no": los dibujos
  return (
    <div className={`vj-vs es-paso${Math.min(paso, 2)}${paso > 2 ? " es-abre" : ""}${solo ? " es-solo" : ""}${campo ? " es-puesto" : ""}${vivos === "no" ? "" : " es-vivo"}`} role="img" aria-label={`Duelo: ${a.nombre} contra ${b.nombre} · 对决`}>
      {(paso > 0 || campo) && <div className="vj-vs__campo"><Mitades /></div>}
      <i className="vj-vs__luz" />
      {paso > 1 && <Grieta linea={ENTRE} />}
      {[a, b].map((j, i) => {
        const src = `./juegos/viaje/personajes/${QUIEN[j.color]}-lanza.webp`;
        return (
          <div key={i} className={`vj-vs__ser es-${i ? "azul" : "rojo"}`}>
            <div className="vj-vs__cuerpo">{vivos === "no" && paso > 0 && <><i className="vj-vs__llama" />{[2, 1].map((n) => <img key={n} className={`es-eco${n}`} src={src} alt="" />)}</>}<img src={src} alt="" /></div>
            {paso > 0 && <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>}
          </div>
        );
      })}
      {vivos !== "no" && <Vivos paso={paso} alListo={() => pon("si")} alFallar={() => pon("no")} />}
      {paso > 1 && <><i className="vj-vs__golpe" /><div className="vj-vs__letras" aria-hidden="true"><i className="vj-vs__onda" /><i className="vj-vs__onda es-dos" /><img src="./juegos/viaje/vs.webp" alt="" /></div></>}
    </div>
  );
}
