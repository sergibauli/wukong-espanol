import * as React from "react";
import { Escena, colocar } from "./Escena.jsx";
import { temaDeDialogo, fondoDe, PERSONAJES } from "../../lib/dialogoEscena.js";

// Reparto fijo de personajes de las historias (dibujo = personaje ilustrado de public/dialogo/)
export const CAST = {
  lucia: { voice: "f", name: "Lucía", emoji: "👩‍🦰", color: "#ff7a1a", from: "Madrid", dibujo: "rosa" },
  liwei: { name: "Li Wei", emoji: "👨", color: "#1cb0f6", from: "上海", dibujo: "chico" },
  carlos: { name: "Carlos", emoji: "🧔", color: "#58cc02", from: "México", dibujo: "vendedor" },
  mei: { voice: "f", name: "Mei", emoji: "👧", color: "#ce82ff", from: "北京", dibujo: "azul" },
  carmen: { voice: "f", name: "Carmen", emoji: "👵", color: "#ff4b8b", from: "Sevilla", dibujo: "senora" },
  narrador: { name: "Narrador", emoji: "🐵", color: "#ffc800", from: "" },
};

/** Historia interactiva: escena por turnos con voz y preguntas de comprensión en su momento. */
export function StoryPlayer({ story, onClose }) {
  const datos = React.useMemo(() => {
    const items = [];
    story.lineas.forEach((l, i) => {
      const quien = CAST[l.quien];
      items.push({ kind: "line", nombre: l.nombre || quien?.name || "", voz: quien?.voice, narrador: l.quien === "narrador", es: l.es, zh: l.zh });
      story.preguntas?.filter((q) => q.despues === i).forEach((q) => items.push({ kind: "q", ...q }));
    });
    const vistos = new Map();
    story.lineas.forEach((l) => {
      const c = CAST[l.quien];
      if (c?.dibujo) vistos.set(l.nombre || c.name, c.dibujo);
    });
    const reparto = colocar([...vistos].map(([nombre, id]) => ({ nombre, id, img: `pj-${id}`, ...PERSONAJES[id] })));
    const fondo = fondoDe(temaDeDialogo(story.titulo, story.lineas.map((l) => l.es).join(" ")));
    return { items, reparto, fondo };
  }, [story]);
  return (
    <Escena titulo={story.titulo} tituloZh={story.tituloZh} fondo={datos.fondo.img} reparto={datos.reparto} items={datos.items} xpId={`story-${story.modulo}`} textos={{ fin: "¡Historia completada!", finZh: "故事完成！" }} moraleja={story.moraleja} onClose={onClose} />
  );
}
