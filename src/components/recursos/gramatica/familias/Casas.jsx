// Dos casas: cada ficha se arrastra (o se manda con un toque) a la casa donde encaja. La que no es la suya, la devuelve.
import * as React from "react";
import { sfx } from "../../../lesson/fx.js";
import { chocar, Dibujo, entrar, Escuchar, Frase, junta } from "../piezas.jsx";

const TINTA = "#3b2416";
// Alzado de una casa con tejado de alero curvo, como en las láminas del 营造法式
function Alzado({ w, h, nube, dibujo, activa }) {
  const al = Math.min(74, h * 0.34), m = 6, c = w / 2, base = h - 9, raya = nube ? "5 5" : undefined;
  const tejas = [];
  for (let i = 1; i < 12; i++) { const t = i / 12, x = 20 + (w - 40) * t, cen = (x - c) / (w / 2); tejas.push(`M${c + cen * w * 0.2} ${al * 0.3}Q${c + cen * w * 0.33} ${al * 0.66} ${x} ${al * (0.98 - 0.12 * Math.abs(cen) ** 3)}`); }
  return (
    <g fill="none" stroke={TINTA} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" strokeDasharray={raya}>
      <path d={`M${c - w * 0.22} ${al * 0.27}Q${c} ${al * 0.38} ${c + w * 0.22} ${al * 0.27}Q${w * 0.84} ${al * 0.86} ${w - m} ${al * 0.8}L${w - m - 4} ${al * 0.97}Q${c} ${al * 1.13} ${m + 4} ${al * 0.97}L${m} ${al * 0.8}Q${w * 0.16} ${al * 0.86} ${c - w * 0.22} ${al * 0.27}Z`} fill={activa ? "var(--mad-1)" : nube ? "rgba(143,176,196,.22)" : "rgba(92,50,28,.2)"} style={{ transition: "fill .18s" }} />
      <path d={tejas.join("")} strokeWidth="1" opacity=".5" />
      <path d={`M${c - w * 0.22} ${al * 0.27}q-3 -9 -11 -9 M${c + w * 0.22} ${al * 0.27}q3 -9 11 -9`} />
      <path d={`M${w * 0.1} ${al * 1.05}V${base} M${w * 0.9} ${al * 1.05}V${base} M4 ${base}H${w - 4} M9 ${base + 5}H${w - 9}`} />
      <path d={`M${w * 0.1 + 6} ${al * 1.07}V${base} M${w * 0.9 - 6} ${al * 1.07}V${base}`} strokeWidth="1" opacity=".5" />
      {dibujo === "diana" && <g transform={`translate(${w - 24} 20)`} strokeDasharray="none"><circle r="12" /><circle r="6" /><circle r="1.6" fill={TINTA} /><path d="M-38 0H-14 M-20 -5L-13 0L-20 5" stroke="var(--mad-1)" strokeWidth="2.4" /></g>}
      {dibujo === "puerta" && <g transform={`translate(${w - 32} 20)`} strokeDasharray="none"><path d="M-8 13V-8Q0 -15 8 -8V13" /><path d="M-24 3H22 M16 -2L23 3L16 8" stroke="var(--mad-1)" strokeWidth="2.4" /></g>}
      {(dibujo === "lluvia" || dibujo === "quiza") && <g transform={`translate(${w - 28} 15)`} strokeDasharray={dibujo === "quiza" ? "3 3" : "none"}><path d="M-15 6a7 7 0 0 1 3 -13a9 9 0 0 1 16 1a6 6 0 0 1 8 12Z" fill="rgba(251,241,220,.9)" />{dibujo === "lluvia" && <path d="M-9 11l-3 8 M0 11l-3 8 M9 11l-3 8" strokeWidth="2" stroke="#2f5d86" />}</g>}
      {dibujo === "quiza" && <text x={w - 29} y="20" textAnchor="middle" stroke="none" fill={TINTA} fontSize="14" fontWeight="700">?</text>}
    </g>
  );
}

