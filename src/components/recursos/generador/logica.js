// v34 · Generador: prompt, comprobación e historial (lo de siempre) y la forja con sus fases reales.
import * as React from "react";
import { c as generarConCache, e as extraerJson, a as pedirIA } from "../../../lib/ai-generator.js";
const CLAVE_HISTORIAL = "dele_generated_content_v1";
export const NIVELES = ["A1", "A2", "B1", "B2"];
export function leerHistorial() {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_HISTORIAL) || "[]");
  } catch {
    return [];
  }
}
export function guardarHistorial(lista) {
  try {
    localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(lista));
  } catch {}
}
const system =
  "Eres un generador experto de exámenes DELE de español para estudiantes chinos. Devuelve SOLO un objeto JSON válido, sin markdown, sin comentarios y sin texto fuera del JSON. El contenido debe ser completo y desarrollado, NUNCA vacío.";
function crearPrompt(tema, nivel) {
  const user = `Genera un examen DELE completo de nivel ${nivel} sobre el tema "${tema}". Escribe TODO el contenido en español (los campos "chinese" en chino). Devuelve únicamente un JSON con exactamente esta estructura, con contenido real y desarrollado en cada campo (nada de arrays vacíos, nada de repetir solo el título):

{
  "theme": "${tema}",
  "level": "${nivel}",
  "vocabulary": [ 8 objetos, cada uno así: {"word": "una palabra del tema en español", "definition": "definición breve en español", "chinese": "中文翻译", "example": "una frase de ejemplo en español usando la palabra"} ],
  "reading": {
    "textType": "artículo",
    "title": "un título para la lectura",
    "text": "un texto completo de 120 a 180 palabras en español sobre el tema",
    "questions": [ 5 objetos, cada uno: {"question": "pregunta de comprensión en español", "options": ["a) opción 1", "b) opción 2", "c) opción 3", "d) opción 4"], "correctAnswer": 0, "explanation": "explicación breve de la respuesta correcta"} ]
  },
  "listening": {
    "title": "un título para la audición",
    "transcription": "un texto hablado completo de 80 a 120 palabras en español sobre el tema",
    "questions": [ 5 objetos, cada uno: {"question": "pregunta en español", "options": ["a) ...", "b) ...", "c) ...", "d) ..."], "correctAnswer": 0} ]
  },
  "writing": {
    "optionA": {"title": "título de la tarea de escritura A", "description": "descripción de lo que debe escribir"},
    "optionB": {"title": "título de la tarea de escritura B", "description": "descripción de lo que debe escribir"}
  },
  "monologue": {
    "topic1": {"title": "tema para hablar 2 minutos", "description": "instrucciones del monólogo"},
    "topic2": {"title": "otro tema para hablar 2 minutos", "description": "instrucciones del monólogo"}
  },
  "interaction": {
    "situation": "una situación de conversación con el examinador",
    "questions": [ 3 objetos, cada uno: {"question": "pregunta del examinador en español", "help": "ayuda breve", "usefulPhrases": ["frase útil 1", "frase útil 2", "frase útil 3", "frase útil 4"]} ]
  }
}

IMPORTANTE: "correctAnswer" es un número entero de 0 a 3 (el índice de la opción correcta). No escribas explicaciones fuera del JSON.`;
  return {
    system,
    user,
  };
}
const examenCompleto = (examen) =>
  examen &&
  Array.isArray(examen.vocabulary) &&
  examen.vocabulary.length >= 5 &&
  examen.reading?.text?.length > 60 &&
  Array.isArray(examen.reading?.questions) &&
  examen.reading.questions.length >= 3 &&
  Array.isArray(examen.listening?.questions) &&
  examen.listening.questions.length >= 3;

export const INTENTOS = 3;
/**
 * Genera el examen. `paso` dice lo que está pasando de verdad: { intento, que: "pedir" | "comprobar" }.
 * estado: reposo → forja → hecho | error
 */
export function useForja() {
  const [forja, setForja] = React.useState({ estado: "reposo", paso: null, error: "", examen: null, tema: "", nivel: "A1" });
  const vuelta = React.useRef(0);
  const generar = React.useCallback(async (temaBruto, nivel) => {
    const tema = temaBruto.trim(), mia = ++vuelta.current;
    const poner = (cambio) => { if (mia === vuelta.current) setForja((f) => ({ ...f, ...cambio })); };
    setForja({ estado: "forja", paso: { intento: 1, que: "pedir" }, error: "", examen: null, tema, nivel });
    try {
      const { system, user } = crearPrompt(tema, nivel);
      // La primera petición lleva ya la estructura del examen y se guarda en la caché del navegador (repetir tema no gasta)
      let respuesta = await generarConCache("examen", user, system);
      poner({ paso: { intento: 1, que: "comprobar" } });
      let resultado = extraerJson(respuesta);
      for (let intento = 2; intento <= INTENTOS && !examenCompleto(resultado); intento++) {
        poner({ paso: { intento, que: "pedir" } });
        respuesta = await pedirIA(system, user);
        poner({ paso: { intento, que: "comprobar" } });
        resultado = extraerJson(respuesta);
      }
      if (examenCompleto(resultado)) poner({ estado: "hecho", paso: null, examen: resultado });
      else poner({ estado: "error", paso: null, error: "No se ha podido generar un examen completo tras 3 intentos. Prueba otro tema o reintenta · 未能生成完整考试（已重试3次）" });
    } catch (fallo) {
      poner({ estado: "error", paso: null, error: fallo.message || "Error" });
    }
  }, []);
  const limpiar = React.useCallback(() => { vuelta.current++; setForja((f) => ({ ...f, estado: "reposo", paso: null, error: "", examen: null })); }, []);
  React.useEffect(() => () => { vuelta.current++; }, []);
  return { ...forja, generar, limpiar };
}
