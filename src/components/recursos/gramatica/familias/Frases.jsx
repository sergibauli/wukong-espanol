// Esquemas hechos con la propia frase: concordancia, orden, gustar al revés, pronombres que viajan y cláusulas con hueco.
import * as React from "react";
import { sfx } from "../../../lesson/fx.js";
import { chocar, Dibujo, Escuchar, Frase, junta, Lectura, Pieza, Segmento, useViaje } from "../piezas.jsx";

const Chapa = ({ children }) => <span className="gchapa">{children}</span>;

const SILUETAS = {
  perro: "M6 40V24l-4-8 3-1 6 6h18l5-9 3 5 8 2v5l-8 3-2 6v7h-4v-9H16v9h-4v-9l-2 9Z",
  manzana: "M24 13c-7-5-18-2-18 10 0 11 8 18 13 18 2 0 3-1 5-1s3 1 5 1c5 0 13-7 13-18 0-12-11-15-18-10Zm0-1c0-5 2-8 6-10l1 2c-3 2-5 4-5 8Z",
  libro: "M4 10c8-3 15-2 20 2 5-4 12-5 20-2v28c-8-3-15-2-20 2-5-4-12-5-20-2Zm20 2v28",
  casa: "M2 22Q14 18 17 8H31Q34 18 46 22L44 26H39V41H28V30H20V41H9V26H4Z",
};
function Cosas({ cosa, concreto, plural }) {
  return (
    <Dibujo className="gcosas">
      {(w, h) => [0, 1, 2, 3].map((i) => {
        const esta = plural ? i === 1 || i === 2 : i === 2, x = w * (0.14 + 0.24 * i), k = Math.min(1.25, h / 74);
        return (
          <g key={i} transform={`translate(${x} ${h / 2 - 2})`}>
            {esta && <ellipse rx={36 * k} ry={33 * k} fill={concreto ? "var(--mad-1)" : "none"} fillOpacity=".16" stroke="var(--mad-1)" strokeWidth="2.4" strokeDasharray={concreto ? "none" : "6 6"} className="gbola" key={`${concreto}${plural}`} />}
            <path transform={`scale(${k}) translate(-24 -24)`} d={SILUETAS[cosa]} fill={esta && concreto ? "var(--mad-1)" : "none"} fillOpacity=".9" stroke="#3b2416" strokeWidth="1.8" strokeLinejoin="round" opacity={concreto && !esta ? 0.35 : 1} />
          </g>
        );
      })}
    </Dibujo>
  );
}

export function Concordancia({ e }) {
  const [v, setV] = React.useState(() => Object.fromEntries(e.selectores.map((s) => [s.id, 0])));
  const f = e.frase(v);
  return (
    <div className="gconc">
      {e.selectores.map((s) => (
        <div className="gconc__fila" key={s.id}>
          <Segmento etiqueta={`${s.es} · ${s.zh}`} ops={s.ops} valor={v[s.id]} alCambiar={(n) => { sfx("tap"); setV({ ...v, [s.id]: n }); }} />
        </div>
      ))}
      {f.cosa && <Cosas cosa={f.cosa} concreto={f.concreto} plural={f.plural} />}
      <div className={`gconc__mesa ${f.plural ? "es-plural" : ""}`}>
        <Frase className="es-grande" piezas={f.piezas} junta={f.junta} />
        {f.agente === "no" && <p className="gconc__sobra"><Pieza t="por…" r="miel" ini fin junta="redonda" /><span>El agente no se expresa con «se» <i lang="zh">se 结构不表达施动者</i></span></p>}
      </div>
      <div className="gconc__pie">
        <Escuchar texto={junta(f.piezas)} />
        {f.genero && <Chapa><svg width="22" height="16" aria-hidden="true"><path d={f.genero === "f" ? "M1 1H12V4A6 4.5 0 0 1 12 12V15H1Z" : "M1 1H12V4H20V12H12V15H1Z"} fill="var(--mad-1)" /></svg>{f.genero === "f" ? <>femenino <i lang="zh">阴性</i></> : <>masculino <i lang="zh">阳性</i></>}</Chapa>}
        {f.plural !== undefined && <Chapa>{f.plural ? <>plural <i lang="zh">复数</i></> : <>singular <i lang="zh">单数</i></>}</Chapa>}
        {f.excepcion && <Chapa>excepción <i lang="zh">例外</i>: {f.excepcion}</Chapa>}
      </div>
    </div>
  );
}

