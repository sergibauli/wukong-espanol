// Examen oral (#/examinador-oral): sala de examen con el juez Bao al otro lado de la mesa. Cinco fases: elegir, preparar,
// monólogo, conversación y corrección. El tiempo lo mide una varilla de incienso; todo lo que se mueve viene de datos reales.
import * as React from "react";
import { useSearchParams } from "react-router";
import { CheckIcon, FlameIcon, LoaderIcon, MicIcon, MicOffIcon, HourglassIcon, RefreshCwIcon, RotateCcwIcon, SquareIcon, Volume2Icon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { Interlocutor, RotuloEstado } from "../components/voz/Interlocutor.jsx";
import { Incienso, OndaMicro } from "../components/voz/Incienso.jsx";
import { useAltoUtil, useModo } from "../components/voz/useAltoUtil.js";
import { nivelMicro, useSonando } from "../components/voz/pulso.js";
import { ActaExamen } from "../components/voz/ActaExamen.jsx";
import { esLimite } from "../components/voz/limiteIA.js";
import { CuotaIA, diasParaRenovar, useCuotaIA } from "../components/ui/CuotaIA.jsx";
import { speakIA, stopSpeak } from "../components/lesson/fx.js";
import { cuotaIA, deepseekFetch, isAIAvailable, usoConversacion } from "../lib/deepseekClient.js";
import { u as useCorrection } from "../components/CorrectionDisplay.jsx";
import "../styles/v34-voz-tutor.css";
import "../styles/v34-voz-examinador.css";

const TASKS = {
  A1: {
    tarea: "Presentación personal y exposición de un tema",
    zh: "自我介绍和话题陈述",
    prep: 600,
    habla: 120,
    preguntas: 3,
    temas: ["Mi familia", "Mi casa", "Mi día a día", "Mi ciudad", "Mis comidas favoritas"],
  },
  A2: {
    tarea: "Monólogo sobre un tema y conversación",
    zh: "话题独白和对话",
    prep: 720,
    habla: 150,
    preguntas: 3,
    temas: ["Mis últimas vacaciones", "Mi trabajo o mis estudios", "Mis aficiones", "Un amigo importante", "Mi barrio"],
  },
  B1: {
    tarea: "Presentación de un tema y conversación",
    zh: "话题陈述和对话",
    prep: 900,
    habla: 180,
    preguntas: 4,
    temas: ["Las redes sociales", "Aprender idiomas", "Vivir en el extranjero", "El deporte y la salud", "El trabajo del futuro"],
  },
  B2: {
    tarea: "Valoración de propuestas y debate",
    zh: "评价建议和辩论",
    prep: 1200,
    habla: 240,
    preguntas: 4,
    temas: ["Cómo reducir el tráfico en las ciudades", "Mejorar la educación", "El turismo responsable", "La tecnología en la escuela", "Trabajar desde casa"],
  },
};

const PUNTOS_FALLBACK = [
  "Presenta el tema",
  "Da ejemplos de tu experiencia",
  "Explica ventajas e inconvenientes",
  "Termina con tu opinión",
];

const PREGUNTAS_FALLBACK = [
  "¿Por qué has elegido este tema?",
  "¿Puedes dar otro ejemplo?",
  "¿Qué opinas tú personalmente?",
  "¿Cómo era antes y cómo es ahora?",
];

const FASES = ["elegir", "preparar", "monologo", "conversacion", "corregir"];
const NOMBRES_FASE = [
  ["Elegir", "选择"],
  ["Preparar", "准备"],
  ["Monólogo", "独白"],
  ["Conversación", "对话"],
  ["Corrección", "批改"],
];

// La conversación del examen gasta una consulta y vale una hora (usoConversacion): se recuerda la que ya está pagada,
// para no avisar de más si se repite el examen enseguida.
let pagada = null;
async function pedirIA(cuerpo) {
  const uso = usoConversacion("examinador-oral"), antes = cuotaIA().usadas;
  const res = await deepseekFetch("", { uso, body: JSON.stringify(cuerpo) });
  if (cuotaIA().usadas > antes) pagada = uso;
  return res;
}
const sinCosteDeConversacion = () => !!pagada && usoConversacion("examinador-oral") === pagada;

const minutos = (s) => String(Math.round((s / 60) * 10) / 10).replace(".", ",");
const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

export default function ExaminadorOralPage() {
  const modo = useModo();
  const raiz = React.useRef(null);
  useAltoUtil(raiz);
  const { correctText, isCorrecting } = useCorrection();
  // Tarea que llega desde un examen o una unidad (?nivel=&tema=&tarea=&puntos=[…])
  const [params] = useSearchParams();
  const pNivel = TASKS[params.get("nivel")] ? params.get("nivel") : null;
  const pTema = params.get("tema") || "";
  const pPuntos = (() => {
    try {
      return JSON.parse(params.get("puntos") || "[]").filter(Boolean).slice(0, 6);
    } catch {
      return [];
    }
  })();
  const tareaExterna = params.get("tarea") || "";
  const [fase, setFase] = React.useState("elegir");
  const [nivel, setNivel] = React.useState(pNivel || "B1");
  const [tema, setTema] = React.useState(pTema || TASKS[pNivel || "B1"].temas[0]);
  const [rapido, setRapido] = React.useState(true);
  const [puntos, setPuntos] = React.useState([]);
  const [notas, setNotas] = React.useState("");
  const [segundos, setSegundos] = React.useState(0);
  const [grabando, setGrabando] = React.useState(false);
  const [transcripcion, ponerTranscripcion] = React.useState("");
  const [monologo, setMonologo] = React.useState(""); // lo dicho en el monólogo: no lo pisan las respuestas
  const [dialogo, setDialogo] = React.useState([]);
  const [preguntaActual, setPreguntaActual] = React.useState("");
  const [pensando, setPensando] = React.useState(false);
  const [correccion, setCorreccion] = React.useState(null);
  const [limitReached, setLimitReached] = React.useState(false);
  const [audiosMonologo, setAudiosMonologo] = React.useState([]);
  const [audiosRespuestas, setAudiosRespuestas] = React.useState([]);
  const [recDisponible, setRecDisponible] = React.useState(true);
  const [analizador, setAnalizador] = React.useState(null);
  const [cargando, setCargando] = React.useState(false);
  const [golpe, setGolpe] = React.useState(0);
  const [brasa, setBrasa] = React.useState(false); // el golpe prende la varilla
  const [trasGolpe, setTrasGolpe] = React.useState(false);
  const [avisoUna, setAvisoUna] = React.useState(false); // solo queda una consulta: se pregunta antes de empezar
  const [sellada, setSellada] = React.useState(false);
  const cuota = useCuotaIA(), agotada = cuota.restantes === 0;
  const sonando = useSonando();

  const timerRef = React.useRef(null);
  const mediaRecRef = React.useRef(null);
  const recRef = React.useRef(null);
  const streamRef = React.useRef(null);
  const ctxRef = React.useRef(null);
  const finalRef = React.useRef("");
  const textoRef = React.useRef(""); // copia al día para el temporizador
  const toma = React.useRef(0); // invalida lo que llegue tarde de una grabación o un examen anterior
  const examen = React.useRef(0);
  const urls = React.useRef([]);
  const hojaRef = React.useRef(null);

  const task = TASKS[nivel];
  const prepTiempo = rapido ? 60 : task.prep;
  const hablaTiempo = rapido ? 90 : task.habla;
  const setTranscripcion = (t) => ((textoRef.current = t), ponerTranscripcion(t));
  const escribir = (t) => ((finalRef.current = t && !t.endsWith(" ") ? `${t} ` : t), setTranscripcion(t));

  const pararReloj = () => (clearInterval(timerRef.current), (timerRef.current = null));
  const iniciarReloj = (total, onEnd) => {
    pararReloj();
    // se cuenta con el reloj del sistema: en segundo plano los intervalos se retrasan
    const fin = Date.now() + total * 1000;
    setSegundos(total);
    timerRef.current = setInterval(() => {
      const t = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
      setSegundos(t);
      if (t <= 0) (pararReloj(), onEnd());
    }, 250);
  };

  // Para grabadora, reconocimiento y micrófono. Con `cerrar`, lo que el reconocedor diga después ya no cuenta.
  const detenerGrabacion = (cerrar) => {
    toma.current++;
    if (mediaRecRef.current && mediaRecRef.current.state !== "inactive") {
      try { mediaRecRef.current.stop(); } catch { /* ignore */ }
    }
    mediaRecRef.current = null;
    if (recRef.current) {
      if (cerrar) recRef.current.onresult = null;
      try { recRef.current.stop(); } catch { /* ignore */ }
      recRef.current = null;
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    ctxRef.current?.close?.().catch(() => {});
    ctxRef.current = null;
    setAnalizador(null);
    setGrabando(false);
  };

  React.useEffect(() => () => {
    examen.current++;
    pararReloj();
    detenerGrabacion(true);
    stopSpeak();
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    // solo al salir de la pantalla
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // Cada fase empieza por arriba en la hoja
  React.useEffect(() => { hojaRef.current?.scrollTo?.(0, 0); }, [fase]);

  // Reconocimiento de voz continuo, si el navegador lo tiene. Sigue escribiendo detrás de lo que ya haya.
  const iniciarReconocimiento = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return;
    try {
      const rec = new SR();
      rec.lang = "es-ES";
      rec.interimResults = true;
      rec.continuous = true;
      finalRef.current = textoRef.current ? `${textoRef.current.trim()} ` : "";
      rec.onresult = (e) => {
        let interim = "";
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const r = e.results[i];
          if (r.isFinal) finalRef.current += r[0].transcript + " ";
          else interim += r[0].transcript;
        }
        setTranscripcion((finalRef.current + interim).trim());
      };
      rec.onerror = () => { /* silencioso */ };
      rec.start();
      recRef.current = rec;
    } catch { /* ignore */ }
  };

  const iniciarGrabacion = async (onDone) => {
    stopSpeak(); // que no se grabe la voz del examinador
    iniciarReconocimiento();
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) return setRecDisponible(false);
    const mia = ++toma.current, este = examen.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (mia !== toma.current) return stream.getTracks().forEach((t) => t.stop()); // ya se había pasado a otra cosa
      streamRef.current = stream;
      const mr = new MediaRecorder(stream), trozos = [];
      mr.ondataavailable = (e) => { if (e.data.size > 0) trozos.push(e.data); };
      mr.onstop = () => {
        if (!trozos.length || este !== examen.current) return;
        const url = URL.createObjectURL(new Blob(trozos, { type: mr.mimeType || "audio/webm" }));
        urls.current.push(url);
        onDone(url);
      };
      mr.start();
      mediaRecRef.current = mr;
      setGrabando(true);
      setRecDisponible(true);
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext, ctx = new Ctx(), an = ctx.createAnalyser();
        an.fftSize = 512;
        ctx.createMediaStreamSource(stream).connect(an);
        ctx.resume?.();
        ctxRef.current = ctx;
        setAnalizador(an);
      } catch { /* sin analizador no hay onda */ }
    } catch {
      if (mia !== toma.current) return;
      setRecDisponible(false);
      setGrabando(false);
    }
  };

  // pide puntos guía a la IA (o usa fallback)
  const cargarPuntos = async () => {
    // Tarea que viene de un examen o de una unidad: se respetan sus puntos
    if (pPuntos.length && tema === pTema) {
      setPuntos(pPuntos.map((p) => ({ es: p, zh: "" })));
      return;
    }

    if (!isAIAvailable()) {
      setPuntos(PUNTOS_FALLBACK.map((p) => ({ es: p, zh: "" })));
      return;
    }
    try {
      const res = await pedirIA({
          messages: [
            { role: "system", content: "Devuelve SOLO JSON válido." },
            { role: "user", content: `Nivel ${nivel}, tema "${tema}". Da 4 puntos concretos (en español, cortos) que el candidato debe cubrir en un monólogo oral, con su traducción al chino. Formato: {"puntos":[{"es":"...","zh":"..."}]}` },
          ],
          temperature: 0.6,
          max_tokens: 400,
          response_format: { type: "json_object" },
      });
      const json = await res.json();
      const content = json?.choices?.[0]?.message?.content || "{}";
      const parsed = JSON.parse(content);
      const arr = Array.isArray(parsed.puntos) ? parsed.puntos : [];
      if (arr.length >= 3) setPuntos(arr.slice(0, 4));
      else setPuntos(PUNTOS_FALLBACK.map((p) => ({ es: p, zh: "" })));
    } catch {
      setPuntos(PUNTOS_FALLBACK.map((p) => ({ es: p, zh: "" })));
    }
  };

  // inicia la prueba: el juez golpea la mesa y se enciende la varilla
  const alEmpezar = () => {
    if (cuotaIA().restantes === 0) return;
    if (cuotaIA().restantes === 1 && !sinCosteDeConversacion()) setAvisoUna(true);
    else empezar();
  };
  const empezar = async () => {
    setAvisoUna(false);
    setSellada(false);
    const este = ++examen.current;
    setTranscripcion("");
    setMonologo("");
    setDialogo([]);
    setPreguntaActual("");
    setCorreccion(null);
    setLimitReached(false);
    setAudiosMonologo([]);
    setAudiosRespuestas([]);
    setTrasGolpe(false);
    setBrasa(false);
    setCargando(true);
    setGolpe((g) => g + 1);
    const quieto = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    // primero el golpe, mirando al candidato; si la tarea tarda, después se queda pensando
    await Promise.all([cargarPuntos(), esperar(quieto ? 0 : 750).then(() => este === examen.current && setTrasGolpe(true))]);
    if (este !== examen.current) return;
    setCargando(false);
    setFase("preparar");
    iniciarReloj(prepTiempo, () => empezarMonologo());
  };

  const grabarMonologo = () => iniciarGrabacion((url) => setAudiosMonologo((a) => [...a, url]));
  const empezarMonologo = () => {
    setFase("monologo");
    setGolpe((g) => g + 1);
    iniciarReloj(hablaTiempo, () => finalizarMonologo());
    grabarMonologo();
  };

  const finalizarMonologo = () => {
    pararReloj();
    detenerGrabacion(true);
    const dicho = textoRef.current.trim();
    setMonologo(dicho);
    setFase("conversacion");
    pedirPregunta(0, dicho, []);
  };

  const pedirPregunta = async (i, dicho, previa) => {
    const este = examen.current;
    escribir("");
    setPreguntaActual("");
    setPensando(true);
    let q = PREGUNTAS_FALLBACK[i % PREGUNTAS_FALLBACK.length];
    if (isAIAvailable()) {
      try {
        const res = await pedirIA({
            messages: [
              { role: "system", content: `Eres el entrevistador del examen DELE ${nivel}. Haz UNA pregunta breve y natural de seguimiento sobre lo que ha dicho el candidato, adecuada al nivel ${nivel}. Solo la pregunta.` },
              { role: "user", content: `Monólogo del candidato: ${dicho || "(sin texto)"}\nConversación previa: ${previa.map((d) => `E: ${d.q}\nC: ${d.a}`).join("\n") || "(ninguna)"}` },
            ],
            temperature: 0.7,
            max_tokens: 80,
        });
        const json = await res.json();
        const content = (json?.choices?.[0]?.message?.content || "").trim();
        if (content) q = content;
      } catch { /* fallback */ }
    }
    if (este !== examen.current) return;
    setPensando(false);
    setPreguntaActual(q);
    speakIA(q);
  };

  const iniciarRespuesta = () => iniciarGrabacion((url) => { const i = dialogo.length; setAudiosRespuestas((a) => [...a, { url, i }]); });

  const enviarRespuesta = () => {
    detenerGrabacion(true);
    stopSpeak();
    const todo = [...dialogo, { q: preguntaActual, a: transcripcion.trim() }];
    setDialogo(todo);
    if (todo.length >= task.preguntas) {
      setFase("corregir");
      generarCorreccion(todo);
    } else pedirPregunta(todo.length, monologo, todo);
  };

  const generarCorreccion = async (conversacion) => {
    const este = examen.current;
    setCorreccion(null);
    setSellada(false);
    if (cuotaIA().restantes === 0) return setLimitReached(true); // sin consultas no se pide: el examen se queda a la vista
    let texto = "MONÓLOGO:\n" + (monologo || "(sin grabación)") + "\n\nCONVERSACIÓN:\n";
    conversacion.forEach((d) => {
      texto += `Entrevistador: ${d.q}\nCandidato: ${d.a}\n`;
    });
    try {
      const r = await correctText(
        texto,
        "monologo",
        nivel,
        `Prueba oral DELE ${nivel}: ${tareaExterna || task.tarea}. Tema: ${tema}`,
        { nivel, puntosGuia: puntos.map((p) => p.es) }
      );
      if (este !== examen.current) return;
      if (r?.limitReached || esLimite(r?.data)) setLimitReached(true);
      else if (r?.data) {
        setCorreccion(r.data);
        if (r.data.fallo) return;
        // el veredicto: el juez golpea la mesa y en ese instante cae el sello
        setGolpe((g) => g + 1);
        await esperar(1600); // por si el 3D no está en marcha
        if (este === examen.current) setSellada(true);
      }
    } catch { /* ignore */ }
  };

  const reset = () => {
    examen.current++;
    pararReloj();
    detenerGrabacion(true);
    stopSpeak();
    urls.current.forEach((u) => URL.revokeObjectURL(u));
    urls.current = [];
    setFase("elegir");
    setTranscripcion("");
    setMonologo("");
    setDialogo([]);
    setPreguntaActual("");
    setPensando(false);
    setCorreccion(null);
    setLimitReached(false);
    setAudiosMonologo([]);
    setAudiosRespuestas([]);
    setPuntos([]);
    setNotas("");
  };

  const paso = FASES.indexOf(fase);
  const memoria = React.useRef({});
  const leerMicro = React.useMemo(() => (analizador ? () => nivelMicro(analizador, memoria.current) : undefined), [analizador]);
  const estado = grabando ? "escucha" : (cargando && trasGolpe) || pensando || (fase === "corregir" && isCorrecting) ? "piensa" : sonando ? "habla" : "turno";
  const textos = { turno: { elegir: cargando ? ["Empieza la prueba", "考试开始"] : ["Elige tu tema", "请选题"], preparar: ["Prepárate", "请准备"], monologo: ["Tienes la palabra", "请发言"], corregir: ["Fin de la prueba", "考试结束"] }[fase] || ["Tu turno", "轮到你了"], piensa: fase === "corregir" ? ["Corrigiendo", "批改中"] : cargando ? ["Prepara la tarea", "正在出题"] : ["Piensa una pregunta", "正在想问题"] };
  const conReloj = fase === "preparar" || fase === "monologo";
  const total = fase === "monologo" ? hablaTiempo : prepTiempo;
  const temas = pTema && nivel === pNivel && !task.temas.includes(pTema) ? [pTema, ...task.temas] : task.temas;

  const hojaTema = (
    <div className="vz34-e-enunciado">
      <h2>{tema}</h2>
      {puntos.length > 0 && (
        <ol>
          {puntos.map((p, i) => (
            <li key={i}>
              {p.es} {p.zh && <span lang="zh">{p.zh}</span>}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
  const sinMicro = !recDisponible && (
    <p className="vz34-e-nota aviso" role="alert">
      <MicOffIcon size={20} aria-hidden="true" />
      <span>
        No se puede usar el micrófono. Escribe lo que has dicho. <span lang="zh">无法使用麦克风，请输入你说的内容。</span>
      </span>
    </p>
  );
  const microfono = (alGrabar, es, zh) => (
    <div className="vz34-e-grabar">
      <button type="button" className={`vz34-e-mic ${grabando ? "on" : ""}`} onClick={grabando ? () => detenerGrabacion() : alGrabar} disabled={pensando}
        aria-label={grabando ? "Parar la grabación · 停止录音" : `${es} · ${zh}`}>
        {grabando ? <SquareIcon size={24} fill="currentColor" /> : <MicIcon size={30} />}
      </button>
      {grabando && analizador ? (
        <OndaMicro analizador={analizador} />
      ) : (
        <span className="vz34-e-pista">
          {grabando ? "Grabando" : es} <span lang="zh">{grabando ? "正在录音" : zh}</span>
        </span>
      )}
    </div>
  );

  return (
    <LightShell>
      <div ref={raiz} className={`vz34-e gm-no-adapt ${modo} f-${fase}`}>
        <div className="vz34-e-sala">
          <Mural />
          <Interlocutor personaje="juez" estado={estado} golpe={golpe} leerMicro={leerMicro} className="vz34-e-juez" alGolpear={() => (fase === "corregir" ? setSellada(true) : setBrasa(true))}
            onPulsar={() => (sonando ? stopSpeak() : preguntaActual && fase === "conversacion" && !grabando && speakIA(preguntaActual))}
            etiqueta={fase === "conversacion" ? "Examinador. Toca para oír otra vez la pregunta · 点击重听问题" : "Examinador: el juez Bao · 考官：包公"} />
          <h1>
            Examen oral <span lang="zh">口语考试 · {nivel}</span>
          </h1>
          <Incienso total={conReloj ? total : 1} quedan={conReloj ? segundos : fase === "elegir" ? prepTiempo : 0} encendida={conReloj ? segundos > 0 : brasa && cargando}
            etiqueta={fase === "monologo" ? "Tiempo para hablar · 发言时间" : "Tiempo de preparación · 准备时间"} />
          <RotuloEstado estado={estado} textos={textos} clase="vz34-estado" />
        </div>

        <section className="vz34-e-mesa" aria-label={`${NOMBRES_FASE[paso][0]} · ${NOMBRES_FASE[paso][1]}`}>
          <ol className="vz34-e-pasos" aria-label="Fases del examen · 考试阶段">
            {NOMBRES_FASE.map(([es, zh], i) => (
              <li key={es} className={i < paso ? "hecho" : i === paso ? "actual" : ""} aria-current={i === paso ? "step" : undefined}>
                <b>{i < paso ? <CheckIcon size={14} strokeWidth={3.5} aria-hidden="true" /> : i + 1}</b>
                <span>
                  {es} <span lang="zh">{zh}</span>
                </span>
              </li>
            ))}
          </ol>

          <div className="vz34-e-hoja" ref={hojaRef}>
            {fase === "elegir" && (
              <>
                <div className="vz34-e-nivel" role="group" aria-label="Elige tu nivel · 选择你的级别">
                  {Object.keys(TASKS).map((n) => (
                    <button key={n} type="button" aria-pressed={nivel === n} onClick={() => (setNivel(n), setTema(n === pNivel && pTema ? pTema : TASKS[n].temas[0]))}>
                      {n}
                    </button>
                  ))}
                </div>
                <p className="vz34-e-tarea">
                  <b>{tareaExterna || task.tarea}</b> {!tareaExterna && <span lang="zh">{task.zh}</span>}
                </p>
                <h2>
                  Saca tu tema <span lang="zh">抽一个话题</span>
                </h2>
                <ul className="vz34-e-varillas">
                  {temas.map((t) => (
                    <li key={t}>
                      <button type="button" aria-pressed={tema === t} onClick={() => setTema(t)}>
                        {t}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {fase === "preparar" && (
              <>
                {hojaTema}
                <label className="vz34-e-notas">
                  <span>
                    Tus notas <span lang="zh">笔记（发言时可以看）</span>
                  </span>
                  <textarea value={notas} onChange={(e) => setNotas(e.target.value)} placeholder="Palabras clave, no frases enteras · 只写关键词" />
                </label>
              </>
            )}

            {fase === "monologo" && (
              <>
                {hojaTema}
                {notas.trim() && (
                  <div className="vz34-e-notas leer">
                    <span>
                      Tus notas <span lang="zh">笔记</span>
                    </span>
                    <p>{notas}</p>
                  </div>
                )}
                {sinMicro}
                <label className="vz34-e-notas">
                  <span>
                    Lo que has dicho <span lang="zh">你的发言（可修改）</span>
                  </span>
                  <textarea value={transcripcion} onChange={(e) => escribir(e.target.value)} placeholder="Aquí aparece lo que dices. También puedes escribirlo · 语音会显示在这里，也可以打字" />
                </label>
              </>
            )}

            {fase === "conversacion" && (
              <>
                <div className="vz34-e-cuenta">
                  <p>
                    Pregunta {Math.min(dialogo.length + 1, task.preguntas)} de {task.preguntas} <span lang="zh">第{Math.min(dialogo.length + 1, task.preguntas)}题</span>
                  </p>
                  {!pensando && (
                    <button type="button" onClick={() => (sonando ? stopSpeak() : speakIA(preguntaActual))} disabled={grabando}>
                      {sonando ? <SquareIcon size={16} fill="currentColor" aria-hidden="true" /> : <Volume2Icon size={20} aria-hidden="true" />} {sonando ? "Callar" : "Oír otra vez"} <span lang="zh">{sonando ? "停止" : "再听一遍"}</span>
                    </button>
                  )}
                </div>
                <div className="vz34-e-pregunta" aria-live="polite">
                  {pensando ? (
                    <p className="espera">
                      El examinador piensa la pregunta <span lang="zh">考官正在想问题</span>
                    </p>
                  ) : (
                    <p>{preguntaActual}</p>
                  )}
                </div>
                {sinMicro}
                <label className="vz34-e-notas">
                  <span>
                    Tu respuesta <span lang="zh">你的回答（可修改）</span>
                  </span>
                  <textarea value={transcripcion} onChange={(e) => escribir(e.target.value)} disabled={pensando} placeholder="Habla o escribe · 说或写" />
                </label>
              </>
            )}

            {fase === "corregir" && (
              <>
                {isCorrecting && !correccion && (
                  <p className="vz34-e-nota" role="status">
                    <LoaderIcon size={20} className="gira" aria-hidden="true" />
                    <span>
                      El examinador corrige tu prueba. Mientras, escúchate. <span lang="zh">考官批改中，可以先回听录音。</span>
                    </span>
                  </p>
                )}
                {limitReached && (
                  <div className="vz34-e-nota" role="status">
                    <HourglassIcon size={22} aria-hidden="true" />
                    <p>
                      <b>Examen terminado, sin corrección.</b> No te quedan consultas esta semana: se renuevan el lunes. Aquí tienes todo lo que has dicho; repásalo con los puntos del tema.{" "}
                      <span lang="zh">考试完成，但本周次数已用完，无法批改，周一更新。你的发言都保留在下面。</span>
                    </p>
                  </div>
                )}
                {correccion && !correccion.fallo && <ActaExamen data={correccion} nivel={nivel} tema={tema} sellada={sellada} />}
                {correccion?.fallo && (
                  <div className="vz34-e-nota aviso" role="alert">
                    <p>
                      <b>No se ha podido corregir.</b> No se ha puesto ninguna nota y tus respuestas siguen aquí. Comprueba la conexión e inténtalo otra vez.{" "}
                      <span lang="zh">暂时无法批改，未给出分数。你的回答还在，请检查网络后重试。</span>
                      <button type="button" className="vz34-e-otra" onClick={() => generarCorreccion(dialogo)} disabled={isCorrecting}>
                        <RefreshCwIcon size={18} aria-hidden="true" /> Corregir otra vez <span lang="zh">重新批改</span>
                      </button>
                    </p>
                  </div>
                )}
                {limitReached && hojaTema}
                <div className="vz34-e-cintas">
                  <h2>
                    Escucha lo que has dicho <span lang="zh">回听你的录音</span>
                  </h2>
                  <Cinta titulo="Monólogo" zh="独白" texto={monologo} audios={audiosMonologo} />
                  {dialogo.map((d, i) => (
                    <Cinta key={i} titulo={d.q} texto={d.a} audios={audiosRespuestas.filter((a) => a.i === i).map((a) => a.url)} />
                  ))}
                  <p className="vz34-e-honesto">
                    La pronunciación y la fluidez no se puntúan automáticamente: escucha tu grabación. <span lang="zh">发音和流利度无法自动评分，请回听录音。</span>
                  </p>
                </div>
              </>
            )}
          </div>

          <footer className="vz34-e-accion">
            {fase === "elegir" && !avisoUna && (
              <>
                {agotada && !cargando && (
                  <p className="vz34-e-sincuota" role="status">
                    <b>El examen no puede empezar: no te quedan consultas.</b> Se renuevan en {diasParaRenovar(cuota)} día{diasParaRenovar(cuota) > 1 ? "s" : ""}. <span lang="zh">本周次数已用完，暂时不能考试，周一更新。</span>
                  </p>
                )}
                <div className="vz34-e-tiempos" role="group" aria-label="Tiempo · 时间">
                  <button type="button" aria-pressed={rapido} onClick={() => setRapido(true)}>
                    Rápido <span lang="zh">快速 1 + 1,5 min</span>
                  </button>
                  <button type="button" aria-pressed={!rapido} onClick={() => setRapido(false)}>
                    Oficial <span lang="zh">正式 {minutos(task.prep)} + {minutos(task.habla)} min</span>
                  </button>
                </div>
                <button type="button" className="vz34-e-si" onClick={alEmpezar} disabled={cargando || agotada}>
                  {cargando ? <LoaderIcon size={20} className="gira" aria-hidden="true" /> : agotada ? <HourglassIcon size={20} aria-hidden="true" /> : <FlameIcon size={20} aria-hidden="true" />}{" "}
                  {cargando ? "Preparando la tarea" : agotada ? "Vuelve el lunes" : "Empezar"} <span lang="zh">{cargando ? "正在准备" : agotada ? "周一再来" : "开始考试"}</span>
                </button>
                <CuotaIA variante="linea" className="vz34-e-cuota" />
              </>
            )}
            {fase === "elegir" && avisoUna && (
              <div className="vz34-e-una" role="alertdialog" aria-label="Solo queda una consulta · 只剩1次">
                <p>
                  <b>Te queda 1 consulta.</b> Vale para la conversación, pero no quedará ninguna para corregir el examen: no tendrás nota. <span lang="zh">只剩1次：可以完成对话，但不能批改，也没有分数。</span>
                </p>
                <button type="button" className="vz34-e-si" onClick={empezar} autoFocus>
                  Seguir sin corrección <span lang="zh">不批改，开始</span>
                </button>
                <button type="button" className="vz34-e-otra" onClick={() => setAvisoUna(false)}>
                  Ahora no <span lang="zh">先不考</span>
                </button>
              </div>
            )}
            {fase === "preparar" && (
              <button type="button" className="vz34-e-si" onClick={() => (pararReloj(), empezarMonologo())}>
                <MicIcon size={20} aria-hidden="true" /> Empezar a hablar <span lang="zh">开始说</span>
              </button>
            )}
            {fase === "monologo" && (
              <>
                {microfono(grabarMonologo, "Seguir grabando", "继续录音")}
                <button type="button" className="vz34-e-si" onClick={finalizarMonologo}>
                  Terminar <span lang="zh">结束</span>
                </button>
              </>
            )}
            {fase === "conversacion" && (
              <>
                {microfono(iniciarRespuesta, "Responder hablando", "语音回答")}
                <button type="button" className="vz34-e-si" onClick={enviarRespuesta} disabled={!transcripcion.trim() || pensando}>
                  Responder <span lang="zh">回答</span>
                </button>
              </>
            )}
            {fase === "corregir" && (
              <button type="button" className="vz34-e-si" onClick={reset}>
                <RotateCcwIcon size={20} aria-hidden="true" /> Otra vez <span lang="zh">再来一次</span>
              </button>
            )}
          </footer>
        </section>
      </div>
    </LightShell>
  );
}

function Cinta({ titulo, zh, texto, audios }) {
  return (
    <div className="vz34-e-cinta">
      <h3>
        {titulo} {zh && <span lang="zh">{zh}</span>}
      </h3>
      {texto && <p>{texto}</p>}
      {audios.map((u) => (
        <audio key={u} controls src={u} aria-label={titulo} />
      ))}
      {!audios.length && (
        <small>
          Sin grabación <span lang="zh">没有录音</span>
        </small>
      )}
    </div>
  );
}

// Mural del tribunal (海水朝日): el sol naciente detrás del juez y el mar en escamas
function Mural() {
  const olas = [];
  for (let f = 0; f < 5; f++) for (let c = -1; c < 21; c++) olas.push([c * 60 + (f % 2) * 30, 400 + f * 26, f]);
  return (
    <svg className="vz34-e-mural" viewBox="0 0 1200 560" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <defs>
        <radialGradient id="vz34-sol" cx=".5" cy=".42"><stop offset="0" stopColor="#ffdf8e" /><stop offset=".55" stopColor="#f0a03c" /><stop offset="1" stopColor="#d8571f" /></radialGradient>
      </defs>
      {Array.from({ length: 24 }, (_, i) => <path key={i} d="M600 250L588 -420h24z" fill="#f2c14e" opacity=".1" transform={`rotate(${i * 15} 600 250)`} />)}
      <circle cx="600" cy="250" r="228" fill="url(#vz34-sol)" />
      <circle cx="600" cy="250" r="240" fill="none" stroke="#f2c14e" strokeWidth="3" />
      {olas.map(([x, y, f], i) => (
        <g key={i} fill="none" stroke="#f2c14e" strokeWidth="2">
          <circle cx={x} cy={y} r="34" fill={["#173a52", "#143349", "#112c40", "#0e2537", "#0b1e2e"][f]} />
          <circle cx={x} cy={y} r="24" opacity=".6" />
          <circle cx={x} cy={y} r="14" opacity=".4" />
        </g>
      ))}
    </svg>
  );
}
