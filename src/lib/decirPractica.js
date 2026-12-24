// Una palabra o una frase suelta de los exámenes de práctica: la voz grabada si existe y, si no, la del navegador.
// Va por el mismo <audio> que los audios del examen (audioExamen.jsx): nunca suenan dos cosas a la vez.
import { empezarAudioExamen, audioExamenVigente, tocarAudioExamen, terminarAudioExamen } from "./audioExamen.jsx";
import { decirNavegador, vozNavegador } from "./vozNavegador.js";
import { urlVoz } from "../components/lesson/fx.js";

/** «hermano/a» se lee «hermano, hermana»; «gemelos/as», «gemelos, gemelas» */
const legible = (t) => String(t).replace(/([\p{L}]+)os\/as\b/gu, "$1os, $1as").replace(/([\p{L}]+)o\/a\b/gu, "$1o, $1a").replace(/([\p{L}]+r)\/a\b/gu, "$1, $1a");

/** Hay que llamarla dentro del toque del alumno. */
export async function decir(texto, velocidad = 0.9) {
  vozNavegador()?.cancel();
  const sesion = empezarAudioExamen();
  try {
    const url = await urlVoz(texto);
    if (!audioExamenVigente(sesion)) return;
    if (url) await tocarAudioExamen(url, { ritmo: velocidad < 0.8 ? 0.8 : 1 });
    else await decirNavegador(legible(texto), velocidad);
  } catch {
    /* sin voz en este aparato: la palabra sigue escrita */
  } finally {
    if (audioExamenVigente(sesion)) terminarAudioExamen(sesion);
  }
}
