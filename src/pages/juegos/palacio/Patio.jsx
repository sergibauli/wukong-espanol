// Palacio de las palabras: fondo vivo (patio.js), polvo de oro sobre las fichas, placa colgada con la palabra y dragón de las grandes jugadas.
import * as React from "react";
import { createPortal } from "react-dom";
import { FOTOS_PATIO, Patio } from "./patio.js";
import "../../../styles/v38-juegos-palacio.css";

const BASE = import.meta.env.BASE_URL || "./";

/** ref: prender(x, y, fuerza) en píxeles de pantalla · fuegos() */
export const FondoPatio = React.forwardRef(function FondoPatio({ luz = 1, cerca = 0, velo = false, quieto = false }, ref) {
  const lienzo = React.useRef(null), patio = React.useRef(null), [plano, setPlano] = React.useState(false);
  React.useEffect(() => {
    try { patio.current = new Patio(lienzo.current, { quieto }); } catch { setPlano(true); return undefined; }
    return () => { patio.current?.cerrar(); patio.current = null; };
  }, [quieto]);
  React.useEffect(() => { patio.current?.poner({ luz, gloria: cerca }); }, [luz, cerca, quieto]);
  React.useImperativeHandle(ref, () => ({ prender: (x, y, f) => patio.current?.prender(x / innerWidth, y / innerHeight, f), fuegos: () => patio.current?.fuegos() }), []);
  return createPortal(
    <div className="pdl-patio" data-velo={velo ? 1 : 0} aria-hidden="true" style={{ "--movil": `url(${FOTOS_PATIO.movil})`, "--ancha": `url(${FOTOS_PATIO.ancha})`, "--luz": luz }}>
      {!plano && <canvas ref={lienzo} />}
    </div>,
    document.querySelector(".light-page") || document.body, // fuera de <main>: su animación encierra lo fijo,
  );
});

/** Polvo de oro: soltar(x, y, { n, fuerza, color }) en píxeles de pantalla. Solo gasta mientras hay motas en el aire. */
export const PolvoDeOro = React.forwardRef(function PolvoDeOro({ quieto }, ref) {
  const lienzo = React.useRef(null), m = React.useRef({ motas: [], raf: 0 });
  React.useEffect(() => { const e = m.current; return () => cancelAnimationFrame(e.raf); }, []);
  React.useImperativeHandle(ref, () => ({
    soltar(x, y, { n = 14, fuerza = 1, color = "255,206,110" } = {}) {
      if (quieto || !lienzo.current) return;
      const e = m.current;
      for (let i = 0; i < n && e.motas.length < 420; i++) {
        const a = Math.random() * 6.283, v = (40 + Math.random() * 190) * fuerza;
        e.motas.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 90 * fuerza, t: 0, d: 0.5 + Math.random() * 0.8, r: 1 + Math.random() * 2.4, color });
      }
      if (e.raf) return;
      const c = lienzo.current, g = c.getContext("2d"), px = Math.min(devicePixelRatio || 1, 2);
      c.width = innerWidth * px; c.height = innerHeight * px;
      let antes = performance.now();
      const paso = (t) => {
        const dt = Math.min(0.04, (t - antes) / 1000); antes = t;
        g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, c.width, c.height); g.globalCompositeOperation = "lighter";
        e.motas = e.motas.filter((o) => (o.t += dt) < o.d);
        for (const o of e.motas) {
          const roce = Math.exp(-dt * 2.6); o.vx *= roce; o.vy = o.vy * roce + 240 * dt; o.x += o.vx * dt; o.y += o.vy * dt;
          const k = 1 - o.t / o.d;
          g.fillStyle = `rgba(${o.color},${k * 0.22})`; g.beginPath(); g.arc(o.x, o.y, o.r * 4.2, 0, 7); g.fill();
          g.strokeStyle = `rgba(255,246,214,${k})`; g.lineWidth = o.r * k + 0.3; g.lineCap = "round"; g.beginPath(); g.moveTo(o.x, o.y); g.lineTo(o.x - o.vx * 0.028, o.y - o.vy * 0.028); g.stroke();
        }
        e.raf = e.motas.length ? requestAnimationFrame(paso) : 0;
        if (!e.raf) g.clearRect(0, 0, c.width, c.height);
      };
      e.raf = requestAnimationFrame(paso);
    },
  }), [quieto]);
  return createPortal(<canvas ref={lienzo} className="pdl-polvo" aria-hidden="true" />, document.body);
});

