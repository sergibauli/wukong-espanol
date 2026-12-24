// Las cuatro pinturas del biombo de Práctica (ordenador y tableta): los mismos mundos de EscenasNivel, compuestos en
// vertical y en tres planos (.p1 fondo, .p2 medio, .p3 cerca) que se desplazan distinto con el puntero.
// Lienzo de 300×320 con margen de sobra a los lados para el desplazamiento.
import * as React from "react";

const VISTA = "0 0 300 320";

function Lienzo({ id, cielo, children }) {
  return (
    <svg viewBox={VISTA} preserveAspectRatio="xMidYMax slice" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={`bb${id}`} x1="0" y1="0" x2="0" y2="1">
          {cielo.map(([o, c]) => (
            <stop key={o} offset={o} stopColor={c} />
          ))}
        </linearGradient>
      </defs>
      <rect x="-60" y="-40" width="420" height="400" fill={`url(#bb${id})`} />
      {children}
    </svg>
  );
}

// Nube de pan de oro, como en los biombos antiguos
const Nube = ({ x, y, k = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${k})`} opacity={o}>
    <path d="M0 14a14 14 0 0 1 14-14h70a11 11 0 0 1 4 21h40a10 10 0 0 1 0 20H40a10 10 0 0 1-6-13H14A14 14 0 0 1 0 14z" fill="#e9b949" />
    <path d="M10 14a6 6 0 0 1 6-7h66M52 34h72" fill="none" stroke="#fbe3a0" strokeWidth="2" strokeLinecap="round" />
  </g>
);

function Bambu({ x, w, alto, c1, c2, inclina = 0, hojas = [] }) {
  const nudos = Math.ceil(alto / 52);
  return (
    <g transform={`rotate(${inclina} ${x} 330)`}>
      <rect x={x} y={330 - alto} width={w} height={alto} fill={c1} />
      <rect x={x + w * 0.62} y={330 - alto} width={w * 0.38} height={alto} fill={c2} />
      {Array.from({ length: nudos }, (_, i) => (
        <rect key={i} x={x - 1} y={330 - alto + 26 + i * 52} width={w + 2} height={3} rx="1.5" fill={c2} />
      ))}
      {hojas.map(([y, lado, g], i) => (
        <g key={i} transform={`translate(${x + (lado > 0 ? w : 0)} ${y}) scale(${lado * g} ${g})`} fill={i % 2 ? c1 : c2}>
          <path d="M0 0c14-12 32-13 46-4C32 2 14 4 0 0z" />
          <path d="M0 0c8-16 22-26 38-27C31-13 16-3 0 0z" />
          <path d="M0 0c16 1 29 9 35 22C20 21 7 12 0 0z" />
        </g>
      ))}
    </g>
  );
}

function PinturaA1() {
  return (
    <Lienzo id="A1" cielo={[[0, "#f7dfa6"], [0.55, "#fbeccb"], [1, "#d9e8bd"]]}>
      <g className="p1">
        <circle cx="106" cy="122" r="40" fill="#d8402f" />
        <path d="M-60 220c50-46 92-58 140-34 46-52 110-54 168-6 40-18 78-10 112 14v170H-60z" fill="#a9c98d" />
      </g>
      <g className="p2">
        <Nube x={-26} y={118} k={1.05} />
        <path d="M-60 262c60-32 120-40 180-14 70-34 140-26 240 8v120H-60z" fill="#6ba36a" />
        <Bambu x={196} w={11} alto={300} c1="#5c9f62" c2="#3f8050" inclina={2} hojas={[[96, -1, 0.9], [168, 1, 0.8]]} />
        <Bambu x={54} w={9} alto={210} c1="#5c9f62" c2="#3f8050" inclina={-3} hojas={[[178, 1, 0.7]]} />
      </g>
      <g className="p3">
        <Bambu x={236} w={17} alto={380} c1="#2f7a4b" c2="#1b5a36" hojas={[[70, -1, 1.25], [150, -1, 1.05], [214, 1, 1]]} />
        <Bambu x={10} w={15} alto={360} c1="#2f7a4b" c2="#1b5a36" inclina={-2} hojas={[[54, 1, 1.15], [236, 1, 1]]} />
        <path d="M-60 308c90-22 210-26 420-6v60H-60z" fill="#1f5f3a" />
        <Nube x={92} y={258} k={0.95} />
      </g>
    </Lienzo>
  );
}

function Farol({ x, y, k = 1, c = "#e4402b" }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <circle r="34" fill="#ffb347" opacity=".2" />
      <path d="M0-26v-12" stroke="#e9b949" strokeWidth="1.6" />
      <ellipse rx="19" ry="20" fill={c} />
      <ellipse rx="10" ry="20" fill="none" stroke="#ffd27a" strokeWidth="1.3" opacity=".8" />
      <path d="M0-20v40" stroke="#ffd27a" strokeWidth="1.3" opacity=".8" />
      <ellipse rx="9" ry="12" fill="#ffe08a" opacity=".55" />
      <rect x="-9" y="-24" width="18" height="5" rx="1.5" fill="#e9b949" />
      <rect x="-9" y="19" width="18" height="5" rx="1.5" fill="#e9b949" />
      <path d="M-4 24v13M0 24v17M4 24v13" stroke="#e9b949" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function PinturaA2() {
  return (
    <Lienzo id="A2" cielo={[[0, "#2a0d33"], [0.5, "#6d1a3c"], [0.78, "#c24a2c"], [1, "#e98a3a"]]}>
      <g className="p1">
        <circle cx="190" cy="106" r="30" fill="#fbe7b2" />
        {[[40, 40], [90, 24], [128, 60], [262, 30], [22, 104], [246, 122], [154, 20]].map(([x, y]) => (
          <circle key={`${x}`} cx={x} cy={y} r="1.6" fill="#ffe9b8" />
        ))}
        <Farol x={118} y={146} k={0.42} />
        <Farol x={226} y={158} k={0.36} />
        <Farol x={66} y={164} k={0.34} />
        <Farol x={160} y={176} k={0.3} />
      </g>
      <g className="p2">
        <path d="M-60 252h64l14-20h70l14 20h40l16-26h86l16 26h100v120H-60z" fill="#3b0f2c" />
        <path d="M6 236q46-8 92 0M146 230q58-10 116 0" fill="none" stroke="#e9b949" strokeWidth="3" strokeLinecap="round" />
        {[26, 46, 66, 168, 190, 212, 234].map((x) => (
          <rect key={x} x={x} y={x < 100 ? 248 : 246} width="9" height="13" fill="#ffb347" />
        ))}
        <Nube x={176} y={198} k={0.8} />
      </g>
      <g className="p3">
        <path d="M-60 292q210-22 420 0v80H-60z" fill="#240a20" />
        <path d="M40 300q110-62 220 0" fill="none" stroke="#7c1a24" strokeWidth="11" />
        <path d="M40 290q110-62 220 0" fill="none" stroke="#e9b949" strokeWidth="2.4" />
        {[78, 114, 150, 186, 222].map((x) => (
          <path key={x} d={`M${x} ${300 - 31 * (1 - ((x - 150) / 110) ** 2)}v-16`} stroke="#c2352a" strokeWidth="4" />
        ))}
        <Farol x={54} y={122} k={1.2} />
        <Farol x={256} y={212} k={0.9} c="#d9341f" />
      </g>
    </Lienzo>
  );
}

function PinturaB1() {
  return (
    <Lienzo id="B1" cielo={[[0, "#c7d3d6"], [0.6, "#eee6cf"], [1, "#d7dfda"]]}>
      <defs>
        <linearGradient id="bbNiebla" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#eee6cf" stopOpacity="0" />
          <stop offset="1" stopColor="#eee6cf" />
        </linearGradient>
      </defs>
      <g className="p1">
        <circle cx="190" cy="98" r="23" fill="#d8402f" />
        <path d="M-60 250 L-10 170 10 178 44 108 60 120 78 96 104 150 128 140 168 206 200 170 226 188 262 128 280 140 360 240v90H-60z" fill="#9db3bd" />
        <rect x="-60" y="150" width="420" height="96" fill="url(#bbNiebla)" />
        <path d="M112 92q8-8 14 0q7-8 14 0M136 112q6-6 11 0q6-6 11 0" fill="none" stroke="#2c4252" strokeWidth="2" strokeLinecap="round" />
      </g>
      <g className="p2">
        <path d="M-60 290 L-24 210 -8 216 22 142 34 152 50 128 62 156 74 150 104 222 130 236 160 290z" fill="#4f7183" />
        <path d="M50 128 62 156 74 150 104 222 84 214 66 180 56 184z" fill="#2f4f63" />
        <path d="M150 300 L186 214 200 222 232 158 246 170 258 160 300 236 360 280v60H150z" fill="#4f7183" />
        <path d="M246 170 258 160 300 236 276 226z" fill="#2f4f63" />
        <rect x="-60" y="214" width="420" height="80" fill="url(#bbNiebla)" />
        <Nube x={84} y={196} k={0.85} />
      </g>
      <g className="p3">
        <path d="M-60 286h420v80H-60z" fill="#b8c8c8" />
        <path d="M80 300h70M170 308h90M20 312h60" stroke="#7d979c" strokeWidth="2" strokeLinecap="round" />
        <path d="M150 288q28 10 56 0l-7 11h-42z" fill="#2b1a14" />
        <path d="M168 288v-13q10-9 20 0v13z" fill="#8a5a2a" />
        <path d="M-60 330 L-60 236 -20 240 10 262 34 266 64 296 70 330z" fill="#1d3442" />
        <g stroke="#1b2a2c" strokeWidth="5" fill="none" strokeLinecap="round">
          <path d="M20 266c4-26-8-40 6-66s2-34 14-48" />
          <path d="M26 212c12-2 20-8 30-8M24 190c-10-4-16-10-26-10" strokeWidth="3.4" />
        </g>
        <g fill="#24503f">
          <ellipse cx="46" cy="146" rx="32" ry="11" />
          <ellipse cx="66" cy="200" rx="25" ry="9" />
          <ellipse cx="-2" cy="176" rx="25" ry="9" />
          <ellipse cx="28" cy="164" rx="22" ry="8" fill="#35694f" />
        </g>
      </g>
    </Lienzo>
  );
}

// Tejado imperial con aleros curvados
const Techo = ({ x, y, w, h, c = "#e0a52f" }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w / 2} ${h} Q${-w * 0.36} ${h * 0.82} ${-w * 0.27} 0 H${w * 0.27} Q${w * 0.36} ${h * 0.82} ${w / 2} ${h} Q${w / 2 + 4} ${h - 7} ${w / 2 + 9} ${h - 9} Q${w / 2 + 3} ${h + 7} ${w / 2 - 12} ${h + 7} H${-w / 2 + 12} Q${-w / 2 - 3} ${h + 7} ${-w / 2 - 9} ${h - 9} Q${-w / 2 - 4} ${h - 7} ${-w / 2} ${h}z`} fill={c} />
    {Array.from({ length: 9 }, (_, i) => {
      const f = (i - 4) / 4;
      return <path key={i} d={`M${f * w * 0.25} 3 Q${f * w * 0.32} ${h * 0.7} ${f * w * 0.43} ${h}`} stroke="#a86c12" strokeWidth="1.6" fill="none" />;
    })}
    <rect x={-w * 0.29} y="-4" width={w * 0.58} height="6" rx="2" fill="#f6d27a" />
  </g>
);

