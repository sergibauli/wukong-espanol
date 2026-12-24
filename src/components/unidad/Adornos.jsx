// v34 · Adornos de la guía dibujados en SVG: el aro de la puerta de luna y el nudo chino.
// Los que se repiten en muchas fichas (marcos, nubes, platos) van como imagen dentro de styles/v34-unidades-teoria.css.
import * as React from "react";

const vueltas = (n) => Array.from({ length: n }, (_, i) => (360 / n) * i);

/** Puerta de luna: disco del color del nivel con un aro de grecas (回纹) que gira muy despacio. */
export const Luna = React.memo(function Luna() {
  return (
    <span className="un34t-luna" aria-hidden="true">
      <svg viewBox="-200 -200 400 400">
        <g fill="none" stroke="#f3cd72" strokeLinejoin="round">
          <circle r="193" strokeWidth="5" />
          <circle r="150" strokeWidth="3" />
          {vueltas(30).map((g) => (
            <path key={g} transform={`rotate(${g})`} d="M-15 -157V-186H14V-164H-5V-176H5" strokeWidth="4" />
          ))}
        </g>
      </svg>
    </span>
  );
});

/** Nudo chino con su borla. */
export function Nudo() {
  return (
    <svg className="un34t-nudo" viewBox="0 0 60 150" fill="none" aria-hidden="true">
      <g stroke="#ffcf5e" strokeWidth="3.6" strokeLinejoin="round">
        <path d="M30 0V16M30 66V84" />
        <path d="M30 14L55 41L30 68L5 41Z" fill="#c4142f" />
        <path d="M17.500 27.500L42.500 54.500M42.500 27.500L17.500 54.500M30 14C22 4 8 12 17 27M30 14C38 4 52 12 43 27M5 41C-3 50 8 62 17 54M55 41C63 50 52 62 43 54" />
      </g>
      <rect x="22" y="82" width="16" height="11" rx="3" fill="#ffcf5e" />
      <path d="M23 93L19 146M27 93L25 149M30 93V150M33 93L35 149M37 93L41 146" stroke="#d81f3a" strokeWidth="3.6" strokeLinecap="round" />
    </svg>
  );
}
