// v60 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo); en apaisado,
// o si no hay vídeo, trae su propio campo: los escenarios campo-h o campo-v partidos en dos que chocan en el centro.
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
      const suave = (v, s) => { const i = Math.floor(v), f = v - i, g = f * f * (3 - 2 * f); return az(i + s) * (1 - g) + az(i + 1 + s) * g; }, N = 90; // ruido suave: el tronco serpentea y, encima, chasca
      const punto = (k, d) => [x0 + (x1 - x0) * k + nx * d, y0 + (y1 - y0) * k + ny * d], desvio = (k, s) => { const m = (k * L) / (90 * u); return (suave(m * 0.9 + t * 1.6, s) * 46 + suave(m * 2.3 - t * 2.2, s + 50 + (tic % 7) * 13) * 26 + suave(m * 6, s + 90 + tic * 7) * 13 + suave(m * 15, s + 130 + tic * 11) * 6) * u; };
      const trazo = (pts, ancho, color) => { x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(...p) : x.moveTo(...p))); x.strokeStyle = color; x.lineWidth = ancho * u; x.stroke(); };
      const hebra = (s, abre) => Array.from({ length: N + 1 }, (_, i) => { const k = (i / N) * sale; return punto(k, desvio(k, 0) + (s ? desvio(k, s) * abre : 0)); });
      const tronco = hebra(0, 0), brillo = 0.8 + 0.4 * (az(tic + 5) + 0.5);
      for (const [lado, color] of [[1, "255,110,24"], [-1, "46,140,255"]]) { const corrido = tronco.map(([a, b]) => [a + nx * lado * 5 * u, b + ny * lado * 5 * u]); for (const [w, a] of [[58, 0.035], [42, 0.05], [30, 0.07], [20, 0.11], [12, 0.2]]) trazo(corrido, w, `rgba(${color},${a * brillo})`); }
      for (const [w, c] of [[8, "rgba(255,240,220,.16)"], [5, "rgba(235,244,255,.4)"], [2.4, "#fff"]]) trazo(tronco, w, c);
      for (const [s, color] of [[311, "255,170,90"], [707, "130,200,255"]]) { const h = hebra(s, 0.75); trazo(h, 7, `rgba(${color},.12)`); trazo(h, 1.1, `rgba(${color},.75)`); }
      for (let n = 0; n < 6; n++) { // ramas: nacen gruesas, se afinan y se apagan
        const v = t * (3 + n * 0.5) + n * 0.37, s = Math.floor(v) * 7 + n * 31, k0 = az(s) + 0.5; if (k0 > sale) continue;
        const vida = fijo ? 0.8 : 1 - (v % 1), lado = n % 2 ? 1 : -1, largo = (60 + 70 * (az(s + 2) + 0.5)) * u, va = (az(s + 3) * 230 * u) / L, d0 = desvio(k0, 0), M = 16, pts = Array.from({ length: M + 1 }, (_, i) => { const q = i / M; return punto(k0 + va * q, d0 * (1 - q) + lado * largo * q + (suave(q * 5, s) * 40 + suave(q * 13, s + 9) * 14) * u * Math.min(1, q * 3)); }), c = lado > 0 ? "255,120,40" : "80,165,255";
        for (let i = 0; i < M; i += 2) { const q = 1 - i / M, tramo = pts.slice(i, i + 3); trazo(tramo, 9 * q, `rgba(${c},${0.2 * vida * q})`); trazo(tramo, 0.6 + 1.7 * q, `rgba(255,255,255,${vida * (0.25 + 0.75 * q)})`); }
      }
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
