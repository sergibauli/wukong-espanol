// La línea del tiempo como una regla de carpintero: punto, franja, puente, conjetura… y el salto del estilo indirecto.
import * as React from "react";
import { Dibujo, entrar, Frase, junta, Lectura, Segmento } from "../piezas.jsx";

const T = "#3b2416", V = "var(--mad-1)";
const dibuja = (x) => ({ pathLength: 1, className: "gtraza", ...x });

function Eje({ w, y, hoy }) {
  const marcas = [];
  for (let x = 14, i = 0; x < w - 12; x += 11, i++) marcas.push(`M${x} ${y}v${i % 5 ? 6 : 11}`);
  return (
    <g>
      <rect x="6" y={y} width={w - 12} height="19" rx="3" fill="url(#gmad)" stroke={T} strokeWidth="1.2" />
      <path d={marcas.join("")} stroke={T} strokeWidth="1" opacity=".55" />
      <path d={`M${hoy} ${y - 9}L${hoy - 7} ${y - 1}H${hoy + 7}Z`} fill={V} />
      <path d={`M${hoy} ${y}v19`} stroke={V} strokeWidth="2.5" />
      <g fontSize="14" fontWeight="600" fill={T} textAnchor="middle">
        <text x="8" y={y + 38} textAnchor="start">pasado · 过去</text>
        <text x={hoy} y={y + 38} fill={V} fontWeight="700">hoy · 今天</text>
        {w - hoy > 128 && <text x={w - 8} y={y + 38} textAnchor="end">futuro</text>}
      </g>
    </g>
  );
}

function Suceso({ tipo, w, y, hoy }) {
  const p = w * 0.24, q = hoy - p, top = Math.max(16, y - 74), g = { fill: "none", stroke: V, strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };
  const bola = (x, r = 10, m = {}) => <circle cx={x} cy={y - 14} r={r} fill={V} stroke="#fff3" strokeWidth="2" className="gbola" {...m} />;
  const plomada = (x) => <path d={`M${x} ${top + 6}V${y - 26}`} stroke={T} strokeWidth="1" strokeDasharray="3 3" />;
  const onda = (a, b) => { let d = `M${a} ${y - 18}`; const n = Math.max(3, Math.round((b - a) / 22)), s = (b - a) / n; for (let i = 0; i < n; i++) d += `q${s / 4} -13 ${s / 2} 0t${s / 2} 0`; return d; };
  const franja = (a, b, extra) => <g><rect x={a} y={y - 34} width={Math.max(0, b - a)} height="30" rx="6" fill={V} opacity=".16" /><path {...dibuja(g)} d={onda(a + 5, b - 5)} />{extra}</g>;
  const nube = (x, yy, t) => <g className="gbola"><path d={`M${x - 24} ${yy + 12}a12 12 0 0 1 3 -23a16 16 0 0 1 29 0a11 11 0 0 1 14 11a11 11 0 0 1 -9 12Z`} fill="rgba(251,241,220,.95)" stroke={V} strokeWidth="2.2" strokeDasharray="5 4" /><text x={x} y={yy + 7} fontSize="20" fontWeight="700" fill={V} textAnchor="middle">{t}</text></g>;
  switch (tipo) {
    case "punto": return <g>{plomada(p)}{bola(p)}<path {...dibuja({ ...g, strokeWidth: 2 })} d={`M${p - 24} ${top + 2}h48`} /><path d={`M${p - 24} ${y - 14}h-14 M${p + 24} ${y - 14}h14`} stroke={T} strokeWidth="1.4" /></g>;
    case "franja": return franja(w * 0.06, w * 0.5);
    case "puente": return <g>{bola(p, 8)}<path {...dibuja({ ...g, strokeWidth: 6 })} d={`M${p} ${y - 20}Q${(p + hoy) / 2} ${top - (y - top) * 0.5} ${hoy} ${y - 12}`} /><path d={[0.25, 0.4, 0.55, 0.7, 0.85].map((t) => { const x = p + q * t, k = (1 - t) ** 2 * (y - 20) + 2 * (1 - t) * t * (top - (y - top) * 0.5) + t * t * (y - 12); return `M${x} ${k}V${y}`; }).join("")} stroke={V} strokeWidth="1.6" opacity=".6" /></g>;
    case "duracion": return franja(p, hoy, <path {...dibuja(g)} d={`M${hoy - 9} ${y - 27}l9 8l-9 8`} />);
    case "reciente": return <g>{bola(hoy - 26)}<path {...dibuja({ ...g, strokeWidth: 2.2 })} d={`M${hoy - 26} ${y - 32}q13 -18 26 -2 M${hoy - 7} ${y - 38}l7 4l1 -8`} /></g>;
    case "repetido": return <g>{bola(p)}{bola(p + q * 0.55)}<path {...dibuja({ ...g, strokeWidth: 2.4 })} d={`M${p} ${y - 32}Q${p + q * 0.27} ${top - 4} ${p + q * 0.55} ${y - 30} M${p + q * 0.55 - 12} ${y - 37}l12 8l1 -14`} /></g>;
    case "cese": return franja(w * 0.06, p + q * 0.5, <path {...dibuja({ ...g, strokeWidth: 4 })} d={`M${p + q * 0.5 - 9} ${y - 29}l20 20 M${p + q * 0.5 + 11} ${y - 29}l-20 20`} />);
    case "inicio": return franja(p + q * 0.3, hoy, <path {...dibuja({ ...g, strokeWidth: 3 })} d={`M${p + q * 0.3} ${y - 4}V${top + 6}l24 9l-24 9`} />);
    case "conjetura": return <g>{plomada(p + q * 0.3)}{nube(p + q * 0.3, y - 42, "?")}</g>;
    case "conjeturaHoy": return nube(hoy, y - 44, "?");
    case "ramal": return <g><path d={`M${w * 0.06} ${y - 13}H${hoy}`} stroke={T} strokeWidth="5" strokeLinecap="round" /><path {...g} strokeDasharray="7 7" d={`M${p} ${y - 13}Q${p + q * 0.3} ${top + 4} ${hoy + 8} ${top + 6}`} /><path {...dibuja({ ...g, strokeWidth: 3.4 })} d={`M${p + q * 0.55 - 8} ${top + 4}l16 16 m0 -16l-16 16`} /><circle cx={p} cy={y - 13} r="7" fill={T} /></g>;
    default: return null;
  }
}

