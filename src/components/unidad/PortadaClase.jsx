// v34 · Cabecera de la clase: el medallón 3D sobre el paisaje del nivel, el título, las clases en segmentos,
// el objetivo y el único botón lleno: lo que toca ahora. La misma pieza en teléfono (columna) y en PC/tableta (franja).
import * as React from "react";
import { PlayIcon, CheckIcon } from "lucide-react";
import { MedallonUnidad } from "../tres/index.jsx";
import { Aro } from "../camino/util.jsx";
import { Emoji3D } from "../ui/Emoji3D.jsx";
import { ESCENAS } from "../dele/EscenasNivel.jsx";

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
      <button type="button" aria-pressed={enFinal} onClick={onFinal} aria-label="Examen final de la unidad · 单元考试">
        <b>Final</b>
      </button>
    </div>
  );
}

export const PortadaClase = React.memo(function PortadaClase({ meta, parada, progreso, pct, clase, info, cta, enFinal, refMedallon, late, onElegir, onFinal }) {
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
          alternativa={
            <Aro pct={pct} lado={96} grosor={7}>
              <Emoji3D emoji={meta.icono} size={56} />
            </Aro>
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
      <p className="un34u-objetivo">
        <b>{varias ? info.titulo : titulo}</b>
        {info?.objetivo?.es && <span>{info.objetivo.es}</span>}
      </p>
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
