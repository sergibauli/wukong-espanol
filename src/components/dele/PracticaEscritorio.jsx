// Práctica (#/oficial) en ordenador y tableta: un biombo lacado de cuatro hojas, una por nivel.
import * as React from "react";
import { Link } from "react-router";
import { ArrowRightIcon, Wand2Icon, CompassIcon, GaugeIcon } from "lucide-react";
import { PINTURAS } from "./PinturasBiombo.jsx";
import { Zh, useInclinacion, moverConFlechas } from "../progreso/comun.jsx";

// Otros caminos, además de los cuatro modos de la portada
const EXTRAS = [
  { to: "/generador", icono: Wand2Icon, es: "Generador de ejercicios", zh: "出题", desc: "Crea ejercicios del tema que quieras." },
  { to: "/mi-dele", icono: GaugeIcon, es: "Mi progreso", zh: "我的进度", desc: "Tu nota prevista, tu plan y tus errores." },
];

export function PracticaEscritorio({ niveles, nuevos, progreso, paso, total, hechosTotal, mediaTotal, modos }) {
  const inclinacion = useInclinacion();
  return (
    <div className="v3p gm-no-adapt v3p-hub">
      <section className="v3p-mesa">
        <header className="v3p-cab">
          <div>
            <h1>Exámenes para practicar mi nivel</h1>
            <p className="v3p-cab__sub">
              Elige tu nivel <Zh>选择级别</Zh>
              <span className="v3p-cab__dato">
                {hechosTotal ? (
                  <>
                    {hechosTotal} de {total} modelos hechos{mediaTotal != null && `, nota media ${mediaTotal} %`} <Zh>已完成{hechosTotal}套</Zh>
                  </>
                ) : (
                  <>
                    {total} modelos completos <Zh>{total}套完整试题</Zh>
                  </>
                )}
              </span>
            </p>
          </div>
          <div className="v3p-cab__acc">
            {paso.nuevo && (
              <Link to="/diagnostico" className="v3p-btn claro">
                <CompassIcon size={18} aria-hidden="true" />
                <span>
                  No sé mi nivel <Zh>水平测试</Zh>
                </span>
              </Link>
            )}
            <Link to={`/oficial/${paso.nivel}/${paso.modelo}`} className="v3p-btn oro">
              <span>
                {paso.nuevo ? "Empezar" : "Seguir"} con {paso.nivel}, modelo {paso.modelo} <Zh>{paso.nuevo ? "从这里开始" : "继续"}</Zh>
              </span>
              <ArrowRightIcon size={19} aria-hidden="true" />
            </Link>
          </div>
        </header>

        <nav className="v3p-biombo" aria-label="Niveles · 级别" {...inclinacion} onKeyDown={moverConFlechas}>
          {niveles.map((l, i) => {
            const Pintura = PINTURAS[l.key];
            const n = nuevos[l.key].length;
            const tope = 20 + n;
            const { hechos, suma } = progreso[l.key];
            const media = hechos ? Math.round(suma / hechos) : null;
            const aqui = l.key === paso.nivel;
            return (
              <Link key={l.key} to={`/oficial/${l.key}`} data-item className={`v3p-hoja ${i % 2 ? "par" : "impar"} ${aqui ? "aqui" : ""}`} data-nivel={l.key} style={{ "--i": i }}>
                <span className="v3p-hoja__pintura" aria-hidden="true">
                  <Pintura />
                </span>
                <span className="v3p-hoja__mundo" translate="no" aria-hidden="true">
                  {[...l.mundoZh].map((c, k) => (
                    <i key={k}>{c}</i>
                  ))}
                </span>
                <span className="v3p-hoja__txt">
                  {aqui && (
                    <em className="v3p-hoja__aqui">
                      {paso.nuevo ? "Empieza aquí" : "Vas por aquí"} <Zh>{paso.nuevo ? "从这里开始" : "继续"}</Zh>
                    </em>
                  )}
                  <b className="v3p-hoja__nivel">{l.key}</b>
                  <span className="v3p-hoja__nombre">
                    {l.nombre} <Zh>{l.zh}</Zh>
                  </span>
                  <span className="v3p-hoja__barra" aria-hidden="true">
                    <i style={{ width: `${Math.min(100, (hechos / tope) * 100)}%` }} />
                  </span>
                  <span className="v3p-hoja__dato">
                    {hechos ? `${hechos} de ${tope} hechos` : `${tope} modelos`}
                    {media != null ? <b>media {media} %</b> : n > 0 ? <b>{n} nuevos · 新</b> : null}
                  </span>
                </span>
              </Link>
            );
          })}
        </nav>
      </section>

      <section className="v3p-papel v3p-modos" aria-labelledby="v3p-modos-t">
        <h2 id="v3p-modos-t">
          Otras formas de prepararte <Zh>更多备考方式</Zh>
        </h2>
        <ul>
          {[...modos.map((m) => ({ ...m })), ...EXTRAS].map((m) => {
            const Icono = m.icono;
            return (
              <li key={m.to}>
                <Link to={m.to} className="v3p-modo">
                  <Icono size={24} strokeWidth={2} aria-hidden="true" />
                  <span>
                    <b>
                      {m.es} <Zh>{m.zh}</Zh>
                    </b>
                    <small>{m.desc}</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
