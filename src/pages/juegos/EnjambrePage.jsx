import * as React from "react";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon, GavelIcon, PlayIcon, RotateCcwIcon, SparklesIcon, XIcon } from "lucide-react";
import { LightShell } from "../../components/layout/LightShell.jsx";
import { ObjetoJuego } from "../../components/juegos/tres/index.jsx";
import { diasParaRenovar, useCuotaIA } from "../../components/ui/CuotaIA.jsx";
import { c as generarConCache, e as extraerJson, a as pedirIA } from "../../lib/ai-generator.js";
import { useSound } from "../../lib/sound.jsx";
import "../../styles/v34-juegos-palabras-enjambre.css";

// Enjambre: el Rey Mono se arranca unos pelos, sopla y salen cuatro clones (拔毛变化), cada uno con un oficio:
// uno traza el plan, otro crea la práctica, otro mira cómo respondes y el último corrige. Detrás hay cuatro papeles de la IA.
const NIVELES = ["A1", "A2", "B1", "B2"];
const AGENTES = [
  { key: "planificador", label: "Planificador", labelZh: "规划者", sello: "规", pose: "serio", haciendo: ["Traza tu plan", "制定计划"] },
  { key: "generador", label: "Generador", labelZh: "生成者", sello: "生", pose: "poder", haciendo: ["Crea ejercicios", "正在出题"] },
  { key: "evaluador", label: "Evaluador", labelZh: "评估者", sello: "评", pose: "guino", haciendo: ["Te observa", "正在观察"] },
  { key: "corrector", label: "Corrector", labelZh: "批改者", sello: "批", pose: "trofeo", haciendo: ["Te corrige", "正在批改"] },
];
// Las láminas del mono no llenan igual su lienzo: [alto del cuerpo, altura de los pies], en tanto por uno
const CUERPO = { serio: [0.71, 0.85], poder: [0.66, 0.82], guino: [0.82, 0.92], trofeo: [0.64, 0.8], feliz: [0.64, 0.81] };
const Mono = ({ pose }) => {
  const [alto, pies] = CUERPO[pose];
  const k = 0.92 / alto;
  return <img src={`./mono/${pose}.webp`} alt="" style={{ scale: `${k}`, translate: `0 ${(1 - pies) * k * 100}%` }} />;
};
const IDEAS = {
  A1: [["Presentarme y saludar", "自我介绍和问候"], ["Usar ser y estar", "使用 ser 和 estar"], ["Pedir en un restaurante", "在餐厅点餐"], ["Decir la hora", "说时间"]],
  A2: [["Dominar el pretérito indefinido", "掌握简单过去时"], ["Contar mis vacaciones", "讲述我的假期"], ["Ir de compras", "购物"], ["Dar órdenes con el imperativo", "使用命令式"]],
  B1: [["Usar el presente de subjuntivo", "使用虚拟式现在时"], ["Escribir un correo formal", "写正式邮件"], ["Distinguir por y para", "区分 por 和 para"], ["Dar mi opinión", "表达观点"]],
  B2: [["Usar el imperfecto de subjuntivo", "使用虚拟式过去未完成时"], ["Debatir con argumentos", "有理有据地辩论"], ["Formar oraciones condicionales", "使用条件句"], ["Entender expresiones idiomáticas", "理解惯用语"]],
};
const ESPERAS = {
  planning: ["计", "Trazando tu plan en tres pasos", "正在制定三步计划"],
  generating: ["题", "Creando cuatro ejercicios", "正在出四道题"],
  correcting: ["批", "Corrigiendo tus respuestas", "正在批改你的答案"],
};
const SISTEMA_PLAN =
  "Eres el agente Planificador de un enjambre de agentes de estudio de español. Devuelve SOLO JSON válido, sin markdown.";
const SISTEMA_GENERADOR = "Eres el agente Generador de ejercicios de español. Devuelve SOLO JSON válido, sin markdown.";
const SISTEMA_CORRECTOR = "Eres el agente Corrector de español. Devuelve SOLO JSON válido, sin markdown.";
const sinLetra = (t) => String(t ?? "").replace(/^\s*[a-fA-F][).]\s*/, "");
const igual = (a, b) => String(a).trim().toLowerCase().replace(/[.!?¡¿]/g, "") === String(b).trim().toLowerCase().replace(/[.!?¡¿]/g, "");

