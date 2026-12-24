// v34 · Cabecera de la clase, en palabras: qué unidad es, sus clases, el objetivo y el único botón lleno: lo que toca ahora.
// Es una placa de laca sobre el mundo de la unidad (components/unidades/Diorama.jsx), en teléfono y en PC/tableta.
import * as React from "react";
import { useDobleToque, useVerTraduccion } from "./Traduccion.jsx";
import { PlayIcon, CheckIcon, ChevronRightIcon } from "lucide-react";
import { HojaInferior } from "../app/HojaInferior.jsx";

function Clases({ progreso, clase, enFinal, onElegir, onFinal }) {
  if (progreso.total < 2) return null;
  const n = progreso.total + 1;
  const k = enFinal ? progreso.total : progreso.clases.findIndex((c) => c.n === clase);
  return (
    <div className="un34u-seg un34p-segmentos" role="group" aria-label="Clases de la unidad · 本单元课程" style={{ "--n": n, "--k": k }}>
      {progreso.clases.map((c) => (
        <button key={c.n} type="button" aria-pressed={!enFinal && c.n === clase} aria-label={`Clase ${c.n}: ${c.titulo}${c.completada ? " · 已完成" : ""}`} onClick={() => onElegir(c.n)}>
          <b>
            {c.completada && <CheckIcon size={16} strokeWidth={3.6} aria-hidden="true" />}Clase {c.n}
          </b>
        </button>
      ))}
      <button type="button" aria-pressed={enFinal} onClick={onFinal} title={progreso.completadas >= progreso.total ? undefined : "Mejor después de las clases · 建议先完成课程"} aria-label="Examen final de la unidad · 单元考试">
        <b>Final</b>
      </button>
    </div>
  );
}

// Qué se aprende en esta clase, en los dos idiomas. En el teléfono es una fila que abre el texto entero
function Objetivo({ titulo, tituloZh, objetivo, hoja }) {
  const [abierta, setAbierta] = React.useState(false);
  const ver = useVerTraduccion();
  const doble = useDobleToque();
  const textos = (
    <>
      <span className="un34p-objetivo__tit">
        <b>{titulo}</b> <i lang="zh">{tituloZh}</i>
      </span>
      {objetivo?.es && <span className="un34p-objetivo__es">{objetivo.es}</span>}
      {objetivo?.zh && (
        <span className="un34p-objetivo__zh" lang="zh">
          {objetivo.zh}
        </span>
      )}
    </>
  );
  if (!hoja)
    return (
      <p className="un34p-objetivo" data-doble="" data-abierta={ver ? "" : undefined} title={objetivo?.zh ? "Doble clic: traducción · 双击查看翻译" : undefined} {...doble}>
        {textos}
      </p>
    );
  return (
    <>
      <button type="button" className="un34p-objetivo" aria-haspopup="dialog" onClick={() => setAbierta(true)}>
        <span>{textos}</span>
        <ChevronRightIcon size={20} aria-hidden="true" />
      </button>
      <HojaInferior abierta={abierta} onCerrar={() => setAbierta(false)} titulo="Objetivo de la clase" subtitulo="学习目标" className="un34u-hojamas">
        <div className="un34u un34u-meta">{textos}</div>
      </HojaInferior>
    </>
  );
}

export const PortadaClase = React.memo(function PortadaClase({ meta, parada, progreso, pct, clase, info, cta, enFinal, refSol, late, onElegir, onFinal, hoja }) {
  const [titulo, sub] = meta.titulo.split(" - ");
  const [tituloZh] = meta.tituloChino.split(" - ");
  const varias = progreso.total > 1;
  return (
    <header className="un34p-portada" id="u-clases">
      <div className="un34p-portada__titulo">
        <p className="un34p-portada__dato">
          <span className="un34p-sol" ref={refSol} role="img" aria-label={`${pct}% de la unidad · 已完成 ${pct}%`}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              <circle cx="20" cy="20" r="17" />
              {pct > 0 && <circle cx="20" cy="20" r="17" className="v" pathLength="100" strokeDasharray={`${Math.min(100, pct)} 100`} />}
            </svg>
            <b aria-hidden="true">{pct}%</b>
            {late > 0 && <i key={late} className="un34u-onda" aria-hidden="true" />}
          </span>
          <span>
            <b translate="no">{meta.nivel}</b>, unidad {meta.numero}
            {parada?.ciudad && <em> {parada.ciudad}</em>}
          </span>
        </p>
        <h1 className={titulo.length > 24 || /\S{14}/.test(titulo) ? "es-largo" : ""}>{titulo}</h1>
        <p className="un34p-portada__zh">
          <span lang="zh">{tituloZh}</span>
          {sub && <span>{sub}</span>}
        </p>
      </div>
      <Clases progreso={progreso} clase={clase} enFinal={enFinal} onElegir={onElegir} onFinal={onFinal} />
      <Objetivo titulo={varias ? info.titulo : titulo} tituloZh={varias ? info.tituloChino : tituloZh} objetivo={info?.objetivo} hoja={hoja} />
      <button type="button" className="un34u-btn un34p-portada__cta" onClick={cta.accion || undefined} disabled={!cta.accion}>
        <PlayIcon size={22} fill="currentColor" aria-hidden="true" />
        <span>
          <b>{cta.texto}</b>
          {cta.zh && <small lang="zh">{cta.zh}</small>}
        </span>
      </button>
    </header>
  );
});
