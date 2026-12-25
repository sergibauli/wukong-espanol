import * as React from "react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { LessonPlayer } from "../components/lesson/LessonPlayer.jsx";
import { getDele, setDele, predict, skillStats, errorNotebook, markReviewed, weekKey, SKILLS } from "../lib/progresoDele.js";
import { nivelAlumno } from "../lib/memoriaDele.js";
import { PanelProgreso } from "../components/progreso/PanelProgreso.jsx";

const RUTAS = { "/ruta": "Ruta", "/modulos": "Unidades", "/examenes": "Ejercicios de examen", "/oficial": "Exámenes", "/juegos": "Juegos", "/pronunciacion": "Pronunciación", "/diccionarios": "Diccionario", "/mi-dele": "Cuaderno de errores", "/examinador-oral": "Examinador oral", "/audicion": "Audición con acentos" };
const DIAS = ["Lunes · 周一", "Martes · 周二", "Miércoles · 周三", "Jueves · 周四", "Viernes · 周五", "Sábado · 周六", "Domingo · 周日"];

// Plan local (sin IA): refuerza las dos destrezas más flojas
function planLocal(stats) {
  const flojas = Object.entries(stats).filter(([k]) => SKILLS[k].prueba).sort((a, b) => (a[1].pct ?? 50) - (b[1].pct ?? 50)).map(([k]) => k);
  const ir = { lectura: "/examenes", audicion: "/examenes", escritura: "/examenes", oral: "/oficial" };
  return {
    consejo: { es: `Esta semana céntrate en ${SKILLS[flojas[0]].es.toLowerCase()}: 15 minutos al día valen más que 2 horas el domingo.`, zh: `本周重点练习${SKILLS[flojas[0]].zh}：每天15分钟比周末突击两小时更有效。` },
    plan: DIAS.map((d, i) => ({ dia: d, es: i === 6 ? "Simulacro corto y repaso del cuaderno de errores" : i % 2 ? `Práctica de ${SKILLS[flojas[1]].es.toLowerCase()}` : `Una lección de la ruta + ${SKILLS[flojas[0]].es.toLowerCase()}`, zh: i === 6 ? "小型模拟考 + 复习错题本" : i % 2 ? `${SKILLS[flojas[1]].zh}练习` : `学习一课 + ${SKILLS[flojas[0]].zh}`, ir: i === 6 ? "/mi-dele" : i % 2 ? ir[flojas[1]] : "/ruta" })),
  };
}

async function planIA(level, stats, errores) {
  const { deepseekFetch, isAIAvailable } = await import("../lib/deepseekClient.js");
  if (!isAIAvailable()) return null;
  const resumen = Object.entries(stats).map(([k, v]) => `${SKILLS[k].es}: ${v.pct ?? "sin datos"}% (${v.n} respuestas)`).join("; ");
  const errs = errores.slice(0, 8).map((e) => `«${e.prompt}» → ${e.correct}`).join(" | ");
  const prompt = `Eres tutor DELE ${level} de un estudiante chino. Su progreso: ${resumen}. Errores recientes: ${errs || "ninguno"}.
Devuelve SOLO JSON: {"consejo":{"es":"consejo de la semana, concreto y útil, máx. 30 palabras","zh":"traducción"},"plan":[{"dia":"Lunes · 周一","es":"tarea concreta de 15-20 min","zh":"traducción","ir":"una de: ${Object.keys(RUTAS).join(", ")}"}]} con 7 días (lunes a domingo), priorizando sus destrezas más flojas y sus errores.`;
  const r = await deepseekFetch("", { automatica: true, body: JSON.stringify({ messages: [{ role: "user", content: prompt }], temperature: 0.7, max_tokens: 900, response_format: { type: "json_object" } }) });
  const j = JSON.parse((await r.json())?.choices?.[0]?.message?.content || "{}");
  if (!j?.consejo?.es || !Array.isArray(j.plan) || j.plan.length < 5) return null;
  j.plan = j.plan.slice(0, 7).map((p, i) => ({ dia: p.dia || DIAS[i], es: String(p.es || ""), zh: String(p.zh || ""), ir: RUTAS[p.ir] ? p.ir : "/ruta" }));
  return j;
}

