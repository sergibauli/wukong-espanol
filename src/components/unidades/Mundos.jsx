import * as React from "react";

// Los cuatro mundos del escenario, en tres planos que se mueven a distinta velocidad con el carrusel:
// fondo (cielo y lejanía), medio y cerca (enmarca los bordes). El centro queda limpio: es el sitio de la medalla.
const azar = (n) => {
  const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};
const serie = (n, f) => Array.from({ length: n }, (_, i) => f(i, (k) => azar(i * 7.3 + k * 13.7)));
const f1 = (n) => Math.round(n * 10) / 10;
const Plano = ({ children }) => (
  <svg viewBox="0 0 700 480" preserveAspectRatio="xMidYMax slice">
    {children}
  </svg>
);
const Deg = ({ id, p, h }) => (
  <linearGradient id={id} x1="0" y1="0" x2={h ? 1 : 0} y2={h ? 0 : 1}>
    {p.map(([o, c, a]) => (
      <stop key={o} offset={o} stopColor={c} stopOpacity={a ?? 1} />
    ))}
  </linearGradient>
);
const Sol = ({ id, c }) => (
  <radialGradient id={id}>
    <stop offset="0" stopColor={c} stopOpacity=".95" />
    <stop offset=".42" stopColor={c} stopOpacity=".5" />
    <stop offset="1" stopColor={c} stopOpacity="0" />
  </radialGradient>
);

/* ---------- A1 · bosque de bambú al amanecer ---------- */
const hoja = (x, y, a, l) => {
  const c = Math.cos(a), s = Math.sin(a), w = l * 0.13;
  const P = (u, v) => `${f1(x + u * c - v * s)} ${f1(y + u * s + v * c)}`;
  return `M${P(0, 0)}Q${P(l * 0.35, -w)} ${P(l, 0)}Q${P(l * 0.35, w)} ${P(0, 0)}Z`;
};
function Cana({ x, w, inc, relleno, nudo, hojas, k, denso }) {
  const alto = 520, paso = w * 5.2 + 22;
  const ramas = [];
  for (let y = 30 + azar(k) * paso, i = 0; y < 400; y += paso, i++) {
    if (azar(k + i * 3) > denso) continue;
    const lado = azar(k * 2 + i) > 0.5 ? 1 : -1;
    for (let j = 0; j < 5; j++) ramas.push(hoja(x + (lado * w) / 2 + lado * j * w * 0.7, y + j * w * 0.25, (lado > 0 ? 0 : Math.PI) + lado * (0.15 + j * 0.24 + azar(i + j + k) * 0.35), w * (3.2 + azar(j + k) * 2.2)));
  }
  return (
    <g transform={`rotate(${inc} ${x} 480)`}>
      <rect x={x - w / 2} y="-30" width={w} height={alto} fill={`url(#${relleno})`} />
      {serie(Math.ceil(alto / paso), (i) => {
        const y = -20 + i * paso + azar(k) * paso;
        return <path key={i} d={`M${f1(x - w * 0.56)} ${f1(y)}H${f1(x + w * 0.56)}`} stroke={nudo} strokeWidth={Math.max(1.4, w * 0.16)} strokeLinecap="round" />;
      })}
      <path d={ramas.join("")} fill={hojas} />
    </g>
  );
}
const A1 = [
  <Plano key="f">
    <defs>
      <Deg id="mA1c" p={[[0, "#9fd6b0"], [0.4, "#e9f3c3"], [0.7, "#ffe9b0"], [1, "#7dbb86"]]} />
      <Sol id="mA1s" c="#fffbe0" />
      <Deg id="mA1n" p={[[0, "#f4f8d6", 0], [0.6, "#f4f8d6", 0.75], [1, "#f4f8d6", 0]]} />
      <Deg id="mA1l" h p={[[0, "#8cc79a"], [0.5, "#b9e0b6"], [1, "#7ab88b"]]} />
      <Deg id="mA1m" h p={[[0, "#4f9e67"], [0.45, "#8fd092"], [1, "#3a8453"]]} />
    </defs>
    <rect width="700" height="480" fill="url(#mA1c)" />
    <circle cx="350" cy="190" r="300" fill="url(#mA1s)" />
    {serie(17, (i, r) => <Cana key={i} x={12 + i * 42 + r(1) * 22} w={5 + r(2) * 4} inc={(r(3) - 0.5) * 5} relleno="mA1l" nudo="#6fae80" hojas="#9ed0a0" k={i + 3} denso={0.45} />)}
    <rect y="170" width="700" height="250" fill="url(#mA1n)" />
    {serie(8, (i, r) => {
      const x = i < 4 ? 20 + i * 48 + r(1) * 18 : 500 + (i - 4) * 48 + r(1) * 18;
      return <Cana key={i} x={x} w={11 + r(2) * 5} inc={(r(3) - 0.5) * 4} relleno="mA1m" nudo="#2f7847" hojas="#4fa368" k={i + 31} denso={0.6} />;
    })}
    <path d="M250 480L318 150L330 150L300 480ZM370 480L372 120L388 120L430 480ZM120 480L290 130L298 134L190 480Z" fill="#fffbe0" opacity=".2" />
  </Plano>,
  <Plano key="m">
    <defs>
      <Deg id="mA1g" p={[[0, "#3f8f57"], [1, "#123d24"]]} />
    </defs>
    <path d="M0 402Q170 362 350 384T700 372V480H0Z" fill="#5fae78" opacity=".75" />
    <path d="M0 428Q190 398 360 414T700 402V480H0Z" fill="url(#mA1g)" />
    <path d={serie(90, (i, r) => hoja(i * 7.9, 432 - Math.abs(i - 45) * 0.35 + r(1) * 14, -Math.PI / 2 + (r(2) - 0.5) * 1.5, 16 + r(3) * 22)).join("")} fill="#2c7a47" />
  </Plano>,
  <Plano key="c">
    <defs>
      <Deg id="mA1p" h p={[[0, "#0d3a20"], [0.35, "#4aa362"], [0.5, "#9be08f"], [0.7, "#2c7c46"], [1, "#0a2c18"]]} />
    </defs>
    <Cana x={36} w={27} inc={2} relleno="mA1p" nudo="#0d3a20" hojas="#1a5f36" k={71} denso={0.8} />
    <Cana x={96} w={17} inc={-2.5} relleno="mA1p" nudo="#0d3a20" hojas="#247344" k={77} denso={0.7} />
    <Cana x={664} w={29} inc={-2} relleno="mA1p" nudo="#0d3a20" hojas="#1a5f36" k={83} denso={0.8} />
    <Cana x={606} w={16} inc={3} relleno="mA1p" nudo="#0d3a20" hojas="#247344" k={91} denso={0.7} />
  </Plano>,
];

