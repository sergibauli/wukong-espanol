// Cómo va el alumno en un nivel: su media de lectura y de auditiva en los modelos corregidos y, si una flojea, por dónde entrenarla.
import { Link } from "react-router";
import { ArrowRightIcon } from "lucide-react";
import { pulsoDe } from "../../lib/oficialMio.js";
import { simulacroPara } from "../../lib/practica.js";

const DESTREZAS = [
  ["lectura", "Lectura", "阅读"],
  ["audicion", "Auditiva", "听力"],
];

export function PulsoNivel({ nivel, resultados }) {
  const p = pulsoDe(resultados);
  if (!p) return null;
  const id = p.floja && simulacroPara(nivel, p.floja);
  return (
    <ul className="pr36-pulso" aria-label={`Tu media en ${nivel} · ${nivel}平均成绩`}>
      {DESTREZAS.map(([k, es, zh]) => {
        const v = p[k];
        const dentro = (
          <>
            <span>
              {es} <span lang="zh-CN">{zh}</span>
            </span>
            <b>{v === null ? <>sin hacer <span lang="zh-CN">未做</span></> : `${v} %`}</b>
            <i aria-hidden="true">{v !== null && <i style={{ width: `${v}%` }} />}</i>
          </>
        );
        return (
          <li key={k} data-floja={k === p.floja || undefined}>
            {k === p.floja && id ? (
              <Link to={`/examenes/${nivel}/${id}?p=${k}`}>
                {dentro}
                <em>
                  Entrenar <span lang="zh-CN">去练</span> <ArrowRightIcon size={16} aria-hidden="true" />
                </em>
              </Link>
            ) : (
              <div>{dentro}</div>
            )}
          </li>
        );
      })}
    </ul>
  );
}
