// Farolillos de papel con palabras dentro. Los usan el Ahorcado y el final del Palacio de las palabras.
import * as React from "react";
import { createPortal } from "react-dom";
import "../../../styles/v38-juegos-ahorcado.css";

/** Farol de papel con una palabra escrita */
export function FarolPalabra({ es, zh, ...resto }) {
  const id = React.useId();
  return (
    <span className="ah-farol" {...resto}>
      <svg viewBox="0 0 200 230" aria-hidden="true">
        <defs>
          <linearGradient id={`${id}p`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#c43a17" /><stop offset=".45" stopColor="#f5842c" /><stop offset=".82" stopColor="#ffd27a" /><stop offset="1" stopColor="#fff2c4" /></linearGradient>
          <linearGradient id={`${id}l`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#7a1408" stopOpacity=".62" /><stop offset=".22" stopColor="#7a1408" stopOpacity="0" /><stop offset=".78" stopColor="#7a1408" stopOpacity="0" /><stop offset="1" stopColor="#7a1408" stopOpacity=".62" /></linearGradient>
        </defs>
        <path id={`${id}c`} d="M40 208 C28 150 6 110 12 66 C18 24 58 8 100 8 C142 8 182 24 188 66 C194 110 172 150 160 208 Z" fill={`url(#${id}p)`} />
        <path d="M40 208 C28 150 6 110 12 66 C18 24 58 8 100 8 C142 8 182 24 188 66 C194 110 172 150 160 208 Z" fill={`url(#${id}l)`} />
        <path d="M76 208 C66 150 54 110 56 66 C58 34 78 12 100 8 M124 208 C134 150 146 110 144 66 C142 34 122 12 100 8" fill="none" stroke="#8a1d0a" strokeOpacity=".28" strokeWidth="1.6" />
        <ellipse cx="100" cy="208" rx="60" ry="8" fill="#fff6d0" /><ellipse cx="100" cy="208" rx="60" ry="8" fill="none" stroke="#a5561a" strokeWidth="2.5" />
      </svg>
      <b style={{ "--l": Math.max(5, ...es.split(/\s+/).map((p) => p.length)), "--r": es.length > 13 ? 0.78 : 1 }}>{es}{zh && <small lang="zh-CN">{zh}</small>}</b>
    </span>
  );
}

/** Final: todas las palabras acertadas suben juntas. Un toque la salta. */
export function SueltaFinal({ palabras, alAcabar }) {
  const fin = React.useRef(alAcabar); fin.current = alAcabar;
  React.useEffect(() => { const t = setTimeout(() => fin.current(), 4300); return () => clearTimeout(t); }, []);
  return createPortal(
    <button type="button" className="ah-suelta" onClick={() => fin.current()} aria-label="Ver el resultado · 查看结果" autoFocus>
      {palabras.map((p, i) => <FarolPalabra key={p.es} {...p} style={{ "--i": i, "--x": palabras.length === 1 ? 0.5 : (i % 2 ? 0.74 : 0.26) + (((i * 7) % 5) - 2) * 0.025, "--xp": (i + 0.5) / palabras.length, "--y": ((i * 3) % 4) / 4, "--n": palabras.length }} />)}
    </button>,
    document.body,
  );
}