/* ---------- A2 · fiesta de los faroles junto al río ---------- */
const Farol = ({ x, y, r, o = 1 }) => (
  <g opacity={o}>
    <circle cx={x} cy={y} r={r * 2.5} fill="url(#mA2h)" />
    <path d={`M${x} ${y - r * 1.7}V${y - r * 0.9}M${x} ${y + r * 0.9}V${y + r * 1.9}`} stroke="#f6c65a" strokeWidth={Math.max(1, r * 0.09)} />
    <ellipse cx={x} cy={y} rx={r * 1.12} ry={r * 0.92} fill="url(#mA2f)" />
    <path d={[0.38, 0.76].map((k) => `M${x} ${y - r * 0.92}Q${x - r * 1.5 * k} ${y} ${x} ${y + r * 0.92}M${x} ${y - r * 0.92}Q${x + r * 1.5 * k} ${y} ${x} ${y + r * 0.92}`).join("")} fill="none" stroke="#a01a08" strokeOpacity=".55" strokeWidth={Math.max(0.6, r * 0.05)} />
    <path d={`M${x - r * 0.5} ${y - r * 0.86}h${r}M${x - r * 0.5} ${y + r * 0.86}h${r}`} stroke="#f9d36b" strokeWidth={r * 0.17} strokeLinecap="round" />
    <path d={`M${x - r * 0.16} ${y + r * 1.2}v${r * 1.15}M${x} ${y + r * 1.2}v${r * 1.35}M${x + r * 0.16} ${y + r * 1.2}v${r * 1.15}`} stroke="#e8391d" strokeWidth={r * 0.1} />
  </g>
);
const tejado = (x, y, w, h) => `M${x - w * 0.62} ${y - h * 0.18}Q${x - w * 0.42} ${y - h * 0.05} ${x - w * 0.24} ${y - h}H${x + w * 0.24}Q${x + w * 0.42} ${y - h * 0.05} ${x + w * 0.62} ${y - h * 0.18}Q${x + w * 0.52} ${y + h * 0.12} ${x + w * 0.45} ${y + h * 0.1}H${x - w * 0.45}Q${x - w * 0.52} ${y + h * 0.12} ${x - w * 0.62} ${y - h * 0.18}Z`;
const Casa = ({ x, y, w, pisos, c, luz }) => (
  <g>
    {serie(pisos, (i) => {
      const a = w * (1 - i * 0.17), yy = y - i * w * 0.42;
      return (
        <g key={i}>
          <rect x={x - a * 0.4} y={yy - w * 0.26} width={a * 0.8} height={w * 0.3} fill={c} />
          {luz && serie(5, (j) => <rect key={j} x={x - a * 0.34 + j * a * 0.145} y={yy - w * 0.2} width={a * 0.1} height={w * 0.17} fill={luz} />)}
          <path d={tejado(x, yy - w * 0.25, a, w * 0.17)} fill={c} stroke={luz} strokeOpacity=".5" strokeWidth="1" />
        </g>
      );
    })}
  </g>
);
const A2 = [
  <Plano key="f">
    <defs>
      <Deg id="mA2c" p={[[0, "#1c1043"], [0.35, "#5a1b58"], [0.62, "#c2452f"], [0.78, "#ffab4f"], [1, "#6d1f2c"]]} />
      <Sol id="mA2h" c="#ffb14a" />
      <radialGradient id="mA2f" cx=".5" cy=".5">
        <stop offset="0" stopColor="#fff2b0" />
        <stop offset=".45" stopColor="#ff9a35" />
        <stop offset="1" stopColor="#cf2410" />
      </radialGradient>
    </defs>
    <rect width="700" height="480" fill="url(#mA2c)" />
    {serie(46, (i, r) => <circle key={i} cx={r(1) * 700} cy={r(2) * 170} r={0.6 + r(3) * 1.1} fill="#ffe9c4" opacity={0.35 + r(4) * 0.6} />)}
    {serie(17, (i, r) => <Farol key={i} x={24 + i * 41 + r(1) * 18} y={62 + r(2) * 190} r={4 + r(3) * 4} o={0.85} />)}
    <g opacity=".8">
      <Casa x={92} y={372} w={92} pisos={5} c="#4b1739" luz="#ffc163" />
      <Casa x={604} y={372} w={104} pisos={4} c="#4b1739" luz="#ffc163" />
    </g>
  </Plano>,
  <Plano key="m">
    <defs>
      <Deg id="mA2r" p={[[0, "#8a2a2c"], [0.4, "#4a1238"], [1, "#1b0826"]]} />
    </defs>
    {[[10, 100, 2], [188, 112, 2], [318, 88, 1], [430, 96, 1], [540, 116, 2], [686, 104, 2]].map(([x, w, p]) => <Casa key={x} x={x} y={392} w={w} pisos={p} c="#2c0b22" luz="#ff9f3f" />)}
    <rect y="392" width="700" height="88" fill="url(#mA2r)" />
    {serie(48, (i, r) => <path key={i} d={`M${f1(r(1) * 700)} ${f1(398 + r(2) * 76)}h${f1(12 + r(3) * 38)}`} stroke={r(4) > 0.4 ? "#ffb352" : "#ff7a3a"} strokeOpacity={0.3 + r(5) * 0.5} strokeWidth={1 + r(6) * 1.6} strokeLinecap="round" />)}
  </Plano>,
  <Plano key="c">
    <path d="M-20 34Q170 150 350 60T720 40" fill="none" stroke="#3a0c14" strokeWidth="3" />
    <Farol x={52} y={118} r={33} />
    <Farol x={142} y={132} r={22} />
    <Farol x={566} y={106} r={23} />
    <Farol x={650} y={112} r={35} />
  </Plano>,
];

