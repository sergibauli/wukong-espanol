// v34 · El reloj del examen: una varilla de incienso que se consume con los segundos de verdad (一炷香) y la onda del micrófono.
import * as React from "react";
import { nivelMicro } from "./pulso.js";

export const mmss = (seg) => `${String(Math.floor(seg / 60)).padStart(2, "0")}:${String(seg % 60).padStart(2, "0")}`;

/** total y quedan en segundos; encendida: arde y echa humo. Lo consumido se queda en ceniza y cae en el incensario. */
export function Incienso({ total, quedan, encendida, etiqueta }) {
  const p = total ? Math.max(0, Math.min(1, quedan / total)) : 1, y = 176 - 142 * p; // la punta baja de 34 a 176
  return (
    <div className={`vz34-incienso ${encendida ? "arde" : ""} ${encendida && quedan <= 10 ? "acaba" : ""}`} role="timer" aria-label={`${etiqueta}: ${mmss(quedan)}`}>
      <svg viewBox="0 0 90 220" aria-hidden="true">
        <defs>
          <radialGradient id="vz34-brasa"><stop offset="0" stopColor="#fff3b0" /><stop offset=".35" stopColor="#ff8a2a" /><stop offset="1" stopColor="#ff4a10" stopOpacity="0" /></radialGradient>
          <linearGradient id="vz34-bronce" x1="0" x2="1"><stop offset="0" stopColor="#5a3408" /><stop offset=".3" stopColor="#f7d27a" /><stop offset=".55" stopColor="#b57a1c" /><stop offset="1" stopColor="#4a2906" /></linearGradient>
        </defs>
        <line x1="45" x2="45" y1={y} y2="184" stroke="#d8a25c" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="43.8" x2="43.8" y1={y} y2="184" stroke="#f6d59a" strokeWidth="1.2" />
        {encendida && (
          <g className="vz34-punta" style={{ transform: `translateY(${y}px)` }}>
            <path d="M45 0c-1-6 2-9 0-15" stroke="#cfc6bc" strokeWidth="3.6" strokeLinecap="round" fill="none" />
            <circle cx="45" cy="0" r="13" fill="url(#vz34-brasa)" className="vz34-brasa" />
            <circle cx="45" cy="0" r="3" fill="#ffd98a" />
            <g className="vz34-humo" fill="none" stroke="#fff4e0" strokeLinecap="round">
              <path d="M45-16c-9-12 8-20 0-34s-9-22 2-36" strokeWidth="3" />
              <path d="M45-16c8-10-7-22 1-34s10-18-3-32" strokeWidth="2" />
            </g>
          </g>
        )}
        <path d="M14 180h62l-5 22q-26 9-52 0z" fill="url(#vz34-bronce)" />
        <ellipse cx="45" cy="180" rx="31" ry="6" fill="#d9cdbb" stroke="#f2c14e" strokeWidth="2.5" />
        <path d="M22 203l-4 12M68 203l4 12" stroke="#8a5a1e" strokeWidth="5" strokeLinecap="round" />
      </svg>
      <b>{mmss(quedan)}</b>
    </div>
  );
}

/** Onda del micrófono: cada barra es el nivel medido en ese instante (analizador del propio stream). Sin analizador no se dibuja nada. */
export function OndaMicro({ analizador }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const c = ref.current;
    if (!c || !analizador) return undefined;
    const x = c.getContext("2d"), dpr = Math.min(2, window.devicePixelRatio || 1), W = (c.width = c.clientWidth * dpr), H = (c.height = c.clientHeight * dpr), paso = 7 * dpr, n = Math.ceil(W / paso);
    const v = new Array(n).fill(0), memoria = {};
    let id, antes = 0;
    const pintar = (t) => {
      id = requestAnimationFrame(pintar);
      if (t - antes < 45) return;
      antes = t;
      v.push(nivelMicro(analizador, memoria)); v.shift();
      x.clearRect(0, 0, W, H);
      v.forEach((q, i) => {
        const h = Math.max(3 * dpr, q * H * 0.94);
        x.fillStyle = q > 0.02 ? "#1d6339" : "#b99a6a";
        x.fillRect(i * paso, (H - h) / 2, 4 * dpr, h);
      });
    };
    id = requestAnimationFrame(pintar);
    return () => cancelAnimationFrame(id);
  }, [analizador]);
  return <canvas ref={ref} className="vz34-onda" role="img" aria-label="Nivel de tu voz en el micrófono · 麦克风音量" />;
}
