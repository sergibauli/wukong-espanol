import * as React from "react";
import { elementoAudioExamen, useAudioExamen } from "../../../lib/audioExamen.jsx";
import { useDatoReproductor } from "../../../lib/reproductorExamen.js";
import { cargarTiempos } from "../../../lib/transcripcionViva.js";
import { turnosDeAudio } from "../../../lib/vocesDele.js";
import { cargarVocesDele } from "../../../lib/vocesDeleApp.js";

const ENTRE_TURNOS = 0.35; // la pausa del reproductor entre dos turnos
export const minutos = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

/** Segundos oídos y totales de un audio, con las duraciones medidas de sus MP3. null si falta alguna: no se inventa. */
export function useTiempoAudio(rep, pista, indice) {
  const [turnos, setTurnos] = React.useState(null); // [{ clave, dura }]
  const [van, setVan] = React.useState(0);
  const turno = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id && e.indice === indice && e.fase === "voz" ? e.turno : -1));
  const { pausado } = useAudioExamen();
  React.useEffect(() => {
    let vivo = true;
    setTurnos(null);
    Promise.all([cargarVocesDele(), cargarTiempos(pista.examenClave)]).then(([{ repartos }, tiempos]) => {
      if (!vivo || !pista.segmentos[indice]) return;
      const lista = turnosDeAudio(pista.segmentos[indice].texto, repartos?.[pista.examenClave]).map((t) => ({ clave: t.clave, dura: (tiempos[t.clave] || []).reduce((a, b) => a + b, 0) / 100 }));
      if (lista.length && lista.every((t) => t.dura > 0)) setTurnos(lista);
    });
    return () => {
      vivo = false;
    };
  }, [pista, indice]);
  React.useEffect(() => {
    if (turno < 0 || !turnos) return void setVan(0);
    const previo = turnos.slice(0, turno).reduce((s, t) => s + t.dura + ENTRE_TURNOS, 0);
    const mirar = () => {
      const audio = elementoAudioExamen();
      if (audio?.src.includes(turnos[turno]?.clave)) setVan(Math.floor(previo + Math.min(audio.currentTime, turnos[turno].dura)));
    };
    mirar();
    if (pausado) return;
    const reloj = window.setInterval(mirar, 250);
    return () => window.clearInterval(reloj);
  }, [turno, turnos, pausado]);
  if (!turnos) return null;
  const total = turnos.reduce((s, t) => s + t.dura, 0) + ENTRE_TURNOS * (turnos.length - 1);
  return { van: Math.min(van, total), total: Math.round(total) };
}