/** Español arriba, chino abajo y un hilo de tinta entre las piezas que se corresponden. */
export function Orden({ e }) {
  const [i, setI] = React.useState(0), [suj, setSuj] = React.useState(true), caja = React.useRef(null);
  const c = e.casos[i], conS = c.sujeto && suj;
  const piezas = [...(conS ? [["s", c.sujeto, "miel"]] : []), ...c.piezas.map(([t, r], n) => [`p${n}`, n === 0 && !conS ? t[0].toUpperCase() + t.slice(1) : t, r])];
  const cruces = [...(conS ? [["s", 0]] : []), ...c.cruces.map((z, n) => [`p${n}`, z])];
  const [lineas, setLineas] = React.useState([]);
  useViaje(caja, `${i}${suj}`);
  const medir = React.useCallback(() => {
    const b = caja.current?.getBoundingClientRect();
    if (!b) return;
    // offsetLeft no nota las animaciones en curso
    const pos = (n) => [n.offsetLeft + n.offsetWidth / 2, n.offsetTop, n.offsetHeight];
    setLineas(cruces.map(([k, z]) => {
      const a = caja.current.querySelector(`[data-k="${k}"]`), d = caja.current.querySelector(`[data-z="${z}"]`);
      if (!a || !d) return null;
      const [x1, y1, h1] = pos(a), [x2, y2] = pos(d);
      return { k, d: `M${x1} ${y1 + h1 + 4}C${x1} ${y1 + h1 + 34} ${x2} ${y2 - 36} ${x2} ${y2 - 4}`, cruza: k !== "s" && cruces.some(([q, w]) => q !== "s" && (q < k ? w > z : w < z && q > k)) };
    }).filter(Boolean));
  }, [i, suj]);
  React.useLayoutEffect(() => { medir(); const o = new ResizeObserver(medir); o.observe(caja.current); return () => o.disconnect(); }, [medir]);
  return (
    <div className="gorden">
      <Segmento etiqueta="Frase · 句子" ops={e.casos.map((x) => [x.es, x.zh])} valor={i} alCambiar={setI} />
      <div className="gorden__mesa" ref={caja}>
        <Frase className="es-grande" piezas={piezas.map(([, t, r]) => [t, r])} claves={piezas.map(([k]) => k)} />
        <svg className="gorden__hilos" aria-hidden="true">{lineas.map((l) => <path key={`${i}${suj}${l.k}`} d={l.d} pathLength="1" className="gtraza" fill="none" stroke={l.cruza ? "var(--mad-1)" : "#3b2416"} strokeWidth={l.cruza ? 3.2 : 1.6} opacity={l.cruza ? 1 : 0.55} strokeLinecap="round" />)}</svg>
        <p className="gorden__chino" lang="zh" translate="no">{c.chino.map((t, n) => <span key={t} data-z={n} className={n === 0 && c.sujeto && !conS ? "suelta" : ""}>{t}</span>)}</p>
      </div>
      <div className="gorden__pie">
        <Escuchar texto={junta(piezas.map(([, t]) => [t]))} />
        {c.sujeto ? <button type="button" className="gbtn" aria-pressed={!suj} onClick={() => { sfx("tap"); setSuj(!suj); }}>{suj ? <>Quitar «yo» <span lang="zh">省略主语</span></> : <>Poner «yo» <span lang="zh">加上主语</span></>}</button>
          : <p className="gayuda">nombre + adjetivo <span lang="zh">名词 + 形容词</span></p>}
        {c.sujeto && !suj && <Chapa><b lang="es">{c.fin}</b> = yo <i lang="zh">词尾已表明「我」</i></Chapa>}
      </div>
    </div>
  );
}

/** Gustar: la cosa es el sujeto y «gusta a» la persona; en chino, la flecha va al revés. */
export function Reves({ e }) {
  const [p, setP] = React.useState(0), [c, setC] = React.useState(0), [v, setV] = React.useState(0);
  const per = e.personas[p], cosa = e.cosas[c], ver = e.verbos[v];
  const piezas = [[per[0][0].toUpperCase() + per[0].slice(1), "miel", per[1]], [ver[cosa[2]], "laca", cosa[2] ? "复数" : "单数"], [cosa[0], "zitan", cosa[1]]];
  const flecha = (d, punta, color) => <svg className="greves__flecha" viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d={d} pathLength="1" className="gtraza" key={`${p}${c}${v}`} fill="none" stroke={color} strokeWidth="2.6" vectorEffect="non-scaling-stroke" /><path d={punta} fill="none" stroke={color} strokeWidth="2.6" vectorEffect="non-scaling-stroke" /></svg>;
  return (
    <div className="greves">
      <Segmento etiqueta="Verbo · 动词" ops={e.verbos.map((x) => [x[3], x[2]])} valor={v} alCambiar={setV} />
      <Segmento etiqueta="Cosa · 东西" className="es-rejilla dos" ops={e.cosas.map((x) => [x[0], x[1]])} valor={c} alCambiar={setC} />
      <div className="greves__mesa">
        <p className="greves__zh" lang="zh" translate="no"><span>{per[1]}</span><span>{ver[2]}</span><span>{cosa[1]}</span></p>
        {flecha("M30 6C80 28 220 28 268 8", "M254 6L270 6L266 18", "#6b4a30")}
        <Frase className="es-grande" piezas={piezas} />
        {flecha("M268 6C220 28 80 28 32 8", "M46 6L30 6L34 18", "var(--mad-1)")}
        <p className="gayuda"><b lang="es">{cosa[0]}</b> → {per[0]} <span lang="zh">「{cosa[1]}」是主语</span></p>
      </div>
      <div className="greves__pie"><Segmento etiqueta="Persona · 人" ops={e.personas} valor={p} alCambiar={setP} /><Escuchar texto={junta(piezas)} /></div>
    </div>
  );
}

