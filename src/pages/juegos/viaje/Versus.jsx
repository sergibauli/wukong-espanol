// v60 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo); en apaisado,
// o si no hay vídeo, trae su propio campo: los escenarios campo-rojo y campo-azul que chocan en el centro.
import * as React from "react";
import { HEROES, QUIEN } from "./personajes.js";

const quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** El campo de batalla partido en dos: en apaisado, izquierda y derecha; en vertical, abajo y arriba. */
export const Mitades = () => <><i className="vj-mitad es-izq" /><i className="vj-mitad es-der" /></>;

/** Rayo eléctrico dibujado en 2D sobre la línea que parte la pantalla. `linea(W, H)` → [x0, y0, x1, y1]. */
const PARTIDA = (W, H) => (W < H * 0.9 ? [0, H * 0.545, W, H * 0.455] : [W * 0.56, 0, W * 0.44, H]);
export function Rayo({ linea = PARTIDA }) {
  const lienzo = React.useRef(null);
  React.useEffect(() => {
    const c = lienzo.current, x = c.getContext("2d"), e = Math.min(2, window.devicePixelRatio || 1), fijo = quieto(), t0 = performance.now(); let r = 0;
    const az = (k) => { const s = Math.sin(k * 127.1) * 43758.5; return s - Math.floor(s) - 0.5; };
    const paso = (ahora) => {
      const W = c.clientWidth, H = c.clientHeight, t = fijo ? 1 : (ahora - t0) / 1000, u = Math.min(W, H) / 400, tic = Math.floor(t * 17), [x0, y0, x1, y1] = linea(W, H), L = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / L, ny = (x1 - x0) / L, sale = Math.min(1, t / 0.16);
      if (c.width !== Math.round(W * e)) c.width = Math.round(W * e); if (c.height !== Math.round(H * e)) c.height = Math.round(H * e); x.setTransform(e, 0, 0, e, 0, 0); x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter"; x.lineJoin = x.lineCap = "round";
      const punto = (k, d) => [x0 + (x1 - x0) * k + nx * d, y0 + (y1 - y0) * k + ny * d], desvio = (k, s) => (Math.sin(k * 7 + t * 3 + s) * 9 + az(Math.floor(k * 9) + s + tic * 3) * 34 * (1 - Math.abs((k * 9) % 1 - 0.5)) + az(Math.floor(k * 40) + s + tic * 7) * 15) * u;
      const trazo = (pts, ancho, color, sombra) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.strokeStyle = color; x.lineWidth = ancho * u; x.shadowColor = sombra || "transparent"; x.shadowBlur = sombra ? 22 * u * e : 0; x.stroke(); };
      const tronco = Array.from({ length: 46 }, (_, i) => { const k = (i / 45) * sale; return punto(k, desvio(k, 0)); });
      for (const [lado, color] of [[1, "255,120,30"], [-1, "60,150,255"]]) trazo(tronco.map(([a, b]) => [a + nx * lado * 7 * u, b + ny * lado * 7 * u]), 17, `rgba(${color},.42)`, `rgb(${color})`);
      trazo(tronco, 8, "rgba(255,226,170,.75)"); trazo(tronco, 3.4, "#fff", "#fff");
      for (let n = 0; n < 6; n++) { const s = Math.floor(t * (4 + n * 0.7)) + n * 31, k0 = az(s) + 0.5; if (k0 > sale) continue; const lado = az(s + 1) > 0 ? 1 : -1, largo = (55 + 80 * (az(s + 2) + 0.5)) * u, va = az(s + 3) * 0.24, d0 = desvio(k0, 0); trazo(Array.from({ length: 9 }, (_, i) => { const q = i / 8; return punto(k0 + va * q, d0 * (1 - q) + lado * largo * q + az(s + i * 5) * 20 * u * q); }), 1.7, "rgba(255,255,255,.9)", lado > 0 ? "rgb(255,120,30)" : "rgb(60,150,255)"); }
      if (!fijo) r = requestAnimationFrame(paso);
    };
    r = requestAnimationFrame(paso); return () => cancelAnimationFrame(r);
  }, [linea]);
  return <canvas ref={lienzo} className="vj-rayo" />;
}
const ENTRE = (W, H) => (W < H * 0.9 ? [W * 0.53, H * 0.3, W * 0.47, H] : [W * 0.56, 0, W * 0.44, H]);

/** `paso`: 0 nada · 1 entran los dos rivales · 2 cae el VS. `a` reta y va con el rojo; `b`, con el azul. */
export function Versus({ a, b, paso = 2, solo }) {
  return (
    <div className={`vj-vs es-paso${paso}${solo ? " es-solo" : ""}`} role="img" aria-label={`Duelo: ${a.nombre} contra ${b.nombre} · 对决`}>
      {paso > 0 && <div className="vj-vs__campo"><Mitades /></div>}
      <i className="vj-vs__luz" />
      {paso > 0 && [a, b].map((j, i) => {
        const src = `./juegos/viaje/personajes/${QUIEN[j.color]}-lanza.webp`;
        return (
          <div key={i} className={`vj-vs__ser es-${i ? "azul" : "rojo"}`}>
            <div className="vj-vs__cuerpo"><i className="vj-vs__llama" />{[2, 1].map((n) => <img key={n} className={`es-eco${n}`} src={src} alt="" />)}<img src={src} alt="" /></div>
            <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>
          </div>
        );
      })}
      {paso > 1 && <Rayo linea={ENTRE} />}
      {paso > 1 && <><i className="vj-vs__golpe" /><div className="vj-vs__letras" aria-hidden="true"><i className="vj-vs__onda" /><i className="vj-vs__onda es-dos" /><img src="./juegos/viaje/vs.webp" alt="" /></div></>}
    </div>
  );
}
