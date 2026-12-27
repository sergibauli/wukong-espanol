// v60 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo); en apaisado,
// o si no hay vídeo, trae su propio campo: los escenarios campo-h o campo-v partidos en dos que chocan en el centro. Los rivales se mueven y arden (rivalesGL.js).
import * as React from "react";
import { TONOS, brasa } from "./Ataque.jsx";
import { Rivales } from "./rivalesGL.js";
import { HEROES, QUIEN } from "./personajes.js";
import "../../../styles/v67-viaje-tambor.css";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** El campo de batalla partido en dos: en apaisado, izquierda y derecha; en vertical, abajo y arriba. */
export const Mitades = () => <><i className="vj-mitad es-izq" /><i className="vj-mitad es-der" /></>;

/** La frontera en 2D: brasas a un lado y escarcha al otro, que brotan de la línea que parte la pantalla y la deshacen. `linea(W, H)` → [x0, y0, x1, y1]. */
const PARTIDA = (W, H) => (W < H * 0.9 ? [0, H * 0.56, W, H * 0.44] : [W * 0.56, 0, W * 0.44, H]);
export function Frontera({ linea = PARTIDA }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current, x = c.getContext("2d"), e = Math.min(1.5, window.devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, u = Math.min(W, H) / 400, [x0, y0, x1, y1] = linea(W, H), L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, S = TONOS.map((t) => t.map(brasa)), P = [], az = Math.random, tope = Math.round(L / (3.2 * u));
    c.width = Math.round(W * e); c.height = Math.round(H * e); x.setTransform(e, 0, 0, e, 0, 0); let r = 0, antes = performance.now();
    const hielo = Math.abs(x1 - x0) > Math.abs(y1 - y0) ? -1 : 1, signo = (k) => (k ? 1 : -1) * hielo * (Math.abs(x1 - x0) > Math.abs(y1 - y0) ? 1 : nx > 0 ? 1 : -1); // hacia qué lado cae el campo azul: arriba o a la derecha
    const nace = (p) => { const k = az() < 0.5 ? 0 : 1, q = az(), s = signo(k); return Object.assign(p, { k, x: x0 + (x1 - x0) * q + nx * s * 4 * u, y: y0 + (y1 - y0) * q + ny * s * 4 * u, vx: nx * s * (14 + az() * 62) * u + (az() - 0.5) * 34 * u, vy: ny * s * (14 + az() * 62) * u + (az() - 0.5) * 34 * u - (k ? 0 : 22 * u), r: (13 + az() * 30) * u, t: 0, vida: 0.5 + az() * 0.9 }); };
    for (let i = 0; i < tope; i++) { const p = nace({}); p.t = az() * p.vida; p.x += p.vx * p.t; p.y += p.vy * p.t; P.push(p); }
    const paso = (ahora) => {
      const dt = Math.max(0, Math.min(0.05, (ahora - antes) / 1000)); antes = ahora; x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      for (const p of P) { p.t += dt; if (p.t > p.vida) nace(p); p.x += p.vx * dt; p.y += p.vy * dt; const v = p.t / p.vida, z = p.r * (0.6 + v * 0.8); x.globalAlpha = Math.min(1, v * 8) * (1 - v) * 0.62; x.drawImage(S[p.k][v < 0.12 ? 0 : v < 0.34 ? 1 : v < 0.72 ? 2 : 3], p.x - z, p.y - z, z * 2, z * 2); }
      // el rayo: tres hilos quebrados que se trenzan sobre la línea y cambian sin parar
      const T = ahora / 1000; for (let h = 0; h < 3; h++) { const n = 34, q = Math.floor(T * 16) + h * 31, al = (i) => { const v = Math.sin((i + 1) * 91.7 + q * 47.3) * 43758.5; return v - Math.floor(v) - 0.5; }; x.beginPath(); for (let i = 0; i <= n; i++) { const g = i / n, o = (Math.sin(g * 9 + T * (2.1 + h) + h * 2) * (9 + h * 6) + Math.sin(g * 23 - T * 5 + h) * 5 + al(i) * 22) * u, px = x0 + (x1 - x0) * g + nx * o, py = y0 + (y1 - y0) * g + ny * o; if (i) x.lineTo(px, py); else x.moveTo(px, py); } x.lineJoin = "round"; const vivo = 0.55 + 0.45 * Math.abs(al(h)) * 2; for (const [w, c, k] of [[13, h === 1 ? "#ff6a1a" : "#3a8bff", 0.16], [5, h === 1 ? "#ffb060" : "#8fc4ff", 0.4], [h ? 1 : 1.8, "#fff", 0.95]]) { x.globalAlpha = k * vivo; x.lineWidth = w * u; x.strokeStyle = c; x.stroke(); } }
      if (!quieto()) r = requestAnimationFrame(paso);
    };
    r = requestAnimationFrame(paso); return () => cancelAnimationFrame(r);
  }, [linea]);
  return <canvas ref={lienzo} className="vj-rayo" />;
}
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
      {paso > 1 && <Frontera linea={ENTRE} />}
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
