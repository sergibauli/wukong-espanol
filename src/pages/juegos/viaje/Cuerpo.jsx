// v67 · Viaje del Rey Mono · un rival del duelo, vivo: su dibujo articulado en un lienzo propio (cuerpo.js). Sin WebGL2 o con «menos movimiento», el dibujo quieto de siempre.
import * as React from "react";
import { QUIEN } from "./personajes.js";
import { ALTO, ANCHO, SUELO, crearCuerpo } from "./cuerpo.js";
import "../../../styles/v67-viaje-cuerpo.css";

const sinAnimar = () => matchMedia("(prefers-reduced-motion: reduce)").matches || typeof WebGL2RenderingContext === "undefined";
const TOPE = 2.4e6; // píxeles del lienzo: en pantallas enormes baja la densidad, no los fotogramas

/** `estado`: espera | tira | ataca | remata | herido | ko | gana | pierde | normal. `lado` 0 fuego (mira a la derecha), 1 hielo. `clave`: la tanda, para que un golpe repetido vuelva a empezar. */
export function Cuerpo({ color, pose, estado = "normal", lado = 0, clave = 0 }) {
  const caja = React.useRef(null), motor = React.useRef(null), ahora = React.useRef(null), [modo, pon] = React.useState(() => (sinAnimar() ? "quieto" : "carga"));
  ahora.current = [estado, pose, clave];
  React.useEffect(() => {
    if (modo === "quieto") return undefined;
    const el = caja.current, frente = el.closest(".vj-frente") || document.body, lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-hidden", "true"); el.append(lienzo);
    let m = null; try { m = crearCuerpo(lienzo, { color, lado }); } catch { /* sin WebGL */ } if (!m) { lienzo.remove(); pon("quieto"); return undefined; }
    motor.current = m; m.pon(...ahora.current);
    let U = 200, raf = 0, antes = 0, visto = false, vivo = false;
    const donde = () => { const a = el.getBoundingClientRect(), b = frente.getBoundingClientRect(); return a.left + a.width / 2 - b.left; };
    const medir = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; U = Math.min(h, w / m.aspecto);
      const W = Math.round(U * ANCHO), A = Math.round(U * ALTO), dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(TOPE / (W * A))), x = donde();
      Object.assign(lienzo.style, { width: `${W}px`, height: `${A}px`, left: `${(w - W) / 2}px`, bottom: `${Math.round(U * (0.015 - SUELO))}px` }); m.mide(U, dpr, W, A, (lado ? innerWidth - x : x) / U - m.aspecto * 0.44);
    };
    const mira = new ResizeObserver(medir); mira.observe(el); medir(); m.medir = medir;
    const pinta = (t) => {
      raf = requestAnimationFrame(pinta); const dt = antes ? Math.min(0.1, (t - antes) / 1000) : 0; antes = t;
      if (m.cargando) { const boton = document.querySelector("button.vj-dado"); if (boton) visto = true; else if (visto || m.segundos > 1) { visto = false; m.lanza(); } } // suelta el dado cuando lo suelta la partida
      if (m.paso(dt, donde() / U) && !vivo) { vivo = true; pon("vivo"); }
    };
    raf = requestAnimationFrame(pinta);
    const plan = setTimeout(() => { if (!vivo) pon((x) => (x === "carga" ? "lento" : x)); }, 1500), perdido = (e) => { e.preventDefault(); cancelAnimationFrame(raf); pon("quieto"); }; lienzo.addEventListener("webglcontextlost", perdido);
    return () => { cancelAnimationFrame(raf); clearTimeout(plan); mira.disconnect(); lienzo.removeEventListener("webglcontextlost", perdido); m.soltar(); lienzo.remove(); motor.current = null; };
  }, [color, lado, modo === "quieto"]);
  React.useEffect(() => { const m = motor.current; if (m) { m.medir?.(); m.pon(estado, pose, clave); } }, [estado, pose, clave]);
  const foto = `./juegos/viaje/personajes/${QUIEN[color]}-${pose}.webp`;
  return (
    <>
      {(modo === "quieto" || modo === "lento") && <div className="vj-cuerpo" key={estado === "herido" || estado === "ko" ? `g${clave}` : "c"} style={{ "--foto": `url(${foto})` }}><img src={foto} alt="" /><i /></div>}
      {modo !== "quieto" && <div className="vj-cuerpo es-vivo" ref={caja} />}
    </>
  );
}
