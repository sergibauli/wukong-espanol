// Qué audio corresponde a cada pregunta de una tarea auditiva (modelos DELE).
//
// Los modelos traen los audios en `tarea.clips`. Hay dos casos reales:
//   · tantos clips como preguntas (diálogos cortos, mensajes, noticias): clip n = pregunta n → modo "pregunta"
//   · un solo clip para todas (entrevista, conversación, monólogo largo) → modo "grupo"
// La correspondencia no se da por supuesta: la frase de apoyo de cada pregunta tiene que estar en su clip.
// Si falla en alguna (hay modelos con los audios descolocados), la tarea pasa a modo "fijo":
// un único reproductor con todas las partes, sin decir cuál es de cada pregunta.
import { h as segmentosDeClips, j as segmentosDeGuion } from "./oficial-loader.js";

const normal = (texto) =>
  String(texto || "")
    .replace(/\[[^\]]*\]|⟨[^⟩]*⟩/g, " ")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export function fraseEnAudio(frase, audio) {
  const texto = normal(audio);
  const entera = normal(frase);
  if (entera.length > 3 && texto.includes(entera)) return true;
  return String(frase || "")
    .split(/\.\.\.|…|(?<=[.!?])\s|\/|»|«/)
    .map(normal)
    .some((trozo) => trozo.length > 6 && texto.includes(trozo));
}

const conDuracion = (clips) => {
  const conTexto = (clips || []).filter((clip) => String(clip?.transcripcion || "").trim());
  return segmentosDeClips(clips).map((segmento, i) => ({
    ...segmento,
    numero: conTexto[i]?.n ?? i + 1,
    duracion: conTexto[i]?.duracionS ?? conTexto[i]?.duracion_s ?? conTexto[i]?.duracionEstimadaS ?? null,
  }));
};

/** { modo: "pregunta" | "grupo" | "fijo", segmentos } — en modo "pregunta", segmentos[i] es el audio de items[i] */
export function audiosDeTarea(tarea) {
  const items = tarea?.items || [];
  let segmentos = conDuracion(tarea?.clips);
  if (segmentos.length) {
    if (segmentos.length === 1) return { modo: "grupo", segmentos };
    const casan =
      segmentos.length === items.length &&
      items.every(
        (item, i) =>
          Number(segmentos[i].numero) === Number(item.num) && (!item.fraseSoporte || fraseEnAudio(item.fraseSoporte, segmentos[i].texto)),
      );
    return { modo: casan ? "pregunta" : "fijo", segmentos };
  }
  // Audio escrito en la propia pregunta
  const propios = items.filter((item) => item.textoAudio);
  if (propios.length) {
    segmentos = propios.map((item, i) => ({ etiqueta: item.etiqueta || `Parte ${i + 1}`, texto: item.textoAudio, tipo: "locucion", numero: i + 1, duracion: null }));
    return { modo: propios.length === 1 ? "grupo" : propios.length === items.length ? "pregunta" : "fijo", segmentos };
  }
  return audiosDeGuion(tarea?.guion);
}

export function audiosDeGuion(guion) {
  const segmentos = segmentosDeGuion(guion).map((segmento, i) => ({ ...segmento, numero: Number((String(segmento.etiqueta || "").match(/\d+/) || [])[0]) || i + 1, duracion: null }));
  return { modo: segmentos.length > 1 ? "fijo" : "grupo", segmentos };
}

// Enunciados para relacionar (letra → texto). En muchos modelos `parejas` no trae las opciones sino la propia
// pregunta con su solución («¿Quién dice que…?» → «Mujer»): eso es la clave y no se enseña como opción.
export function enunciadosRelacionar(tarea) {
  const preguntas = new Set((tarea?.items || []).map((item) => normal(item.enunciado)));
  return (tarea?.parejas || [])
    .map((pareja, i) => ({ letra: String(pareja.corresponde || pareja.letra || "").trim() || String.fromCharCode(65 + i), texto: pareja.enunciado }))
    .filter((pareja) => pareja.texto && !preguntas.has(normal(pareja.texto)))
    .sort((a, b) => a.letra.localeCompare(b.letra));
}
