import * as React from "react";
import { CheckIcon, ChevronRightIcon, PlayIcon, SquareIcon, XIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { Radio3D, CIUDADES } from "../components/voz/Radio3D.jsx";
import { useAltoUtil, useModo } from "../components/voz/useAltoUtil.js";
import { envolvente } from "../components/voz/pulso.js";
import { Segmentos, sinMovimiento } from "../components/herramientas/comun.jsx";
import { recordAnswer } from "../lib/progresoDele.js";
import { nivelAlumno, programasOidos } from "../lib/memoriaDele.js";
import { hace } from "../lib/oficialMio.js";
import { PISTAS } from "../components/voz/pistasAudicion.js";
import { useCapaAtras } from "../lib/capaAtras.js";
import {
  AvisoAudioExamen,
  audioExamenVigente,
  empezarAudioExamen,
  esperarAudioExamen,
  pararAudioExamen,
  terminarAudioExamen,
  tocarAudioExamen,
} from "../lib/audioExamen.jsx";
import DIALOGOS from "../data/audicion-acentos.json";
import "../styles/v34-voz-audicion.css";
import "../styles/v36-audicion.css";

// Audición con acentos reales: una radio de sobremesa. La emisora es el acento (Madrid, México, Buenos Aires) y la banda,
// el nivel. Como en el DELE, se escucha dos veces como mucho y se responde; al corregir se abre la transcripción.
const ACENTOS = ["España", "México", "Argentina"];
const PAIS_ZH = ["西班牙", "墨西哥", "阿根廷"];
const NIVELES = ["A2", "B1", "B2"];
const MAX = 2;
const programaDe = (nivel, emisora) => DIALOGOS.find((d) => d.nivel === nivel && d.acento === ACENTOS[emisora]);

const clave = (nivel, emisora) => `${nivel} ${ACENTOS[emisora]}`;

// Por dónde seguir: su nivel, la primera emisora sin oír; si ya las ha oído todas, la que peor le fue y no está perfecta
function leToca(oidos) {
  const suyo = NIVELES.includes(nivelAlumno()) ? nivelAlumno() : NIVELES[0];
  const orden = [suyo, ...NIVELES.filter((n) => n !== suyo)].flatMap((nivel) => [0, 1, 2].map((emisora) => ({ nivel, emisora, h: oidos[clave(nivel, emisora)] })));
  const flojo = orden.filter((x) => x.h && x.h.bien < 3).sort((a, b) => a.h.bien - b.h.bien)[0];
  return orden.slice(0, 3).find((x) => !x.h) || flojo || orden.find((x) => !x.h) || null;
}

// Las tres preguntas a la vez solo si caben enteras; si no, de una en una con pestañas
const AMPLIO = "(min-width: 1280px) and (min-height: 880px)";
function useAmplio() {
  return React.useSyncExternalStore(
    (f) => {
      const q = window.matchMedia(AMPLIO);
      q.addEventListener?.("change", f);
      return () => q.removeEventListener?.("change", f);
    },
    () => window.matchMedia(AMPLIO).matches,
  );
}

export default function AudicionAcentosPage() {
  const modo = useModo();
  const amplio = useAmplio();
  const una = modo === "movil" || (modo === "pc" && !amplio);
  const [oidos, setOidos] = React.useState(programasOidos); // la última nota de cada programa
  const toca = React.useMemo(() => leToca(oidos), [oidos]);
  const [emisora, setEmisora] = React.useState(toca?.emisora ?? 0);
  const [nivel, setNivel] = React.useState(toca?.nivel ?? NIVELES[0]);
  const [abierto, setAbierto] = React.useState(false);
  const [vez, setVez] = React.useState(0);
  const [linea, setLinea] = React.useState(-1);
  const [resp, setResp] = React.useState({});
  const [corregido, setCorregido] = React.useState(false);
  const [pregunta, setPregunta] = React.useState(0);
  const [vista, setVista] = React.useState("resp"); // tras corregir: "resp" | "texto"
  const [vistas, setVistas] = React.useState({}); // preguntas ya comprobadas, una a una
  const raiz = React.useRef(null);
  const mapa = React.useRef(null); // qué pieza de la radio hay en cada punto (lo pone la escena 3D)
  const foco = React.useRef(""); // a dónde va el foco cuando cambia lo que hay en pantalla
  const d = programaDe(nivel, emisora);
  useAltoUtil(raiz);

  const parar = () => {
    pararAudioExamen();
    setLinea(-1);
  };
  React.useEffect(() => () => pararAudioExamen(), []);
  // La radio late con la fuerza real de la voz: se prepara la onda de las primeras líneas del programa abierto
  React.useEffect(() => {
    if (abierto) d.lineas.slice(0, 3).forEach((l) => envolvente(new URL(`./${l.audio}`, document.baseURI).href));
  }, [abierto, d]);
  React.useEffect(() => {
    if (linea >= 0 && d.lineas[linea + 1]) envolvente(new URL(`./${d.lineas[linea + 1].audio}`, document.baseURI).href);
  }, [linea, d]);

  // Reproductor único de src/lib/audioExamen.jsx: arranca en el toque y encadena las líneas (iPhone/WeChat)
  const tocar = async (desde = 0, hasta = d.lineas.length - 1) => {
    const sesion = empezarAudioExamen();
    for (let i = desde; i <= hasta; i++) {
      setLinea(i);
      if ((await tocarAudioExamen(`./${d.lineas[i].audio}`)) !== "fin" || !audioExamenVigente(sesion)) return;
      if (i < hasta && !(await esperarAudioExamen(350))) return;
    }
    terminarAudioExamen(sesion);
    setLinea(-1);
  };
  const escuchar = () => {
    if (linea >= 0) return parar();
    if (vez >= MAX && !corregido) return;
    setVez((v) => v + 1);
    tocar();
  };
  // Salir con algo ya comprobado no lo borra: al volver sigue igual, también las escuchas gastadas
  const aMedias = React.useRef({});
  const corregir = (desde) => {
    foco.current = ".vz34-au-nota p";
    delete aMedias.current[d.id];
    setCorregido(true);
    setVista("resp");
    setPregunta(Number.isInteger(desde) ? desde : Math.max(0, d.preguntas.findIndex((q, i) => resp[i] !== q.correcta))); // se abre por el primer fallo
    d.preguntas.forEach((q, i) => recordAnswer({ skill: "audicion", level: d.nivel, ok: resp[i] === q.correcta, src: `audición ${d.acento}`, error: { prompt: q.pregunta, given: q.opciones[resp[i]], correct: q.opciones[q.correcta], options: q.opciones, answer: q.correcta, type: "choice" } }));
    setOidos(programasOidos());
  };
  // Pregunta a pregunta: se ve la buena y dónde se dice. Lo comprobado ya no se cambia; se guarda todo junto al terminar
  const comprobar = (i) => {
    if (d.preguntas.every((_, k) => k === i || vistas[k])) return corregir(i); // se queda en la que acaba de comprobar
    foco.current = `fieldset:nth-of-type(${i + 1}) .pr36-au-pista`;
    requestAnimationFrame(() => raiz.current?.querySelector(`fieldset:nth-of-type(${i + 1}) .pr36-au-pista`)?.scrollIntoView({ block: "nearest" }));
    setVistas((v) => ({ ...v, [i]: true }));
  };
  const limpiar = () => {
    if (!corregido && Object.keys(vistas).length) aMedias.current[d.id] = { resp, vistas, vez, pregunta };
    parar();
    setVistas({});
    setVez(0);
    setResp({});
    setCorregido(false);
    setPregunta(0);
    setVista("resp");
  };
  const cerrar = () => {
    limpiar();
    foco.current = ".is-grande";
    setAbierto(false);
  };
  useCapaAtras(abierto, cerrar);
  const encender = () => {
    foco.current = "h1";
    setAbierto(true);
    const g = aMedias.current[d.id];
    if (!g) return escuchar();
    setResp(g.resp);
    setVistas(g.vistas);
    setVez(g.vez);
    setPregunta(g.pregunta);
  };
  const siguiente = () => {
    // el que le toca; si es este mismo, la emisora de al lado
    limpiar();
    foco.current = ".is-grande";
    setAbierto(false);
    const otro = toca && clave(toca.nivel, toca.emisora) !== clave(nivel, emisora) ? toca : { emisora: (emisora + 1) % 3, nivel: emisora < 2 ? nivel : NIVELES[(NIVELES.indexOf(nivel) + 1) % 3] };
    setEmisora(otro.emisora);
    setNivel(otro.nivel);
  };
  const sintonizar = (n) => setEmisora((e) => Math.max(0, Math.min(2, e + n)));
  // Cada pieza de la radio hace lo suyo: la esfera sintoniza, el mando derecho cambia de nivel y la rejilla escucha
  const tocarRadio = (e) => {
    if (abierto) return void ((linea >= 0 || vez < MAX || corregido) && escuchar());
    if (!e.detail) return encender(); // teclado
    const r = e.currentTarget.getBoundingClientRect();
    let z = mapa.current?.((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
    if (!mapa.current) {
      // sin WebGL: la ciudad escrita más cerca
      const lejos = [...e.currentTarget.querySelectorAll(".vz34-radio-plana > span")].map((s) => Math.abs(s.getBoundingClientRect().left + s.offsetWidth / 2 - e.clientX));
      z = { emisora: lejos.indexOf(Math.min(...lejos)) };
    }
    if (z?.rejilla) encender();
    else if (z?.banda !== undefined) setNivel(NIVELES[z.banda]);
    else if (z?.emisora >= 0) setEmisora(z.emisora);
  };
  React.useEffect(() => {
    const quien = foco.current;
    foco.current = "";
    if (quien) raiz.current?.querySelector(quien)?.focus({ preventScroll: true });
  }, [abierto, corregido, pregunta, vistas]);
  // Al comprobar o corregir, la frase que da la respuesta queda a la vista
  React.useEffect(() => {
    raiz.current?.querySelector(`fieldset:nth-of-type(${pregunta + 1}) .pr36-au-pista`)?.scrollIntoView({ block: "nearest" });
  }, [corregido, pregunta, abierto]);
  const preguntas = React.useRef(null);
  React.useLayoutEffect(() => {
    const caja = preguntas.current;
    if (corregido && caja && !una) caja.scrollTop = pregunta ? caja.children[pregunta].offsetTop - caja.offsetTop - 8 : 0;
  }, [corregido]); // eslint-disable-line react-hooks/exhaustive-deps

  const texto = React.useRef(null);
  React.useEffect(() => {
    texto.current?.querySelector(".is-on")?.scrollIntoView({ block: "nearest", behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [linea, vista]);

  const sonando = linea >= 0;
  const nOidos = Object.keys(oidos).length;
  const oido = oidos[clave(nivel, emisora)];
  const esteToca = toca?.nivel === nivel && toca.emisora === emisora;
  const aciertos = d.preguntas.filter((q, i) => resp[i] === q.correcta).length;
  const completo = Object.keys(resp).length >= d.preguntas.length;
  const voces = [...new Set(d.lineas.map((l) => l.quien))];
  const habla = sonando ? d.lineas[linea].quien : null;
  const contestar = (i, k) => {
    setResp((r) => ({ ...r, [i]: k }));
  };
  const dedo = React.useRef(null);
  const deslizar = {
    onTouchStart: (e) => (dedo.current = [e.touches[0].clientX, e.touches[0].clientY]),
    onTouchEnd: (e) => {
      const dx = e.changedTouches[0].clientX - dedo.current[0];
      const dy = e.changedTouches[0].clientY - dedo.current[1];
      if (una && Math.abs(dx) > 56 && Math.abs(dx) > 1.8 * Math.abs(dy)) setPregunta((p) => Math.max(0, Math.min(d.preguntas.length - 1, p + (dx < 0 ? 1 : -1))));
    },
  };

  const botonEscuchar = (principal) => {
    const agotado = vez >= MAX && !sonando && !corregido;
    return (
      <button type="button" className={principal ? "vz34-au-oro" : "vz34-au-linea"} onClick={agotado ? undefined : escuchar} aria-disabled={agotado || undefined}>
        {sonando ? <SquareIcon size={18} fill="currentColor" aria-hidden="true" /> : <PlayIcon size={19} fill="currentColor" aria-hidden="true" />}
        {sonando ? "Parar · 停止" : agotado ? "Ya has escuchado 2 veces · 已听两遍" : vez > 0 && !corregido ? "Otra vez · 再听一遍" : "Escuchar · 播放"}
      </button>
    );
  };

  return (
    <LightShell>
      <div ref={raiz} className={`vz34-au gm-no-adapt${abierto ? " is-abierto" : ""}${una ? " is-una" : ""}${una && vistas[pregunta] ? " is-vista" : ""}${corregido ? " is-corregido" : ""}`} data-modo={modo}>
        <span className="vz34-au-sala" aria-hidden="true" />
        <div className="vz34-au-radio">
          <Radio3D emisora={emisora} banda={NIVELES.indexOf(nivel)} sonando={sonando} mapa={mapa} onPasar={abierto ? undefined : sintonizar} onPulsar={tocarRadio} />
        </div>

        {!abierto ? (
          <div className="vz34-au-elige">
            <h1 className="vz34-au-oculto">
              Acentos del español <span lang="zh-Hans">西班牙、墨西哥、阿根廷口音</span>
            </h1>
            <div className="pr36-au-dial" role="group" aria-label="Programas: ciudad y nivel · 节目：城市和级别">
              <p className="pr36-au-cuenta">
                {nOidos ? <><b>{nOidos}</b> de 9 oídos <span lang="zh-Hans">已听 {nOidos}/9</span></> : <>Elige programa <span lang="zh-Hans">选节目</span></>}
              </p>
              {CIUDADES.map((c, i) => (
                <span key={c} className={`pr36-au-ciudad${i === emisora ? " is-on" : ""}`} aria-hidden="true">
                  {c} <small lang="zh-Hans">{PAIS_ZH[i]}</small>
                </span>
              ))}
              {NIVELES.map((n) => (
                <React.Fragment key={n}>
                  <span className={`pr36-au-nivel${n === nivel ? " is-on" : ""}`} aria-hidden="true">{n}</span>
                  {CIUDADES.map((c, i) => {
                    const h = oidos[clave(n, i)], es = toca?.nivel === n && toca.emisora === i;
                    return (
                      <button key={c} type="button" className={es ? "le-toca" : undefined} aria-pressed={n === nivel && i === emisora} onClick={() => (setNivel(n), setEmisora(i))}
                        aria-label={`${c}, ${n}: ${programaDe(n, i).titulo}. ${h ? `Última vez, ${h.bien} de 3 · 上次 ${h.bien}/3` : "Sin oír · 未听"}${es ? ". Te toca este · 推荐" : ""}`}>
                        {[0, 1, 2].map((k) => <i key={k} className={h ? (k < h.bien ? "is-bien" : "is-mal") : ""} />)}
                      </button>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
            <div key={d.id} className="vz34-au-ficha" aria-live="polite">
              <h2>
                {d.titulo} <span lang="zh-Hans">{d.tituloZh}</span>
              </h2>
              <p>
                {d.contexto} <span lang="zh-Hans">{d.contextoZh}</span>
              </p>
              {oido ? (
                <p className={`pr36-au-memoria${oido.bien === 3 ? " is-bien" : ""}`}>
                  <b>{oido.bien} de 3</b> {hace(oido.t)[0]}{esteToca ? ": prueba otra vez" : ""} <span lang="zh-Hans">上次答对 {oido.bien}/3</span>
                </p>
              ) : esteToca && nOidos > 0 ? (
                <p className="pr36-au-memoria">
                  <b>Te toca este</b> <span lang="zh-Hans">推荐：还没听过</span>
                </p>
              ) : null}
            </div>
            <button type="button" className="vz34-au-oro is-grande" onClick={encender}>
              <PlayIcon size={21} fill="currentColor" aria-hidden="true" /> Escuchar · 播放
            </button>
          </div>
        ) : (
          <>
            <div className="vz34-au-aire">
              <header>
                <button type="button" className="vz34-au-volver" onClick={cerrar} aria-label="Todos los programas · 全部节目">
                  <XIcon size={22} aria-hidden="true" />
                </button>
                <h1 tabIndex={-1}>
                  {d.titulo} <span lang="zh-Hans">{d.tituloZh}</span>
                </h1>
                <span className="vz34-au-veces">
                  <b>
                    {Math.min(vez, MAX)}/{MAX}
                  </b>{" "}
                  <span>escuchas · 次</span>
                </span>
              </header>
              <div className="vz34-au-voces" data-lado={habla ? voces.indexOf(habla) : undefined}>
                <b className={habla === voces[0] ? "is-on" : ""}>{voces[0]}</b>
                <span className="vz34-au-tramos" role="img" aria-label={sonando ? `Línea ${linea + 1} de ${d.lineas.length}: habla ${habla} · 第 ${linea + 1} 句` : `${d.lineas.length} líneas · ${d.lineas.length} 句`}>
                  {d.lineas.map((l, i) => (
                    <i key={i} className={`${l.quien === voces[0] ? "es-a" : "es-b"}${sonando && i < linea ? " is-ya" : ""}${i === linea ? " is-on" : ""}`} />
                  ))}
                </span>
                <b className={habla === voces[1] ? "is-on" : ""}>{voces[1]}</b>
              </div>
            </div>

            <section className="vz34-au-panel" aria-label="Preguntas · 问题">
              {corregido && (
                <div className="vz34-au-nota">
                  <p role="status" tabIndex={-1}>
                    <b>
                      {aciertos}/{d.preguntas.length}
                    </b>{" "}
                    correctas · 正确
                  </p>
                  <Segmentos
                    className="vz34-au-vista"
                    etiqueta="Ver · 查看"
                    valor={vista}
                    onCambiar={setVista}
                    opciones={[
                      { clave: "resp", es: "Respuestas", zh: "答案" },
                      { clave: "texto", es: "Texto", zh: "原文", etiqueta: "Transcripción · 原文" },
                    ]}
                  />
                </div>
              )}
              {corregido && vista === "texto" ? (
                <ol ref={texto} className="vz34-au-texto">
                  {d.lineas.map((l, i) => (
                    <li key={i}>
                      <button type="button" className={`${l.quien === voces[0] ? "es-a" : "es-b"}${linea === i ? " is-on" : ""}`} aria-current={linea === i || undefined} onClick={() => (parar(), tocar(i))}>
                        <b>{l.quien}</b>
                        <span>
                          {l.es}
                          <small lang="zh-Hans">{l.zh}</small>
                        </span>
                      </button>
                    </li>
                  ))}
                </ol>
              ) : (
                <>
                  {una && (
                    <div className="vz34-au-pasos" role="tablist" aria-label="Preguntas · 问题">
                      {d.preguntas.map((q, i) => (
                        <button key={i} type="button" role="tab" aria-selected={pregunta === i} aria-label={`Pregunta ${i + 1}${corregido ? (resp[i] === q.correcta ? ", correcta" : ", incorrecta") : ""} · 第 ${i + 1} 题${corregido ? (resp[i] === q.correcta ? "，正确" : "，错误") : ""}`} className={corregido ? (resp[i] === q.correcta ? "is-bien" : "is-mal") : resp[i] !== undefined ? "is-hecha" : ""} onClick={() => setPregunta(i)}>
                          {i + 1}
                          {corregido && (resp[i] === q.correcta ? <CheckIcon size={18} strokeWidth={3} aria-hidden="true" /> : <XIcon size={18} strokeWidth={3} aria-hidden="true" />)}
                        </button>
                      ))}
                    </div>
                  )}
                  <div ref={preguntas} className="vz34-au-preguntas" style={{ "--p": pregunta }} {...deslizar}>
                    {d.preguntas.map((q, i) => {
                      const lista = corregido || !!vistas[i];
                      return (
                      <fieldset key={i} disabled={una && i !== pregunta}>
                        <legend>
                          {!una && `${i + 1}. `}
                          {q.pregunta} <span lang="zh-Hans">{q.preguntaZh}</span>
                        </legend>
                        {q.opciones.map((o, k) => {
                          const bien = lista && k === q.correcta;
                          const mal = lista && !bien && resp[i] === k;
                          return (
                            <div key={k} className="pr36-au-fila">
                              <button type="button" aria-pressed={resp[i] === k} className={`vz34-au-op${resp[i] === k ? " is-on" : ""}${bien ? " is-bien" : ""}${mal ? " is-mal" : ""}`} disabled={lista} onClick={() => contestar(i, k)}>
                                <i aria-hidden="true">{bien ? <CheckIcon size={17} strokeWidth={3} /> : mal ? <XIcon size={17} strokeWidth={3} /> : "abc"[k]}</i>
                                {o}
                              </button>
                              {!lista && resp[i] === k && (
                                <button type="button" className="pr36-au-ver" onClick={() => comprobar(i)}>
                                  Comprobar <span lang="zh-Hans">看答案</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                        {lista && (
                          <div className="pr36-au-pista" tabIndex={-1}>
                            <p>
                              <span className="vz34-au-oculto">{resp[i] === q.correcta ? "Correcta · 正确. " : `Incorrecta. La buena: ${q.opciones[q.correcta]} · 错误. `}</span>
                              Se dice aquí <span lang="zh-Hans">原文依据</span>
                            </p>
                            {PISTAS[d.id][i].map((n) => (
                              <blockquote key={n}>
                                <b>{d.lineas[n].quien}:</b> {d.lineas[n].es} <span lang="zh-Hans">{d.lineas[n].zh}</span>
                              </blockquote>
                            ))}
                            {corregido && (
                              <button type="button" onClick={() => (parar(), tocar(PISTAS[d.id][i][0], PISTAS[d.id][i].at(-1)))}>
                                <PlayIcon size={16} fill="currentColor" aria-hidden="true" /> Oír la frase <span lang="zh-Hans">听这句</span>
                              </button>
                            )}
                          </div>
                        )}
                      </fieldset>
                      );
                    })}
                  </div>
                </>
              )}
              <AvisoAudioExamen />
              <div className="vz34-au-barra">
                {corregido ? (
                  <>
                    {botonEscuchar(false)}
                    <button type="button" className="vz34-au-oro" onClick={siguiente}>
                      Siguiente · 下一个 <ChevronRightIcon size={20} aria-hidden="true" />
                    </button>
                  </>
                ) : (
                  <>
                    {botonEscuchar(!completo)}
                    {una && !completo && resp[pregunta] !== undefined ? (
                      <button type="button" className="vz34-au-linea" onClick={() => setPregunta(d.preguntas.findIndex((_, i) => resp[i] === undefined))}>
                        Siguiente · 下一题 <ChevronRightIcon size={20} aria-hidden="true" />
                      </button>
                    ) : (
                      <button type="button" className={completo ? "vz34-au-oro" : "vz34-au-linea"} disabled={!completo} onClick={() => corregir()}>
                        Corregir · 批改
                      </button>
                    )}
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </div>
    </LightShell>
  );
}