export function Viaje({ e }) {
  const [i, setI] = React.useState(0), [k, setK] = React.useState(0), mesa = React.useRef(null);
  const c = e.casos[i], paso = c.pasos[k], fin = k === c.pasos.length - 1;
  useViaje(mesa, `${i}.${k}`);
  React.useEffect(() => { if (paso.mal !== undefined) { const t = setTimeout(() => chocar(mesa.current, paso.mal), 420); return () => clearTimeout(t); } }, [i, k]);
  return (
    <div className="gviaje">
      <Segmento etiqueta="Frase · 句子" ops={e.casos.map((x) => [x.es, x.zh])} valor={i} alCambiar={(n) => { setI(n); setK(0); }} />
      <div className={`gviaje__mesa ${paso.mal !== undefined ? "va-mal" : ""}`} ref={mesa}>
        <Frase className="es-grande" piezas={paso.piezas.map((p) => p.slice(1))} claves={paso.piezas.map((p) => p[0])} falla={paso.mal} />
      </div>
      <p className="gviaje__nota" aria-live="polite"><span>{paso.nota[0]}</span> <span lang="zh">{paso.nota[1]}</span></p>
      <div className="gviaje__pasos">
        <button type="button" className="gbtn" disabled={!k} onClick={() => setK(k - 1)}>Atrás <span lang="zh">上一步</span></button>
        <span className="gpuntos" aria-label={`Paso ${k + 1} de ${c.pasos.length}`}>{c.pasos.map((_, n) => <i key={n} className={n <= k ? "si" : ""} />)}</span>
        <button type="button" className="gbtn es-fuerte" onClick={() => { sfx("tap"); setK(fin ? 0 : k + 1); }}>{fin ? <>Repetir <span lang="zh">重来</span></> : <>Mover <span lang="zh">下一步</span></>}</button>
      </div>
    </div>
  );
}

/** Frase con un hueco: se prueban las piezas y solo entra la buena. */
export function Clausulas({ e }) {
  const [i, setI] = React.useState(0), [puesta, setPuesta] = React.useState(null), mesa = React.useRef(null);
  const c = e.casos[i], h = c.piezas.findIndex((p) => p.ops), hueco = c.piezas[h], bien = puesta === hueco.ok;
  const piezas = c.piezas.map((p) => (p.ops ? (puesta === null ? ["", "hueco"] : [p.ops[puesta], p.nexo ? "laton" : "laca"]) : p));
  const probar = (n) => { if (bien) return; setPuesta(n); if (n === hueco.ok) sfx("ok"); };
  // la pieza mala se ve chocar y vuelve al banco
  React.useEffect(() => {
    if (puesta === null || bien) return undefined;
    chocar(mesa.current, h);
    const t = setTimeout(() => setPuesta(null), 1350);
    return () => clearTimeout(t);
  }, [puesta]);
  return (
    <div className="gclau">
      <Segmento etiqueta="Caso · 情况" className={e.casos.length > 3 ? "es-rejilla dos" : ""} ops={e.casos.map((x) => [x.es, x.zh])} valor={i} alCambiar={(n) => { setI(n); setPuesta(null); }} />
      <div className={`gclau__mesa ${puesta !== null && !bien ? "va-mal" : ""}`} ref={mesa}>
        {c.quien && <p className="gclau__quien"><span>{c.quien[0]}</span><i aria-hidden="true">≠</i><span>{c.quien[1]}</span></p>}
        <Frase className="es-grande" piezas={piezas} falla={puesta !== null && !bien ? h : undefined} />
      </div>
      <div className="gclau__banco">
        {bien ? <Lectura es={junta(piezas)} zh={c.trad} /> : (
          <><p className="gayuda">¿Qué pieza encaja? <span lang="zh">哪一块能合上？</span></p>
            <div className="gclau__ops">{hueco.ops.map((t, n) => <button key={t} type="button" className="gclau__op" disabled={puesta === n} onClick={() => probar(n)}><Pieza t={t.replace(/,$/, "")} r={hueco.nexo ? "laton" : "laca"} junta={n === hueco.ok ? "cola" : n % 2 ? "redonda" : "recta"} /></button>)}</div></>
        )}
      </div>
    </div>
  );
}
