import * as React from "react";
import { Link } from "react-router";
import { ArrowRightIcon, CheckIcon, PlayIcon, RotateCcwIcon, ScrollTextIcon } from "lucide-react";
import { partes } from "./partes.js";

const contar = (c) => Object.values(c.ejercicios || {}).reduce((t, l) => t + l.length, 0);

const Aro = ({ f, hecho, children }) => (
  <span className={`un36l-aro ${hecho ? "hecho" : ""}`} aria-hidden="true">
    <svg viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="17" />
      {f > 0 && <circle cx="20" cy="20" r="17" className="v" pathLength="100" strokeDasharray={`${f * 100} 100`} />}
    </svg>
    <span>{children}</span>
  </span>
);

/** La unidad elegida, en palabras: título, lo que toca ahora, sus clases y su examen. */
export function FichaUnidad({ m, prog, toca, aprobado, proxima, onAbrir }) {
  const { titulo, sub, zh } = partes(m);
  const estado = prog.completa ? "hecha" : prog.pct > 0 ? "curso" : "pendiente";
  const seguir = prog.siguiente || prog.clases[0];
  const listo = prog.completadas >= prog.total;
  const examen = `/modulos/modulo-${m.numero}?clase=${prog.total}&tab=examen&examen=unidad`;
  return (
    <article className="un36l-ficha" aria-label={`Unidad ${m.numero}: ${titulo}`}>
      <div className="un36l-ficha__cab" key={m.numero}>
        <p className="un36l-ficha__dato">
          <b>Unidad {m.numero}</b> <span lang="zh">第{m.numero}单元</span>
          {toca && <em>{estado === "curso" ? "Sigue aquí" : "Empieza aquí"} <span lang="zh">{estado === "curso" ? "从这里继续" : "从这里开始"}</span></em>}
        </p>
        <h2 className={titulo.length > 25 || /\S{14}/.test(titulo) ? "es-largo" : ""}>{titulo}</h2>
        <p className="un36l-ficha__zh">
          <span lang="zh">{zh}</span>
          {sub && <span>{sub}</span>}
        </p>
      </div>
      <div className="un36l-acciones">
        {estado !== "hecha" || (aprobado && !proxima) ? (
          <button type="button" className="un36l-boton" onClick={() => onAbrir(m.numero, seguir?.n)}>
            {estado === "hecha" ? <RotateCcwIcon size={20} strokeWidth={2.6} aria-hidden="true" /> : <PlayIcon size={20} fill="currentColor" aria-hidden="true" />}
            {estado === "hecha" ? "Repasar · 复习" : `${estado === "curso" ? "Seguir" : "Empezar"} la clase ${seguir.n} · ${estado === "curso" ? "继续" : "开始"}`}
          </button>
        ) : (
          <>
            {aprobado ? (
              <button type="button" className="un36l-boton" onClick={() => onAbrir(proxima.numero, proxima.clase)} aria-label={`Unidad siguiente: ${proxima.numero}, ${partes(proxima).titulo} · 下一单元`}>
                Unidad {proxima.numero} · 下一单元
                <ArrowRightIcon size={20} strokeWidth={2.8} aria-hidden="true" />
              </button>
            ) : (
              <Link className="un36l-boton" to={examen}>
                <ScrollTextIcon size={20} strokeWidth={2.4} aria-hidden="true" />
                Hacer el examen · 考试
              </Link>
            )}
            <button type="button" className="un36l-boton es-segundo" onClick={() => onAbrir(m.numero, seguir?.n)}>
              Repasar <span lang="zh">复习</span>
            </button>
          </>
        )}
      </div>
      <ul className="un36l-clases" aria-label="Clases de la unidad · 单元课程">
        {prog.clases.map((c) => (
          <li key={c.n}>
            <Link to={`/modulos/modulo-${m.numero}?clase=${c.n}`} aria-label={`Clase ${c.n}: ${c.titulo || titulo}. ${Math.round(c.fraccion * 100)}%`} title={`${c.vocabulario.length} palabras, ${c.dialogos.length} ${c.dialogos.length === 1 ? "diálogo" : "diálogos"}, ${contar(c)} ejercicios`}>
              <Aro f={c.completada ? 1 : c.fraccion} hecho={c.completada}>
                {c.completada ? <CheckIcon size={18} strokeWidth={3.4} /> : c.n}
              </Aro>
              <span className="un36l-clases__txt">
                <b>{c.titulo || titulo}</b>
                <small lang="zh">{c.tituloChino || zh}</small>
              </span>
              <span className="un36l-clases__min">{c.minutos || 50} min</span>
            </Link>
          </li>
        ))}
        <li>
          <Link to={examen} aria-label={`Examen de la unidad · 单元考试. ${aprobado ? "Aprobado" : listo ? "Listo para hacerlo" : "Mejor después de las clases"}`}>
            <Aro f={aprobado ? 1 : 0} hecho={aprobado}>
              {aprobado ? <CheckIcon size={18} strokeWidth={3.4} /> : <i translate="no">考</i>}
            </Aro>
            <span className="un36l-clases__txt">
              <b>Examen de la unidad</b>
              <small lang="zh">单元考试</small>
            </span>
            <span className="un36l-clases__min">{aprobado ? "Aprobado" : listo ? "Listo" : "Al final"}</span>
          </Link>
        </li>
      </ul>
    </article>
  );
}