const RETOS = [
  { titulo: "Mes del oído · 听力月", es: "Responde 150 preguntas de audición y lectura este mes.", zh: "本月完成150道听力和阅读题。", meta: 150 },
  { titulo: "Mes de la constancia · 坚持月", es: "Responde 300 preguntas este mes: unas 10 al día.", zh: "本月完成300道题：每天大约10道。", meta: 300 },
  { titulo: "Mes del examinador · 考官月", es: "Haz 200 preguntas y al menos 2 redacciones corregidas.", zh: "完成200道题并至少批改2篇作文。", meta: 200 },
];

export default function MiDelePage() {
  const [datos, setDatos] = React.useState(getDele);
  const [nivel, setNivel] = React.useState(() => nivelAlumno() || "A2");
  const [leccion, setLeccion] = React.useState(null);
  const [filtro, setFiltro] = React.useState("");
  const estadisticas = skillStats(nivel);
  const prevision = predict(nivel);
  const errores = errorNotebook(60).filter((error) => !filtro || error.skill === filtro);
  const semana = weekKey();
  const hoyIndice = (new Date().getDay() + 6) % 7;

  // Plan y consejo de la semana: se generan una vez por semana y se guardan
  React.useEffect(() => {
    if (datos.semanal?.semana === semana && datos.semanal?.nivel === nivel) return;
    let vivo = true;
    (async () => {
      let plan = null;
      try {
        plan = await planIA(nivel, estadisticas, errorNotebook(10));
      } catch {}
      const semanal = { semana, nivel, ia: Boolean(plan), ...(plan || planLocal(estadisticas)) };
      if (vivo) setDatos(setDele({ semanal }));
    })();
    return () => (vivo = false);
  }, [semana, nivel]);

  const reto = RETOS[new Date().getMonth() % RETOS.length];
  const inicioMes = new Date(new Date().getFullYear(), new Date().getMonth(), 1).getTime();
  const hechasMes = datos.answers.filter((respuesta) => respuesta.t >= inicioMes).length;
  const retoPct = Math.min(100, Math.round((hechasMes / reto.meta) * 100));
  const tareaHoy = datos.semanal?.plan?.[hoyIndice];
  const hayRepasables = errorNotebook(60).some((error) => Array.isArray(error.options) && error.options.length >= 2);

  const repasar = () => {
    const pool = errorNotebook(30).filter((error) => Array.isArray(error.options) && error.options.length >= 2 && Number.isInteger(error.answer));
    const elegidos = pool.slice(0, 10);
    if (!elegidos.length) return;
    setLeccion({
      id: `repaso-errores-${Date.now()}`,
      modulo: 0,
      index: 9,
      es: "Repaso de errores",
      zh: "错题复习",
      emoji: "📕",
      steps: elegidos.map((error) => ({ type: error.type === "listen" ? "listen" : "choice", prompt: error.type === "listen" ? "Escucha y elige · 听音选择" : error.prompt, speak: error.speak, options: error.options, answer: error.answer, explain: error.explain, _t: error.t })),
    });
  };

  const repaso = leccion && (
    <LessonPlayer
      lesson={leccion}
      onClose={(resultado) => {
        // Si se sale a medias (null), esos errores siguen pendientes
        if (resultado) leccion.steps.forEach((paso) => markReviewed(paso._t));
        setLeccion(null);
        setDatos(getDele());
      }}
    />
  );

  return (
    <LightShell>
      <PanelProgreso {...{ datos, nivel, setNivel, estadisticas, prevision, errores, filtro, setFiltro, reto, retoPct, hechasMes, tareaHoy, hoyIndice, hayRepasables, repasar }} rutas={RUTAS} />
      {repaso}
    </LightShell>
  );
}
