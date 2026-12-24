// La repisa: todas las palabras y frases de la sílaba, en fichas de color que se deslizan. Tocar una la practica.
import * as React from "react";
import { CheckIcon, ChevronLeftIcon, ChevronRightIcon, RotateCcwIcon } from "lucide-react";
import { cargarSilabas, materialDe, silabasCargadas } from "../datos.js";
import { conFlechas } from "../Sonidos.jsx";
import { cortable, Resaltar } from "../textos.jsx";

const ESTADO = { true: "bien", micro: "bien", yo: "yo", false: "mal" };

/** paso: el que se practica ({ kind, es }) · resultados: por texto · onElegir({ es, zh }, kind) */
export function Repisa({ silaba, paso, resultados, quieto, onElegir }) {
  const [completas, setCompletas] = React.useState(silabasCargadas);
  React.useEffect(() => {
    if (completas) return undefined;
    let vivo = true;
    cargarSilabas().then((ok) => vivo && ok && setCompletas(true));
    return () => void (vivo = false);
  }, [completas]);
  const { palabras, frases } = React.useMemo(() => materialDe(silaba), [silaba, completas]);
  const [frase, setFrase] = React.useState(paso.kind === "frase");
  React.useEffect(() => setFrase(paso.kind === "frase"), [paso.kind, silaba]);
  const fichas = frase ? frases.map((x) => ({ ...x, kind: "frase" })) : [{ es: silaba.s, zh: "音节", kind: "silaba" }, ...palabras.filter((x) => x.es !== silaba.s).map((x) => ({ ...x, kind: "palabra" }))];

  // La ficha que toca, siempre a la vista; los botones de los lados pasan de página
  const pista = React.useRef(null), [topes, setTopes] = React.useState([true, false]);
  const medir = () => { const t = pista.current; if (t) setTopes([t.scrollLeft < 8, t.scrollLeft + t.clientWidth > t.scrollWidth - 8]); };
  const ir = (left) => pista.current?.scrollTo({ left, behavior: quieto ? "auto" : "smooth" });
  React.useLayoutEffect(() => {
    const t = pista.current, b = t?.querySelector("[aria-current]");
    ir(b ? b.offsetLeft - t.clientWidth / 2 + b.offsetWidth / 2 : 0);
    medir();
  }, [paso.es, silaba, frase, completas]);
  const pasar = (d) => ir(pista.current.scrollLeft + d * pista.current.clientWidth * 0.8);

  return (
    <section className={`ve35-repisa${frase ? " is-frases" : ""}`} aria-label={`Palabras y frases con ${silaba.s} · 单词和句子`}>
      <div className="ve35-repisa__tipo" role="radiogroup" aria-label="Qué practicar · 练习内容" onKeyDown={conFlechas}>
        {[[false, "Palabras", "单词", palabras.length], [true, "Frases", "句子", frases.length]].map(([v, es, zh, n]) => (
          <button key={es} type="button" role="radio" aria-checked={frase === v} onClick={() => setFrase(v)}><b>{es}</b> <span lang="zh-Hans">{zh}</span> <small>{n}</small></button>
        ))}
      </div>
      <div className="ve35-repisa__caja">
        <button type="button" className="ve35-repisa__lado" disabled={topes[0]} onClick={() => pasar(-1)} aria-label="Anteriores · 往前"><ChevronLeftIcon size={26} aria-hidden="true" /></button>
        <div className="ve35-fichas" ref={pista} role="group" aria-label={frase ? "Frases · 句子" : "Palabras · 单词"} onScroll={medir} onKeyDown={conFlechas}>
          {fichas.map((x, i) => (
            <button key={x.es} type="button" data-color={i % 5} data-hecho={ESTADO[resultados[x.es]]} aria-current={x.es === paso.es || undefined} onClick={() => onElegir(x, x.kind)}>
              <b lang="es" translate="no"><Resaltar texto={x.kind === "palabra" ? cortable(x.es) : x.es} silaba={silaba.s} /></b>
              <span lang="zh-Hans">{x.zh}</span>
              {x.es in resultados && resultados[x.es] !== undefined && (resultados[x.es] ? <CheckIcon size={16} strokeWidth={3.5} aria-label="Dicha · 已说" /> : <RotateCcwIcon size={16} strokeWidth={3} aria-label="Repítela · 再练" />)}
            </button>
          ))}
        </div>
        <button type="button" className="ve35-repisa__lado" disabled={topes[1]} onClick={() => pasar(1)} aria-label="Siguientes · 往后"><ChevronRightIcon size={26} aria-hidden="true" /></button>
      </div>
    </section>
  );
}
