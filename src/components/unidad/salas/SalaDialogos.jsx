// v34 · Diálogos: la cartelera del teatro. La historia de la unidad abre el programa; debajo, las escenas de la clase.
import * as React from "react";
import { PlayIcon, CheckIcon } from "lucide-react";
import { Emoji3D } from "../../ui/Emoji3D.jsx";
import { CAST } from "../../lesson/StoryPlayer.jsx";
import { TarjetasDialogo } from "../../lesson/TarjetasDialogo.jsx";
import { PieSala } from "./PieSala.jsx";

export function SalaDialogos({ historia, historiaVista, dialogos = [], numero, onHistoria, onDialogo, siguiente }) {
  const reparto = historia ? [...new Set(historia.lineas.map((l) => l.quien))].filter((q) => CAST[q] && q !== "narrador") : [];
  return (
    <>
      <div className="un34u-cuerpo un34u-cartelera">
        {historia && (
          <button type="button" className="un34u-funcion" onClick={onHistoria}>
            <span className="un34u-funcion__escena" aria-hidden="true">
              <Emoji3D emoji={historia.escena} size={84} />
            </span>
            <span className="un34u-funcion__txt">
              <small>
                Historia de la unidad · <span lang="zh">互动故事</span>
              </small>
              <b>{historia.titulo}</b>
              <span className="un34u-funcion__reparto">
                {reparto.map((q) => (
                  <i key={q} title={CAST[q].name}>
                    <Emoji3D emoji={CAST[q].emoji} size={28} />
                  </i>
                ))}
                <em>{historiaVista ? "Vista · 已看" : "+15 XP"}</em>
              </span>
            </span>
            <span className="un34u-play" aria-hidden="true">
              {historiaVista ? <CheckIcon size={22} strokeWidth={3} /> : <PlayIcon size={22} fill="currentColor" />}
            </span>
          </button>
        )}
        {dialogos.length > 0 && <TarjetasDialogo dialogos={dialogos} numero={numero} onAbrir={onDialogo} />}
        {!historia && !dialogos.length && <p className="un34u-vacio">Esta clase no tiene diálogos · 本课没有对话</p>}
      </div>
      <PieSala accion={{ es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }} />
    </>
  );
}