export const Defs = () => (
  <defs>
    <linearGradient id="gmad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6b878" /><stop offset=".5" stopColor="#d49f5c" /><stop offset="1" stopColor="#b57d3c" /></linearGradient>
  </defs>
);

export default function Tiempo({ e }) {
  const [i, setI] = React.useState(0);
  const s = e.escenas[i], muchas = e.escenas.length > 3;
  return (
    <div className="gtiempo">
      <Segmento etiqueta="Escena · 场景" className={muchas ? "es-rejilla" : ""} ops={e.escenas.map((x) => [x.es, x.zh])} valor={i} alCambiar={setI} />
      <Dibujo className="gtiempo__eje" etiqueta={`${s.tiempo[0]}: ${s.tiempo[1]}`}>
        {(w, h) => { const y = h - 48, hoy = w * 0.66; return (
          <><Defs /><Eje w={w} y={y} hoy={hoy} /><g key={s.tipo + i}><Suceso tipo={s.tipo} w={w} y={y} hoy={hoy} /></g></>
        ); }}
      </Dibujo>
      <p className="gtiempo__rotulo"><b lang="es">{s.tiempo[0]}</b> <span lang="zh">{s.tiempo[1]}</span></p>
      <Frase piezas={s.piezas} />
      <Lectura es={junta(s.piezas)} zh={s.trad} />
      {e.pares && <p className="gpares" lang="es">{e.pares.map(([a, b]) => <span key={a} className={i ? "dos" : "uno"}><b>{a}</b> / <b>{b}</b></span>)}</p>}
    </div>
  );
}

/** Estilo indirecto: si el verbo que introduce está en pasado, cada tiempo da un paso atrás. */
export function Salto({ e }) {
  const [i, setI] = React.useState(0), [pas, setPas] = React.useState(1);
  const c = e.casos[i], frase = pas ? c.pas : c.pres, ref = React.useRef(null);
  React.useEffect(() => { entrar(ref.current, 20); }, [i]);
  const maderas = ["zitan", "laca", "miel"];
  return (
    <div className="gtiempo gsalto">
      <div className="gsalto__dicho" ref={ref}><p lang="es">«{c.dicho}»</p><span lang="zh">{c.zh}</span></div>
      <Segmento etiqueta="Verbo introductor · 引导动词" ops={[["Dice…", "现在时 · 不变"], ["Dijo…", "过去时 · 退一步"]]} valor={pas} alCambiar={setPas} />
      <div className="gsalto__vias" role="radiogroup" aria-label="Tiempo · 时态">
        {e.casos.map((k, n) => (
          <button key={k.dicho} type="button" role="radio" aria-checked={n === i} className="gvia" onClick={() => setI(n)}>
            <span className={`gvia__a ${pas ? "si" : ""}`}><b lang="es">{k.a[0]}</b><small lang="zh">{k.a[1]}</small></span>
            <svg viewBox="0 0 60 34" aria-hidden="true"><path d={pas ? "M55 25Q30 -8 7 22" : "M55 25Q46 6 40 20Q44 32 53 28"} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" /><path d={pas ? "M6 11l0 12l12 -2" : "M46 31l8 -4l-5 -7"} fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <span className={`gvia__a ${pas ? "" : "si"}`}><b lang="es">{k.de[0]}</b><small lang="zh">{k.de[1]}</small></span>
          </button>
        ))}
      </div>
      <Frase piezas={frase.map((t, n) => [t, maderas[n]])} />
      <Lectura es={frase.join(" ")} zh={c.trad[pas]} />
    </div>
  );
}