function PinturaB2() {
  return (
    <Lienzo id="B2" cielo={[[0, "#1d1140"], [0.5, "#4a2472"], [0.82, "#b0567a"], [1, "#eaa257"]]}>
      <g className="p1">
        <circle cx="72" cy="100" r="27" fill="#fbe7b2" />
        {[[24, 30], [130, 34], [186, 22], [252, 52], [274, 104], [30, 130], [150, 74]].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="1.6" fill="#ffe9b8" />
        ))}
        <g opacity=".75">
          <Techo x={26} y={196} w={96} h={20} c="#8a5a3a" />
          <rect x="-12" y="222" width="76" height="60" fill="#5a2350" />
          <Techo x={286} y={204} w={96} h={20} c="#8a5a3a" />
          <rect x="248" y="230" width="76" height="60" fill="#5a2350" />
        </g>
        <Nube x={196} y={112} k={0.75} />
      </g>
      <g className="p2">
        <Techo x={156} y={128} w={132} h={26} />
        <rect x="108" y="160" width="96" height="20" fill="#8f1626" />
        {[114, 132, 150, 168, 186].map((x) => (
          <rect key={x} x={x} y="163" width="11" height="14" fill="#ffcf73" />
        ))}
        <Techo x={156} y={182} w={196} h={30} />
        <rect x="76" y="218" width="160" height="50" fill="#9c1a2a" />
        {[80, 106, 132, 172, 198, 224].map((x) => (
          <rect key={x} x={x} y="218" width="8" height="50" fill="#6d0f1c" />
        ))}
        <rect x="143" y="226" width="26" height="42" fill="#ffcf73" />
        <path d="M156 226v42" stroke="#9c1a2a" strokeWidth="2" />
        <Nube x={-34} y={218} k={0.95} />
      </g>
      <g className="p3">
        <path d="M50 268h212v12h16v13h18v13h64v60H-60v-60h76v-13h18v-13h16z" fill="#f0dfc0" />
        <path d="M50 280h228M34 293h262M16 306h344" stroke="#b99a6a" strokeWidth="1.6" />
        <path d="M130 268h52l22 60h-96z" fill="#c8102e" />
        <path d="M130 268l-22 60M182 268l22 60" stroke="#e9b949" strokeWidth="2.4" />
        <Nube x={196} y={272} k={1} />
      </g>
    </Lienzo>
  );
}

export const PINTURAS = { A1: PinturaA1, A2: PinturaA2, B1: PinturaB1, B2: PinturaB2 };