/* ---------- B1 · montañas de tinta ---------- */
// picos kársticos: columnas de roca con la cumbre redondeada y las laderas verticales
const picos = (n, base, alto, ancho, s) => {
  let d = `M-20 480V${base}`;
  serie(n, (i) => {
    const x = -20 + (i * 740) / n, w = 740 / n, centro = Math.abs(x + w / 2 - 350) / 350, h = alto * (0.35 + 0.65 * centro) * (0.65 + 0.5 * azar(i + s));
    d += `C${f1(x + w * ancho)} ${f1(base - h * 0.2)} ${f1(x + w * 0.2)} ${f1(base - h * 0.92)} ${f1(x + w * (0.4 + azar(i + s * 2) * 0.12))} ${f1(base - h)}S${f1(x + w * 0.72)} ${f1(base - h * 0.5)} ${f1(x + w)} ${f1(base - 10 * azar(i))}`;
  });
  return `${d}V480Z`;
};
const Pino = ({ x, y, e, s }) => (
  <g transform={`translate(${x} ${y}) scale(${s * e} ${e})`}>
    <path d="M-60 190C-46 120-20 110-10 70S20 20 78 2" fill="none" stroke="#0a1626" strokeWidth="13" strokeLinecap="round" />
    <path d="M-22 96C10 84 40 88 74 74M-6 60C-30 40-44 34-70 34" fill="none" stroke="#0a1626" strokeWidth="6" strokeLinecap="round" />
    {[[80, 0, 62], [30, 14, 50], [84, 70, 54], [44, 82, 40], [-66, 30, 52], [-24, 40, 36], [118, 14, 36]].map(([a, b, w], i) => (
      <g key={i}>
        <path d={`M${a - w} ${b + 8}Q${a - w * 0.5} ${b - 20} ${a} ${b - 18}T${a + w} ${b + 8}Q${a} ${b + 14} ${a - w} ${b + 8}Z`} fill="#12304a" />
        <path d={serie(16, (j) => `M${f1(a - w * 0.86 + (j * w * 1.72) / 15)} ${b + 4}l${f1((j - 7.5) * 0.9)} ${f1(-17 + Math.abs(j - 7.5) * 1.2)}`).join("")} stroke="#3d6a86" strokeWidth="1.4" />
      </g>
    ))}
  </g>
);
const B1 = [
  <Plano key="f">
    <defs>
      <Deg id="mB1c" p={[[0, "#20406f"], [0.45, "#7fa3cf"], [0.75, "#e6eef5"], [1, "#b4c9de"]]} />
      <Sol id="mB1s" c="#fffdf0" />
      <Deg id="mB1a" p={[[0, "#3f6699"], [0.7, "#a9c1dc"], [1, "#dfe9f2"]]} />
      <Deg id="mB1b" p={[[0, "#1d3f72"], [0.65, "#7598c2"], [1, "#d5e2ee"]]} />
    </defs>
    <rect width="700" height="480" fill="url(#mB1c)" />
    <circle cx="350" cy="175" r="270" fill="url(#mB1s)" />
    <circle cx="350" cy="175" r="128" fill="#fffef4" opacity=".55" />
    <path d={picos(11, 380, 330, 0.1, 4)} fill="url(#mB1a)" />
    <path d={picos(8, 420, 350, 0.08, 9)} fill="url(#mB1b)" />
    <path d={serie(44, (i, r) => { const x = i % 2 ? r(1) * 190 : 510 + r(1) * 190, y = 190 + r(2) * 170; return `M${f1(x)} ${f1(y)}q${f1(3 - r(3) * 6)} ${f1(14 + r(4) * 16)} ${f1(5 - r(5) * 9)} ${f1(28 + r(6) * 26)}`; }).join("")} fill="none" stroke="#24446f" strokeOpacity=".32" strokeWidth="1.6" />
  </Plano>,
  <Plano key="m">
    <defs>
      <Deg id="mB1d" p={[[0, "#1a375f"], [0.6, "#5f82ab"], [1, "#c3d4e5", 0.2]]} />
      <Deg id="mB1n" p={[[0, "#f3f8fb", 0], [0.5, "#f3f8fb", 0.9], [1, "#f3f8fb", 0.1]]} />
    </defs>
    <path d="M-20 480V300C10 290 20 196 58 176S96 250 112 262 146 330 190 372 250 420 260 480ZM720 480V250C690 240 684 150 650 138S606 220 596 262 560 330 520 372 460 430 450 480Z" fill="url(#mB1d)" />
    <g transform="translate(622 118)" fill="#13294a">
      <path d={tejado(28, 8, 46, 13)} />
      <path d="M12 10h3v18h-3zM26 10h3v18h-3zM41 10h3v18h-3zM8 27h40v4H8z" />
    </g>
    <path d="M0 330Q90 300 180 332T360 340 540 326 700 332V430H0Z" fill="url(#mB1n)" />
    {[[214, 92, 1], [250, 70, 0.8], [470, 84, -0.9]].map(([x, y, s], i) => (
      <path key={i} transform={`translate(${x} ${y}) scale(${s} ${Math.abs(s)})`} d="M0 0C-8-14-24-18-34-14C-22-10-14-2-8 4L-26 12L-6 9C2 12 10 8 16 2L30 0L15-3C12-14 22-26 32-28C16-30 4-18 0 0Z" fill="#fff" stroke="#1b2f4d" strokeWidth="1.4" />
    ))}
  </Plano>,
  <Plano key="c">
    <path d="M0 480V398Q60 372 130 408T300 452 450 448 580 402 700 386V480Z" fill="#0f2138" />
    <Pino x={52} y={176} e={1.02} s={1} />
    <Pino x={650} y={214} e={0.86} s={-1} />
  </Plano>,
];

