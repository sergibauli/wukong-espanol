import * as React from "react";
import { createPortal } from "react-dom";
import { XIcon, HeartIcon, CheckIcon } from "lucide-react";
import { MonoNube } from "../../../packages/imperial/src/index.js";
import { sfx, confetti, stopSpeak } from "./fx.js";
import { addXp, loseHeart, refillHearts, getGame } from "../../lib/gamification.js";
import { recordAnswer } from "../../lib/progresoDele.js";
import { useCapaAtras } from "../../lib/capaAtras.js";
import { useModalAccesible } from "../../lib/useModalAccesible.js";
import CATALOG from "../../data/modulos/catalog.json";
import { FondoLaca } from "./FondoLaca.jsx";
import { HojaSalida } from "./HojaSalida.jsx";
import { FinalLeccion } from "./FinalLeccion.jsx";
import { IconoTipo, IcoRacha } from "./IconosEjercicio.jsx";
import { sinMovimiento, viajar, vibrar } from "./Pieza.jsx";
import { norm, noAccents, Learn, Hablar, Tip, Dialog, Choice, TrueFalse, Pictures, Build, TypeIt, Match } from "./Ejercicios.jsx";
import "../../styles/v34-unidades-leccion.css";

const levelOf = (n) => CATALOG.find((m) => m.numero === Number(n))?.nivel || "A1";
const TEACH = new Set(["learn", "tip", "dialog", "speak"]);

function checkAnswer(step, value) {
  if (step.type === "choice" || step.type === "listen" || step.type === "pictures") return { ok: value === step.answer, solution: step.options[step.answer] };
  if (step.type === "tf") return { ok: value === step.answer, solution: step.answer ? "Verdadero" : "Falso" };
  if (step.type === "build") {
    const built = (value || []).map((i) => step.tiles[i]).join(" ");
    return { ok: norm(built) === norm(step.answer), solution: step.answer };
  }
  if (step.type === "type") {
    const options = String(step.answer).split(/\s*\/\s*/);
    const exact = options.some((a) => norm(a) === norm(value));
    const loose = options.some((a) => noAccents(a) === noAccents(value));
    return { ok: exact || loose, accent: !exact && loose, solution: step.answer };
  }
  return { ok: true };
}

