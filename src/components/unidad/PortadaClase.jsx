// v34 · Cabecera de la clase: el medallón 3D sobre el paisaje del nivel, el título, las clases en segmentos,
// el objetivo y el único botón lleno: lo que toca ahora. La misma pieza en teléfono (columna) y en PC/tableta (franja).
import * as React from "react";
import { useDobleToque, useVerTraduccion } from "./Traduccion.jsx";
import { PlayIcon, CheckIcon, ChevronRightIcon } from "lucide-react";
import { MedallonUnidad } from "../tres/index.jsx";
import { esperaMedalla } from "../tres/esperasSecciones.jsx";
import { HojaInferior } from "../app/HojaInferior.jsx";
import { ESCENAS } from "../dele/EscenasNivel.jsx";

const ESMALTES = { A1: ["#2f8f52", "#0f3a22"], A2: ["#d9782b", "#6a2a0c"], B1: ["#3f7795", "#142c3b"], B2: ["#7a3f98", "#2c0f3a"] };

const NUMEROS = ["", ..."一二三四五六七八九"];
// La misma medalla en plano: se ve mientras carga la de 3D y cuando el equipo no tiene WebGL
function MedallaPlana({ unidad, nivel, pct }) {
  const [a, b] = ESMALTES[nivel] || ESMALTES.A1;
  const d = Math.floor(unidad / 10);
  const cifra = (d > 1 ? NUMEROS[d] : "") + (d ? "十" : "") + NUMEROS[unidad % 10];
  const c = 2 * Math.PI * 88;
  return (
    <svg className="un34u-medalla" translate="no" viewBox="0 0 200 200" aria-hidden="true">
      <defs>
        <linearGradient id="un34uoro" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9a8" />
          <stop offset=".45" stopColor="#d99a2a" />
          <stop offset="1" stopColor="#7a4a0e" />
        </linearGradient>
        <radialGradient id="un34uesm" cx=".38" cy=".3" r=".9">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      <circle cx="100" cy="100" r="96" fill="url(#un34uoro)" />
      <circle cx="100" cy="100" r="88" fill="none" stroke="#4a2408" strokeWidth="9" />
      {pct > 0 && <circle cx="100" cy="100" r="88" fill="none" stroke="#ffe08a" strokeWidth="7" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, pct) / 100)} transform="rotate(-90 100 100)" />}
      <circle cx="100" cy="100" r="80" fill="url(#un34uoro)" />
      <circle cx="100" cy="100" r="72" fill="none" stroke="#6a3f0c" strokeWidth="5" strokeDasharray="7 5" />
      <circle cx="100" cy="100" r="62" fill="url(#un34uesm)" stroke="#5a340a" strokeWidth="2.5" />
      <text fill="#ffe9a8" stroke="#ffe9a8" strokeWidth="2.6" strokeLinejoin="round" textAnchor="middle" fontWeight="700">
        {[...cifra].map((x, i, l) => (
          <tspan key={i} x="100" y={100 + (i - (l.length - 1) / 2) * (l.length > 2 ? 32 : 46) + (l.length > 1 ? (l.length > 2 ? 12 : 16) : 26)} fontSize={l.length > 2 ? 34 : l.length > 1 ? 46 : 74}>
            {x}
          </tspan>
        ))}
      </text>
    </svg>
  );
}

function Clases({ progreso, clase, enFinal, onElegir, onFinal }) {
  if (progreso.total < 2) return null;
  const n = progreso.total + 1;
  const k = enFinal ? progreso.total : progreso.clases.findIndex((c) => c.n === clase);
  return (
    <div className="un34u-seg un34u-clases" role="group" aria-label="Clases de la unidad · 本单元课程" style={{ "--n": n, "--k": k }}>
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
      <span className="un34u-objetivo__tit">
        <b>{titulo}</b> <i lang="zh">{tituloZh}</i>
      </span>
      {objetivo?.es && <span className="un34u-objetivo__es">{objetivo.es}</span>}
      {objetivo?.zh && (
        <span className="un34u-objetivo__zh" lang="zh">
          {objetivo.zh}
        </span>
      )}
    </>
  );
  if (!hoja)
    return (
      <p className="un34u-objetivo" data-doble="" data-abierta={ver ? "" : undefined} title={objetivo?.zh ? "Doble clic: traducción · 双击查看翻译" : undefined} {...doble}>
        {textos}
      </p>
    );
  return (
    <>
      <button type="button" className="un34u-objetivo" aria-haspopup="dialog" onClick={() => setAbierta(true)}>
        <span>{textos}</span>
        <ChevronRightIcon size={20} aria-hidden="true" />
      </button>
      <HojaInferior abierta={abierta} onCerrar={() => setAbierta(false)} titulo="Objetivo de la clase" subtitulo="学习目标" className="un34u-hojamas">
        <div className="un34u un34u-meta">{textos}</div>
      </HojaInferior>
    </>
  );
}

export const PortadaClase = React.memo(function PortadaClase({ meta, parada, progreso, pct, clase, info, cta, enFinal, refMedallon, late, onElegir, onFinal, hoja }) {
  const [titulo, sub] = meta.titulo.split(" - ");
  const [tituloZh] = meta.tituloChino.split(" - ");
  const Escena = ESCENAS[meta.nivel] || ESCENAS.A1;
  const varias = progreso.total > 1;
  return (
    <header className="un34u-portada" id="u-clases">
      <div className="un34u-paisaje" aria-hidden="true" data-ml-quieto="">
        <Escena />
      </div>
      <div className="un34u-portada__medalla" ref={refMedallon}>
        <MedallonUnidad
          unidad={meta.numero}
          nivel={meta.nivel}
          icono={meta.icono}
          progreso={pct}
          espera={esperaMedalla(meta.numero, meta.nivel, pct, true)}
          alternativa={
            <MedallaPlana unidad={meta.numero} nivel={meta.nivel} pct={pct} />
          }
          style={{ width: "100%" }}
        />
        {late > 0 && <i key={late} className="un34u-onda" aria-hidden="true" />}
      </div>
      <div className="un34u-portada__titulo">
        <small>
          <b translate="no">{meta.nivel}</b> Unidad {meta.numero}
          {parada?.ciudad && <span> · {parada.ciudad}</span>} · {pct}%
        </small>
        <h1>{titulo}</h1>
        <p>
          <span lang="zh">{tituloZh}</span>
          {sub && <em> · {sub}</em>}
        </p>
      </div>
      <Clases progreso={progreso} clase={clase} enFinal={enFinal} onElegir={onElegir} onFinal={onFinal} />
      <Objetivo titulo={varias ? info.titulo : titulo} tituloZh={varias ? info.tituloChino : tituloZh} objetivo={info?.objetivo} hoja={hoja} />
      <button type="button" className="un34u-btn un34u-portada__cta" onClick={cta.accion || undefined} disabled={!cta.accion}>
        <PlayIcon size={22} fill="currentColor" aria-hidden="true" />
        <span>
          <b>{cta.texto}</b>
          {cta.zh && <small lang="zh">{cta.zh}</small>}
        </span>
      </button>
    </header>
  );
});
