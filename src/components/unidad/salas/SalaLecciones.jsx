// v34 · Lecciones: la escalinata de la academia. Cinco peldaños; el que toca es el único iluminado.
import * as React from "react";
import { CheckIcon, PlayIcon } from "lucide-react";
import { Emoji3D } from "../../ui/Emoji3D.jsx";
import { LESSON_META } from "../../../lib/lessons.js";
import { PieSala } from "./PieSala.jsx";

export function SalaLecciones({ hechas, listo, onAbrir, siguiente }) {
  const toca = hechas.findIndex((h) => !h);
  const n = hechas.filter(Boolean).length;
  return (
    <>
      <div className="un34u-cuerpo un34u-escalinata">
        <p className="un34u-pista">
          <b>{n} de 5</b> · palabras, gramática y frases · <span lang="zh">完成 {n}/5</span>
        </p>
        <ol style={{ "--hechas": n }}>
          {LESSON_META.map((l, i) => {
            const abierta = i === 0 || hechas[i - 1] || hechas[i];
            const clase = hechas[i] ? "hecha" : i === toca ? "toca" : abierta ? "" : "luego";
            return (
              <li key={l.key} className={clase} style={{ "--i": i }}>
                <button type="button" disabled={!listo} onClick={() => onAbrir(i)}>
                  <span className="un34u-peldano" aria-hidden="true">
                    <Emoji3D emoji={l.emoji} size={128} style={{ width: "var(--e)", height: "var(--e)" }} />
                    {hechas[i] && (
                      <i>
                        <CheckIcon size={14} strokeWidth={4} />
                      </i>
                    )}
                  </span>
                  <span className="un34u-peldano__txt">
                    <b>
                      {i + 1}. {l.es}
                    </b>
                    <small lang="zh">{l.zh}</small>
                  </span>
                  <em>{hechas[i] ? "Hecha · 已完成" : i === toca ? "Ahora · +10 XP" : "+10 XP"}</em>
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
