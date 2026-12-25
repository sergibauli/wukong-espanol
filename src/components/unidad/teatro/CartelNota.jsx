// v38 · La nota del examen de clase o de unidad: la placa de oro (金榜) baja de sus cadenas, el sello cae y, si está aprobado, suena el tambor.
import * as React from "react";
import { toca } from "./sonidos.js";
import { sinMovimiento } from "../entrarSala.js";
import { ARTE } from "./Puerta.jsx";
import { quita } from "./Escenario.jsx";

export function CartelNota({ result, veredicto, tiempo, titulo, deClase }) {
  const { nota, apto, aciertos, total } = result;
  const hecha = nota >= 80;
  React.useEffect(() => {
    if (sinMovimiento()) return undefined;
    const ids = [setTimeout(() => toca("sello"), 820)];
    if (apto) ids.push(setTimeout(() => toca("tambor"), 1050));
    return () => ids.forEach(clearTimeout);
  }, [apto]);
  return (
    <div className="un38d-nota" data-apto={apto || undefined}>
      {apto &&
        ["es-izq", "es-der"].map((lado) => (
          <span key={lado} className={`un38d-tambor ${lado}`} aria-hidden="true">
            <i />
            <i />
            <img src={`${ARTE}tambor.webp`} alt="" onError={quita} />
          </span>
        ))}
      <div className="un38d-placa">
        <img className="un38d-placa__marco" src={`${ARTE}placa.webp`} alt="" aria-hidden="true" onError={quita} />
        <div className="un38d-placa__txt">
          <h2>
            {veredicto.es} <span lang="zh">{veredicto.zh}</span>
          </h2>
          <p className="un38d-cifra" role="img" aria-label={`Nota ${nota} de 100`}>
            <b>{nota}</b>
            <small>/100</small>
          </p>
        </div>
        <span className="un38d-estampa" role="img" aria-label={apto ? "Apto · 合格" : "No apto todavía · 加油"}>
          <img src={`./theme/sala/comun/estampa-${apto ? "apto" : "animo"}.webp`} alt="" onError={quita} />
        </span>
        <img className="un38d-cae" src={`${ARTE}sello-${deClase ? "clase" : "unidad"}.webp`} alt="" aria-hidden="true" onError={quita} />
      </div>
      <p className="un38d-meta">
        {hecha ? (
          <>
            <b>{deClase ? "Clase completada" : "Unidad completada"}</b> <span lang="zh">{deClase ? "本课已完成" : "本单元已完成"}</span>
          </>
        ) : (
          <>
            <b>{80 - nota === 1 ? "Te falta 1 punto" : `Te faltan ${80 - nota} puntos`} para completar {deClase ? "la clase" : "la unidad"}</b> <span lang="zh">还差{80 - nota}分即可完成</span>
          </>
        )}
      </p>
      <p className="un38d-de">
        {aciertos} de {total} aciertos · 答对{aciertos}题 · {tiempo}
        <br />
        {titulo}
      </p>
    </div>
  );
}
