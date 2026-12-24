import * as React from "react";
import { CAST } from "./StoryPlayer.jsx";
import { Escena, colocar } from "./Escena.jsx";
import { temaDeDialogo, fondoDe, repartoDe } from "../../lib/dialogoEscena.js";

/** Diálogo de una unidad: cada nombre recibe un personaje ilustrado según su papel y su voz. */
export function DialogStage({ story, onClose }) {
  const datos = React.useMemo(() => {
    const lineas = story.lineas;
    const voz = Object.fromEntries(lineas.map((l) => [l.nombre, CAST[l.quien]?.voice]));
    const nombres = [...new Set(lineas.filter((l) => l.quien !== "narrador").map((l) => l.nombre))].slice(0, 4);
    return {
      fondo: fondoDe(temaDeDialogo(story.titulo, lineas.map((l) => l.es).join(" "))),
      reparto: colocar(repartoDe(nombres, (n) => voz[n] === "f")),
      items: lineas.map((l) => ({ kind: "line", nombre: l.nombre, voz: voz[l.nombre], narrador: l.quien === "narrador", es: l.es, zh: l.zh })),
    };
  }, [story]);
  return (
    <Escena titulo={story.titulo} tituloZh={story.tituloZh} lugar={`${datos.fondo.es} · ${datos.fondo.zh}`} fondo={datos.fondo.img} reparto={datos.reparto} items={datos.items} xpId={`story-${story.modulo}`} textos={{ fin: "¡Diálogo completado!", finZh: "对话完成！" }} onClose={onClose} />
  );
}
