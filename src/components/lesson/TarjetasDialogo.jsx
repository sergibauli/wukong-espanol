import * as React from "react";
import { PlayIcon, CheckIcon } from "lucide-react";
import { isLessonDone } from "../../lib/gamification.js";
import { esMujer } from "../../lib/lessons.js";
import { temaDeDialogo, fondoDe, repartoDe } from "../../lib/dialogoEscena.js";
import "../../styles/v34-unidades-dialogo.css";

/** Carteles de los diálogos de la unidad: la escena a sangre, con sus personajes, y el título encima. */
export function TarjetasDialogo({ dialogos, numero, onAbrir }) {
  return (
    <div className="un34-carteles">
      {dialogos.map((d, i) => {
        const lineas = d.lineas || [];
        const nombres = [...new Set(lineas.map((l) => l.personaje))].slice(0, 3);
        const fondo = fondoDe(temaDeDialogo(d.titulo, lineas.map((l) => l.texto).join(" ")));
        const pos = nombres.length > 2 ? [20, 50, 80] : [28, 72];
        const visto = isLessonDone(`story-${numero}-${d.id}`);
        return (
          <button key={d.id || i} type="button" className="un34-cartel" onClick={() => onAbrir(d)}>
            <span className="un34-cartel__escena" aria-hidden="true">
              <span className="un34-cartel__fondo" style={{ backgroundImage: `url(./dialogo/${fondo.img}.webp)` }} />
              {repartoDe(nombres, esMujer).map((a, k) => {
                const flip = (pos[k] < 50 && a.mira === "izq") || (pos[k] > 50 && a.mira === "der");
                return <img key={a.nombre} src={`./dialogo/${a.img}.webp`} alt="" loading="lazy" draggable={false} className={flip ? "es-espejo" : ""} style={{ left: `${pos[k]}%`, height: `${Math.max(3300 / a.cabeza, 110)}%`, translate: `-${flip ? 100 - a.cara : a.cara}% 0` }} />;
              })}
            </span>
            <span className={`un34-cartel__estado ${visto ? "is-visto" : ""}`}>
              {visto && <CheckIcon size={15} strokeWidth={3} aria-hidden="true" />}
              {visto ? "Visto · 已看" : "Nuevo · 新"}
            </span>
            <span className="un34-cartel__pie">
              <b>{d.titulo}</b>
              {d.tituloChino && <span className="es-zh">{d.tituloChino}</span>}
              <span>
                {nombres.join(" · ")} · {lineas.length} frases · {lineas.length} 句
              </span>
              <span className="un34-cartel__play" aria-hidden="true">
                <PlayIcon size={24} fill="currentColor" />
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
