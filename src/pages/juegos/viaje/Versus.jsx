// v60 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo); en apaisado,
// o si no hay vídeo, trae su propio campo: los escenarios campo-h o campo-v partidos en dos que chocan en el centro. Los rivales se mueven y arden (rivalesGL.js).
import { arte } from "./arte.js";
import * as React from "react";
import { Grieta } from "./Grieta.jsx";
import { Rivales } from "./rivalesGL.js";
import { HEROES, QUIEN } from "./personajes.js";
import { preparar, vacia } from "./cuerpo.js";
import "../../../styles/v67-viaje-tambor.css";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** El campo de batalla partido en dos: en apaisado, izquierda y derecha; en vertical, abajo y arriba. */
export const Mitades = () => <><i className="vj-mitad es-izq" /><i className="vj-mitad es-der" /></>;

/** La recta entre los dos rivales mientras cae el VS. */
const ENTRE = (W, H) => (W < H * 0.9 ? [0, H * 0.56, W, H * 0.44] : [W * 0.56, 0, W * 0.44, H]);

/** Cuánto ocupa un nombre, en letras latinas: las chinas cuentan doble. Con eso la placa ajusta la letra y nunca lo corta. */
const largo = (n) => [...n].reduce((t, c) => t + (c > "\u2e7f" ? 1.9 : c === " " ? 0.5 : 1), 0);
/** El dibujo de guardia, el mismo del combate, ya recortado de su hoja por cuerpo.js (que además trae su relieve). `foto`: recortado sin margen, para cuando no hay WebGL2. */
const guardia = async (j) => {
  const d = await preparar(`${QUIEN[j.color]}-a1`), m = Math.round((Math.max(d.W, d.A) / 1.18) * 0.09); let foto;
  return { ...d, margen: m, get foto() { if (!foto) { const c = document.createElement("canvas"); c.width = d.W - 2 * m; c.height = d.A - 2 * m; const l = d.pintado(); c.getContext("2d").drawImage(l, -m, -m); vacia(l); foto = c.toDataURL(); } return foto; } };
};

/** Los dos rivales en movimiento (rivalesGL.js), en el sitio que ocupa cada uno. Se prepara antes de que entren, para que no haya tirón. Si no se puede, `alFallar`: se quedan los dibujos. */
function Vivos({ paso, dibujos, alListo, alFallar }) {
  const lienzo = React.useRef(null), entra = React.useRef(null), cae = React.useRef(null);
  if (paso > 0 && entra.current == null) entra.current = performance.now(); if (paso > 1 && cae.current == null) cae.current = performance.now();
  React.useEffect(() => {
    let r = 0, vale = true, vivos = null; const c = lienzo.current, cajas = [...c.parentNode.querySelectorAll(".vj-vs__cuerpo")];
    (async () => {
      const seres = cajas.map((d, i) => { const s = d.parentNode; return { dibujo: dibujos[i], caja: [s.offsetLeft + d.offsetLeft, s.offsetTop + d.offsetTop, d.offsetWidth, d.offsetHeight] }; });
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
  const [dibujos, trae] = React.useState(null); // las dos guardias
  React.useEffect(() => { let vale = true; (async () => { const l = [await guardia(a)]; await new Promise((ok) => setTimeout(ok, 30)); l.push(await guardia(b)); if (vale) trae(l); })().catch(() => { if (vale) { trae([]); pon("no"); } }); return () => { vale = false; }; }, [a.color, b.color]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className={`vj-vs es-paso${Math.min(paso, 2)}${paso > 2 ? " es-abre" : ""}${solo ? " es-solo" : ""}${campo ? " es-puesto" : ""}${vivos === "no" ? "" : " es-vivo"}`} role="img" aria-label={`Duelo: ${a.nombre} contra ${b.nombre} · 对决`}>
      {(paso > 0 || campo) && <div className="vj-vs__campo"><Mitades /></div>}
      <i className="vj-vs__luz" />
      {paso > 1 && <Grieta linea={ENTRE} />}
      {[a, b].map((j, i) => {
        const src = vivos === "no" && dibujos && (dibujos[i]?.foto || arte(`./juegos/viaje/personajes/${QUIEN[j.color]}-lanza.webp`));
        return (
          <div key={i} className={`vj-vs__ser es-${i ? "azul" : "rojo"}`}>
            <div className="vj-vs__cuerpo">{src && paso > 0 && <><i className="vj-vs__llama" />{[2, 1].map((n) => <img key={n} className={`es-eco${n}`} src={src} alt="" />)}<img src={src} alt="" /></>}</div>
            {<div key={paso > 0 ? "ya" : "hueco"} className="vj-vs__placa" style={{ visibility: paso > 0 ? undefined : "hidden", "--n": Math.max(5, largo(j.nombre)) }}><b><span>{j.nombre}</span></b><i lang="zh-CN">{HEROES[j.color].mote}</i></div>}
          </div>
        );
      })}
      {vivos !== "no" && dibujos && <Vivos paso={paso} dibujos={dibujos} alListo={() => pon("si")} alFallar={() => pon("no")} />}
      {vivos !== "no" && <div className={`vj-vs__prende es-p${Math.min(paso, 2)}`} aria-hidden="true">{[0, 1, 2, 3].map((n) => <i key={n} style={{ "--f": n }} />)}</div>}
      {paso > 1 && <><i className="vj-vs__golpe" /><div className="vj-vs__letras" aria-hidden="true">{vivos === "no" && <><i className="vj-vs__onda" /><i className="vj-vs__onda es-dos" /></>}<img src={arte("./juegos/viaje/vs.webp")} alt="" /></div></>}
    </div>
  );
}
