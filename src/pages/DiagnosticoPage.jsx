import * as React from "react";
import { Link, useNavigate } from "react-router";
import { Volume2Icon, LanguagesIcon, PuzzleIcon, HeadphonesIcon, ArrowRightIcon, CheckIcon, XIcon, RotateCcwIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { speak, stopSpeak } from "../components/lesson/fx.js";
import { loadAllModules } from "../lib/examGenerator.js";
import { recordAnswer, getDele, setDele, LEVELS, SKILLS } from "../lib/progresoDele.js";
import CATALOG from "../data/modulos/catalog.json";
import { bancoNivel, registrarItem } from "../lib/banco.js";
import { useCapaAtras } from "../lib/capaAtras.js";
import { BrujulaNivel, NOMBRE_NIVEL, SelloNivel } from "../components/dele/BrujulaNivel.jsx";
import { conReintento } from "../lib/perezosa.js";
import { nivelAlumno } from "../lib/memoriaDele.js";
import { hace } from "../lib/oficialMio.js";
import { simulacroPara } from "../lib/practica.js";
import "../styles/v34-dele-diagnostico.css";
import "../styles/v36-herramientas.css";

const nivelDe = (m) => m.nivel || CATALOG.find((c) => c.numero === m.numero)?.nivel;

// Diagnóstico adaptativo: 15 preguntas (5 por destreza); acierto → sube de nivel, fallo → baja
const PLAN = ["vocabulario", "gramatica", "audicion"];
const TOTAL = 15;
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);

async function buildPools(mods) {
  const pools = {};
  for (const lv of LEVELS) {
    const banco = (await bancoNivel(lv)).map((it) => ({ id: it.id, pregunta: it.enunciado, preguntaChino: it.enunciadoZh, opciones: it.opciones, respuestaCorrecta: it.opciones[it.correcta] }));
    const ms = mods.filter((m) => nivelDe(m) === lv);
    const vocab = ms.flatMap((m) => (m.vocabulario || []).filter((v) => v.espanol && v.chino));
    const gram = ms.flatMap((m) => (m.ejercicios?.seleccionar || []).filter((q) => q.opciones?.length >= 3 && q.opciones.includes(q.respuestaCorrecta)));
    pools[lv] = { vocab, gram: [...gram, ...banco, ...banco] };
  }
  return pools;
}

function makeItem(pools, skill, li) {
  const { vocab, gram } = pools[LEVELS[li]];
  if (skill === "gramatica" && gram.length) {
    const q = gram[Math.floor(Math.random() * gram.length)];
    const opts = shuffle(q.opciones);
    return { skill, li, id: q.id, prompt: q.pregunta, promptZh: q.preguntaChino !== q.pregunta ? q.preguntaChino : "", options: opts, answer: opts.indexOf(q.respuestaCorrecta) };
  }
  const v = vocab[Math.floor(Math.random() * vocab.length)];
  const others = shuffle(vocab.filter((x) => x.espanol !== v.espanol)).slice(0, 3);
  if (skill === "audicion") {
    const opts = shuffle([v.espanol, ...others.map((x) => x.espanol)]);
    return { skill, li, prompt: "Escucha y elige lo que oyes · 听音选择", speak: v.espanol, options: opts, answer: opts.indexOf(v.espanol) };
  }
  const opts = shuffle([v.chino, ...others.map((x) => x.chino)]);
  return { skill: "vocabulario", li, prompt: `¿Qué significa «${v.espanol}»?`, promptZh: "选择正确的意思", options: opts, answer: opts.indexOf(v.chino) };
}

const ICONO = { vocabulario: LanguagesIcon, gramatica: PuzzleIcon, audicion: HeadphonesIcon };
const CORTO = { vocabulario: ["Vocabulario", "词汇"], gramatica: ["Gramática", "语法"], audicion: ["Audición", "听力"] };
const VIEJA = 40; // respuestas nuevas a partir de las que el resultado se queda antiguo
const cambio = (antes, ahora) => (ahora > antes ? "sube" : ahora < antes ? "baja" : "igual");
// Dónde se entrena cada una, al nivel que ha salido
const ENTRENAR = {
  vocabulario: (n) => `/examenes/${n}/${simulacroPara(n, "vocabulario") || 1}?p=vocabulario`,
  gramatica: () => "/gramatica",
  audicion: (n) => `/examenes/${n}/${simulacroPara(n, "audicion") || 1}?p=audicion`,
};
const LETRAS = ["A", "B", "C", "D", "E"];
const INICIO = { vocabulario: 1, gramatica: 1, audicion: 1 };
// El test a medias de esta pestaña: si se recarga la página, se sigue por la misma pregunta
const A_MEDIAS = "wk_diagnostico_a_medias";
function leerAMedias() {
  try {
    const g = JSON.parse(sessionStorage.getItem(A_MEDIAS));
    const bien = Array.isArray(g?.historial) && g.historial.length < TOTAL && g.historial.every((x) => PLAN.includes(x?.skill) && x.li in LEVELS) && PLAN.every((d) => g.posicion?.[d] in LEVELS);
    return bien ? g : null;
  } catch {
    return null;
  }
}
function guardarAMedias(g) {
  try {
    if (g) sessionStorage.setItem(A_MEDIAS, JSON.stringify(g));
    else sessionStorage.removeItem(A_MEDIAS);
  } catch {}
}
const Zh = ({ children }) => <span lang="zh">{children}</span>;