/* ---------- B2 · la Ciudad Prohibida al anochecer ---------- */
const nube = (x, y, e) => `M${x} ${y}c${-6 * e} ${-16 * e} ${14 * e} ${-26 * e} ${26 * e} ${-14 * e}c${6 * e} ${-20 * e} ${40 * e} ${-20 * e} ${42 * e} ${2 * e}c${16 * e} ${-8 * e} ${32 * e} ${4 * e} ${24 * e} ${16 * e}q${-46 * e} ${7 * e} ${-92 * e} ${-4 * e}z`;
const Palacio = () => {
  const alero = (y, w, h) => (
    <g>
      <path d={`M${350 - w} ${y - 9}Q${350 - w * 0.86} ${y - 6} ${350 - w * 0.66} ${y - h}H${350 + w * 0.66}Q${350 + w * 0.86} ${y - 6} ${350 + w} ${y - 9}Q${350 + w * 0.94} ${y + 7} ${350 + w * 0.88} ${y + 6}H${350 - w * 0.88}Q${350 - w * 0.94} ${y + 7} ${350 - w} ${y - 9}Z`} fill="url(#mB2t)" />
      <path d={serie(48, (i) => { const u = (i - 23.5) / 23.5; return `M${f1(350 + u * w * 0.64)} ${f1(y - h + 2)}L${f1(350 + u * w * 0.88)} ${y + 4}`; }).join("")} stroke="#7a3c06" strokeOpacity=".55" strokeWidth="1.3" />
      <path d={`M${350 - w * 0.66} ${y - h}H${350 + w * 0.66}`} stroke="#ffe79a" strokeWidth="5" strokeLinecap="round" />
      <rect x={350 - w * 0.84} y={y + 6} width={w * 1.68} height="9" fill="#1f6d78" />
      <path d={`M${350 - w * 0.84} ${y + 10}H${350 + w * 0.84}`} stroke="#ffd36b" strokeDasharray="5 6" strokeWidth="2.5" />
    </g>
  );
  return (
    <g>
      <rect x="120" y="292" width="460" height="82" fill="#7c1326" />
      {serie(12, (i) => <rect key={i} x={124 + i * 40.4} y="292" width="9" height="82" fill="url(#mB2o)" />)}
      {serie(11, (i) => <rect key={i} x={138 + i * 40.4} y="312" width="22" height="60" fill="#ffb84d" opacity=".8" />)}
      <path d={serie(11, (i) => serie(4, (j) => `M${f1(138 + i * 40.4 + j * 7.3)} 312v60`).join("") + `M${f1(138 + i * 40.4)} 330h22M${f1(138 + i * 40.4)} 350h22`).join("")} stroke="#5a0d1a" strokeWidth="1.6" />
      {alero(278, 280, 46)}
      <rect x="178" y="212" width="344" height="22" fill="#7c1326" />
      {alero(204, 226, 62)}
      <path d="M190 146c-10-14 2-26 12-22c-4 8 4 10 6 18zM510 146c10-14-2-26-12-22c4 8-4 10-6 18z" fill="#ffd36b" />
    </g>
  );
};
const B2 = [
  <Plano key="f">
    <defs>
      <Deg id="mB2c" p={[[0, "#1a0b47"], [0.4, "#5b2a97"], [0.66, "#c26a8e"], [0.82, "#ffc27a"], [1, "#4a1846"]]} />
      <Sol id="mB2s" c="#ffe6b0" />
      <Deg id="mB2t" p={[[0, "#ffd968"], [0.6, "#e09a22"], [1, "#9a5410"]]} />
      <Deg id="mB2o" h p={[[0, "#5d0b18"], [0.4, "#e0384a"], [1, "#5d0b18"]]} />
      <Deg id="mB2m" p={[[0, "#fff6e8"], [1, "#a58fb4"]]} />
    </defs>
    <rect width="700" height="480" fill="url(#mB2c)" />
    <circle cx="350" cy="190" r="310" fill="url(#mB2s)" opacity=".85" />
    {serie(40, (i, r) => <circle key={i} cx={r(1) * 700} cy={r(2) * 130} r={0.6 + r(3)} fill="#fff" opacity={0.3 + r(4) * 0.6} />)}
    <path d={[nube(40, 128, 1.1), nube(520, 104, 1.3), nube(150, 74, 0.8), nube(604, 176, 0.9)].join("")} fill="#ffd9a0" fillOpacity=".5" stroke="#ffeec4" strokeWidth="1.4" />
    <g opacity=".95" transform="translate(-70 -46) scale(1.2)">
      <Palacio />
    </g>
  </Plano>,
  <Plano key="m">
    {[0, 1, 2].map((i) => (
      <g key={i}>
        <rect x={-10 - i * 10} y={394 + i * 28} width={720 + i * 20} height="30" fill="url(#mB2m)" opacity={0.85 - i * 0.06} />
        {serie(26, (j) => <path key={j} d={`M${j * 28 + 4} ${394 + i * 28}v-13a4 4 0 0 1 8 0v13zM${j * 28 + 12} ${385 + i * 28}h20v3h-20z`} fill="#fff3e2" stroke="#8d759f" strokeWidth=".8" />)}
      </g>
    ))}
    <path d="M286 480L306 390H394L414 480Z" fill="#c9b2c6" />
    <path d={serie(9, (i) => `M${f1(304 - i * 2.3)} ${398 + i * 9}H${f1(396 + i * 2.3)}`).join("")} stroke="#6f557f" strokeWidth="2" />
  </Plano>,
  <Plano key="c">
    <defs>
      <Deg id="mB2p" h p={[[0, "#3d0410"], [0.35, "#c91f38"], [0.5, "#ff6d6a"], [0.7, "#a1142b"], [1, "#3d0410"]]} />
    </defs>
    {[[16, 1], [684, -1]].map(([x, s]) => (
      <g key={x}>
        <rect x={x - 32} y="-10" width="64" height="500" fill="url(#mB2p)" />
        <path d={serie(60, (i) => `${i ? "L" : "M"}${f1(x + s * 26 * Math.sin(i * 0.42))} ${f1(120 + i * 6)}`).join("")} fill="none" stroke="#7a4708" strokeWidth="15" strokeLinecap="round" />
        <path d={serie(60, (i) => `${i ? "L" : "M"}${f1(x + s * 26 * Math.sin(i * 0.42))} ${f1(119 + i * 6)}`).join("")} fill="none" stroke="#f6c550" strokeWidth="11" strokeLinecap="round" />
        <path d={serie(60, (i) => `M${f1(x + s * 26 * Math.sin(i * 0.42) - 5)} ${f1(119 + i * 6)}q5 5 10 0`).join("")} fill="none" stroke="#a7650f" strokeWidth="1.5" />
        <path d={`${nube(x - 38, 440, 0.8)}${nube(x - 30, 250, 0.6)}`} fill="#ffd977" stroke="#8a4f0c" strokeWidth="1.5" />
        <rect x={x - 40} y="66" width="80" height="24" fill="#1f6d78" stroke="#ffd36b" strokeWidth="3" />
        <path d={`M${x - 36} 78q9-10 18 0t18 0 18 0 18 0`} fill="none" stroke="#ffd36b" strokeWidth="2.4" />
      </g>
    ))}
  </Plano>,
];

export const MUNDOS = { A1, A2, B1, B2 };
