import * as React from "react";
import { PlayIcon, CheckIcon, LockIcon } from "lucide-react";
import { Emoji3D } from "../ui/Emoji3D.jsx";

// Página de una unidad en la app: cabecera compacta (insignia, nivel, título ES + 中文, progreso),
// clases como chips (con el examen al final) y el botón principal de 56 dp. Sustituye al portal
// ilustrado y al mapa de clases de la web; las pestañas de debajo son las de siempre (en estilo M3).
export function UnidadCabeceraApp({ meta, progreso, clase, info, cta, onElegir, onExamen }) {
  const [titulo, sub] = meta.titulo.split(" - ");
  const [tituloZh] = meta.tituloChino.split(" - ");
  const estado = progreso.clases.find((c) => c.n === clase) || progreso.clases[0];
  const varias = progreso.total > 1;
  const examenAbierto = progreso.completadas >= progreso.total;
  return (
    <section className="apm-cab" id="u-clases" aria-label={`Unidad ${meta.numero}`}>
      <div className="apm-cab__fila">
        <span className="apm-insignia" aria-hidden="true">
          <Emoji3D emoji={meta.icono} size={44} />
        </span>
        <div className="apm-cab__txt">
          <small>
            <b translate="no">{meta.nivel}</b> · Unidad {meta.numero}
            {varias && ` · Clase ${clase}/${progreso.total}`}
          </small>
          <h1>{titulo}</h1>
          <p lang="zh">
            {tituloZh}
            {sub && <span lang="es"> · {sub}</span>}
          </p>
        </div>
      </div>

      <div className="apm-prog" aria-label={`${progreso.completadas}/${progreso.total} clases · ${estado.hechas}/5 lecciones`}>
        <span className="ap-barra" aria-hidden="true">
          <i style={{ width: `${progreso.pct}%` }} />
        </span>
        <em>
          {progreso.completadas}/{progreso.total} clases · 课
        </em>
      </div>

      {varias && (
        <nav className="ap-chips apm-clases" aria-label="Clases · 课">
          {progreso.clases.map((c) => (
            <button key={c.n} type="button" className={`ap-chip ap-chip--filtro apm-clase ${c.n === clase ? "on" : ""} ${c.completada ? "hecha" : ""}`} aria-pressed={c.n === clase} onClick={() => onElegir(c.n)}>
              {c.completada ? <CheckIcon size={15} strokeWidth={3} /> : <b>{c.n}</b>}
              <span>{c.titulo || `Clase ${c.n}`}</span>
            </button>
          ))}
          <button type="button" className={`ap-chip ap-chip--filtro apm-clase examen ${examenAbierto ? "abierto" : ""}`} onClick={onExamen}>
            {examenAbierto ? <b translate="no">考</b> : <LockIcon size={14} />}
            <span>Examen · 考试</span>
          </button>
        </nav>
      )}

      {info && !info.todo && info.objetivo && (
        <p className="apm-objetivo">
          <b>Objetivo · 目标</b> {info.objetivo.es}
        </p>
      )}

      <button type="button" className="apm-cta" onClick={cta.accion || undefined} disabled={!cta.accion}>
        <PlayIcon size={20} fill="currentColor" /> <span>{cta.texto}</span>
      </button>
    </section>
  );
}
