// v67 · Viaje del Rey Mono · un rival del duelo, vivo: su dibujo articulado en un lienzo propio (cuerpo.js). Sin WebGL2 o con «menos movimiento», el dibujo quieto de siempre.
import * as React from "react";
import { QUIEN } from "./personajes.js";
import { manos } from "./manos.js";
import { dentro, hora } from "./camara.js";
import { LIENZO, crearCuerpo, preparar, ruta, vacia } from "./cuerpo.js";
import "../../../styles/v67-viaje-cuerpo.css";

const sinAnimar = () => matchMedia("(prefers-reduced-motion: reduce)").matches || typeof WebGL2RenderingContext === "undefined";
/** Los mismos personajes del combate vivo, quietos: recortados de la hoja de ataque. */
const suelto = (color, pose) => ruta(`${QUIEN[color]}-${pose === "rie" && QUIEN[color] === "mono" ? "triunfo" : pose}`);
/** Qué dibujo del combate hace de cada pose quieta. */
const guardia = (color, pose) => GUARDIA[pose];
const GUARDIA = { frente: "a1", piensa: "a1", salto: "a2", lanza: "a5" }, fotos = new Map();
const recorte = (n) => { if (!fotos.has(n)) fotos.set(n, preparar(n).then((d) => { const m = Math.round((Math.max(d.W, d.A) / 1.18) * 0.09), c = document.createElement("canvas"); c.width = d.W - 2 * m; c.height = d.A - 2 * m; const l = d.pintado(); c.getContext("2d").drawImage(l, -m, -m); vacia(l); return c.toDataURL(); })); return fotos.get(n); };
const TOPE = 2.4e6; // píxeles del lienzo: en pantallas enormes baja la densidad, no los fotogramas

/** `estado`: espera | tira | ataca | remata | herido | ko | gana | pierde | normal. `lado` 0 fuego (mira a la derecha), 1 hielo. `clave`: la tanda, para que un golpe repetido vuelva a empezar. `temen`: le viene encima el otro; `volado`: el golpe lo lleva por los aires Ataque.jsx; `final`: es el golpe que decide. `embiste`: ataca con el cuerpo, sin soltar la bola. `gira`: grados que se gira el color de su bola (el ataque que decide es del color de su dragón). */
export function Cuerpo({ color, pose, estado = "normal", lado = 0, clave = 0, gira = 0, embiste = false, temen = false, volado = false, final = false }) {
  const caja = React.useRef(null), motor = React.useRef(null), ahora = React.useRef(null), [modo, pon] = React.useState(() => (sinAnimar() ? "quieto" : "carga"));
  if (modo === "quieto" && estado === "tira") pose = "frente"; // el dado ya está en la mesa: sin bola en las manos
  ahora.current = [estado, pose, clave];
  React.useEffect(() => {
    if (modo === "quieto") return undefined;
    const el = caja.current, frente = el.closest(".vj-camara") || document.body, lienzo = document.createElement("canvas"); lienzo.setAttribute("aria-hidden", "true"); el.append(lienzo);
    let m = null; try { m = crearCuerpo(lienzo, { color, lado }); } catch { /* sin WebGL */ } if (!m) { lienzo.remove(); pon("quieto"); return undefined; }
    motor.current = m; m.pon(...ahora.current);
    const enPantalla = (x, y, r) => { const c = dentro(frente, lienzo.getBoundingClientRect()), L = LIENZO[lado], e = c.height / L.alto; return { x: c.left + (lado ? L.delante + x : L.detras - x) * e, y: c.bottom - (L.suelo + y) * e, r: r * e }; };
    m.alSoltar = (b) => !frente.dispatchEvent(new CustomEvent("vj-tiro", { cancelable: true, detail: { ...b, k: lado, ...enPantalla(b.x, b.y, b.r) } }));
    let U = 200, raf = 0, antes = 0, visto = false, vivo = false;
    const donde = () => { const a = dentro(frente, el.getBoundingClientRect()); return a.left + a.width / 2; };
    const medir = () => {
      const w = el.clientWidth, h = el.clientHeight; if (!w || !h) return; U = Math.min(h, w / m.aspecto);
      const L = LIENZO[lado], W = Math.round(U * (L.delante + L.detras)), A = Math.round(U * L.alto), dpr = Math.min(2, devicePixelRatio || 1, Math.sqrt(TOPE / (W * A)));
      Object.assign(lienzo.style, { width: `${W}px`, height: `${A}px`, left: `${Math.round(w / 2 - U * (lado ? L.delante : L.detras))}px`, bottom: `${Math.round(U * ((lado ? 0.015 : 0.05) - L.suelo))}px` }); m.mide(U, dpr, W, A, frente.clientWidth / U, dentro(frente, el.getBoundingClientRect()).bottom / U);
    };
    const mira = new ResizeObserver(medir); mira.observe(el); medir(); m.medir = medir;
    const pinta = (t) => {
      raf = requestAnimationFrame(pinta); const h = hora(t), dt = antes ? Math.max(0, Math.min(0.22, (h - antes) / 1000)) : 0; antes = h;
      const M = manos[lado]; if (m.cargando && manos.manda) { if (M.va) { M.va = false; m.lanza(); } } else if (m.cargando) { const boton = document.querySelector("button.vj-dado"); if (boton) visto = true; else if (visto || m.segundos > 1) { visto = false; m.lanza(); } } // suelta el dado cuando lo suelta la partida
      if (m.paso(dt, donde() / U) && !vivo) { vivo = true; pon("vivo"); }
      if (m.mano) { Object.assign(M, enPantalla(...m.mano), { t }); if (m.suelta) M.suelta = true; }
    };
    raf = requestAnimationFrame(pinta);
    const plan = setTimeout(() => { if (!vivo) pon((x) => (x === "carga" ? "lento" : x)); }, 1500), perdido = (e) => { e.preventDefault(); cancelAnimationFrame(raf); pon("quieto"); }; lienzo.addEventListener("webglcontextlost", perdido);
    return () => { cancelAnimationFrame(raf); clearTimeout(plan); mira.disconnect(); lienzo.removeEventListener("webglcontextlost", perdido); m.soltar(); lienzo.remove(); motor.current = null; };
  }, [color, lado, modo === "quieto"]);
  React.useLayoutEffect(() => { const m = motor.current; if (m) { m.medir?.(); m.gira = gira; Object.assign(m, { embiste, temen, volado, final }); m.pon(estado, pose, clave); } }, [estado, pose, clave, gira, embiste, temen, volado, final]);
  const [suya, trae] = React.useState(null), quietos = modo === "quieto";
  React.useEffect(() => { let vale = true; if (quietos && guardia(color, pose)) recorte(`${QUIEN[color]}-${guardia(color, pose)}`).then((u) => vale && trae([pose, u])).catch(() => vale && trae([pose, suelto(color, pose)])); return () => { vale = false; }; }, [quietos, color, pose]);
  const foto = quietos && guardia(color, pose) ? suya?.[1] : suelto(color, pose);
  return (
    <>
      {(modo === "quieto" || modo === "lento") && foto && <div className="vj-cuerpo" key={estado === "herido" || estado === "ko" ? `g${clave}` : "c"} style={{ "--foto": `url(${foto})` }}><img src={foto} alt="" /><i /></div>}
      {modo !== "quieto" && <div className="vj-cuerpo es-vivo" ref={caja} />}
    </>
  );
}
