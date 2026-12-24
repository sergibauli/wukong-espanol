// Láminas con dibujo propio: boca, máscaras, escalera, mapa, puentes y la rueda de «se».
import * as React from "react";
import { sfx, speak } from "../../../lesson/fx.js";
import { chocar, Dibujo, Escuchar, Frase, junta, Lectura, Pieza, Segmento } from "../piezas.jsx";
import { Defs } from "./Tiempo.jsx";

const T = "#3b2416", V = "var(--mad-1)";
const tinta = { fill: "none", stroke: T, strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round" };

/* ── Pronunciación ── */
export function Boca({ e }) {
  const [i, setI] = React.useState(0), [toque, setToque] = React.useState(0);
  const s = e.sonidos[i];
  const decir = (p, n = i) => { setI(n); setToque((x) => x + 1); speak(p, 0.8); };
  return (
    <div className="gboca">
      <Segmento etiqueta="Sonido · 发音" ops={e.sonidos.map((x) => [x.es, x.zh])} valor={i} alCambiar={(n) => { setI(n); setToque((x) => x + 1); }} />
      <Dibujo className="gboca__corte" etiqueta={`${s.es}: ${s.nota.join(" · ")}`}>
        {(w, h) => { const k = Math.min(h / 190, w / 380), ox = (w - 380 * k) / 2; return (
          <g transform={`translate(${ox} ${(h - 190 * k) / 2}) scale(${k})`} key={`${i}-${toque}`}>
            {/* perfil, paladar y dientes en corte */}
            <path {...tinta} strokeWidth="2.4" d="M30 16C24 34 12 48 13 58c1 6 9 4 10 9-1 6-9 8-9 14 0 7 8 6 9 11-1 7-9 9-7 17 2 9 12 9 13 20 0 13-5 24 5 32 16 11 48 4 66 14" />
            <path {...tinta} strokeWidth="2" d="M29 74h16c3-14 12-23 30-29 24-8 62-6 82 12 14 13 18 34 18 60v56" fill="rgba(163,23,43,.09)" />
            <path d="M45 74v17l8-2 3-17Z M41 118l3-15 8 2 1 15Z" fill="#fffaf0" stroke={T} strokeWidth="1.8" strokeLinejoin="round" />
            <g className={s.golpes > 1 ? "glengua vibra" : "glengua toca"}><path d="M60 140C54 118 56 92 67 74c5-7 13-3 13 5 3 16 26 18 46 22 22 4 34 22 34 48v18C124 168 78 166 60 140Z" fill="#c4596a" fillOpacity=".85" stroke={T} strokeWidth="2" strokeLinejoin="round" /><path d="M84 96c16 10 40 10 58 32" fill="none" stroke="#7c2a3a" strokeWidth="1.6" opacity=".6" /></g>
            <circle cx="70" cy="58" r="5" fill={V} /><path d="M74 54L104 24" stroke={T} strokeWidth="1" />
            <g className="gondas" stroke={V} fill="none" strokeWidth="2.4" strokeLinecap="round">{Array.from({ length: s.golpes }, (_, n) => <path key={n} style={{ animationDelay: `${n * 70}ms` }} d={`M${62 - n * 3} ${60 + n}q-7 -8 -4 -17`} />)}</g>
            {/* registro de la vibración */}
            <g transform="translate(206 22)">
              <rect width="168" height="112" rx="6" fill="rgba(255,253,246,.8)" stroke={T} strokeWidth="1.2" />
              <path d="M8 60H160" stroke={T} strokeWidth="1" strokeDasharray="3 4" opacity=".6" />
              <path className="gtraza" pathLength="1" {...tinta} stroke={V} strokeWidth="3" d={s.golpes > 1 ? `M8 60h20${"q5 -44 10 0t10 0".repeat(5)}h20` : "M8 60h54q10 -60 20 0t20 0h50"} />
              <text x="84" y="102" fontSize="17" fontWeight="700" textAnchor="middle" fill={T}>{s.golpes > 1 ? "× × × × ×" : "×"}</text>
            </g>
            <text x="290" y="162" fontSize="17" fontWeight="600" textAnchor="middle" fill={T}>{s.nota[0]}</text>
            <text x="290" y="184" fontSize="16" textAnchor="middle" fill="#6b4a30">{s.nota[1]}</text>
          </g>
        ); }}
      </Dibujo>
      <div className="gboca__pal">{e.sonidos.flatMap((x, n) => x.palabras.map((p) => <button type="button" key={p} className={`gpal ${n === i ? "si" : ""}`} onClick={() => decir(p, n)} aria-label={`Escuchar «${p}» · 听`}>{p.split(/(^r|rr|r)/).map((q, z) => (/^r+$/.test(q) ? <b key={z}>{q}</b> : q))}</button>))}</div>
      <div className="gboca__otros">{e.otros.map(([a, zh, p]) => <button type="button" key={a} onClick={() => speak(p, 0.8)} aria-label={`Escuchar «${p}» · 听`}><b>{a}</b><span lang="zh">{zh}</span><i lang="es">{p}</i></button>)}</div>
    </div>
  );
}

/* ── Falsos amigos ── */
function Mascara({ color }) {
  return (
    <svg viewBox="0 0 120 140" aria-hidden="true">
      <defs><radialGradient id={`gm${color.slice(1)}`} cx=".4" cy=".3" r=".85"><stop offset="0" stopColor="#fffaf0" /><stop offset=".72" stopColor="#f4e2c2" /><stop offset="1" stopColor="#cfa877" /></radialGradient></defs>
      <path d="M60 4C28 4 10 24 10 56c0 40 22 80 50 80s50-40 50-80C110 24 92 4 60 4Z" fill={`url(#gm${color.slice(1)})`} stroke="#2b1810" strokeWidth="2" />
      <path d="M60 6C48 14 47 30 60 48 73 30 72 14 60 6Z" fill={color} />
      <path d="M12 46C24 34 44 38 55 54 44 72 24 76 14 66Z M108 46C96 34 76 38 65 54 76 72 96 76 106 66Z" fill={color} />
      <path d="M18 34C28 22 42 24 52 40 40 34 28 34 18 42Z M102 34C92 22 78 24 68 40 80 34 92 34 102 42Z" fill="#20120c" />
      <path d="M22 56C30 48 42 50 49 57 41 64 30 64 22 56Z M98 56C90 48 78 50 71 57 79 64 90 64 98 56Z" fill="#fffaf0" stroke="#20120c" strokeWidth="1.6" /><circle cx="37" cy="57" r="4.6" fill="#20120c" /><circle cx="83" cy="57" r="4.6" fill="#20120c" />
      <path d="M55 60C54 74 50 82 46 87c6 6 22 6 28 0-4-5-8-13-9-27" fill="none" stroke="#7a5230" strokeWidth="2" />
      <path d="M40 103C50 97 56 100 60 102 64 100 70 97 80 103 72 116 48 116 40 103Z" fill="#a3172b" stroke="#20120c" strokeWidth="1.4" /><path d="M42 104c12 3 24 3 36 0" stroke="#20120c" strokeWidth="1.4" fill="none" />
      <path d="M20 82c6 14 14 26 24 36M100 82c-6 14-14 26-24 36" stroke={color} strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M30 20C38 12 48 9 56 9" stroke="#fff" strokeWidth="3" opacity=".7" fill="none" strokeLinecap="round" />
    </svg>
  );
}
export function Mascaras({ e }) {
  const [vuelta, setVuelta] = React.useState([]), [ult, setUlt] = React.useState(null);
  const girar = (n) => { sfx("tap"); setVuelta((v) => (v.includes(n) ? v.filter((x) => x !== n) : [...v, n])); setUlt(n); };
  const m = ult !== null && vuelta.includes(ult) ? e.mascaras[ult] : null;
  return (
    <div className="gmask">
      <p className="gayuda">Dale la vuelta a cada máscara <span lang="zh">翻开每张面具</span></p>
      <div className="gmask__fila">
        {e.mascaras.map((x, n) => (
          <button type="button" key={x.es} className={`gcara ${vuelta.includes(n) ? "vuelta" : ""}`} onClick={() => girar(n)} aria-pressed={vuelta.includes(n)} aria-label={vuelta.includes(n) ? `${x.es} = ${x.real}` : `${x.es}: no es ${x.falso.join(" · ")}`}>
            <span className="gcara__nombre" lang="es">{x.es}</span>
            <span className="gcara__giro">
              <span className="gcara__ante"><Mascara color={x.color} /></span>
              <span className="gcara__dorso"><b lang="zh">{x.real}</b></span>
            </span>
            <span className="gcara__pie">{vuelta.includes(n) ? <span className="bien" lang="zh">= {x.real}</span> : <><s lang="es">{x.falso[0]}</s><s lang="zh">{x.falso[1]}</s></>}</span>
          </button>
        ))}
      </div>
      <div className="gmask__frase">{m?.frase ? <><Escuchar texto={m.frase} /><p><span lang="es">{m.frase}</span><span lang="zh">{m.zh}</span></p></> : <p className="gayuda">Se parecen a otra palabra, pero significan otra cosa <span lang="zh">看起来像，意思却不同</span></p>}</div>
    </div>
  );
}

/* ── Comparativos ── */
export function Escalera({ e }) {
  const [a, setA] = React.useState(0), [n, setN] = React.useState(1), sup = React.useRef(null);
  const x = e.adjetivos[a];
  const fila = x.irr ? (n === 2 ? [["el", "miel"], [x.irr, "laca", `最${x.zh}`]] : [[x.irr, "laca", `更${x.zh}`], ["que", "laton", "比"]])
    : n === 0 ? [["menos", "miel", "不如"], [x.es, "zitan", x.zh], ["que", "laton", "比"]] : n === 1 ? [["más", "laca", "更"], [x.es, "zitan", x.zh], ["que", "laton", "比"]] : [["el más", "laca", "最"], [x.es, "zitan", x.zh]];
  const niveles = x.irr ? [null, `${x.irr} que`, `el ${x.irr}`] : ["menos alto que", "más alto que", "el más alto"];
  const nn = x.irr && n === 0 ? 1 : n;
  return (
    <div className="gesc">
      <Segmento etiqueta="Adjetivo · 形容词" className="es-tira" ops={e.adjetivos.map((q) => [q.es, q.zh])} valor={a} alCambiar={(k) => { setA(k); if (n === 0) setN(1); }} />
      <div className="gesc__obra">
        {niveles.map((t, k) => t && (
          <button type="button" key={k} className={`gpeldano p${k} ${nn === k ? "si" : ""}`} onClick={() => { sfx("tap"); setN(k); }} aria-pressed={nn === k}>
            <svg viewBox="0 0 40 74" aria-hidden="true"><circle cx="20" cy="13" r="9" /><path d="M20 24c-10 0-14 8-15 24l5 1 1 23h18l1-23 5-1C34 32 30 24 20 24Z" /></svg>
            <span lang="es">{t}</span>
          </button>
        ))}
      </div>
      <Frase className="es-grande" piezas={fila} />
      {x.irr ? <div className="gesc__mal" ref={sup}><button type="button" className="gbtn" onClick={() => chocar(sup.current, 0)}>Probar con «más» <span lang="zh">试试加 más</span></button><p className="gfr va-suelta" lang="es"><Pieza t="más" r="miel" junta="redonda" className="falla" ini /><Pieza t={x.irr} r="laca" fin /></p></div>
        : <Lectura es="Mi hermano es más alto que yo." zh="我哥哥比我高。" />}
    </div>
  );
}

/* ── Preposiciones ── */
export function Mapa({ e }) {
  const [i, setI] = React.useState(0);
  const s = e.sitios[i];
  return (
    <div className="gmapa">
      <Segmento etiqueta="Preposición · 介词" ops={e.sitios.map((x) => [x.es])} valor={i} alCambiar={(n) => { sfx("tap"); setI(n); }} className="es-letra" />
      <Dibujo className="gmapa__plano" etiqueta={`${s.es}: ${s.rasgos} · ${s.zh}`}>
        {(w, h) => { const k = Math.min(w / 420, h / 180), ox = (w - 420 * k) / 2, oy = (h - 180 * k) / 2; const f = (d, p) => <g key={i}><path d={d} pathLength="1" className="gtraza" fill="none" stroke={V} strokeWidth="5" strokeLinecap="round" /><path d={p} fill="none" stroke={V} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /></g>;
          const yo = (x, y, c = V) => <g transform={`translate(${x} ${y})`} className="gbola"><circle cy="-30" r="10" fill={c} /><path d="M0 -18c-12 0-15 9-15 20h30c0-11-3-20-15-20Z" fill={c} /></g>;
          const casa = <g {...tinta} strokeWidth="2.2"><path d="M238 78Q274 66 284 34H346Q356 66 392 78L386 88H244Z" fill="url(#gmad)" /><path d="M256 88V150H374V88" fill="rgba(255,253,246,.7)" /><path d="M300 150V112H330V150" fill="rgba(92,50,28,.3)" /><path d="M264 60Q315 74 366 60" strokeWidth="1.2" /></g>;
          return (
            <g transform={`translate(${ox} ${oy}) scale(${k})`}><Defs />
              <path d="M14 152H406" stroke={T} strokeWidth="1.6" /><path d="M14 157H406" stroke={T} strokeWidth=".8" opacity=".5" />
              {s.es === "a" && <>{casa}{yo(62, 150)}{f("M92 124C140 96 180 98 226 118", "M208 102L228 119L204 126")}</>}
              {s.es === "en" && <><path d="M98 150V56H116V44H134V56H160V44H178V56H242V44H260V56H286V44H304V56H322V150" {...tinta} strokeWidth="2.4" fill="rgba(212,159,92,.35)" /><path d="M98 78H322 M98 100H150 M270 100H322" stroke={T} strokeWidth="1" opacity=".45" />{yo(210, 146)}<path d="M174 150V112Q210 84 246 112V150" key={i} pathLength="1" className="gtraza" fill="none" stroke={V} strokeWidth="4" /><text x="210" y="36" textAnchor="middle" fontSize="18" fontWeight="700" fill={T}>Madrid</text></>}
              {s.es === "de" && <><g {...tinta} strokeWidth="2.2"><path d="M20 80Q50 74 58 56H122Q130 74 160 80L154 90H26Z" fill="url(#gmad)" /><path d="M40 90V150 M140 90V150 M40 104H140" /></g><text x="90" y="44" textAnchor="middle" fontSize="18" fontWeight="700" fill={T}>China · 中国</text>{yo(350, 150)}{f("M168 122C214 92 268 92 318 120", "M298 104L320 121L296 128")}</>}
              {s.es === "con" && <>{yo(176, 150)}{yo(246, 150, "#6b4a30")}<path key={i} d="M176 134H246" pathLength="1" className="gtraza" stroke={V} strokeWidth="5" strokeLinecap="round" /><ellipse cx="211" cy="118" rx="82" ry="48" fill="none" stroke={T} strokeWidth="1.4" strokeDasharray="6 6" /></>}
              {s.es === "sin" && <><g {...tinta} strokeWidth="2.4"><path d="M120 86H226C226 128 208 150 173 150S120 128 120 86Z" fill="#fffaf0" /><path d="M224 98c30-6 32 30-6 32" /><path d="M126 100C150 108 196 108 222 100" stroke="#8a4b22" strokeWidth="5" /><path d="M150 70q-8 -12 0 -22 M176 70q-8 -12 0 -22 M202 70q-8 -12 0 -22" strokeWidth="1.6" opacity=".6" /></g><g className="gbola"><path d="M296 100l28 -12l28 12v32l-28 14l-28 -14Z M296 100l28 14l28 -14 M324 114v32" fill="#fffdf6" stroke={T} strokeWidth="2" strokeLinejoin="round" /></g><path key={i} d="M288 82L360 156 M360 82L288 156" pathLength="1" className="gtraza" stroke={V} strokeWidth="5" strokeLinecap="round" /></>}
            </g>
          ); }}
      </Dibujo>
      <p className="gtiempo__rotulo"><b lang="es">{s.es}</b> {s.rasgos && <span lang="es">{s.rasgos}</span>} <span lang="zh">{s.zh}</span></p>
      <Frase className="es-grande" piezas={s.piezas} />
      <Lectura es={junta(s.piezas)} zh={s.trad} />
    </div>
  );
}

/* ── Conectores ── */
const TABLAS = {
  contrastar: "M0 60C40 60 50 18 75 18S110 60 150 60", añadir: "M0 44H150", causar: "M0 26C50 26 90 66 150 66", ordenar: "M0 62H50V42H100V22H150", concluir: "M0 62C20 4 130 4 150 62",
};
export function Puentes({ e }) {
  const [i, setI] = React.useState(0), [n, setN] = React.useState(0);
  const p = e.puentes[i], nx = p.nexos[n];
  const texto = p.doble ? `En primer lugar, ${p.a[0]}. Por último, ${p.b[0]}.` : `${p.a[0]}; ${nx[0]}, ${p.b[0]}.`;
  return (
    <div className="gpue">
      <Segmento etiqueta="Para qué · 作用" className="es-rejilla tres" ops={e.puentes.map((x) => [x.tipo, x.zh])} valor={i} alCambiar={(k) => { setI(k); setN(0); }} />
      <div className="gpue__obra">
        <div className="gpue__orilla">{p.doble && <b>{p.nexos[0][0]},</b>}<span lang="es">{p.a[0]}</span><i lang="zh">{p.a[1]}</i></div>
        <div className="gpue__arco">
          <svg viewBox="-6 0 162 84" preserveAspectRatio="none" aria-hidden="true"><path d={TABLAS[p.tipo]} stroke="#3b2416" strokeWidth="15" fill="none" /><path key={p.tipo} d={TABLAS[p.tipo]} pathLength="1" className="gtraza" stroke="var(--mad-1)" strokeWidth="11" fill="none" /><path d={TABLAS[p.tipo]} stroke="rgba(255,255,255,.4)" strokeWidth="2" fill="none" transform="translate(0 -3)" /></svg>
        </div>
        <div className="gpue__orilla">{p.doble && <b>{p.nexos[1][0]},</b>}<span lang="es">{p.b[0]}</span><i lang="zh">{p.b[1]}</i></div>
      </div>
      <div className="gpue__nexos">
        {p.nexos.map(([es, zh], k) => <button key={es} type="button" className={`gclau__op ${!p.doble && k === n ? "si" : ""}`} aria-pressed={p.doble || k === n} onClick={() => { sfx("tap"); setN(k); }}><Pieza t={es} zh={zh} r={p.doble || k === n ? "laca" : "nogal"} /></button>)}
      </div>
      <Lectura es={texto} zh={p.doble ? `首先是${p.a[1]}，最后是${p.b[1]}。` : `${p.a[1]}；${nx[1]}，${p.b[1]}。`} />
    </div>
  );
}

/* ── Los usos de se ── */
const hombre = (x, y, c = V, k = 1) => <g transform={`translate(${x} ${y}) scale(${k})`}><circle cy="-34" r="10" fill={c} /><path d="M0 -21c-12 0-15 9-15 21h30c0-12-3-21-15-21Z" fill={c} /></g>;
const USO = {
  lazo: <>{hombre(90, 88)}<path className="gtraza" pathLength="1" d="M108 70C150 76 150 24 108 44" fill="none" stroke={T} strokeWidth="3.4" /><path d="M118 34L106 45L121 50" fill="none" stroke={T} strokeWidth="3.4" /></>,
  mutuo: <>{hombre(46, 88)}{hombre(134, 88, "#6b4a30")}<path className="gtraza" pathLength="1" d="M66 46Q90 28 114 46" fill="none" stroke={T} strokeWidth="3" /><path className="gtraza" pathLength="1" d="M114 74Q90 92 66 74" fill="none" stroke={T} strokeWidth="3" /><path d="M104 38L115 47L118 34 M76 82L65 73L62 86" fill="none" stroke={T} strokeWidth="3" /></>,
  todo: <>{hombre(50, 88)}<path d="M96 88H164 M104 88V62H156V88" fill="url(#gmad)" stroke={T} strokeWidth="2" strokeDasharray="5 4" /><path d="M104 72Q130 82 156 72 M130 62V46" stroke={T} strokeWidth="2" fill="none" strokeDasharray="5 4" /><path className="gtraza" pathLength="1" d="M112 40Q88 20 66 40" fill="none" stroke={V} strokeWidth="3.4" /><path d="M78 40L65 41L69 28" fill="none" stroke={V} strokeWidth="3.4" /></>,
  obra: <><path className="gtraza" pathLength="1" d="M40 88V52H100V88 M30 54L70 26L110 54" fill="none" stroke={V} strokeWidth="4" /><path d="M118 88V20 M150 88V20 M118 36H150 M118 60H150 M118 36L150 60" stroke={T} strokeWidth="2.4" /></>,
  nadie: <><path d="M90 20a10 10 0 1 1-.1 0 M90 44c-16 0-20 12-20 44h40c0-32-4-44-20-44Z" fill="none" stroke={T} strokeWidth="2.4" strokeDasharray="5 5" /><text x="90" y="80" textAnchor="middle" fontSize="26" fontWeight="700" fill={V}>?</text></>,
  dentro: <>{hombre(90, 88)}<path className="gtraza" pathLength="1" d="M90 70c-2-10 12-10 11 0-1 14-24 14-23-3 1-20 38-18 36 6" fill="none" stroke="#fbf1dc" strokeWidth="3" /></>,
  cambio: <><g fontSize="26" fontWeight="700" textAnchor="middle"><rect x="14" y="34" width="54" height="42" rx="6" fill="none" stroke={T} strokeWidth="2" strokeDasharray="5 4" /><text x="41" y="63" fill={T}>le</text><rect x="112" y="34" width="54" height="42" rx="6" fill={V} /><text x="139" y="63" fill="#fff6e2">se</text></g><path className="gtraza" pathLength="1" d="M74 55H104" stroke={V} strokeWidth="4" /><path d="M96 46L106 55L96 64" fill="none" stroke={V} strokeWidth="4" /></>,
};
export function Rueda({ e }) {
  const [i, setI] = React.useState(0), giro = React.useRef(0), prev = React.useRef(0);
  const n = e.usos.length, u = e.usos[i];
  // por el camino corto
  let d = i - prev.current; if (d > n / 2) d -= n; if (d < -n / 2) d += n;
  giro.current -= (d * 360) / n; prev.current = i;
  const frase = u.frase.map((t, k) => [t, ["miel", "laton", "zitan"][k]]).filter(([t]) => t);
  return (
    <div className="grueda">
      <div className="grueda__obra">
        <svg className="grueda__disco" viewBox="0 0 200 200" aria-hidden="true">
          <g style={{ transform: `rotate(${giro.current}deg)` }} className="grueda__gira">
            {e.usos.map((x, k) => <g key={x.es} transform={`rotate(${(k * 360) / n} 100 100)`}><path d="M89 62L84 14H116L111 62Z" fill={k === i ? "var(--mad-1)" : "#c99455"} stroke="#3b2416" strokeWidth="2" strokeLinejoin="round" /><path d="M92 14V6H108V14" fill="#8a5a2b" stroke="#3b2416" strokeWidth="1.6" /></g>)}
            <circle cx="100" cy="100" r="43" fill="#5a2c1a" stroke="#3b2416" strokeWidth="2" /><circle cx="100" cy="100" r="36" fill="none" stroke="#f2c14e" strokeWidth="2.4" />
          </g>
          <text x="100" y="112" textAnchor="middle" fontSize="36" fontWeight="700" fill="#ffe7b0">se</text>
        </svg>
        <svg className="grueda__uso" viewBox="0 0 180 100" aria-hidden="true" key={i}><Defs /><path d="M8 90H172" stroke={T} strokeWidth="1.4" />{USO[u.dib]}</svg>
      </div>
      <Segmento etiqueta="Uso de «se» · se 的用法" className="es-rejilla cuatro" ops={e.usos.map((x) => [x.es, x.zh])} valor={i} alCambiar={(k) => { sfx("tap"); setI(k); }} />
      <Frase className="es-grande" piezas={frase} />
      <Lectura es={junta(frase)} zh={u.trad} />
    </div>
  );
}