export default function Casas({ e }) {
  const [i, setI] = React.useState(0);
  const [puesta, setPuesta] = React.useState(false);
  const [hechas, setHechas] = React.useState([]);
  const [sobre, setSobre] = React.useState(-1);
  const ficha = React.useRef(null), arrastre = React.useRef(null);
  const f = e.fichas[i], acabado = !f;
  const mandar = (c) => {
    if (puesta || acabado) return;
    if (c === f.casa) { sfx("tap"); setPuesta(true); setHechas((h) => [...h, `${f.casa}.${f.viga}`]); }
    else chocar(ficha.current, f.antes ? 1 : 0);
  };
  const seguir = () => { setPuesta(false); setI(i + 1); };
  React.useEffect(() => { if (i) entrar(ficha.current, 60); }, [i]);
  const casaEn = (x, y) => +(document.elementsFromPoint(x, y).find((n) => n.closest?.("[data-casa]"))?.closest("[data-casa]").dataset.casa ?? -1);
  const mano = puesta || acabado ? {} : {
    onPointerDown: (ev) => { if (ev.button) return; arrastre.current = { x: ev.clientX, y: ev.clientY }; ev.currentTarget.setPointerCapture(ev.pointerId); },
    onPointerMove: (ev) => {
      const a = arrastre.current;
      if (!a) return;
      const dx = ev.clientX - a.x, dy = ev.clientY - a.y;
      ficha.current.style.transform = `translate3d(${dx}px,${dy}px,0) rotate(${Math.max(-6, Math.min(6, dx / 22))}deg)`;
      ficha.current.style.pointerEvents = "none";
      setSobre(casaEn(ev.clientX, ev.clientY));
    },
    onPointerUp: (ev) => {
      if (!arrastre.current) return;
      arrastre.current = null; setSobre(-1);
      ficha.current.style.transform = ficha.current.style.pointerEvents = "";
      const c = casaEn(ev.clientX, ev.clientY);
      if (c >= 0) mandar(c);
    },
    onPointerCancel: () => { arrastre.current = null; setSobre(-1); ficha.current.style.transform = ficha.current.style.pointerEvents = ""; },
  };
  const piezas = f ? [f.antes && [f.antes, "zitan"], puesta ? [f.pon, "laca"] : ["", "hueco", f.hueco ? `(${f.hueco})` : null], [f.despues, "miel"]].filter(Boolean) : [];
  return (
    <div className="gcasas">
      <div className="gcasas__par">
        {e.casas.map((c, n) => (
          <button type="button" key={c.es} data-casa={n} className={`gcasa ${c.nube ? "es-nube" : ""} ${sobre === n ? "sobre" : ""} ${puesta && f?.casa === n ? "suya" : ""}`} onClick={() => mandar(n)} disabled={puesta || acabado} aria-label={`${c.es} · ${c.zh}`}>
            <Dibujo className="gcasa__alzado">{(w, h) => <Alzado w={w} h={h} nube={c.nube} dibujo={c.dibujo} activa={sobre === n || (puesta && f?.casa === n)} />}</Dibujo>
            <span className="gcasa__placa"><b lang="es">{c.es}</b></span>
            <span className="gcasa__lema"><span lang="es">{c.lema}</span> <i lang="zh">{c.zh}</i></span>
            <span className="gcasa__vigas">
              {c.vigas.map(([es, zh], v) => {
                const llena = hechas.includes(`${n}.${v}`), oculta = e.ocultas && !llena;
                return <span key={es} className={`gviga ${llena ? "llena" : ""}`}>{oculta ? <span aria-hidden="true">· · ·</span> : <><span lang="es">{es}</span> <i lang="zh">{zh}</i></>}</span>;
              })}
            </span>
          </button>
        ))}
      </div>
      <div className="gbanco">
        {acabado ? (
          <div className="gbanco__fin"><p>Todo en su casa <span lang="zh">全部归位</span></p><button type="button" className="gbtn" onClick={() => { setI(0); setHechas([]); }}>Otra vez <span lang="zh">再来一次</span></button></div>
        ) : (
          <>
            <div className={`gficha ${puesta ? "puesta" : ""}`} data-sin-volver ref={ficha} {...mano}><Frase piezas={piezas} junta={e.casas[puesta ? f.casa : 0].junta} /></div>
            <div className="gbanco__pie">
              {puesta ? <><Escuchar texto={junta(piezas)} /><span lang="zh">{f.zh}</span><button type="button" className="gbtn" onClick={seguir}>{i + 1 < e.fichas.length ? <>Siguiente <span lang="zh">下一个</span></> : <>Terminar <span lang="zh">完成</span></>}</button></>
                : <span className="gayuda">Llévala a su casa <span lang="zh">放进合适的房子</span> · {i + 1}/{e.fichas.length}</span>}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
