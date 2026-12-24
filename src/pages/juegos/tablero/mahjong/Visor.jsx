// Visor: la ficha elegida (o la pareja recién hecha) en grande, entera, con su chino y su botón de escuchar.
import * as React from "react";
import { Volume2Icon } from "lucide-react";
import { TIPOS } from "../../../../lib/mahjong.js";
import { speak } from "../../../../components/lesson/fx.js";

const talla = (t) => (t.length > 15 ? " es-larga" : t.length > 9 ? " es-media" : "");
export const textoVoz = (x) => [[x.a, x.la], [x.b, x.lb]].filter(([, l]) => l === "es").map(([t]) => t).join(x.kind === "qa" || x.kind === "rel" ? ". " : " ");

export function BotonOir({ texto, className = "" }) {
  return (
    <button type="button" className={`jt34-mahjong-oir ${className}`} onClick={() => speak(texto, 0.9)} aria-label={`Escuchar «${texto}» · 听`} title="Escuchar · 听">
      <Volume2Icon size={22} aria-hidden="true" />
    </button>
  );
}

function Palabra({ t, lang, tono }) {
  return <b className={`jt34-mahjong-palabra es-${tono}${talla(t)}`} lang={lang === "zh" ? "zh-CN" : "es"} translate="no">{t}</b>;
}

export function Visor({ ficha, pareja, mono, fijo, posibles }) {
  if (ficha && !fijo) {
    const tipo = TIPOS[ficha.kind] || TIPOS.vocab, aviso = mono.pose === "serio" && mono.es;
    return (
      <section className="jt34-mahjong-visor" aria-live="polite" key="ficha">
        <div className="jt34-mahjong-visor__texto" key={ficha.id}>
          <Palabra t={ficha.t} lang={ficha.lang} tono={ficha.tono} />
          <p>{aviso ? <><strong>{mono.es}</strong> {mono.zh}</> : <>{tipo.es}: busca su pareja <span>{tipo.zh}：找到它的配对</span></>}</p>
        </div>
        {ficha.lang === "es" && <BotonOir texto={ficha.t} />}
      </section>
    );
  }
  if (pareja && !fijo) {
    const dosEs = pareja.la === "es" && pareja.lb === "es";
    return (
      <section className="jt34-mahjong-visor es-pareja" aria-live="polite" key="pareja">
        <div className="jt34-mahjong-visor__texto" key={pareja.a + pareja.b}>
          <span className="jt34-mahjong-dupla">
            <Palabra t={pareja.a} lang={pareja.la} tono={dosEs ? "jade" : pareja.la} /> <Palabra t={pareja.b} lang={pareja.lb} tono={pareja.lb} />
          </span>
          <p>{dosEs && pareja.zh ? <span lang="zh-CN">{pareja.zh}</span> : <>Pieza de jade ganada <span>赢得一块玉</span></>}</p>
        </div>
        <BotonOir texto={textoVoz(pareja)} />
      </section>
    );
  }
  return (
    <section className="jt34-mahjong-visor es-mono" aria-live="polite" key="mono">
      <img src={`./mono/${mono.pose}.webp`} alt="" key={mono.pose} />
      <div className="jt34-mahjong-visor__texto" key={mono.id}>
        {mono.es ? <p className="es-dicho"><strong>{mono.es}</strong> <span>{mono.zh}</span></p> : <p className="es-dicho"><strong>Toca una ficha libre.</strong> <span>点一张可选的牌。</span></p>}
        {!fijo && <p>{posibles === 1 ? "Queda 1 pareja a la vista" : `Hay ${posibles} parejas a la vista`} <span>现在可配 {posibles} 对</span></p>}
      </div>
    </section>
  );
}
