// Raíz + terminación: se coge una terminación del estante y entra en la mortaja de la raíz.
import * as React from "react";
import { sfx } from "../../../lesson/fx.js";
import { Escuchar, Frase, Pieza, Segmento } from "../piezas.jsx";

export default function Ensamble({ e }) {
  const [g, setG] = React.useState(0), [m, setM] = React.useState(0), [o, setO] = React.useState(0);
  const grupo = e.grupos[g], ops = e.opciones(grupo, e.modos?.[m]), op = ops[Math.min(o, ops.length - 1)];
  const n = op.piezas.length, pegadas = n > 1 && !(op.entera && n === 1) ? [n - 2] : [];
  const palabra = op.piezas.map(([t], i) => t + (i < (op.separa || 0) ? " " : "")).join("");
  const tecla = (ev) => {
    const d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 3, ArrowUp: -3 }[ev.key];
    if (!d) return;
    ev.preventDefault(); ev.stopPropagation();
    const k = (o + d + ops.length) % ops.length;
    setO(k);
    ev.currentTarget.querySelectorAll("button")[k]?.focus();
  };
  return (
    <div className="gens">
      <Segmento etiqueta="Verbo · 动词" className="es-tira" ops={e.grupos.map((x) => [x.es, x.zh])} valor={g} alCambiar={(k) => { setG(k); setO(0); }} />
      <div className="gens__banco">
        {grupo.base && (
          <div className="gens__base">
            <span className="gens__origen" lang="es"><b>{grupo.base[0]}</b><s>{grupo.base[1]}</s></span>
            <span className="gens__nota">ellos · indefinido <i lang="zh">简单过去时</i></span>
            <Segmento etiqueta="Forma · 形式" ops={e.modos.map((x) => [x[0]])} valor={m} alCambiar={setM} />
          </div>
        )}
        <div className="gens__union">
          <Frase className="es-grande" piezas={op.piezas} pegadas={pegadas} />
          {e.vuelta && <svg className="gens__vuelta" viewBox="0 0 200 34" preserveAspectRatio="none" aria-hidden="true"><path key={o} pathLength="1" className="gtraza" d="M178 3C170 34 40 36 20 8" fill="none" stroke="var(--mad-1)" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /><path d="M14 17L19 6L31 12" fill="none" stroke="var(--mad-1)" strokeWidth="2.4" vectorEffect="non-scaling-stroke" /></svg>}
        </div>
        <p className="gens__cota"><span lang="es">{palabra}</span><Escuchar texto={palabra} /></p>
      </div>
      <p className="gayuda">{e.titRack[0]} <span lang="zh">{e.titRack[1]}</span>{e.irregularDesde <= g && <em> · raíz irregular <span lang="zh">不规则词干</span></em>}</p>
      <div className="gestante" role="radiogroup" aria-label={e.titRack.join(" · ")} onKeyDown={tecla}>
        {ops.map((x, i) => (
          <button key={x.et} type="button" role="radio" aria-checked={x === op} tabIndex={x === op ? 0 : -1} className="gbalda" onClick={() => { if (x !== op) sfx("tap"); setO(i); }}>
            <span className="gbalda__et"><span lang="es">{x.et}</span> <i lang="zh">{x.etZh}</i></span>
            <Pieza t={x.entera || x.fin.includes("…") ? x.fin : `-${x.fin}`} r="laca" ini={x.entera} fin />
          </button>
        ))}
      </div>
    </div>
  );
}
