// v34 · El examen recién salido del horno, como app: seis tareas en pestañas, una pregunta cada vez y todo guardado mientras se cambia de tarea.
import { ArrowLeftIcon, CheckIcon, ChevronLeftIcon, ChevronRightIcon, LoaderCircleIcon, MicIcon, SaveIcon, SquareIcon, Volume2Icon, XIcon } from "lucide-react";
import * as React from "react";
import { u as useCorreccion, C as Correccion } from "../../CorrectionDisplay.jsx";
import { BotonImprimir } from "../../impresion/BotonImprimir.jsx";
import { sinMovimiento, useAncho, useGestoVolver } from "../comun.jsx";
import { TAREAS } from "./tareas.js";

function leerEnVoz(texto) {
  if (typeof window === "undefined" || !window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const frase = new SpeechSynthesisUtterance(texto.replace(/[*_#`]/g, "").trim());
  frase.lang = "es-ES";
  frase.rate = 0.9;
  window.speechSynthesis.speak(frase);
}
const Altavoz = ({ texto, etiqueta }) => <button type="button" className="re34-gen__icono" onClick={() => leerEnVoz(texto)} aria-label={etiqueta}><Volume2Icon size={19} aria-hidden="true" /></button>;

/** Preguntas de opción múltiple, de una en una */
function Test({ preguntas, elegidas, setElegidas, sig }) {
  const [n, setN] = React.useState(() => Math.max(0, preguntas.findIndex((_, i) => elegidas[i] === undefined)));
  const p = preguntas[n], elegida = elegidas[n], respondida = elegida !== undefined, bien = elegida === p?.correctAnswer;
  const aciertos = preguntas.filter((q, i) => elegidas[i] === q.correctAnswer).length, hechas = Object.keys(elegidas).length;
  const fin = React.useRef(null);
  // En el móvil el veredicto puede quedar bajo el pliegue
  React.useEffect(() => { const caja = fin.current?.parentElement; if (respondida && caja) caja.scrollTo({ top: caja.scrollHeight, behavior: sinMovimiento() ? "auto" : "smooth" }); }, [respondida, n]);
  if (!p) return null;
  return (
    <div className="re34-gx__test">
      <div className="re34-gx__puntos" role="group" aria-label="Preguntas · 题目">
        {preguntas.map((q, i) => {
          const r = elegidas[i];
          return <button key={i} type="button" aria-current={i === n ? "step" : undefined} className={r === undefined ? "" : r === q.correctAnswer ? "is-ok" : "is-mal"} onClick={() => setN(i)} aria-label={`Pregunta ${i + 1}${r === undefined ? "" : r === q.correctAnswer ? ", correcta" : ", incorrecta"} · 第${i + 1}题`}><i>{i + 1}</i></button>;
        })}
        <span role="status">{hechas > 0 && <>{aciertos}/{hechas} <span lang="zh">正确</span></>}</span>
      </div>
      <div className="re34-gx__pregunta" key={n}>
        <div className="re34-gx__enunciado"><h3>{n + 1}. {p.question}</h3><Altavoz texto={p.question} etiqueta="Escuchar pregunta · 听问题" /></div>
        <div className="re34-gx__opciones">
          {(p.options || []).map((o, k) => (
            <button key={k} type="button" disabled={respondida} className={!respondida ? "" : k === p.correctAnswer ? "is-ok" : k === elegida ? "is-mal" : "is-apagada"} onClick={() => setElegidas((v) => ({ ...v, [n]: k }))}>
              <span>{o}</span>{respondida && k === p.correctAnswer && <CheckIcon size={18} aria-hidden="true" />}{respondida && k === elegida && !bien && <XIcon size={18} aria-hidden="true" />}
            </button>
          ))}
        </div>
        {respondida && (
          <p className={`re34-gx__veredicto ${bien ? "is-ok" : "is-mal"}`} role="status">
            <b>{bien ? "Correcta · 正确" : <>La correcta era · 正确答案：{(p.options || [])[p.correctAnswer]}</>}</b>{p.explanation && <span>{p.explanation}</span>}
          </p>
        )}
      </div>
      <div className="re34-gx__paso" ref={fin}>
        <button type="button" className="re34-gen__sec" disabled={n === 0} onClick={() => setN(n - 1)}><ChevronLeftIcon size={18} aria-hidden="true" /> Anterior · 上一题</button>
        {n < preguntas.length - 1 ? <button type="button" className="re34-gen__sec" onClick={() => setN(n + 1)}>Siguiente · 下一题 <ChevronRightIcon size={18} aria-hidden="true" /></button> : sig}
      </div>
    </div>
  );
}

function BotonCorregir({ corrigiendo, ...resto }) {
  return <button type="button" className="re34-principal" {...resto}>{corrigiendo && <LoaderCircleIcon size={17} className="re34-gen__gira" aria-hidden="true" />}{corrigiendo ? "Corrigiendo… · 批改中" : "Corregir · 批改"}</button>;
}

function Oral({ etiqueta, texto, setTexto, correccion, grabando, onGrabar, onParar, onCorregir, corrigiendo }) {
  return (
    <div className="re34-gx__practica">
      <label><span>{etiqueta}</span>
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} rows={6} placeholder="Escribe aquí o pulsa Grabar… · 在这里写或按录音…" /></label>
      <div className="re34-gen__fila">
        {grabando ? <button type="button" className="re34-gen__sec is-graba" onClick={onParar}><SquareIcon size={17} aria-hidden="true" /> Detener · 停止</button>
          : <button type="button" className="re34-gen__sec" onClick={onGrabar}><MicIcon size={17} aria-hidden="true" /> Grabar · 录音</button>}
        <BotonCorregir corrigiendo={corrigiendo} onClick={onCorregir} disabled={corrigiendo || !texto.trim()} />
      </div>
      {correccion && <div className="re34-gx__corr"><Correccion data={correccion} /></div>}
    </div>
  );
}

export function ExamenForjado({ examen, volver, guardar, guardado, yaGuardado, fuente }) {
  const raiz = React.useRef(null), titulo = React.useRef(null), pestanas = React.useRef(null);
  const movil = !useAncho();
  useGestoVolver(raiz, volver, movil);
  const { correctText, isCorrecting } = useCorreccion();
  const [tarea, setTarea] = React.useState("vocabulario");
  const [lectura, setLectura] = React.useState({});
  const [audicion, setAudicion] = React.useState({});
  const [opcion, setOpcion] = React.useState("optionA");
  const [redacciones, setRedacciones] = React.useState({});
  const [correccionesEscritura, setCorreccionesEscritura] = React.useState({});
  const [monologo, setMonologo] = React.useState("");
  const [correccionMonologo, setCorreccionMonologo] = React.useState(null);
  const [grabandoMonologo, setGrabandoMonologo] = React.useState(false);
  const [interaccion, setInteraccion] = React.useState("");
  const [correccionInteraccion, setCorreccionInteraccion] = React.useState(null);
  const [grabandoInteraccion, setGrabandoInteraccion] = React.useState(false);
  const [sinVoz, setSinVoz] = React.useState(false);
  const reconocedorRef = React.useRef(null);
  const textoFinalRef = React.useRef("");
  React.useEffect(() => {
    window.scrollTo(0, 0);
    titulo.current?.focus({ preventScroll: true });
    return () => { window.speechSynthesis?.cancel(); try { reconocedorRef.current?.abort(); } catch {} };
  }, []);
  const ir = (id) => {
    setTarea(id);
    const caja = pestanas.current, b = caja?.querySelector(`[data-t="${id}"]`);
    if (b) caja.scrollTo({ left: b.offsetLeft - (caja.clientWidth - b.clientWidth) / 2, behavior: sinMovimiento() ? "auto" : "smooth" });
  };

  const grabar = (setGrabando, setTexto, setCorreccion) => {
    const Reconocimiento = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Reconocimiento) { setSinVoz(true); return; }
    if (reconocedorRef.current) { try { reconocedorRef.current.abort(); } catch {} }
    const reconocedor = new Reconocimiento();
    reconocedor.lang = "es-ES";
    reconocedor.interimResults = true;
    reconocedor.continuous = false;
    let definitivo = "";
    reconocedor.onresult = (evento) => {
      let provisional = "";
      for (let k = evento.resultIndex; k < evento.results.length; k++) {
        const trozo = evento.results[k][0].transcript;
        if (evento.results[k].isFinal) definitivo += trozo;
        else provisional += trozo;
      }
      textoFinalRef.current = definitivo;
      setTexto(definitivo + provisional);
    };
    reconocedor.onend = () => { setGrabando(false); setTexto(textoFinalRef.current); };
    reconocedor.onerror = () => setGrabando(false);
    reconocedorRef.current = reconocedor;
    setGrabando(true);
    setTexto("");
    setCorreccion(null);
    textoFinalRef.current = "";
    try { reconocedor.start(); } catch { setGrabando(false); }
  };
  const parar = (setGrabando) => { setGrabando(false); reconocedorRef.current?.stop(); };
  const corregir = async (texto, tipo, alCorregir, enunciado) => {
    if (!texto.trim() || isCorrecting) return;
    const resultado = await correctText(texto, tipo, examen.level, enunciado);
    if (resultado.data) alCorregir(resultado.data);
  };

  const i = TAREAS.findIndex((t) => t.id === tarea), siguiente = TAREAS[i + 1];
  const botonSig = siguiente && <button type="button" className="re34-gen__sec is-tarea" onClick={() => ir(siguiente.id)}>{siguiente.es} · {siguiente.zh} <ChevronRightIcon size={18} aria-hidden="true" /></button>;
  const hecho = {
    lectura: Object.keys(lectura).length, audicion: Object.keys(audicion).length,
    escritura: Object.keys(correccionesEscritura).length, monologo: correccionMonologo ? 1 : 0, interaccion: correccionInteraccion ? 1 : 0,
  };
  const teclas = (e) => {
    const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!d) return;
    e.preventDefault();
    const t = TAREAS[(i + d + TAREAS.length) % TAREAS.length].id;
    ir(t);
    pestanas.current.querySelector(`[data-t="${t}"]`)?.focus();
  };

  return (
    <div className="re34 re34-gen re34-gx gm-no-adapt" ref={raiz}>
      <header className="re34-gx__cab">
        <button type="button" className="re34-gen__icono" onClick={volver} aria-label="Volver al horno · 返回"><ArrowLeftIcon size={21} aria-hidden="true" /></button>
        <span className="re34-gx__nivel" aria-hidden="true">{examen.level}</span>
        <h1 ref={titulo} tabIndex={-1}>{examen.theme} <span lang="zh">{examen.level} 级试卷</span></h1>
        <div className="re34-gx__acciones">
          <button type="button" className="re34-gen__sec" onClick={guardar} disabled={guardado || yaGuardado} aria-label="Guardar · 保存">{guardado || yaGuardado ? <CheckIcon size={18} aria-hidden="true" /> : <SaveIcon size={18} aria-hidden="true" />}<span>{guardado || yaGuardado ? "Guardado · 已保存" : "Guardar · 保存"}</span></button>
          <BotonImprimir className="re34-gen__sec" fuente={fuente} />
        </div>
      </header>
      <div className="re34-gx__tareas" role="tablist" aria-label="Tareas del examen · 试卷部分" ref={pestanas} onKeyDown={teclas} data-sin-volver>
        {TAREAS.map((t) => (
          <button key={t.id} type="button" role="tab" id={`re34-t-${t.id}`} data-t={t.id} aria-selected={t.id === tarea} aria-controls="re34-gx-hoja" tabIndex={t.id === tarea ? 0 : -1} onClick={() => ir(t.id)}>
            <i aria-hidden="true" lang="zh">{t.sello}</i><span>{t.es}<small lang="zh">{t.zh}</small></span>
            {hecho[t.id] > 0 && <b aria-label={`${hecho[t.id]} hechas · 已完成`}>{hecho[t.id]}/{["monologo", "interaccion"].includes(t.id) ? 1 : t.cuantos(examen)}</b>}
          </button>
        ))}
      </div>
      <section className={`re34-gx__hoja is-${tarea}`} role="tabpanel" id="re34-gx-hoja" aria-labelledby={`re34-t-${tarea}`} key={tarea}>
        {tarea === "vocabulario" && (
          <>
            <ul className="re34-gx__vocab">
              {(examen.vocabulary || []).map((p, k) => (
                <li key={k}>
                  <div><h3>{p.word} <span lang="zh">{p.chinese}</span></h3><p>{p.definition}</p>{p.example && <p className="re34-gx__ejemplo">{p.example}</p>}</div>
                  <Altavoz texto={p.word} etiqueta={`Escuchar ${p.word} · 听`} />
                </li>
              ))}
            </ul>
            <div className="re34-gx__paso is-solo">{botonSig}</div>
          </>
        )}
        {tarea === "lectura" && (
          <div className="re34-gx__dos">
            <article className="re34-gx__texto" tabIndex={0} aria-label="Texto · 文章"><h2>{examen.reading?.title}</h2><p>{examen.reading?.text}</p></article>
            <Test preguntas={examen.reading?.questions || []} elegidas={lectura} setElegidas={setLectura} sig={botonSig} />
          </div>
        )}
        {tarea === "audicion" && (
          <div className="re34-gx__dos">
            <article className="re34-gx__texto is-audio">
              <h2>{examen.listening?.title}</h2>
              <button type="button" className="re34-gx__escuchar" onClick={() => leerEnVoz(examen.listening?.transcription || "")}><Volume2Icon size={24} aria-hidden="true" /><span>Escuchar audio <span lang="zh">播放听力</span></span></button>
              <details><summary>Ver transcripción · 查看原文</summary><p>{examen.listening?.transcription}</p></details>
            </article>
            <Test preguntas={examen.listening?.questions || []} elegidas={audicion} setElegidas={setAudicion} sig={botonSig} />
          </div>
        )}
        {tarea === "escritura" && (
          <div className="re34-gx__dos">
            <div className="re34-gx__elegir" role="group" aria-label="Elige una tarea · 选择题目">
              {["optionA", "optionB"].map((o, k) => (
                <button key={o} type="button" aria-pressed={opcion === o} onClick={() => setOpcion(o)}><i>{"AB"[k]}</i><span><b>{examen.writing?.[o]?.title}</b><span>{examen.writing?.[o]?.description}</span></span></button>
              ))}
            </div>
            <div className="re34-gx__practica" key={opcion}>
              <label><span>Opción {opcion === "optionA" ? "A" : "B"} · 你的作文</span>
                <textarea rows={8} value={redacciones[opcion] || ""} onChange={(e) => setRedacciones((v) => ({ ...v, [opcion]: e.target.value }))} placeholder="Escribe tu texto… · 写下你的作文…" /></label>
              <div className="re34-gen__fila">{botonSig}
                <BotonCorregir corrigiendo={isCorrecting} disabled={isCorrecting || !(redacciones[opcion] || "").trim()}
                  onClick={() => corregir(redacciones[opcion] || "", "escritura", (d) => setCorreccionesEscritura((v) => ({ ...v, [opcion]: d })), examen.writing?.[opcion]?.title)} /></div>
              {correccionesEscritura[opcion] && <div className="re34-gx__corr"><Correccion data={correccionesEscritura[opcion]} /></div>}
            </div>
          </div>
        )}
        {tarea === "monologo" && (
          <div className="re34-gx__dos">
            <div className="re34-gx__temas">
              {["topic1", "topic2"].map((k, n) => <div key={k}><h3>{n + 1}. {examen.monologue?.[k]?.title}</h3><p>{examen.monologue?.[k]?.description}</p></div>)}
            </div>
            <div>
              <Oral etiqueta="Practica tu monólogo · 练习你的独白" texto={monologo} setTexto={setMonologo} correccion={correccionMonologo} grabando={grabandoMonologo} corrigiendo={isCorrecting}
                onGrabar={() => grabar(setGrabandoMonologo, setMonologo, setCorreccionMonologo)} onParar={() => parar(setGrabandoMonologo)}
                onCorregir={() => corregir(monologo, "monologo", setCorreccionMonologo, examen.monologue?.topic1?.title)} />
              {sinVoz && <p className="re34-gx__sinvoz" role="alert">Tu navegador no soporta voz · 浏览器不支持语音</p>}
              <div className="re34-gx__paso is-solo">{botonSig}</div>
            </div>
          </div>
        )}
        {tarea === "interaccion" && (
          <div className="re34-gx__dos">
            <div className="re34-gx__temas">
              <p className="re34-gx__situacion">{examen.interaction?.situation}</p>
              {(examen.interaction?.questions || []).map((p, k) => (
                <div key={k}><h3>{k + 1}. {p.question}</h3>{p.help && <p>{p.help}</p>}{p.usefulPhrases?.length > 0 && <ul>{p.usefulPhrases.map((f, j) => <li key={j}>{f}</li>)}</ul>}</div>
              ))}
            </div>
            <div>
              <Oral etiqueta="Practica la interacción · 练习互动" texto={interaccion} setTexto={setInteraccion} correccion={correccionInteraccion} grabando={grabandoInteraccion} corrigiendo={isCorrecting}
                onGrabar={() => grabar(setGrabandoInteraccion, setInteraccion, setCorreccionInteraccion)} onParar={() => parar(setGrabandoInteraccion)}
                onCorregir={() => corregir(interaccion, "interaccion", setCorreccionInteraccion, examen.interaction?.situation)} />
              {sinVoz && <p className="re34-gx__sinvoz" role="alert">Tu navegador no soporta voz · 浏览器不支持语音</p>}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