/** El monte del Rey Mono: el original ante la luna y las cuatro nubes de sus clones. Los pelos vuelan una sola vez, al desplegar. */
function Patio({ estados, fase }) {
  const entrega = { generating: [0, 1], correcting: [2, 3] }[fase]; // el rollo pasa de un clon al siguiente
  return (
    <section className="jp34-enj__patio" aria-label="Agentes · 智能体">
      <span className="jp34-enj__luna" aria-hidden="true" />
      <svg className="jp34-enj__montes" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
        <path d="M0 160V92l34-30 20 14 38-52 26 34 22-16 40 46 30-22 34 30 40-58 24 30 26-18 34 36 32-20v94z" fill="#5b1a3a" opacity=".75" />
        <path d="M0 160v-36l44-26 40 22 36-34 44 40 50-22 46 26 48-38 44 34 48-18v52z" fill="#33102a" />
        <path d="M0 160v-14c60-16 120-10 200-8s150-14 200 0v22z" fill="#1c0716" />
      </svg>
      <div className="jp34-enj__original" aria-hidden="true">
        <Mono pose={fase === "input" ? "feliz" : "poder"} />
        <img className="jp34-enj__nube" src="./theme/nube-oro.png" alt="" />
      </div>
      {fase === "input" && (
        <p className="jp34-enj__lema">
          Cuatro clones del Rey Mono: uno traza el plan, otro crea ejercicios, otro te observa y otro te corrige.
          <span lang="zh-Hans">美猴王的四个分身：规划、出题、观察、批改。</span>
        </p>
      )}
      <ol className="jp34-enj__clones">
        {AGENTES.map((agente, n) => {
          const estado = estados[agente.key] || "pending";
          const [es, zh] = estado === "running" ? agente.haciendo : estado === "done" ? ["Hecho", "完成"] : ["En espera", "等待"];
          return (
            <li key={agente.key} className={`is-${estado}`} style={{ "--n": n }}>
              <span className="jp34-enj__clon" aria-hidden="true">
                <span className="jp34-enj__humo"><i /><i /><i /><i /></span>
                <Mono pose={agente.pose} />
                <b translate="no">{estado === "done" ? <CheckIcon size={18} strokeWidth={3.5} /> : agente.sello}</b>
              </span>
              <img className="jp34-enj__nube" src="./theme/nube-oro.png" alt="" aria-hidden="true" />
              <strong>{agente.label}</strong>
              <small><span lang="zh-Hans">{agente.labelZh}</span></small>
              <em>{es} <span lang="zh-Hans">{zh}</span></em>
            </li>
          );
        })}
      </ol>
      {fase !== "input" && (
        <span className="jp34-enj__pelos" aria-hidden="true">
          {AGENTES.map((a, n) => (
            <span key={a.key} style={{ "--n": n }}><svg viewBox="0 0 40 16"><path d="M2 12C12 0 26 2 38 8" fill="none" stroke="#ffe08a" strokeWidth="2.6" strokeLinecap="round" /></svg></span>
          ))}
        </span>
      )}
      {entrega && <span key={fase} className="jp34-enj__entrega" style={{ "--de": entrega[0], "--a": entrega[1] }} aria-hidden="true" />}
    </section>
  );
}

// Al abrir las soluciones, la lista sube a la vista (en el teléfono queda bajo el botón)
const asomar = (lista) => lista?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
const TILDES = ["á", "é", "í", "ó", "ú", "ñ"];
/** Hueco para escribir, con las letras que no están en un teclado chino. */
function CampoHueco({ valor, onCambiar, numero, onIntro }) {
  const campo = React.useRef(null);
  const meter = (letra) => {
    const el = campo.current;
    const i = el.selectionStart ?? valor.length;
    onCambiar(valor.slice(0, i) + letra + valor.slice(el.selectionEnd ?? i));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(i + 1, i + 1); });
  };
  return (
    <div className="jp34-enj__hueco">
      <input ref={campo} className="jp34-enj__campo" value={valor} onChange={(e) => onCambiar(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onIntro()} placeholder="Tu respuesta 你的答案" aria-label={`Respuesta ${numero} · 答案`} autoComplete="off" autoCapitalize="none" spellCheck={false} />
      <div role="group" aria-label="Letras con tilde · 特殊字母">
        {TILDES.map((l) => <button key={l} type="button" onClick={() => meter(l)}>{l}</button>)}
      </div>
    </div>
  );
}

