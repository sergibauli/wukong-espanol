// v59 · El VS del reto: dragón rojo contra dragón azul. Va sobre el choque de los dos dragones (Cinematica.jsx, `paso` sigue al vídeo) o, si no hay vídeo, sobre el estadio.
import * as React from "react";
import { HEROES, QUIEN } from "./personajes.js";

/** `paso`: 0 nada · 1 entran los dos rivales · 2 cae el VS. `a` reta y va con el rojo; `b`, con el azul. */
export function Versus({ a, b, paso = 2 }) {
  const u = React.useId().replace(/:/g, "");
  return (
    <div className={`vj-vs es-paso${paso}`} role="img" aria-label={`Duelo: ${a.nombre} contra ${b.nombre} · 对决`}>
      <i className="vj-vs__luz" />
      {paso > 0 && [a, b].map((j, i) => (
        <div key={i} className={`vj-vs__ser es-${i ? "azul" : "rojo"}`}>
          <img src={`./juegos/viaje/personajes/${QUIEN[j.color]}-lanza.webp`} alt="" />
          <p><b>{j.nombre}</b><span lang="zh-CN">{HEROES[j.color].mote}</span></p>
        </div>
      ))}
      {paso > 1 && (
        <div className="vj-vs__letras" aria-hidden="true">
          <i className="vj-vs__onda" /><i className="vj-vs__onda es-dos" />
          <svg viewBox="0 0 400 250">
            <defs>
              <linearGradient id={`${u}f`} x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stopColor="#fffbe2" /><stop offset=".42" stopColor="#ffc53a" /><stop offset=".72" stopColor="#ff5a17" /><stop offset="1" stopColor="#b40f12" /></linearGradient>
              <linearGradient id={`${u}h`} x1="0" y1="0" x2="0" y2="1"><stop offset=".08" stopColor="#ffffff" /><stop offset=".42" stopColor="#8fe6ff" /><stop offset=".72" stopColor="#2b86ff" /><stop offset="1" stopColor="#1b2bb0" /></linearGradient>
              <linearGradient id={`${u}o`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fff6c8" /><stop offset=".5" stopColor="#e9a92f" /><stop offset=".55" stopColor="#8a4d0c" /><stop offset="1" stopColor="#ffdf83" /></linearGradient>
            </defs>
            {[["V", 122, 128, "f"], ["S", 270, 146, "h"]].map(([t, x, y, k]) => (
              <g key={t} className={`es-${k}`} transform={`translate(${x} ${y}) skewX(-12)`} textAnchor="middle" fontFamily="Unbounded, 'Plus Jakarta Sans', sans-serif" fontWeight="900" fontSize="176" strokeLinejoin="round">
                <text y="66" stroke="#12041f" strokeWidth="34" fill="none">{t}</text><text y="60" stroke={`url(#${u}o)`} strokeWidth="20" fill="none">{t}</text><text y="60" stroke="#2a0a10" strokeWidth="8" fill="none">{t}</text><text y="60" fill={`url(#${u}${k})`}>{t}</text>
              </g>
            ))}
            <path className="vj-vs__rayo" d="M236 -10 L186 104 L214 112 L164 262 L252 92 L220 86 L262 -10 Z" fill="#fff" />
          </svg>
        </div>
      )}
    </div>
  );
}
