// v38 · Diálogos: el teatro de la clase (teatro/Escenario.jsx) y su programa. La historia de la unidad es una función más.
import * as React from "react";
import { CheckIcon } from "lucide-react";
import { CAST } from "../../lesson/StoryPlayer.jsx";
import { isLessonDone } from "../../../lib/gamification.js";
import { esMujer } from "../../../lib/lessons.js";
import { temaDeDialogo, fondoDe, repartoDe, PERSONAJES } from "../../../lib/dialogoEscena.js";
import { Escenario, quita } from "../teatro/Escenario.jsx";
import { PieSala } from "./PieSala.jsx";
import "../../../styles/v38-unidades-dialogos.css";

const frases = (n) => `${n} frases · ${n}句`;

function programa({ historia, historiaVista, dialogos, numero }) {
  const lista = dialogos.map((d, i) => {
    const lineas = d.lineas || [], nombres = [...new Set(lineas.map((l) => l.personaje))].slice(0, 3);
    return { id: d.id || `d${i}`, dialogo: d, titulo: d.titulo, zh: d.tituloChino, vista: isLessonDone(`story-${numero}-${d.id}`), fondo: fondoDe(temaDeDialogo(d.titulo, lineas.map((l) => l.texto).join(" "))).img, reparto: repartoDe(nombres, esMujer), pie: nombres.join(" · "), cuenta: frases(lineas.length) };
  });
  if (!historia) return lista;
  const quienes = new Map();
  historia.lineas.forEach((l) => CAST[l.quien]?.dibujo && quienes.set(l.nombre || CAST[l.quien].name, CAST[l.quien].dibujo));
  const reparto = [...quienes].slice(0, 3).map(([nombre, id]) => ({ nombre, id, img: `pj-${id}`, ...PERSONAJES[id] }));
  return [{ id: "historia", titulo: historia.titulo, zh: historia.tituloZh, vista: historiaVista, fondo: fondoDe(temaDeDialogo(historia.titulo, historia.lineas.map((l) => l.es).join(" "))).img, reparto, pie: "Historia de la unidad · 互动故事", cuenta: historiaVista ? "" : "+15 XP" }, ...lista];
}

export function SalaDialogos({ historia, historiaVista, dialogos = [], numero, onHistoria, onDialogo, siguiente }) {
  const lista = programa({ historia, historiaVista, dialogos, numero });
  const [elegida, setElegida] = React.useState(null);
  const escena = lista.find((x) => x.id === elegida) || lista.find((x) => !x.vista) || lista[0];
  const primera = React.useRef(escena?.id);
  // Al terminar una escena no se salta sola a la siguiente: se queda la que se acaba de ver
  React.useEffect(() => setElegida((e) => e ?? primera.current), []);
  const abrir = (x) => (x.dialogo ? onDialogo(x.dialogo) : onHistoria());
  return (
    <>
      <div className="un34u-cuerpo un34u-cartelera un38d-sala" data-n={lista.length}>
        {escena ? (
          <>
            <Escenario escena={escena} onAbrir={abrir} />
            {lista.length > 0 && (
              <ul className="un38d-programa" aria-label="Programa · 节目单">
                {lista.map((x) => (
                  <li key={x.id}>
                    <button type="button" aria-pressed={x.id === escena.id} onClick={() => (x.id === escena.id ? abrir(x) : setElegida(x.id))}>
                      <span className="un38d-caras" aria-hidden="true">
                        {x.reparto.slice(0, 2).map((a) => (
                          <img key={a.nombre} src={`./dialogo/cara-${a.id}.webp`} alt="" width="44" height="44" onError={quita} />
                        ))}
                      </span>
                      <span>
                        <b>{x.titulo}</b>
                        <small>
                          {x.zh && <span lang="zh">{x.zh}</span>} <span>{x.vista ? "Vista · 已看" : x.dialogo ? `${x.dialogo.lineas?.length || 0} frases` : "Historia"}</span>
                        </small>
                      </span>
                      {x.vista && (
                        <i aria-hidden="true">
                          <CheckIcon size={16} strokeWidth={3.4} />
                        </i>
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </>
        ) : (
          <p className="un34u-vacio">Esta clase no tiene diálogos · 本课没有对话</p>
        )}
      </div>
      <PieSala accion={{ es: `Siguiente: ${siguiente.es}`, zh: `下一步：${siguiente.zh}`, ir: siguiente.ir }} />
    </>
  );
}
