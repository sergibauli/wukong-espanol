import * as React from "react";
import { ArrowRightIcon, CheckIcon, RotateCcwIcon } from "lucide-react";
import { Rollo, Zh } from "../nueva/Marco.jsx";
import { ObjetoDestreza } from "./Objeto.jsx";
import { SECCIONES } from "./secciones.js";

// Resultado de un examen de práctica: qué está hecho, qué falta, dónde están los fallos y un solo paso siguiente.
const nombre = (id) => SECCIONES[id];

/** Qué conviene hacer ahora: terminar lo empezado, seguir en orden o volver sobre los fallos */
export function siguientePaso(partes) {
  const p = partes.find((x) => x.estado === "medias") || partes.find((x) => x.estado === "nada");
  if (p) return { id: p.id, titulo: p.estado === "medias" ? `Termina: ${nombre(p.id).es}` : `Ahora toca: ${nombre(p.id).es}`, zh: `${p.estado === "medias" ? "继续完成" : "下一步"}：${nombre(p.id).zh}`, boton: p.estado === "medias" ? ["Seguir", "继续"] : ["Empezar", "开始"] };
  const f = [...partes].filter((x) => x.fallos?.length).sort((a, b) => a.nota - b.nota)[0];
  if (f) return { id: f.id, fallo: f.fallos[0].key, titulo: `Repasa tus fallos de ${nombre(f.id).es.toLowerCase()}`, zh: `复习${nombre(f.id).zh}错题`, boton: ["Ver el primero", "看第一题"] };
  return { id: null, titulo: "¡Examen completo!", zh: "全部完成！", boton: ["Otro examen", "换一套"] };
}

export function Balance({ titulo, tema, partes, onIr, onRehacer, volverA }) {
  const paso = siguientePaso(partes);
  const hechas = partes.filter((p) => p.estado === "hecha").length;
  return (
    <div className="de34n-centro pr36-balance">
      <Rollo role="region" aria-label="Resultado · 成绩">
        <div className="pr36-cuentas">
          <header>
            <div>
              <small>{titulo}{tema ? ` · ${tema}` : ""}</small>
              <h2>{paso.titulo} <Zh>{paso.zh}</Zh></h2>
              <p>{hechas} de {partes.length} partes terminadas. Es una práctica: no equivale a la nota del DELE. <Zh>已完成{hechas}/{partes.length}项，练习分数不等于DELE成绩。</Zh></p>
            </div>
            {paso.id ? (
              <button type="button" className="de34n-lac oro" onClick={() => onIr(paso.id, paso.fallo)}><span>{paso.boton[0]} <Zh>{paso.boton[1]}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" /></button>
            ) : (
              <a className="de34n-lac oro" href={`#${volverA}`}><span>{paso.boton[0]} <Zh>{paso.boton[1]}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" /></a>
            )}
          </header>
          <ul>
            {partes.map((p) => {
              const pct = p.total ? Math.min(100, Math.round((p.hechas / p.total) * 100)) : 0;
              return (
                <li key={p.id} data-estado={p.estado}>
                  <ObjetoDestreza id={p.id} />
                  <div>
                    <h3>{nombre(p.id).es} <Zh>{nombre(p.id).zh}</Zh></h3>
                    <p>
                      {p.estado === "nada" ? <>Sin empezar <Zh>未开始</Zh></> : p.nota !== null && p.bien !== undefined ? <>{p.bien} de {p.total} bien <Zh>答对{p.bien}题</Zh></> : p.id === "vocabulario" ? <>{p.hechas} de {p.total} sabidas <Zh>已掌握</Zh></> : p.nota !== null ? <>Corregida <Zh>已批改</Zh></> : <>{p.id !== "escritura" && p.id !== "monologo" ? <>{p.hechas} de {p.total} respondidas <Zh>已答</Zh></> : p.estado === "medias" && !p.hechas ? <>Empezada <Zh>已开始</Zh></> : <>{p.hechas} de {p.total} {p.total === 1 ? "tarea" : "tareas"} <Zh>已完成{p.hechas}/{p.total}</Zh></>}</>}
                    </p>
                    <i className="pr36-barra" aria-hidden="true"><i style={{ width: `${p.nota ?? pct}%` }} /></i>
                    {p.fallos?.length > 0 && (
                      <p className="pr36-fallos">
                        <span>Fallos <Zh>错题</Zh></span>
                        {p.fallos.map((f) => <button key={f.key} type="button" onClick={() => onIr(p.id, f.key)} aria-label={`${nombre(p.id).es}, pregunta ${f.num} · 第${f.num}题`}>{f.num}</button>)}
                      </p>
                    )}
                  </div>
                  <div className="pr36-lado-nota">
                    {p.nota !== null ? <b>{p.nota}<small>/100</small></b> : p.estado === "hecha" ? <b><CheckIcon size={30} strokeWidth={3} aria-label="hecha · 已完成" /></b> : null}
                    <button type="button" onClick={() => onIr(p.id)}>{p.estado === "nada" ? "Empezar" : p.estado === "medias" ? "Seguir" : "Ver"} <Zh>{p.estado === "nada" ? "开始" : p.estado === "medias" ? "继续" : "查看"}</Zh></button>
                  </div>
                </li>
              );
            })}
          </ul>
          {partes.some((p) => p.estado !== "nada") && <button type="button" className="pr36-cero" onClick={onRehacer}><RotateCcwIcon size={17} aria-hidden="true" /> Empezar de cero <Zh>全部重来</Zh></button>}
        </div>
      </Rollo>
    </div>
  );
}