/** Lección a pantalla completa. onClose(resultado|null) */
export function LessonPlayer({ lesson, onClose }) {
  const total = lesson.steps.length;
  const [queue, setQueue] = React.useState(() => lesson.steps.map((_, i) => i));
  const [pos, setPos] = React.useState(0);
  const [value, setValue] = React.useState(undefined);
  const [feedback, setFeedback] = React.useState(null);
  const [mistakes, setMistakes] = React.useState(0);
  // Racha de aciertos seguidos: solo se muestra (no cuenta para la puntuación)
  const [racha, setRacha] = React.useState(0);
  const [hearts, setHearts] = React.useState(() => getGame().hearts);
  const [result, setResult] = React.useState(null);
  const [retried] = React.useState(() => new Set());
  // Lo que ha pasado en cada paso (cuentas del hilo) y lo acertado (piezas que vuelan al medallón): solo se muestra
  const [cuentas, setCuentas] = React.useState([]);
  const [ganadas, setGanadas] = React.useState([]);
  const [saliendo, setSaliendo] = React.useState(false);
  const [startedAt] = React.useState(Date.now());
  const step = lesson.steps[queue[pos]];
  // Tab no sale de la lección y, al cerrarla, el foco vuelve a donde estaba (sin foco inicial: Intro avanza la lección)
  const raiz = React.useRef(null);
  useModalAccesible(raiz, { activo: !saliendo });

  // Salir a medias (✕, Esc o «atrás» del móvil) pide confirmación: un toque sin querer perdía la lección.
  const salir = () => {
    if (result) return onClose(result), true;
    if (pos > 0) return setSaliendo((v) => !v), false; // «atrás» con la hoja abierta la cierra
    onClose(null);
    return true;
  };
  useCapaAtras(true, salir);

  React.useEffect(() => {
    // Con la página arriba, el menú lateral se ve entero junto a la lección; al cerrar se vuelve donde estaba
    const y = window.scrollY;
    window.scrollTo(0, 0);
    document.body.style.overflow = "hidden";
    // Mientras la lección está abierta, la página de debajo deja de pintarse y de animarse (era la causa principal del lag)
    document.documentElement.classList.add("lp-abierta");
    return () => {
      document.documentElement.classList.remove("lp-abierta");
      document.body.style.overflow = "";
      window.scrollTo(0, y);
      stopSpeak(); // también el MP3 del profesor: al salir seguía hablando
    };
  }, []);

  const finish = React.useCallback(() => {
    const interactive = lesson.steps.filter((s) => !TEACH.has(s.type)).length;
    const accuracy = interactive ? Math.max(0, Math.round(((interactive - mistakes) / interactive) * 100)) : 100;
    const perfect = mistakes === 0;
    const xp = 10 + (perfect ? 5 : 0);
    const r = addXp(xp, { lessonId: lesson.id, score: accuracy, perfect });
    sfx("win");
    confetti();
    // ¿Con esta lección se completa la clase? (sus 5 lecciones hechas; la clase 1 usa los ids antiguos mN-lI)
    const partes = String(lesson.id).match(/^m(\d+)(?:-c(\d+))?-l\d+$/);
    const unit = partes?.[1];
    const clase = partes?.[2] || "1";
    const prefijo = clase === "1" ? `m${unit}-l` : `m${unit}-c${clase}-l`;
    const lessons = getGame().lessons || {};
    const hechas = unit ? [0, 1, 2, 3, 4].filter((i) => lessons[`${prefijo}${i}`]).length : 0;
    const unitDone = hechas === 5;
    setResult({ hechas, xp, accuracy, perfect, unit, clase, unitDone, seconds: Math.round((Date.now() - startedAt) / 1000), ...r });
  }, [lesson, mistakes, startedAt]);

  const anotar = (como) => setCuentas((c) => { const n = [...c]; n[pos] = como; return n; });
  // Se cambia de paso al momento: la entrada del siguiente es solo CSS y nada hace esperar al alumno
  // Un doble toque en «Comprobar» o «Continuar» caía también en el botón que aparece debajo y se saltaba un paso
  const ultimoPaso = React.useRef(0);
  const next = () => {
    if (Date.now() - ultimoPaso.current < 300) return;
    ultimoPaso.current = Date.now();
    if (!feedback) anotar(step.type === "match" ? "ok" : "visto");
    if (step.type === "learn") setGanadas((g) => [...g, step.es]);
    setFeedback(null);
    setValue(undefined);
    if (pos + 1 >= queue.length) finish();
    else setPos((p) => p + 1);
  };
  const cerrarResultado = () => Date.now() - ultimoPaso.current > 600 && onClose(result);
  const saltar = () => {
    anotar("visto");
    setFeedback(null);
    setValue(undefined);
    if (pos + 1 >= queue.length) finish();
    else setPos((p) => p + 1);
  };

  const check = () => {
    ultimoPaso.current = Date.now();
    const res = checkAnswer(step, value);
    const vuelve = !res.ok && !retried.has(queue[pos]); // el primer fallo de un ejercicio lo devuelve al final de la cola
    // Progreso por destreza y cuaderno de errores
    const skill = step.type === "listen" ? "audicion" : ["build", "type"].includes(step.type) ? "gramatica" : step.type === "tf" ? "lectura" : "vocabulario";
    const given = Array.isArray(value) ? value.join(" ") : step.options ? step.options[value] : String(value ?? "");
    recordAnswer({ skill, level: levelOf(lesson.modulo), ok: res.ok, src: `lección ${lesson.modulo}`, error: { prompt: step.prompt || step.speak, given, correct: res.solution, explain: step.explain, options: step.options, answer: step.answer, speak: step.speak, type: step.type } });
    if (res.ok) {
      sfx("ok");
      vibrar("ok");
      setRacha((r) => r + 1);
      anotar("ok");
      if (step.type !== "tf") setGanadas((g) => [...g, String(res.solution).split(/\s*\/\s*/)[0]]);
    } else {
      sfx("bad");
      vibrar("error");
      setRacha(0);
      anotar("mal");
      setMistakes((m) => m + 1);
      setHearts(loseHeart());
      if (!retried.has(queue[pos])) {
        retried.add(queue[pos]);
        setQueue((q) => [...q, q[pos]]);
      }
    }
    setFeedback({ ...res, vuelve, explain: step.explain });
  };

  // Tras comprobar, la pieza correcta queda a la vista por encima de la hoja de corrección; si se acertó, su oro viaja al hilo
  // El medallón 3D del final se descarga de fondo a mitad de lección, para que aparezca al instante
  const pasoMedio = pos >= Math.floor(queue.length / 2);
  React.useEffect(() => {
    if (pasoMedio && !sinMovimiento()) import("../tres/ObjetoMedallon.jsx").catch(() => {});
  }, [pasoMedio]);

  React.useEffect(() => {
    if (!feedback) return;
    const buena = raiz.current?.querySelector(".un34-main :is(.is-bien, .is-correcta)");
    const t = setTimeout(() => buena?.scrollIntoView({ block: "nearest", behavior: "smooth" }), 80);
    const v = feedback.ok && setTimeout(() => viajar(buena, raiz.current?.querySelector(".un34-hilo__cuenta.is-ahora")), 560);
    return () => {
      clearTimeout(t);
      clearTimeout(v);
    };
  }, [feedback]);

  const canCheck = step && !TEACH.has(step.type) && step.type !== "match" && value !== undefined && value !== "" && !(Array.isArray(value) && !value.length);
  // Teclado: 1–4 elige, Intro comprueba y continúa, Esc sale (con la hoja de confirmación)
  React.useEffect(() => {
    const onKey = (e) => {
      if (saliendo) return void (e.key === "Escape" && setSaliendo(false));
      if (e.key === "Escape") return void (e.preventDefault(), salir());
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.key !== "Enter") {
        const n = Number(e.key) - 1;
        if (feedback || result || !(n >= 0) || e.key === " ") return;
        if (step.options && ["choice", "listen", "pictures"].includes(step.type) && n < step.options.length) setValue(n);
        else if (step.type === "tf" && n < 2) setValue(n === 0);
        else return;
        sfx("tap");
        return;
      }
      if (hearts <= 0 && feedback && !feedback.ok) return; // sin vidas: se decide con los botones
      // Intro sobre otro botón (escuchar, pista, una pieza sin elegir…) hace lo que dice ese botón
      const boton = e.target.closest?.("button");
      if (boton && raiz.current?.contains(boton) && !boton.classList.contains("un34-btn") && boton.getAttribute("aria-pressed") !== "true" && !boton.disabled) return;
      e.preventDefault();
      if (result) cerrarResultado();
      else if (feedback || TEACH.has(step.type)) next();
      else if (canCheck) check();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const outOfHearts = hearts <= 0 && !result && feedback && !feedback.ok;
  const nivel = levelOf(lesson.modulo);
  const avance = ((result ? queue.length : pos) / queue.length) * 100;
  const comun = { step, value, onChange: setValue, locked: Boolean(feedback), ok: feedback?.ok, pausa: saliendo };

  const body = result ? (
    <FinalLeccion result={result} lesson={lesson} nivel={nivel} ganadas={ganadas} />
  ) : outOfHearts ? (
    <div className="un34-sinvidas" role="alert">
      <img src="./mono/serio.webp" alt="" />
      <h2>
        Te has quedado sin vidas <span lang="zh">生命值用完了</span>
      </h2>
      <p>Las vidas se recargan solas (una cada 30 min). También puedes repetir la lección desde el principio con las vidas llenas. <span lang="zh">生命值每30分钟自动恢复一点；也可以补满生命，从头再学。</span></p>
    </div>
  ) : step.type === "learn" ? (
    <Learn key={pos} step={step} level={nivel} onNext={next} />
  ) : step.type === "speak" ? (
    <Hablar key={pos} step={step} level={nivel} onNext={next} />
  ) : step.type === "tip" ? (
    <Tip step={step} level={nivel} />
  ) : step.type === "dialog" ? (
    <Dialog key={pos} step={step} level={nivel} />
  ) : step.type === "tf" ? (
    <TrueFalse key={pos} {...comun} />
  ) : step.type === "build" ? (
    <Build key={pos} {...comun} />
  ) : step.type === "type" ? (
    <TypeIt key={pos} {...comun} />
  ) : step.type === "pictures" ? (
    <Pictures key={pos} {...comun} />
  ) : step.type === "match" ? (
    <Match key={pos} step={step} onDone={next} />
  ) : (
    <Choice key={pos} {...comun} />
  );
  const eligeCon = step?.options ? step.options.length : step?.type === "tf" ? 2 : step?.type === "build" ? Math.min(9, step.tiles.length) : 0;

  return createPortal(
    <div className={`lp-root un34-lec un34-paso-${result ? "fin" : step.type} ${feedback ? (feedback.ok ? "is-acierto" : "is-fallo") : ""}`} ref={raiz} role="dialog" aria-modal="true" aria-label={lesson.es}>
      <FondoLaca />
      <header className="un34-top">
        <button type="button" className="un34-icono" onClick={salir} aria-label="Salir · 退出">
          <XIcon size={24} />
        </button>
        <div className={`un34-hilo ${queue.length > 12 ? "es-denso" : ""}`} role="progressbar" aria-label="Progreso · 进度" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(avance)} style={{ "--p": `${avance}%` }}>
          <i className="un34-hilo__oro" />
          {queue.map((_, i) => (
            <span key={i} className={`un34-hilo__cuenta ${cuentas[i] ? `is-${cuentas[i]}` : ""} ${i === pos && !result ? "is-ahora" : ""}`} />
          ))}
          <span className="un34-hilo__mono">
            <MonoNube pose={result ? "trofeo" : "poder"} tamano={46} />
          </span>
        </div>
        {racha >= 2 && !result && (
          <div className="un34-racha" key={racha} title="Aciertos seguidos · 连续答对">
            <IcoRacha size={22} />
            <b>×{racha}</b>
          </div>
        )}
        <div className="un34-vidas" aria-label={`Vidas: ${hearts}`} role="img">
          <HeartIcon size={20} fill="currentColor" /> <b>{hearts}</b>
        </div>
      </header>
      <main className="un34-main" key={result ? "fin" : outOfHearts ? "vidas" : `${pos}-${queue[pos]}`}>
        <div className="un34-lienzo">{body}</div>
      </main>
      <footer className={`un34-pie ${feedback && !result && !outOfHearts ? (feedback.ok ? "es-bien" : "es-mal") : ""}`}>
        <div className="un34-pie__caja">
          <div className="un34-juicio" role="status" aria-live="assertive" aria-atomic="true">
            {feedback && !result && !outOfHearts && (
              <>
                <img src={`./mono/${feedback.ok ? (pos % 2 ? "guino" : "feliz") : "serio"}.webp`} alt="" />
                <div>
                  <b>{feedback.ok ? (feedback.accent ? "¡Bien! Ojo con la tilde · 注意重音" : "¡Correcto! · 正确！") : "No es correcto · 答错了"}</b>
                  {!feedback.ok && <span className="un34-juicio__etiqueta">Solución correcta · 正确答案</span>}
                  {(!feedback.ok || feedback.accent) && <p className="un34-juicio__solucion">{feedback.solution}</p>}
                  {!feedback.ok && feedback.vuelve && <span className="un34-juicio__etiqueta">Volverá al final · 稍后再练</span>}
                  {feedback.explain && (
                    <p className="un34-juicio__porque">
                      <IconoTipo tipo="tip" size={22} />
                      <span>{feedback.explain}</span>
                    </p>
                  )}
                </div>
              </>
            )}
          </div>
          {!feedback && !result && (
            <p className="un34-atajos" aria-hidden="true">
              {eligeCon > 0 && (
                <span>
                  <kbd>1</kbd>–<kbd>{eligeCon}</kbd> {step.type === "build" ? "Ordena · 排列" : "Elige · 选择"}
                </span>
              )}
              {step.type !== "match" && (
                <span>
                  <kbd>Intro ↵</kbd> {step.type === "speak" ? "Saltar · 跳过" : TEACH.has(step.type) ? "Continuar · 继续" : "Comprobar · 检查"}
                </span>
              )}
            </p>
          )}
          {result ? (
            <button type="button" className="un34-btn" onClick={cerrarResultado}>
              Continuar · 继续
            </button>
          ) : outOfHearts ? (
            <div className="un34-pie__dos">
              <button type="button" className="un34-btn es-suave" onClick={() => onClose(null)}>
                Salir · 退出
              </button>
              <button
                type="button"
                className="un34-btn"
                onClick={() => {
                  refillHearts();
                  setHearts(getGame().hearts);
                  setQueue(lesson.steps.map((_, i) => i));
                  setPos(0);
                  setMistakes(0);
                  retried.clear();
                  setRacha(0);
                  setFeedback(null);
                  setValue(undefined);
                  setCuentas([]);
                  setGanadas([]);
                }}
              >
                <span>Repetir con vidas llenas <span lang="zh">补满生命重新开始</span></span>
              </button>
            </div>
          ) : feedback || TEACH.has(step.type) ? (
            <button type="button" className={`un34-btn ${step.type === "speak" && !feedback ? "es-suave" : ""}`} onClick={next}>
              {step.type === "speak" && !feedback ? "Saltar · 跳过" : !feedback ? "Entendido · 明白了" : "Continuar · 继续"}
            </button>
          ) : step.type === "match" ? (
            <button type="button" className="un34-btn es-suave" onClick={saltar}>
              Saltar · 跳过
            </button>
          ) : (
            <button type="button" className="un34-btn" disabled={!canCheck} onClick={check}>
              <CheckIcon size={20} aria-hidden="true" /> Comprobar · 检查
            </button>
          )}
        </div>
      </footer>
      {saliendo && !result && <HojaSalida onSeguir={() => setSaliendo(false)} onSalir={() => onClose(null)} />}
    </div>,
    document.body,
  );
}
