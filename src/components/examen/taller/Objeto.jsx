import * as React from "react";
import { recurso } from "../SalaExamen.jsx";

// El objeto de cada destreza: el mismo que la espera dentro del examen. Los cinco se dibujan aquí o son piezas de la sala.
const IMAGEN = { audicion: "gong.webp", monologo: "espejo-movil.webp" };
export function ObjetoDestreza({ id }) {
  if (IMAGEN[id]) return <img className="pr36-objeto" src={recurso(`theme/sala/comun/${IMAGEN[id]}`)} alt="" width="96" height="96" decoding="async" />;
  const u = React.useId().replace(/[^a-z0-9]/gi, "");
  if (id === "vocabulario")
    return (
      <svg className="pr36-objeto" viewBox="0 0 96 96" aria-hidden="true">
        <defs>
          <linearGradient id={`${u}l`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#8e1f24" /><stop offset=".5" stopColor="#5a0f16" /><stop offset="1" stopColor="#36070c" /></linearGradient>
          <linearGradient id={`${u}o`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0b8" /><stop offset=".45" stopColor="#e0a53a" /><stop offset="1" stopColor="#8a5212" /></linearGradient>
          <linearGradient id={`${u}j`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#cdeccb" /><stop offset="1" stopColor="#5fa27b" /></linearGradient>
        </defs>
        <path d="M32 4C32 16 26 18 26 26M64 4C64 16 70 18 70 26" stroke="#c3202b" strokeWidth="3.4" fill="none" />
        <g transform="rotate(9 58 56)"><rect x="24" y="24" width="60" height="62" rx="7" fill={`url(#${u}j)`} stroke="#2f6b4b" strokeWidth="1.5" /></g>
        <rect x="14" y="24" width="64" height="62" rx="7" fill={`url(#${u}o)`} /><rect x="17.5" y="27.5" width="57" height="55" rx="4.5" fill={`url(#${u}l)`} /><rect x="22" y="32" width="48" height="46" rx="2" fill="none" stroke="#e9b85a" strokeWidth="1.2" />
        <text x="46" y="67" textAnchor="middle" fontSize="33" fontWeight="700" fill="#ffdf94" fontFamily="'Songti SC','Noto Serif SC',serif">词</text>
      </svg>
    );
  if (id === "lectura")
    return (
      <svg className="pr36-objeto" viewBox="0 0 96 96" aria-hidden="true">
        <defs>
          <linearGradient id={`${u}p`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#d9bd84" /><stop offset=".12" stopColor="#fbeecb" /><stop offset=".88" stopColor="#f3dfae" /><stop offset="1" stopColor="#c7a566" /></linearGradient>
          <linearGradient id={`${u}m`} x1="0" y1="0" x2="0" y2="1"><stop stopColor="#8a4a17" /><stop offset=".3" stopColor="#f0b65c" /><stop offset=".6" stopColor="#b56a20" /><stop offset="1" stopColor="#5c2d0b" /></linearGradient>
          <radialGradient id={`${u}n`} cx=".35" cy=".3"><stop stopColor="#fff" /><stop offset="1" stopColor="#cdb894" /></radialGradient>
        </defs>
        <path d="M17 18H79V78H17Z" fill={`url(#${u}p)`} />
        {[32, 40, 48, 56, 64].map((y, i) => <path key={y} d={`M26 ${y}H${i === 4 ? 52 : 70 - (i % 2) * 5}`} stroke="#6b3f1f" strokeWidth="2.6" strokeLinecap="round" opacity=".78" />)}
        <rect x="60" y="58" width="12" height="12" rx="2" fill="#c3202b" />
        {[12, 73].map((y) => <g key={y}><rect x="10" y={y} width="76" height="12" rx="4" fill={`url(#${u}m)`} /><circle cx="9" cy={y + 6} r="6" fill={`url(#${u}n)`} /><circle cx="87" cy={y + 6} r="6" fill={`url(#${u}n)`} /></g>)}
      </svg>
    );
  return (
    <svg className="pr36-objeto" viewBox="0 0 96 96" aria-hidden="true">
      <defs>
        <linearGradient id={`${u}b`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#5a2a0c" /><stop offset=".35" stopColor="#e2a659" /><stop offset=".7" stopColor="#9a5a20" /><stop offset="1" stopColor="#4a210a" /></linearGradient>
        <linearGradient id={`${u}c`} x1="0" y1="0" x2="1" y2="0"><stop stopColor="#1c1210" /><stop offset=".4" stopColor="#6a5348" /><stop offset="1" stopColor="#0d0807" /></linearGradient>
        <radialGradient id={`${u}t`} cx=".4" cy=".3"><stop stopColor="#5d6673" /><stop offset=".6" stopColor="#2a3039" /><stop offset="1" stopColor="#12151a" /></radialGradient>
      </defs>
      <ellipse cx="38" cy="78" rx="33" ry="13" fill={`url(#${u}t)`} /><ellipse cx="38" cy="75" rx="26" ry="8.5" fill="#0b0d11" /><path d="M20 73Q36 67 54 72" stroke="#8a97a8" strokeWidth="1.6" fill="none" opacity=".7" />
      <g transform="rotate(38 52 50)">
        <rect x="47.5" y="2" width="9" height="50" rx="3.6" fill={`url(#${u}b)`} /><rect x="47" y="45" width="10" height="8" rx="2" fill="#d9a03a" /><path d="M46.500 53H57.500C60 64 55 74 52 82C49 74 44 64 46.500 53Z" fill={`url(#${u}c)`} />
        <path d="M52 2V-5" stroke="#c3202b" strokeWidth="2.6" /><circle cx="52" cy="3" r="3.6" fill="#c3202b" />
      </g>
    </svg>
  );
}
