import * as React from "react";

// Piezas dibujadas del gabinete: puertas de laca, celosía del vano y peana de la medalla. Solo decoran (aria-hidden).

/** Hoja de puerta imperial: tablero de laca con clavos dorados, entrepaño de nubes y aldaba. */
function Hoja({ lado }) {
  const id = `un34-p${lado}`;
  return (
    <svg className={`un34-hoja es-${lado}`} viewBox="0 0 200 400" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`${id}l`} x1="0" x2="1">
          <stop offset="0" stopColor="#5d0514" />
          <stop offset=".18" stopColor="#a30f27" />
          <stop offset=".7" stopColor="#8f0c21" />
          <stop offset="1" stopColor="#4c0410" />
        </linearGradient>
        <radialGradient id={`${id}o`} cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff3c4" />
          <stop offset=".4" stopColor="#eab84a" />
          <stop offset="1" stopColor="#7c4a10" />
        </radialGradient>
      </defs>
      <rect width="200" height="400" fill={`url(#${id}l)`} />
      {Array.from({ length: 28 }, (_, i) => {
        const x = 40 + (i % 4) * 40, y = 44 + Math.floor(i / 4) * 52;
        return (
          <g key={i}>
            <ellipse cx={x + 1.5} cy={y + 3} rx="11" ry="11" fill="#2d0108" opacity=".55" />
            <circle cx={x} cy={y} r="10" fill={`url(#${id}o)`} />
          </g>
        );
      })}
    </svg>
  );
}
export function Puertas({ estado }) {
  return (
    <div className={`un34-puertas es-${estado}`} aria-hidden="true">
      <span className="un34-puerta es-izq">
        <Hoja lado="izq" />
        <i className="un34-aldaba" />
      </span>
      <span className="un34-puerta es-der">
        <Hoja lado="der" />
        <i className="un34-aldaba" />
      </span>
    </div>
  );
}

/** Esquineros calados del vano (primer plano): greca 回纹 en oro sobre laca. */
export function Celosia() {
  const esquina = (
    <g fill="none" strokeLinecap="square" strokeLinejoin="miter">
      <path d="M0 6H128M6 0V104M0 24H96V6M24 0V78H6M42 24V42H24M42 42H72V24M42 42V60H24M60 24V32M24 52H32M96 24L112 6M24 78L6 94" stroke="#3b020b" strokeWidth="8" />
      <path d="M0 6H128M6 0V104M0 24H96V6M24 0V78H6M42 24V42H24M42 42H72V24M42 42V60H24M60 24V32M24 52H32M96 24L112 6M24 78L6 94" stroke="#a3142b" strokeWidth="5" />
      <path d="M0 5H128M5 0V104M0 23H96V6M23 0V78H6M41 24V41H24M41 41H72V24M41 41V60H24" stroke="#f2c14e" strokeWidth="1.3" />
    </g>
  );
  return (
    <span className="un34-celosia" aria-hidden="true">
      <svg viewBox="0 0 132 108">{esquina}</svg>
      <svg viewBox="0 0 132 108">{esquina}</svg>
    </span>
  );
}

const LUZ = { A1: "#7fe0a8", A2: "#ffb067", B1: "#9cc3ff", B2: "#cda6ff" };
/** Peana de palosanto con filetes de oro y pétalos de loto: recoge la luz de la medalla. */
export function Peana({ nivel }) {
  return (
    <svg className="un34-peana" viewBox="0 0 420 120" aria-hidden="true">
      <defs>
        <linearGradient id="un34-pe" x1="0" x2="1">
          <stop offset="0" stopColor="#250309" />
          <stop offset=".28" stopColor="#7c1426" />
          <stop offset=".5" stopColor="#b52a3c" />
          <stop offset=".72" stopColor="#7c1426" />
          <stop offset="1" stopColor="#250309" />
        </linearGradient>
        <linearGradient id="un34-po" x1="0" x2="1">
          <stop offset="0" stopColor="#6b3d0c" />
          <stop offset=".3" stopColor="#e2ab43" />
          <stop offset=".5" stopColor="#fff2bd" />
          <stop offset=".7" stopColor="#e2ab43" />
          <stop offset="1" stopColor="#6b3d0c" />
        </linearGradient>
        <radialGradient id="un34-ps" cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="#fff" stopOpacity=".55" />
          <stop offset=".45" stopColor={LUZ[nivel]} stopOpacity=".32" />
          <stop offset="1" stopColor={LUZ[nivel]} stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx="210" cy="106" rx="206" ry="13" fill="#120104" opacity=".55" />
      <path d="M34 84Q210 118 386 84L396 98Q210 134 24 98Z" fill="url(#un34-pe)" />
      <path d="M34 84Q210 118 386 84" fill="none" stroke="url(#un34-po)" strokeWidth="3" />
      {Array.from({ length: 15 }, (_, i) => {
        const t = (i - 7) / 7.6, x = 210 + 158 * Math.sin((t * Math.PI) / 2), w = 15 * Math.cos((t * Math.PI) / 2) + 3, y = 56 + 13 * Math.cos((t * Math.PI) / 2);
        return <path key={i} d={`M${x - w} ${y}Q${x - w * 0.9} ${y + 24} ${x} ${y + 30}Q${x + w * 0.9} ${y + 24} ${x + w} ${y}Z`} fill="url(#un34-pe)" stroke="url(#un34-po)" strokeWidth="1.6" />;
      })}
      <ellipse cx="210" cy="46" rx="172" ry="25" fill="url(#un34-po)" />
      <ellipse cx="210" cy="42" rx="172" ry="24" fill="#4a0713" />
      <ellipse cx="210" cy="42" rx="160" ry="20.5" fill="#6d1020" stroke="url(#un34-po)" strokeWidth="1.6" />
      <ellipse cx="210" cy="42" rx="150" ry="18" fill="url(#un34-ps)" />
      <ellipse cx="210" cy="42" rx="62" ry="6.5" fill="#1b0206" opacity=".6" />
    </svg>
  );
}
