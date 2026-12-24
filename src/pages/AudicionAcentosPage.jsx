import * as React from "react";
import { CheckIcon, ChevronRightIcon, PlayIcon, SquareIcon, XIcon } from "lucide-react";
import { LightShell } from "../components/layout/LightShell.jsx";
import { Radio3D, CIUDADES } from "../components/voz/Radio3D.jsx";
import { useAltoUtil, useModo } from "../components/voz/useAltoUtil.js";
import { envolvente } from "../components/voz/pulso.js";
import { Segmentos, sinMovimiento } from "../components/herramientas/comun.jsx";
import { recordAnswer } from "../lib/progresoDele.js";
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

// Audición con acentos reales: una radio de sobremesa. La emisora es el acento (Madrid, México, Buenos Aires) y la banda,
// el nivel. Como en el DELE, se escucha dos veces como mucho y se responde; al corregir se abre la transcripción.
const ACENTOS = ["España", "México", "Argentina"];
const PAIS_ZH = ["西班牙", "墨西哥", "阿根廷"];
const NIVELES = ["A2", "B1", "B2"];
const MAX = 2;
const programaDe = (nivel, emisora) => DIALOGOS.find((d) => d.nivel === nivel && d.acento === ACENTOS[emisora]);

export default function AudicionAcentosPage() {
  const modo = useModo();
  const [nivel, setNivel] = React.useState("A2");
  const [emisora, setEmisora] = React.useState(0);
  const [abierto, setAbierto] = React.useState(false);
  const [vez, setVez] = React.useState(0);
  const [linea, setLinea] = React.useState(-1);
  const [resp, setResp] = React.useState({});
  const [corregido, setCorregido] = React.useState(false);
  const [pregunta, setPregunta] = React.useState(0);
  const [vista, setVista] = React.useState("resp"); // tras corregir: "resp" | "texto"
  const [hechos, setHechos] = React.useState({}); // aciertos de esta visita
  const raiz = React.useRef(null);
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
  const tocar = async (desde = 0) => {
    const sesion = empezarAudioExamen();
    for (let i = desde; i < d.lineas.length; i++) {
      setLinea(i);
      if ((await tocarAudioExamen(`./${d.lineas[i].audio}`)) !== "fin" || !audioExamenVigente(sesion)) return;
      if (i < d.lineas.length - 1 && !(await esperarAudioExamen(350))) return;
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
  const corregir = () => {
    setCorregido(true);
    setVista("resp");
    d.preguntas.forEach((q, i) => recordAnswer({ skill: "audicion", level: d.nivel, ok: resp[i] === q.correcta, src: `audición ${d.acento}`, error: { prompt: q.pregunta, given: q.opciones[resp[i]], correct: q.opciones[q.correcta], options: q.opciones, answer: q.correcta, type: "choice" } }));
    setHechos((h) => ({ ...h, [d.id]: d.preguntas.filter((q, i) => resp[i] === q.correcta).length }));
  };
  const limpiar = () => {
    parar();
    setVez(0);
    setResp({});
    setCorregido(false);
    setPregunta(0);
    setVista("resp");
  };
  const cerrar = () => {
    limpiar();
    setAbierto(false);
  };
  useCapaAtras(abierto, cerrar);
  const encender = () => {
    setAbierto(true);
    escuchar();
  };
  const siguiente = () => {
    // la emisora de al lado y, tras la última, la banda siguiente
    limpiar();
    setAbierto(false);
    if (emisora < 2) setEmisora(emisora + 1);
    else {
      setEmisora(0);
      setNivel(NIVELES[(NIVELES.indexOf(nivel) + 1) % 3]);
    }
  };
  const sintonizar = (n) => setEmisora((e) => Math.max(0, Math.min(2, e + n)));
  // Tocar la esfera lleva la aguja a la ciudad tocada
  const tocarRadio = (e) => {
    if (abierto) return void ((linea >= 0 || vez < MAX || corregido) && escuchar());
    if (!e.clientX && !e.clientY) return encender(); // teclado
    const r = e.currentTarget.getBoundingClientRect();
    if ((e.clientY - r.top) / r.height < 0.55) setEmisora(Math.max(0, Math.min(2, Math.floor(((e.clientX - r.left) / r.width) * 3))));
  };

  const texto = React.useRef(null);
  React.useEffect(() => {
    texto.current?.querySelector(".is-on")?.scrollIntoView({ block: "nearest", behavior: sinMovimiento() ? "auto" : "smooth" });
  }, [linea, vista]);

  const sonando = linea >= 0;
  const aciertos = d.preguntas.filter((q, i) => resp[i] === q.correcta).length;
  const completo = Object.keys(resp).length >= d.preguntas.length;
  const voces = [...new Set(d.lineas.map((l) => l.quien))];
  const habla = sonando ? d.lineas[linea].quien : null;
  const contestar = (i, k) => {
    setResp((r) => ({ ...r, [i]: k }));
    if (modo === "movil" && resp[i] === undefined && i < d.preguntas.length - 1) setTimeout(() => setPregunta((p) => (p === i ? i + 1 : p)), 320);
  };
  const dedo = React.useRef(null);
  const deslizar = {
    onTouchStart: (e) => (dedo.current = [e.touches[0].clientX, e.touches[0].clientY]),
    onTouchEnd: (e) => {
      const dx = e.changedTouches[0].clientX - dedo.current[0];
      const dy = e.changedTouches[0].clientY - dedo.current[1];
      if (modo === "movil" && Math.abs(dx) > 56 && Math.abs(dx) > 1.8 * Math.abs(dy)) setPregunta((p) => Math.max(0, Math.min(d.preguntas.length - 1, p + (dx < 0 ? 1 : -1))));
    },
  };

  const botonEscuchar = (principal) => {
    const agotado = vez >= MAX && !sonando && !corregido;
    return (
      <button type="button" className={principal ? "vz34-au-oro" : "vz34-au-linea"} onClick={escuchar} disabled={agotado}>
        {sonando ? <SquareIcon size={18} fill="currentColor" aria-hidden="true" /> : <PlayIcon size={19} fill="currentColor" aria-hidden="true" />}
        {sonando ? "Parar · 停止" : agotado ? "Ya has escuchado 2 veces · 已听两遍" : vez > 0 && !corregido ? "Otra vez · 再听一遍" : "Escuchar · 播放"}
      </button>
    );
  };

  return (
    <LightShell>
      <div ref={raiz} className={`vz34-au gm-no-adapt${abierto ? " is-abierto" : ""}${corregido ? " is-corregido" : ""}`} data-modo={modo}>
        <span className="vz34-au-sala" aria-hidden="true" />
        <div className="vz34-au-radio">
          <Radio3D emisora={emisora} banda={NIVELES.indexOf(nivel)} sonando={sonando} onPasar={abierto ? undefined : sintonizar} onPulsar={tocarRadio} />
        </div>

        {!abierto ? (
          <div className="vz34-au-elige">
            <h1 className="vz34-au-oculto">
              Acentos del español <span lang="zh-Hans">西班牙、墨西哥、阿根廷口音</span>
            </h1>
            <Segmentos
              className="vz34-au-emisoras"
              etiqueta="Acento · 口音"
              valor={emisora}
              onCambiar={setEmisora}
              opciones={CIUDADES.map((c, i) => ({ clave: i, es: c, zh: PAIS_ZH[i], etiqueta: `${c}, ${ACENTOS[i]} · ${PAIS_ZH[i]}` }))}
            />
            <Segmentos className="vz34-au-bandas" etiqueta="Nivel · 级别" valor={nivel} onCambiar={setNivel} opciones={NIVELES.map((n) => ({ clave: n, es: n, etiqueta: `Nivel ${n} · ${n} 级` }))} />
            <div key={d.id} className="vz34-au-ficha" aria-live="polite">
              <h2>
                {d.titulo} <span lang="zh-Hans">{d.tituloZh}</span>
              </h2>
              <p>
                {d.contexto} <span lang="zh-Hans">{d.contextoZh}</span>
              </p>
              {hechos[d.id] !== undefined && (
                <b className="vz34-au-hecho">
                  <CheckIcon size={17} aria-hidden="true" /> {hechos[d.id]}/{d.preguntas.length} correctas · 正确
                </b>
              )}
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
                <h1>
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
                  <p role="status">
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
                  {modo === "movil" && (
                    <div className="vz34-au-pasos" role="tablist" aria-label="Preguntas · 问题">
                      {d.preguntas.map((q, i) => (
                        <button key={i} type="button" role="tab" aria-selected={pregunta === i} aria-label={`Pregunta ${i + 1} · 第 ${i + 1} 题`} className={corregido ? (resp[i] === q.correcta ? "is-bien" : "is-mal") : resp[i] !== undefined ? "is-hecha" : ""} onClick={() => setPregunta(i)}>
                          {i + 1}
                        </button>
                      ))}
                    </div>
                  )}
                  <div className="vz34-au-preguntas" style={{ "--p": pregunta }} {...deslizar}>
                    {d.preguntas.map((q, i) => (
                      <fieldset key={i} disabled={modo === "movil" && i !== pregunta}>
                        <legend>
                          {modo !== "movil" && `${i + 1}. `}
                          {q.pregunta} <span lang="zh-Hans">{q.preguntaZh}</span>
                        </legend>
                        {q.opciones.map((o, k) => {
                          const bien = corregido && k === q.correcta;
                          const mal = corregido && !bien && resp[i] === k;
                          return (
                            <button key={k} type="button" aria-pressed={resp[i] === k} className={`vz34-au-op${resp[i] === k ? " is-on" : ""}${bien ? " is-bien" : ""}${mal ? " is-mal" : ""}`} disabled={corregido} onClick={() => contestar(i, k)}>
                              <i aria-hidden="true">{bien ? <CheckIcon size={17} strokeWidth={3} /> : mal ? <XIcon size={17} strokeWidth={3} /> : "abc"[k]}</i>
                              {o}
                            </button>
                          );
                        })}
                      </fieldset>
                    ))}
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
                    <button type="button" className={completo ? "vz34-au-oro" : "vz34-au-linea"} disabled={!completo} onClick={corregir}>
                      Corregir · 批改
                    </button>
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