function EnjambrePage() {
  const [fase, setFase] = React.useState("input");
  const [objetivo, setObjetivo] = React.useState("");
  const [nivel, setNivel] = React.useState("A2");
  const [plan, setPlan] = React.useState([]);
  const [paso, setPaso] = React.useState(0);
  const [ejercicios, setEjercicios] = React.useState([]);
  const [respuestas, setRespuestas] = React.useState({});
  const [soluciones, setSoluciones] = React.useState(false);
  const [resultado, setResultado] = React.useState(null);
  const [estadoAgentes, setEstadoAgentes] = React.useState({});
  const [error, setError] = React.useState("");
  const [notaTotal, setNotaTotal] = React.useState(0);
  const [actual, setActual] = React.useState(0); // ejercicio a la vista
  const cuota = useCuotaIA();
  const { playClick, playSpell, playWin } = useSound();
  const titulo = React.useRef(null);
  const primera = React.useRef(true);
  // Al cambiar de fase el foco va al encabezado nuevo (lectores de pantalla y teclado)
  React.useEffect(() => {
    if (primera.current) return void (primera.current = false);
    titulo.current?.focus({ preventScroll: true });
  }, [fase, actual]);
  const marcarAgente = (agente, estado) =>
    setEstadoAgentes((r) => ({
      ...r,
      [agente]: estado,
    }));
  const desplegar = async () => {
    if (!objetivo.trim()) {
      setError("Escribe tu objetivo / 请输入目标");
      return;
    }
    setError("");
    playSpell();
    setFase("planning");
    marcarAgente("planificador", "running");
    try {
      const a = `Crea un plan de estudio de 3 pasos para lograr: "${objetivo.trim()}" (nivel ${nivel}). Devuelve SOLO JSON con esta estructura: {"plan":["paso 1","paso 2","paso 3"]}. Los pasos deben ser concretos y progresivos.`;
      const s = await generarConCache("enjambre-plan", a, SISTEMA_PLAN);
      let r = extraerJson(s);
      if (!r?.plan?.length) {
        r = extraerJson(await pedirIA(SISTEMA_PLAN, a));
      }
      if (!r?.plan?.length) {
        throw new Error("Plan no válido");
      }
      setPlan(r.plan.slice(0, 3));
      marcarAgente("planificador", "done");
      setFase("plan");
    } catch (error) {
      setError(error.message);
      setFase("input");
      marcarAgente("planificador", "pending");
    }
  };
  const generarPractica = async (pasoTexto) => {
    playClick();
    setError("");
    setFase("generating");
    setEstadoAgentes({ planificador: "done", generador: "running" });
    setActual(0);
    setEjercicios([]);
    setRespuestas({});
    setSoluciones(false);
    setResultado(null);
    try {
      const s = `Genera 4 ejercicios interactivos de español nivel ${nivel} para practicar: "${pasoTexto}". Devuelve SOLO JSON con esta estructura: {"ejercicios":[{"tipo":"seleccionar","pregunta":"...","opciones":["a) ...","b) ...","c) ...","d) ..."],"respuesta":0},{"tipo":"completar","pregunta":"Completa: ...","respuesta":"palabra"}]}. Mezcla los dos tipos. "respuesta" en seleccionar es el índice 0-3 de la opción correcta.`;
      const r = await generarConCache("enjambre-gen", s, SISTEMA_GENERADOR);
      let t = extraerJson(r);
      if (!t?.ejercicios?.length) {
        t = extraerJson(await pedirIA(SISTEMA_GENERADOR, s));
      }
      if (!t?.ejercicios?.length) {
        throw new Error("No se pudieron generar ejercicios");
      }
      setEjercicios(t.ejercicios.slice(0, 4));
      marcarAgente("generador", "done");
      marcarAgente("evaluador", "running");
      setFase("practice");
    } catch (error) {
      setError(error.message);
      setFase("plan");
      marcarAgente("generador", "pending");
    }
  };
  const corregir = async () => {
    playClick();
    setError("");
    setFase("correcting");
    marcarAgente("corrector", "running");
    try {
      const a = ejercicios.map(
        (t, d) => `Ejercicio ${d + 1} (${t.tipo}): ${t.pregunta}
Respuesta esperada: ${t.tipo === "seleccionar" ? (t.opciones || [])[t.respuesta] : t.respuesta}
Respuesta del estudiante: ${respuestas[d] ?? "(sin responder)"}`,
      ).join(`

`);
      const s = await pedirIA(
        SISTEMA_CORRECTOR,
        `Corrige estas respuestas de un estudiante de español nivel ${nivel}:

${a}

Devuelve SOLO JSON: {"nota":0-10,"aciertos":N,"feedback":"2 frases en español de feedback y ánimo"}.`,
      );
      const r = extraerJson(s);
      const nota = Number(r?.nota);
      if (!Number.isFinite(nota)) throw new Error("La corrección no ha llegado bien. Inténtalo otra vez. 批改结果有误，请再试一次。");
      setResultado({ ...r, nota: Math.max(0, Math.min(10, nota)) });
      setNotaTotal((t) => t + nota);
      setEstadoAgentes({ planificador: "done", generador: "done", evaluador: "done", corrector: "done" });
      setFase("done");
      if (nota >= 7) playWin();
    } catch (error) {
      // Sin corrección no hay nota: se vuelve a las respuestas, que siguen ahí
      setError(error.message);
      marcarAgente("corrector", "pending");
      setFase("practice");
    }
  };
  const siguientePaso = () => {
    const siguiente = paso + 1;
    if (siguiente >= plan.length) {
      setPaso(siguiente);
      return;
    }
    setPaso(siguiente);
    generarPractica(plan[siguiente]);
  };
  const reiniciar = () => {
    setFase("input");
    setObjetivo("");
    setPlan([]);
    setPaso(0);
    setEjercicios([]);
    setRespuestas({});
    setSoluciones(false);
    setResultado(null);
    setEstadoAgentes({});
    setError("");
    setNotaTotal(0);
    setActual(0);
  };
  const ejercicio = ejercicios[actual];
  const contestada = (n) => respuestas[n] !== undefined && respuestas[n] !== "";
  const hechas = ejercicios.filter((_, n) => contestada(n)).length;
  const responder = (valor) => setRespuestas((previas) => ({ ...previas, [actual]: valor }));
  const ultimoPaso = paso + 1 >= plan.length;
  const espera = ESPERAS[fase];
  const aviso = error && <p className="jp34-enj__aviso" role="alert">{error}</p>;

  return (
    <LightShell>
      <div className={`jp34-enj gm-no-adapt es-${fase}${fase === "input" ? "" : " is-fuera"}${fase === "done" && resultado?.nota >= 7 ? " is-fiesta" : ""}`}>
        <h1 className="jp34-enj__oculto">Enjambre <span lang="zh-Hans">智能体集群</span></h1>
        <Patio estados={estadoAgentes} fase={fase} />

        <section className="jp34-enj__rollo">
          <div className="jp34-enj__papel" key={fase === "practice" ? `p${actual}` : fase}>
            {fase === "input" && (
              <form id="enjambre" onSubmit={(evento) => { evento.preventDefault(); desplegar(); }}>
                <h2 ref={titulo} tabIndex={-1}><label htmlFor="enj-objetivo">¿Qué quieres lograr? <span lang="zh-Hans">你的目标是什么？</span></label></h2>
                <input id="enj-objetivo" className="jp34-enj__campo" value={objetivo} onChange={(evento) => setObjetivo(evento.target.value)} placeholder="Escribe tu objetivo 写下目标" autoComplete="off" />
                <div className="jp34-enj__niveles" role="group" aria-label="Nivel · 级别">
                  {NIVELES.map((opcion) => (
                    <button key={opcion} type="button" aria-pressed={nivel === opcion} onClick={() => setNivel(opcion)}>{opcion}</button>
                  ))}
                </div>
                <ul className="jp34-enj__ideas" aria-label={`Ideas para ${nivel} · ${nivel} 目标建议`}>
                  {IDEAS[nivel].map(([es, zh]) => (
                    <li key={es}>
                      <button type="button" aria-pressed={objetivo === es} onClick={() => { setObjetivo(es); setError(""); }}>{es} <span lang="zh-Hans">{zh}</span></button>
                    </li>
                  ))}
                </ul>
                {aviso}
              </form>
            )}

            {espera && (
              <div className="jp34-enj__espera" role="status">
                <b className="jp34-enj__molde" aria-hidden="true">{espera[0]}</b>
                <ObjetoJuego juego="sello" valores={{ modo: "demo", texto: espera[0] }} etiqueta={`${espera[1]} · ${espera[2]}`} />
                <h2 ref={titulo} tabIndex={-1}>{espera[1]} <span lang="zh-Hans">{espera[2]}</span></h2>
                <span className="jp34-enj__tinta" aria-hidden="true" />
              </div>
            )}

            {fase === "plan" && (
              <>
                <h2 ref={titulo} tabIndex={-1}>{objetivo} <span lang="zh-Hans">三步计划 · {nivel}</span></h2>
                <ol className="jp34-enj__plan">
                  {plan.map((textoPaso, indice) => (
                    <li key={indice} className={indice < paso ? "is-hecho" : indice === paso ? "is-actual" : ""} aria-current={indice === paso ? "step" : undefined}>
                      <b>{indice < paso ? <CheckIcon size={22} strokeWidth={3} aria-label="Hecho · 完成" /> : indice + 1}</b>
                      <p>{textoPaso}</p>
                    </li>
                  ))}
                </ol>
                {aviso}
              </>
            )}

            {fase === "practice" && ejercicio && (
              <>
                <div className="jp34-enj__cuentas" role="group" aria-label={`${hechas} de ${ejercicios.length} contestadas · 已答 ${hechas}/${ejercicios.length}`}>
                  {ejercicios.map((_, n) => (
                    <button key={n} type="button" className={contestada(n) ? "is-hecha" : ""} aria-current={n === actual || undefined} aria-label={`Ejercicio ${n + 1}${contestada(n) ? ", contestado" : ""} · 第${n + 1}题`} onClick={() => setActual(n)}>{n + 1}</button>
                  ))}
                  <span>Paso {paso + 1} de {plan.length} <span lang="zh-Hans">第{paso + 1}步</span></span>
                </div>
                <h2 ref={titulo} tabIndex={-1} className="es-pregunta">{ejercicio.pregunta}</h2>
                {ejercicio.tipo === "seleccionar" ? (
                  <div className="jp34-enj__opciones" role="group" aria-label="Opciones · 选项">
                    {(ejercicio.opciones || []).map((opcion, clave) => (
                      <button key={clave} type="button" aria-pressed={respuestas[actual] === clave} onClick={() => { playClick(); responder(clave); }}>
                        <i aria-hidden="true">{"ABCDEF"[clave]}</i> {sinLetra(opcion)}
                      </button>
                    ))}
                  </div>
                ) : (
                  <CampoHueco valor={respuestas[actual] || ""} onCambiar={responder} numero={actual + 1} onIntro={() => actual < ejercicios.length - 1 && setActual(actual + 1)} />
                )}
                {aviso}
              </>
            )}

            {fase === "done" && resultado && (
              <div className="jp34-enj__fin">
                <div className="jp34-enj__nota">
                  <ObjetoJuego juego="sello" valores={{ modo: "demo", texto: String(resultado.nota) }} etiqueta={`Nota: ${resultado.nota} de 10 · 得分 ${resultado.nota}/10`} />
                  <div>
                    <h2 ref={titulo} tabIndex={-1}>{resultado.nota} de 10 <span lang="zh-Hans">得分</span></h2>
                    {Number.isFinite(Number(resultado.aciertos)) && <p>{resultado.aciertos} de {ejercicios.length} aciertos <span lang="zh-Hans">答对</span></p>}
                    {ultimoPaso && <p><b>Total: {notaTotal} de {plan.length * 10}</b> <span lang="zh-Hans">总分</span></p>}
                  </div>
                </div>
                <p className="jp34-enj__consejo">{resultado.feedback}</p>
                <button type="button" className="jp34-enj__linea" aria-expanded={soluciones} onClick={() => setSoluciones((v) => !v)}>
                  {soluciones ? "Ocultar soluciones" : "Ver soluciones"} <span lang="zh-Hans">{soluciones ? "收起答案" : "查看答案"}</span>
                </button>
                {soluciones && (
                  <ol className="jp34-enj__soluciones" ref={asomar}>
                    {ejercicios.map((e, n) => {
                      const elegir = e.tipo === "seleccionar";
                      const buena = elegir ? sinLetra((e.opciones || [])[e.respuesta]) : e.respuesta;
                      const mia = !contestada(n) ? null : elegir ? sinLetra((e.opciones || [])[respuestas[n]]) : respuestas[n];
                      const bien = mia !== null && igual(mia, buena);
                      return (
                        <li key={n} className={bien ? "is-bien" : "is-mal"}>
                          {bien ? <CheckIcon size={20} strokeWidth={3} aria-label="Bien · 正确" /> : <XIcon size={20} strokeWidth={3} aria-label="Mal · 错误" />}
                          <div>
                            <p>{e.pregunta}</p>
                            <b>{buena}</b>
                            {!bien && <small>{mia === null ? <>Sin responder <span lang="zh-Hans">未作答</span></> : <>Tu respuesta: {mia} <span lang="zh-Hans">你的答案</span></>}</small>}
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                )}
              </div>
            )}
          </div>

          {!espera && (
            <footer className="jp34-enj__pie">
              {fase === "input" && (
                <>
                  <p className="jp34-enj__cuota">
                    {cuota.restantes ? (
                      <>Te quedan <b>{cuota.restantes}</b> usos de IA: el plan gasta 1 y cada paso, 2. <span lang="zh-Hans">AI 剩余 {cuota.restantes} 次：计划用 1 次，每步用 2 次。</span></>
                    ) : (
                      <>Sin usos de IA esta semana. Vuelven en {diasParaRenovar(cuota)} días. <span lang="zh-Hans">本周 AI 已用完，{diasParaRenovar(cuota)} 天后更新。</span></>
                    )}
                  </p>
                  <button type="submit" form="enjambre" className="jp34-enj__principal"><SparklesIcon size={22} aria-hidden="true" /> <span>Desplegar enjambre <span lang="zh-Hans">变！</span></span></button>
                </>
              )}
              {fase === "plan" && (
                <>
                  <button type="button" className="jp34-enj__otro" onClick={reiniciar} aria-label="Cambiar de objetivo · 更换目标" title="Cambiar de objetivo · 更换目标"><RotateCcwIcon size={22} aria-hidden="true" /></button>
                  <button type="button" className="jp34-enj__principal" onClick={() => generarPractica(plan[paso])}><PlayIcon size={20} fill="currentColor" aria-hidden="true" /> <span>Practicar el paso {paso + 1} <span lang="zh-Hans">练习</span></span></button>
                </>
              )}
              {fase === "practice" && (
                <>
                  <button type="button" className="jp34-enj__otro" disabled={!actual} onClick={() => setActual(actual - 1)} aria-label="Anterior · 上一题"><ArrowLeftIcon size={22} aria-hidden="true" /></button>
                  {actual < ejercicios.length - 1 ? (
                    <button type="button" className="jp34-enj__principal" onClick={() => setActual(actual + 1)}><span>Siguiente <span lang="zh-Hans">下一题</span></span> <ArrowRightIcon size={22} aria-hidden="true" /></button>
                  ) : (
                    <button type="button" className="jp34-enj__principal" onClick={corregir}><GavelIcon size={20} aria-hidden="true" /> <span>Corregir {hechas} de {ejercicios.length} <span lang="zh-Hans">批改</span></span></button>
                  )}
                </>
              )}
              {fase === "done" && (
                <>
                  {!ultimoPaso && <button type="button" className="jp34-enj__otro" onClick={reiniciar} aria-label="Reiniciar · 重来" title="Reiniciar · 重来"><RotateCcwIcon size={22} aria-hidden="true" /></button>}
                  <button type="button" className="jp34-enj__principal" onClick={ultimoPaso ? reiniciar : siguientePaso}>
                    {ultimoPaso ? <RotateCcwIcon size={20} aria-hidden="true" /> : <PlayIcon size={20} fill="currentColor" aria-hidden="true" />}
                    <span>{ultimoPaso ? "Otro objetivo" : `Paso ${paso + 2}`} <span lang="zh-Hans">{ultimoPaso ? "新目标" : "下一步"}</span></span>
                  </button>
                </>
              )}
            </footer>
          )}
        </section>
      </div>
    </LightShell>
  );
}
export { EnjambrePage as default };
