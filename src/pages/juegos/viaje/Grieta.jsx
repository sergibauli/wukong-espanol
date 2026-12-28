// v67 · Viaje del Rey Mono · la grieta de fuego y hielo en canvas 2D: el campo del duelo sin WebGL (Duelo.jsx) y el rayo del VS (Versus.jsx). Con WebGL la del duelo es de campo.js.
import { arte } from "./arte.js";
import * as React from "react";
import "../../../styles/v67-viaje-duelo.css";
import { encaje, lamina } from "./mundos.js";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
/** La misma diagonal que en campo.js: el rival, arriba a la derecha; quien reta, abajo a la izquierda. */
const DIAGONAL = (W, H) => (W < H * 0.9 ? [0, H * 0.42, W, H * 0.58] : [W * 0.38, 0, W * 0.62, H]);

/** La grieta entre los dos rivales sin WebGL: la del dueño (grieta.webp) cortada en rodajas que ondulan sin parar sobre la recta `linea(ancho, alto)` → [x0, y0, x1, y1]; el hielo queda encima o a la derecha.
 *  `mundos`: pinta también los dos campos, recortados por ella.
 *  `cede`: rondas de ventaja de quien reta, que empujan la frontera. `lucha`: usa la grieta del choque. */
export function Grieta({ linea = DIAGONAL, mundos, cede = 0, lucha }) {
  const caja = React.useRef(null), fuego = React.useRef(null), lienzo = React.useRef(null), hielo = React.useRef(null), vivo = React.useRef({}); vivo.current = { cede, lucha };
  React.useEffect(() => {
    const c = lienzo.current, x = c.getContext("2d"), tira = document.createElement("canvas"), y = tira.getContext("2d"), img = new Image(); img.src = arte("./juegos/viaje/grieta.webp"); let r = 0, W, H, u, L, an, p0, nx, ny, corre = 0, pelea = 0, antes = 0;
    const mide = () => { if (!caja.current) return; W = caja.current.clientWidth; H = caja.current.clientHeight; const e = Math.min(1.5, window.devicePixelRatio || 1); u = Math.min(W, H) / 400; c.width = W * e; c.height = H * e; x.setTransform(e, 0, 0, e, 0, 0); if (mundos) [fuego, hielo].forEach((r, k) => { const a = encaje(W, H, k, false); if (r.current) Object.assign(r.current.style, { backgroundImage: `url(${arte(`./juegos/viaje/${lamina(k, a.alta)}.webp`)})`, backgroundSize: `${a.w * W}px ${a.h * H}px`, backgroundPosition: `${a.x * W}px ${a.y * H}px` }); }); const [x0, y0, x1, y1] = linea(W, H), d = [x1 - x0, y1 - y0]; p0 = [x0, y0]; L = Math.hypot(...d); an = Math.atan2(d[1], d[0]); nx = d[1] / L; ny = -d[0] / L; };
    // Cuánto se aparta la frontera de la recta en cada punto (px, hacia el hielo)
    const muerde = (s, t) => { const q = s / (100 * u); return (Math.sin(q * 1.7 + 1 + t * 0.5) * 17 + Math.sin(q * 3.9 + t * 1.1) * 9 + Math.sin(q * 8.3 - t * 2.3) * 4 + Math.sin(q * 21 + t * 7) * 1.6) * (1 + pelea) * u + corre; };
    const pinta = (ahora) => {
      const t = ahora / 1000, dt = Math.min(0.05, t - antes || 0), v = vivo.current; antes = t; const k = quieto() ? 1 : 1 - Math.exp(-dt * 4); corre += (v.cede * 0.055 * L - corre) * k; pelea += ((v.lucha ? 1 : 0) - pelea) * k;
      const pts = []; for (let i = -14; i <= 54; i++) { const s = (i / 40) * L, o = muerde(s, t); pts.push(`${(p0[0] + Math.cos(an) * s + nx * o).toFixed(1)}px ${(p0[1] + Math.sin(an) * s + ny * o).toFixed(1)}px`); }
      if (hielo.current) hielo.current.style.clipPath = `polygon(${pts.join(",")},${2 * W}px ${2 * H}px,${2 * W}px ${-H}px,${-W * 0.5}px ${-H}px)`;
      x.globalCompositeOperation = "source-over"; x.fillStyle = "#000"; x.fillRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      if (img.complete && img.naturalWidth) { // se monta derecha en una tira aparte, a píxel entero (girar rodaja a rodaja dejaba una trama de costuras), y se gira de una vez
        const alto = Math.round((210 + 130 * pelea) * u), hueco = Math.round(alto * 0.75), per = 410 * u, M = Math.ceil(L * 0.3), LL = Math.ceil(L) + M * 2, HH = alto + hueco * 2, paso = 3; if (tira.width !== LL || tira.height < HH) { tira.width = LL; tira.height = HH + 40; } y.globalCompositeOperation = "source-over"; y.clearRect(0, 0, LL, tira.height);
        for (let s = 0; s < LL; s += paso) { const q = s - M, top = tira.height / 2 - muerde(q, t) + corre - alto / 2; for (const n of pelea > 0.02 ? [0, 1] : [0]) { y.globalCompositeOperation = n ? "lighter" : "source-over"; y.globalAlpha = (n ? pelea * 0.55 : 1 - pelea * 0.45) * (0.9 + 0.1 * Math.sin(t * 9 + q * 0.02)); const sx = ((((q + t * 34 * u * (n ? -1.6 : 1)) / per) % 1) + 1) % 1; y.drawImage(img, Math.floor(sx * 1016), n * 512, 6, 512, s, top, paso, alto); } } y.globalAlpha = 1;
        x.save(); x.translate(...p0); x.rotate(an); x.drawImage(tira, -M, -tira.height / 2 - corre); x.restore(); x.globalAlpha = 1; }
      if (!quieto()) r = requestAnimationFrame(pinta);
    };
    mide(); img.onload = () => quieto() && pinta(1000); pinta(1000); const o = new ResizeObserver(() => { mide(); if (quieto()) pinta(1000); }); o.observe(caja.current); return () => { cancelAnimationFrame(r); o.disconnect(); };
  }, [quieto() ? `${cede}${lucha}` : ""]); // eslint-disable-line react-hooks/exhaustive-deps
  return <div ref={caja} className="vj-mundos">{mundos && <><i ref={fuego} className="es-fuego" /><i ref={hielo} className="es-hielo" /></>}<canvas ref={lienzo} /></div>;
}