/** Jugada grande: el dragón de oro asoma tras el tablero */
export function DragonDeOro({ n, reves }) {
  if (!n) return null;
  return createPortal(<div key={n} className={`pdl-dragon ${reves ? "es-reves" : ""}`} aria-hidden="true"><i /><img src={`${BASE}theme/dragon-luz.webp`} alt="" /></div>, document.body);
}

const centro = (r) => [r.left + r.width / 2, r.top + r.height / 2];
/** Las fichas del Rey Mono salen de su mano y caen una a una en su casilla. `alCaer(i)` al tocar el tablero. */
export function lanzarFichas(tablero, desde, celdas, alCaer) {
  if (!tablero || !desde) return 0;
  const [x0, y0] = centro(desde.getBoundingClientRect());
  celdas.forEach((i, k) => {
    const casilla = tablero.querySelector(`[data-celda="${i}"]`), ficha = casilla?.querySelector(".pdl-ficha"); if (!ficha) return;
    const [x1, y1] = centro(casilla.getBoundingClientRect()), dx = x0 - x1, dy = y0 - y1, giro = k % 2 ? 220 : -200;
    casilla.style.zIndex = 6;
    const an = ficha.animate([
      { transform: `translate(${dx}px, ${dy}px) rotate(${giro}deg) scale(.5)`, opacity: 0 },
      { transform: `translate(${dx * 0.86}px, ${dy * 0.86 - 30}px) rotate(${giro * 0.8}deg) scale(1.2)`, opacity: 1, offset: 0.16 },
      { transform: `translate(${dx * 0.08}px, ${dy * 0.08 - 64}px) rotate(0deg) scale(1.75)`, opacity: 1, offset: 0.72, easing: "cubic-bezier(.6,0,1,.6)" },
      { transform: "none", opacity: 1 },
    ], { duration: 620, delay: k * 110, easing: "cubic-bezier(.3,.1,.4,1)", fill: "backwards" });
    an.onfinish = an.oncancel = () => { casilla.style.zIndex = ""; };
    setTimeout(() => alCaer(i), 620 + k * 110);
  });
  return 620 + (celdas.length - 1) * 110;
}
/** El tablero acusa el golpe */
export const golpear = (tablero, fuerza = 1) => tablero?.animate([{ translate: "0 0" }, { translate: `0 ${5 * fuerza}px`, scale: `${1 - 0.006 * fuerza}` }, { translate: `0 ${-2 * fuerza}px` }, { translate: "0 0" }], { duration: 260, easing: "ease-out" });

/** Meta de la partida: un farol por cada parte del palacio que se enciende */
export function Faroles({ encendidos, total }) {
  return (
    <div className="pdl-faroles" role="img" aria-label={`Faroles encendidos: ${encendidos} de ${total} · 已点亮${encendidos}盏灯笼，共${total}盏`}>
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < encendidos ? "es-viva" : ""} style={{ backgroundImage: `url(${BASE}theme/sala/comun/farol.webp)` }} />)}
    </div>
  );
}
/** Luz que va de la palabra al farol que enciende */
export function llevarLuz(x, y) {
  const f = [...document.querySelectorAll(".pdl-faroles")].find((e) => e.offsetParent)?.querySelector("i:not(.es-viva)"); if (!f) return;
  const [x1, y1] = centro(f.getBoundingClientRect()), s = document.createElement("b"), dx = x1 - x, dy = y1 - y;
  s.className = "pdl-luz"; s.style.left = `${x}px`; s.style.top = `${y}px`; document.body.append(s);
  const an = s.animate([0, 0.25, 0.5, 0.75, 1].map((t) => ({ transform: `translate(${dx * t}px, ${dy * t - Math.sin(t * Math.PI) * 70}px) scale(${1.5 - t * 0.7})` })), { duration: 720, easing: "cubic-bezier(.4,0,.4,1)" });
  an.onfinish = an.oncancel = () => s.remove();
}
