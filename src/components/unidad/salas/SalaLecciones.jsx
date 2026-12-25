// v38 · Lecciones: la escalinata de la academia. En cada peldaño espera un tesoro del «Viaje al Oeste»; el que toca es el único iluminado.
import * as React from "react";
import { CheckIcon, PlayIcon } from "lucide-react";
import { Tesoro, actua, useDesfile } from "../Tesoro.jsx";
import { LESSON_META } from "../../../lib/lessons.js";
import { PieSala } from "./PieSala.jsx";

export function SalaLecciones({ hechas, listo, onAbrir, siguiente }) {
  const toca = hechas.findIndex((h) => !h);
  const n = hechas.filter(Boolean).length;
  const caja = useDesfile("li > button", ".toca");
  // El tesoro empieza su acción y, sin hacer esperar, se abre la lección
  const entrar = (i, e) => {
    actua(e.currentTarget);
    setTimeout(() => onAbrir(i), window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 420);
  };
  return (
    <>
      <div className="un34u-cuerpo un34u-partida un38s-lecciones">
        <p className="un34u-pista">
          <b>{n} de 5</b> · palabras, gramática y frases · <span lang="zh">完成 {n}/5</span>
        </p>
        <ol ref={caja} style={{ "--hechas": n }}>
          {LESSON_META.map((l, i) => {
            const abierta = i === 0 || hechas[i - 1] || hechas[i];
            const clase = hechas[i] ? "hecha" : i === toca ? "toca" : abierta ? "" : "luego";
            return (
              <li key={l.key} className={clase} style={{ "--i": i }}>
                <button type="button" disabled={!listo} onClick={(e) => entrar(i, e)} onPointerEnter={(e) => e.pointerType === "mouse" && actua(e.currentTarget)}>
                  <span className="un38s-altar" aria-hidden="true">
                    <Tesoro de={l.key} />
                    {hechas[i] && (
                      <i>
                        <CheckIcon size={17} strokeWidth={4} />
                      </i>
                    )}
                  </span>
                  <span className="un38s-placa">
                    <b>
                      {i + 1}. {l.es}
                    </b>
                    <small lang="zh">{l.zh}</small>
                    <em>{hechas[i] ? "Hecha · 已完成" : i === toca ? "Ahora · +10 XP" : "+10 XP"}</em>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
      <PieSala
        accion={
          toca >= 0
            ? { es: `${toca === 0 ? "Empezar" : "Continuar"}: ${LESSON_META[toca].es}`, zh: `${toca === 0 ? "开始" : "继续"}：${LESSON_META[toca].zh}`, icono: <PlayIcon size={20} fill="currentColor" aria-hidden="true" />, ir: () => onAbrir(toca), off: !listo }
            : { es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }
        }
      />
    </>
  );
}