export default function DiagnosticoPage() {
  const navigate = useNavigate();
  const [pools, setPools] = React.useState(null);
  const [previo, setPrevio] = React.useState(() => getDele().diag || null);
  const desde = React.useMemo(() => { // lo que ha hecho desde la última prueba
    const d = getDele();
    return { n: d.answers.filter((a) => a.t > (previo?.t || 0) && a.src !== "diagnóstico").length, nivel: nivelAlumno(d) };
  }, [previo]);
  const [sinRed, setSinRed] = React.useState(false); // no han llegado las preguntas
  const [guardado] = React.useState(leerAMedias);
  const [posicion, setPosicion] = React.useState(guardado?.posicion || INICIO);
  const [historial, setHistorial] = React.useState(guardado?.historial || []);
  const [pregunta, setPregunta] = React.useState(null);
  const [elegida, setElegida] = React.useState(null);
  const [enMarcha, setEnMarcha] = React.useState(false); // false = portada (también con el test en pausa)
  const [clavada, setClavada] = React.useState(false); // la brújula ya ha señalado el resultado
  const sonando = React.useRef(false);
  const relojes = React.useRef([]);
  const refBrujula = React.useRef(null);
  const refSello = React.useRef(null);
  const cajaAntes = React.useRef(null);
  const refTitulo = React.useRef(null);

  const vivo = React.useRef(true);
  const cargar = React.useCallback(() => {
    setSinRed(false);
    conReintento(() => loadAllModules().then(buildPools)).then((p) => vivo.current && setPools(p), () => vivo.current && setSinRed(true));
  }, []);
  React.useEffect(() => {
    vivo.current = true;
    cargar();
    return () => { vivo.current = false; };
  }, [cargar]);
  React.useEffect(() => () => { relojes.current.forEach(clearTimeout); sonando.current && stopSpeak(); }, []);
  const luego = (fn, ms) => relojes.current.push(setTimeout(fn, ms));
  const oir = (texto, ms = 0) => luego(() => sonando.current && speak(texto, 0.85), ms);

  const siguiente = (nuevaPosicion, nuevoHistorial) => {
    if (nuevoHistorial.length >= TOTAL) return setPregunta(null);
    const destreza = PLAN[nuevoHistorial.length % PLAN.length];
    const nueva = makeItem(pools, destreza, nuevaPosicion[destreza]);
    setPregunta(nueva);
    setElegida(null);
    if (nueva.speak) oir(nueva.speak, 300);
  };

  // Test recuperado tras recargar: queda en pausa en la portada, con la pregunta que tocaba
  React.useEffect(() => {
    if (pools && guardado?.historial.length && !pregunta && !enMarcha) siguiente(posicion, historial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pools]);

  const responder = (indice) => {
    if (elegida != null) return;
    setElegida(indice);
    const acierto = indice === pregunta.answer;
    if (pregunta.id) registrarItem(pregunta.id, acierto);
    recordAnswer({ skill: pregunta.skill, level: LEVELS[pregunta.li], ok: acierto, src: "diagnóstico", error: { prompt: pregunta.prompt, given: pregunta.options[indice], correct: pregunta.options[pregunta.answer], options: pregunta.options, answer: pregunta.answer, speak: pregunta.speak, type: pregunta.speak ? "listen" : "choice" } });
    const nuevoHistorial = [...historial, { skill: pregunta.skill, li: pregunta.li, ok: acierto }];
    const nuevaPosicion = { ...posicion, [pregunta.skill]: Math.max(0, Math.min(3, posicion[pregunta.skill] + (acierto ? 1 : -1))) };
    guardarAMedias(nuevoHistorial.length < TOTAL ? { historial: nuevoHistorial, posicion: nuevaPosicion } : null);
    luego(() => {
      medirBrujula();
      setHistorial(nuevoHistorial);
      setPosicion(nuevaPosicion);
      siguiente(nuevaPosicion, nuevoHistorial);
    }, 900);
  };

  // Nivel estimado por destreza: media de los niveles en que acertó, desplazada por su posición final
  const estimar = (destreza) => {
    const intentos = historial.filter((x) => x.skill === destreza);
    if (!intentos.length) return 0;
    const nivelesAcertados = intentos.filter((x) => x.ok).map((x) => x.li);
    const mejor = nivelesAcertados.length ? Math.max(...nivelesAcertados) : 0;
    return Math.round((mejor + posicion[destreza]) / 2 - (nivelesAcertados.length ? 0 : 0.5) + 0.01);
  };
  const terminado = historial.length >= TOTAL;
  const resultado = terminado ? Object.fromEntries(PLAN.map((destreza) => [destreza, Math.max(0, Math.min(3, estimar(destreza)))])) : null;
  const global = resultado ? LEVELS[Math.round(Object.values(resultado).sort((a, b) => a - b)[1])] : null;
  React.useEffect(() => {
    if (terminado) setDele({ diag: { t: Date.now(), nivel: global, destrezas: Object.fromEntries(Object.entries(resultado).map(([clave, valor]) => [clave, LEVELS[valor]])) } });
  }, [terminado]);

  const fase = terminado ? (clavada ? "fin" : "gira") : enMarcha ? "test" : "portada";
  const enPausa = fase === "portada" && pregunta != null;

  // La brújula viaja de su sitio anterior al nuevo; durante las preguntas la releva el sello dibujado (el lienzo 3D no se pinta)
  const medirBrujula = () => { cajaAntes.current = (refSello.current || refBrujula.current)?.getBoundingClientRect(); };
  React.useLayoutEffect(() => {
    const a = cajaAntes.current, nodo = refSello.current || refBrujula.current;
    cajaAntes.current = null;
    window.scrollTo({ top: 0, behavior: "instant" });
    if (!a || !nodo || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const b = nodo.getBoundingClientRect(), e = a.height / b.height;
    nodo.animate([{ transform: `translate(${a.left + a.width / 2 - b.left - b.width / 2}px, ${a.top + a.height / 2 - b.top - b.height / 2}px) scale(${e})` }, { transform: "none" }], { duration: fase === "gira" ? 620 : 420, easing: "cubic-bezier(.2,.8,.2,1)" });
  }, [fase]);
  React.useEffect(() => {
    if (fase === "test" || fase === "fin") refTitulo.current?.focus({ preventScroll: true });
  }, [fase, historial.length]);

  const empezar = () => {
    medirBrujula();
    setPrevio(getDele().diag || null); // al repetir se compara con la que acaba de hacer
    sonando.current = true;
    setClavada(false);
    guardarAMedias(null);
    setPosicion(INICIO);
    setHistorial([]);
    setEnMarcha(true);
    siguiente(INICIO, []);
  };
  const continuar = () => {
    medirBrujula();
    sonando.current = true;
    setEnMarcha(true);
    if (pregunta.speak && elegida == null) oir(pregunta.speak, 300);
  };
  const salir = () => {
    medirBrujula();
    sonando.current = false;
    stopSpeak();
    setEnMarcha(false);
  };
  useCapaAtras(fase === "test", salir); // «atrás» vuelve a la portada con el test en pausa

  // A–D o 1–4 para responder con el teclado
  React.useEffect(() => {
    if (fase !== "test") return undefined;
    const alPulsar = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.("input, textarea, [role=dialog]")) return;
      const i = "1234".includes(e.key) ? +e.key - 1 : LETRAS.indexOf(e.key.toUpperCase());
      if (i >= 0 && i < pregunta.options.length) { e.preventDefault(); responder(i); }
    };
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  });

  const nivelBrujula = terminado ? global : previo?.nivel;
  const minimo = resultado && Math.min(...Object.values(resultado));
  const flojas = resultado && new Set(Object.values(resultado)).size > 1 ? PLAN.filter((d) => resultado[d] === minimo) : [];

  return (
    <LightShell>
      <div className="de34d" data-fase={fase} data-dentro={pregunta || terminado ? "" : undefined}>
        <div className="de34d-obj" ref={refBrujula}>
          <BrujulaNivel nivel={LEVELS.includes(nivelBrujula) ? nivelBrujula : null} modo={terminado ? "fin" : "libre"} alLlegar={() => { medirBrujula(); setClavada(true); }} />
        </div>

        {fase === "portada" && (
          <section className="de34d-portada" key="portada">
            <h1>¿Cuál es tu nivel?</h1>
            <p className="de34d-sub" lang="zh">5分钟测出你的西班牙语水平</p>
            <p className="de34d-linea">
              {previo ? <>Tu último resultado fue <b>{previo.nivel}</b>{previo.t ? `, ${hace(previo.t)[0]}` : ""}. {desde.n >= VIEJA ? <>Desde entonces has contestado {desde.n} preguntas: es buen momento para repetirla. <Zh>你又做了{desde.n}题，可以重测了</Zh></> : <>Repetirlo son unos 5 minutos. <Zh>你上次的水平：{previo.nivel}</Zh></>}</> : <>15 preguntas que se adaptan a ti, unos 5 minutos. <Zh>15道题，难度自动调整</Zh></>}
            </p>
            <button type="button" className="de34d-lleno" disabled={!pools && !sinRed} onClick={sinRed ? cargar : enPausa ? continuar : empezar}>
              {sinRed ? <>Sin conexión: reintentar <Zh>网络断开，点击重试</Zh></> : !pools ? <>Preparando preguntas… <Zh>准备中…</Zh></> : enPausa ? <>Continuar en la {historial.length + 1} de {TOTAL} <Zh>继续测试</Zh></> : <>Empezar el diagnóstico <Zh>开始测试</Zh></>}
              <ArrowRightIcon size={20} strokeWidth={2.6} aria-hidden="true" />
            </button>
            {enPausa && (
              <button type="button" className="de34d-texto" onClick={empezar}>
                <RotateCcwIcon size={17} aria-hidden="true" /> Empezar de nuevo <Zh>重新开始</Zh>
              </button>
            )}
            <ul className="de34d-destrezas">
              {PLAN.map((destreza) => {
                const Icono = ICONO[destreza], nivel = previo?.destrezas?.[destreza];
                return (
                  <li key={destreza}>
                    <Icono size={22} aria-hidden="true" />
                    <b>{CORTO[destreza][0]}</b>
                    <Zh>{CORTO[destreza][1]}</Zh>
                    <small>{nivel ? <strong>{nivel}</strong> : <>5 preguntas</>}</small>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {fase === "test" && (
          <>
            <header className="de34d-cab" key="cab">
              <div ref={refSello}><SelloNivel nivel={LEVELS[pregunta.li]} /></div>
              <div className="de34d-cab__datos">
                <p className="de34d-num"><b>{historial.length + 1}</b>/{TOTAL}</p>
                <p className="de34d-destreza">
                  {React.createElement(ICONO[pregunta.skill], { size: 18, "aria-hidden": true })}
                  {CORTO[pregunta.skill][0]} <Zh>{CORTO[pregunta.skill][1]}</Zh>
                </p>
                <p className="de34d-dificultad">Nivel de la pregunta <Zh>题目难度</Zh> <b translate="no">{LEVELS[pregunta.li]}</b></p>
                <button type="button" className="de34d-salir" onClick={salir} aria-label="Pausar y salir · 暂停并退出"><XIcon size={22} aria-hidden="true" /></button>
              </div>
              <ol className="de34d-pasos" aria-label={`Pregunta ${historial.length + 1} de ${TOTAL} · 第${historial.length + 1}题，共${TOTAL}题`}>
                {Array.from({ length: TOTAL }, (_, i) => <li key={i} className={i < historial.length ? "hecha" : i === historial.length ? "on" : ""} />)}
              </ol>
            </header>
            <section className="de34d-papel de34d-pregunta" aria-labelledby="de34d-enunciado" key="pregunta">
              <div className="de34d-enun" key={`e${historial.length}`}>
                <h2 id="de34d-enunciado" ref={refTitulo} tabIndex={-1}>{pregunta.speak ? "Escucha y elige lo que oyes" : pregunta.prompt}</h2>
                {(pregunta.speak || pregunta.promptZh) && <p lang="zh">{pregunta.speak ? "听音选择" : pregunta.promptZh}</p>}
                {pregunta.speak && (
                  <button type="button" className="de34d-oir" onClick={() => speak(pregunta.speak, 0.85)}>
                    <span aria-hidden="true"><Volume2Icon size={30} strokeWidth={2.2} /></span>
                    Escuchar otra vez <Zh>再听</Zh>
                  </button>
                )}
              </div>
              <div className="de34d-opciones" style={{ "--n": pregunta.options.length }} key={`o${historial.length}`}>
                {pregunta.options.map((opcion, i) => {
                  const estado = elegida == null ? "" : i === pregunta.answer ? "ok" : i === elegida ? "mal" : "off";
                  return (
                    <button key={i} type="button" className={estado} onClick={() => responder(i)} disabled={elegida != null} aria-label={`${LETRAS[i]}: ${opcion}`}>
                      <span className="de34d-letra" aria-hidden="true">{estado === "ok" ? <CheckIcon size={20} strokeWidth={3} /> : estado === "mal" ? <XIcon size={20} strokeWidth={3} /> : LETRAS[i]}</span>
                      <span>{opcion}</span>
                    </button>
                  );
                })}
              </div>
              <p className="de34d-sr" aria-live="assertive">
                {elegida == null ? "" : elegida === pregunta.answer ? "¡Correcto! · 正确" : `Incorrecto. La respuesta es ${pregunta.options[pregunta.answer]}`}
              </p>
            </section>
          </>
        )}

        {fase === "gira" && <p className="de34d-espera" role="status" key="espera">Buscando tu nivel… <Zh>正在确定你的水平…</Zh></p>}

        {fase === "fin" && (
          <section className="de34d-papel de34d-fin" aria-labelledby="de34d-tu" key="fin">
            <header>
              <h1 id="de34d-tu" ref={refTitulo} tabIndex={-1}>
                <small>Tu nivel <Zh>你的水平</Zh></small>
                <b translate="no">{global}</b>
                <span>{NOMBRE_NIVEL[global][0]} <Zh>{NOMBRE_NIVEL[global][1]}</Zh>{previo && previo.nivel !== global && <em className={`pr36-d-cambio ${cambio(previo.nivel, global)}`}>Antes, {previo.nivel} <Zh>上次{previo.nivel}</Zh></em>}</span>
              </h1>
            </header>
            <ul className="de34d-desglose">
              {PLAN.map((destreza) => {
                const Icono = ICONO[destreza], antes = previo?.destrezas?.[destreza];
                return (
                  <li key={destreza}>
                    <Icono size={22} aria-hidden="true" />
                    <span>{SKILLS[destreza].es} <Zh>{SKILLS[destreza].zh}</Zh></span>
                    <i aria-hidden="true">{LEVELS.map((n, i) => <em key={n} className={i <= resultado[destreza] ? "on" : ""} />)}</i>
                    <b>{LEVELS[resultado[destreza]]}</b>
                    <small className="pr36-d-antes">
                      {historial.filter((x) => x.skill === destreza && x.ok).length} de 5 aciertos{antes ? <>. <em className={cambio(antes, LEVELS[resultado[destreza]])}>{antes === LEVELS[resultado[destreza]] ? "Como la otra vez" : `Antes, ${antes}`}</em> <Zh>{antes === LEVELS[resultado[destreza]] ? "与上次相同" : `上次${antes}`}</Zh></> : null}
                    </small>
                    <Link to={ENTRENAR[destreza](LEVELS[resultado[destreza]])} className={flojas.includes(destreza) ? "es-floja" : ""} aria-label={`Practicar ${CORTO[destreza][0].toLowerCase()} · 练习${CORTO[destreza][1]}`}>Practicar <Zh>练习</Zh></Link>
                  </li>
                );
              })}
            </ul>
            <div className="de34d-acciones">
              <h2>Por dónde empezar <Zh>从这里开始</Zh></h2>
              {flojas.length === 0 ? <p>Tus tres destrezas están en {global}: sigue las unidades de este nivel en orden. <Zh>三项能力都在{global}，按顺序学习本级单元</Zh></p> : <p>Refuerza primero: {flojas.map((d) => CORTO[d][0].toLowerCase()).join(" y ")}. <Zh>先加强：{flojas.map((d) => CORTO[d][1]).join("、")}</Zh></p>}
              <button type="button" className="de34d-lleno" onClick={() => navigate(`/ruta?nivel=${global}`)}>
                Empezar en {global} <Zh>从{global}开始</Zh>
                <ArrowRightIcon size={20} strokeWidth={2.6} aria-hidden="true" />
              </button>
              <div>
                {historial.some((x) => !x.ok) ? <Link to="/mi-dele?ver=errores" className="de34d-texto">Ver lo que he fallado <Zh>看错题</Zh></Link> : <Link to="/mi-dele" className="de34d-texto">Ver mi panel <Zh>我的进度</Zh></Link>}
                <button type="button" className="de34d-texto" onClick={empezar}><RotateCcwIcon size={17} aria-hidden="true" /> Repetir <Zh>重测</Zh></button>
              </div>
            </div>
          </section>
        )}
      </div>
    </LightShell>
  );
}
