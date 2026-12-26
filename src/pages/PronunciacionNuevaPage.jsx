// Pronunciación · El valle del eco. Una sola sala a pantalla completa: 1 escuchar, 2 decirlo (tambor), 3 comparar.
// La cabeza de jade enseña la boca; la voz del profesor y la del alumno levantan montañas (components/pron/valle/).
import * as React from "react";
import { createPortal } from "react-dom";
import { useNavigate, useSearchParams } from "react-router";
import { ArrowLeftIcon, ArrowRightIcon, BookOpenIcon, ChevronDownIcon, LogOutIcon, MicIcon, RepeatIcon, SnailIcon, SquareIcon, UserRoundIcon, Volume2Icon } from "lucide-react";
import { HojaInferior } from "../components/app/HojaInferior.jsx";
import { Boca3D } from "../components/voz/Boca3D.jsx";
import { decodificar } from "../components/voz/pulso.js";
import { Repisa } from "../components/pron/valle/Repisa.jsx";
import { useModo } from "../components/voz/useAltoUtil.js";
import { escribiendo } from "../components/herramientas/comun.jsx";
import { sfx, urlVoz } from "../components/lesson/fx.js";
import { a16k, analizar } from "../components/pron/analisis.js";
import { diagnosticar } from "../components/pron/diagnostico.js";
import { FAMILIAS, cargarSilabas, silabasCargadas } from "../components/pron/datos.js";
import { Material } from "../components/pron/Material.jsx";
import { coincide } from "../components/pron/oido.js";
import { Sello } from "../components/pron/Sello.jsx";
import { Tablero, conFlechas, letraDe } from "../components/pron/Sonidos.jsx";
import { anchoDe, cortable, partes, Resaltar } from "../components/pron/textos.jsx";
import { useVoz } from "../components/pron/voz.js";
import { Escena } from "../components/pron/valle/Escena.jsx";
import { hayMicro, hayReconocimiento, reconocer, reconoceALaVez, useGrabadora } from "../components/pron/valle/grabadora.js";
import { Cumbre, Tablilla } from "../components/pron/valle/Tablilla.jsx";
import "../styles/v34-voz-pronunciacion.css";
import "../styles/v35-valle-eco.css";
import "../styles/v35-mapa-sonidos.css";

const TODAS = FAMILIAS.flatMap((familia) => familia.silabas.map((silaba) => ({ familia, silaba })));
const UNICAS = [...new Set(TODAS.map((x) => x.silaba.s))];
const FIESTA = { tono: "bien", que: ["¡Suena igual!", "听起来一样！"], como: null, cifra: null };
const MUDO = { tipo: "nada", titulo: ["Tu voz no ha sonado", "没有播放你的声音"], es: "Toca «Mi voz» para oírte.", zh: "请点“我的”再听一次。" };
const Zh = ({ children }) => <span lang="zh-Hans">{children}</span>;

// Progreso guardado. «propias»: dominadas por autoevaluación (solo en este dispositivo; dele_pron_dominadas no cambia)
const PROPIAS = "vz34_pron_propias";
const CLAVES = { oidas: "dele_pron_oidas", dominadas: "dele_pron_dominadas", perfectas: "dele_pron_perfectas", visitadas: "dele_visited_silabas" };
const leer = (clave) => {
  try {
    return new Set(JSON.parse(localStorage.getItem(clave) || "[]"));
  } catch {
    return new Set();
  }
};
function useConjunto(clave) {
  const [valor, setValor] = React.useState(() => leer(clave));
  const anadir = React.useCallback((x) => setValor((previo) => (previo.has(x) ? previo : new Set(previo).add(x))), []);
  const quitar = React.useCallback((x) => setValor((previo) => (previo.has(x) ? new Set([...previo].filter((y) => y !== x)) : previo)), []);
  React.useEffect(() => {
    try {
      localStorage.setItem(clave, JSON.stringify([...valor]));
    } catch {}
  }, [clave, valor]);
  return [valor, anadir, quitar];
}
const pedidaEn = (params) => {
  const familia = FAMILIAS.find((f) => f.id === params.get("f"));
  return familia && { familia, silaba: familia.silabas.find((s) => s.s === params.get("s")) || familia.silabas[0] };
};
/** Lo que se practica con una sílaba: ella, sus palabras y sus frases. */
function pasosDe(silaba) {
  const vistos = new Set();
  return [
    { kind: "silaba", es: silaba.s, zh: "" },
    { kind: "palabra", es: silaba.ej, zh: silaba.ejZh },
    ...(silaba.palabras || []).map((p) => ({ kind: "palabra", ...p })),
    ...(silaba.frases || []).map((f) => ({ kind: "frase", ...f })),
  ].filter((p) => p.es && !vistos.has(p.es.toLowerCase()) && vistos.add(p.es.toLowerCase()));
}
const quieta = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/** La montaña del profesor para un texto: análisis de su MP3, o null (voz del sistema o sin red). */
const guardados = new Map();
function useModelo(texto) {
  const [modelo, setModelo] = React.useState(null);
  React.useEffect(() => {
    let vivo = true;
    setModelo(null);
    if (!guardados.has(texto)) {
      const p = urlVoz(texto).then((u) => u && fetch(u)).then((r) => (r?.ok ? r.arrayBuffer() : Promise.reject(new Error("sin audio")))).then(decodificar).then((b) => { const a = analizar(a16k(b)); return a && { ...a, largo: b.duration }; });
      guardados.set(texto, p.catch(() => (guardados.delete(texto), null)));
    }
    guardados.get(texto).then((m) => vivo && setModelo(m));
    return () => void (vivo = false);
  }, [texto]);
  return modelo;
}

let entrado = false; // la cabeza se abre como una estatua solo la primera vez que se entra
export default function PronunciacionNuevaPage() {
  const [params, setParams] = useSearchParams(), ir = useNavigate(), modo = useModo(), movil = modo === "movil";
  // Sin sonido en la dirección se propone el siguiente por descubrir
  const [elegida, setElegida] = React.useState(() => {
    const vistas = leer(CLAVES.visitadas);
    return pedidaEn(params) || TODAS.find((x) => !vistas.has(x.silaba.s)) || TODAS[0];
  });
  const { familia, silaba } = elegida;
  const [oidas, oir] = useConjunto(CLAVES.oidas), [dominadas, dominar] = useConjunto(CLAVES.dominadas), [perfectas, perfecta] = useConjunto(CLAVES.perfectas), [, visitar] = useConjunto(CLAVES.visitadas), [propias, apropiar, desapropiar] = useConjunto(PROPIAS);
  const [yaEntro] = React.useState(() => entrado);
  React.useEffect(() => void (entrado = true), []);
  const [hoja, setHoja] = React.useState(() => (pedidaEn(params) ? "" : "sonidos")); // "" | "sonidos" | "material" · se entra por el mapa, salvo con un sonido en la dirección
  const [portada, setPortada] = React.useState(hoja === "sonidos"); // el mapa es la entrada: aún no se ha elegido sonido, y cerrarlo es salir
  const [momento, setMomento] = React.useState("fin");
  const [extra, setExtra] = React.useState(null); // palabra o frase elegida en «Más palabras»
  const [indice, setIndice] = React.useState(0);
  const [resultados, setResultados] = React.useState({}); // por texto. true: lo entendió el reconocimiento · "yo": lo dice el alumno · false
  const [mia, setMia] = React.useState(null); // { url, analisis }
  const [oido, setOido] = React.useState(null); // { estado, texto, ok }
  const [suena, setSuena] = React.useState(""); // "" | "modelo" | "mia"
  const [escuchado, setEscuchado] = React.useState(false), [comparado, setComparado] = React.useState(false), [fiesta, setFiesta] = React.useState(0), [mudo, setMudo] = React.useState(false);
  const [cumbre, setCumbre] = React.useState(false);
  const [quieto] = React.useState(quieta);
  const voz = useVoz(), audioMio = React.useRef(null), altavoz = React.useRef(null), pasa = React.useRef(0), serie = React.useRef(0), raiz = React.useRef(null), mando = React.useRef({});

  const pasos = React.useMemo(() => { const p = pasosDe(silaba); return extra && !p.some((x) => x.es === extra.es) ? [...p, extra] : p; }, [silaba, extra]);
  const paso = pasos[Math.min(indice, pasos.length - 1)], total = pasos.length;
  const modelo = useModelo(paso.es);
  const resultado = React.useMemo(() => (mia ? diagnosticar({ analisis: mia.analisis, modelo, paso, familia }) : null), [mia, modelo, paso, familia]);

  const anotar = (es, ok) => setResultados((r) => (r[es] === true || r[es] === "micro" || (r[es] === "yo" && ok === false) ? r : { ...r, [es]: ok }));
  // Lo que ha entendido el navegador, si contesta: segunda opinión sobre la misma toma
  const juzgar = (dichas, p = paso) => {
    if (!dichas) return false;
    const { ok, oido: texto } = coincide(dichas, p.es, p.kind === "silaba" ? { familia: familia.id, s: p.es } : null);
    if (!texto) return false;
    setOido({ estado: "dicho", texto, ok });
    anotar(p.es, ok);
    if (ok && p.kind !== "silaba") perfecta(p.es);
    return true;
  };
  const toma = React.useRef(0), dichos = React.useRef(new Set()); // pasos que se han dicho de verdad al micrófono: sin ellos no hay fuegos artificiales
  React.useEffect(() => dichos.current.clear(), [silaba]);
  const mic = useGrabadora((nueva) => {
    setMia(nueva);
    dichos.current.add(paso.es);
    const d = diagnosticar({ analisis: nueva.analisis, modelo, paso, familia });
    if (d.tono === "bien") sfx("ok"), anotar(paso.es, "micro");
    if (d.tono === "arregla") anotar(paso.es, false);
  });
  const [negado, setNegado] = React.useState(false); // sin permiso o sin micrófono: el alumno se evalúa solo
  React.useEffect(() => { if (mic.aviso) setNegado(!["nada", "espera"].includes(mic.aviso.tipo)); }, [mic.aviso]);
  const grabando = mic.fase === "grabando", ocupado = mic.fase !== "lista";
  React.useEffect(() => () => mia && URL.revokeObjectURL(mia.url), [mia]);

  const callar = () => {
    serie.current++;
    audioMio.current?.pause();
    audioMio.current = null;
    setSuena("");
    voz.parar();
  };
  const limpiar = () => {
    callar();
    clearTimeout(pasa.current);
    setFiesta(0);
    setMudo(false);
    toma.current++;
    mando.current.cortar?.();
    mic.cancelar();
    mic.setAviso(null);
    setMia(null);
    setOido(null);
    setEscuchado(false);
    setComparado(false);
    setCumbre(false);
  };
  React.useEffect(() => () => (audioMio.current?.pause(), clearTimeout(pasa.current), mando.current.cortar?.()), []);

  /* ---------- Escuchar y comparar ---------- */
  const oirModelo = async (velocidad = 0.85, texto = paso.es) => {
    const yo = serie.current;
    if (texto === silaba.s) (oir(silaba.s), visitar(silaba.s));
    setSuena("modelo");
    setEscuchado(true);
    const entera = await voz.hablar(texto, velocidad);
    if (yo === serie.current) setSuena("");
    return entera && yo === serie.current;
  };
  const oirMia = () => new Promise((listo) => {
    const yo = serie.current, a = (altavoz.current ??= new Audio()), { a: ini, b: fin } = mia.analisis;
    if (a.src !== mia.url) a.src = mia.url;
    a.muted = false;
    audioMio.current = a;
    const acabar = () => { clearInterval(id); a.pause(); if (yo === serie.current) setSuena(""); listo(); };
    const id = setInterval(() => (yo !== serie.current || a.ended || a.currentTime > fin / 200 + 0.12) && acabar(), 40);
    setSuena("mia");
    a.currentTime = Math.max(0, ini / 200 - 0.06);
    setMudo(false);
    a.play().catch((e) => { if (yo === serie.current && e?.name === "NotAllowedError") setMudo(true); acabar(); });
  });
  const escuchar = (velocidad) => {
    if (ocupado) return;
    const otra = suena === "modelo" && velocidad === undefined;
    callar();
    if (!otra) oirModelo(velocidad);
  };
  const comparar = async (soloMia) => {
    if (ocupado || !mia) return;
    const otra = !!suena;
    callar();
    if (otra) return;
    // iPhone solo deja sonar un audio que ya sonó dentro de un toque: se prepara aquí, callado
    if (!soloMia) {
      const a = (altavoz.current ??= new Audio());
      if (a.src !== mia.url) a.src = mia.url;
      a.muted = true;
      a.play().then(() => audioMio.current !== a && a.pause()).catch(() => {});
    }
    if (soloMia || (await oirModelo())) await oirMia();
    setComparado(true);
  };
  const verBoca = () => { if (ocupado) return; callar(); mic.setAviso(null); oirModelo(0.55, silaba.s); };

  /* ---------- Decirlo ---------- */
  const hablar = async () => {
    if (grabando) return mic.parar();
    if (mic.fase === "pidiendo") return mic.cancelar(), mic.setAviso(null);
    if (ocupado) return undefined;
    clearTimeout(pasa.current);
    setFiesta(0);
    callar();
    mando.current.cortar?.();
    setMia(null);
    setOido(null);
    setCumbre(false);
    setComparado(false);
    const yo = ++toma.current, p = paso;
    if (reconoceALaVez()) reconocer((mando.current = {})).then((dichas) => yo === toma.current && juzgar(dichas, p));
    return mic.grabar(modelo?.dura || 1);
  };
  const seMeEntiende = async () => {
    callar();
    const yo = toma.current;
    setOido({ estado: "oyendo" });
    const dichas = await reconocer((mando.current = {}));
    if (yo === toma.current && !juzgar(dichas)) setOido({ estado: "sin" });
  };

  /* ---------- Moverse ---------- */
  const irA = (i, sonar = true) => {
    limpiar();
    setIndice(i);
    const texto = pasos[i]?.es;
    if (sonar && texto) setTimeout(() => oirModelo(0.85, texto), 60);
  };
  // Una palabra o frase cualquiera del material: si no es un paso de la sílaba, se añade al final
  const practicar = (item, kind) => {
    const i = pasos.findIndex((p) => p.es === item.es), hueco = pasosDe(silaba).length;
    if (i < 0) setExtra({ kind, ...item });
    limpiar();
    setIndice(i < 0 ? hueco : i);
    setTimeout(() => oirModelo(0.85, item.es), 60);
  };
  const elegir = (f, s) => {
    limpiar();
    setPortada(false);
    setExtra(null);
    setIndice(0);
    setResultados({});
    setElegida({ familia: f, silaba: s });
    oir(s.s);
    visitar(s.s);
    setTimeout(() => oirModelo(0.85, s.s), 60);
    const guardar = () => setParams({ f: f.id, s: s.s }, { replace: true });
    if (!hoja) return guardar();
    setHoja(""); // la hoja quita su entrada del historial al cerrarse: la dirección se cambia después
    return setTimeout(guardar, 350);
  };
  // La dirección manda: enlaces de otras pantallas y «atrás»
  const direccion = `${params.get("f")}|${params.get("s")}`;
  React.useEffect(() => {
    const p = pedidaEn(params);
    if (!p) return;
    visitar(p.silaba.s);
    if (p.silaba !== silaba) (limpiar(), setIndice(0), setResultados({}), setExtra(null), setElegida(p));
  }, [direccion]);
  // El material completo de las sílabas (palabras, frases y textos extra) se descarga en reposo
  React.useEffect(() => {
    if (silabasCargadas()) return undefined;
    const reposo = window.requestIdleCallback || ((f) => setTimeout(f, 800)), cancelar = window.cancelIdleCallback || clearTimeout, id = reposo(() => cargarSilabas(), { timeout: 3000 });
    return () => cancelar(id);
  }, []);

  const valores = pasos.map((p) => resultados[p.es]), reconocidos = valores.filter((v) => v === true || v === "micro").length, aciertos = valores.filter(Boolean).length;
  const lugar = familia.silabas.indexOf(silaba), proxima = familia.silabas[lugar + 1] ? { familia, silaba: familia.silabas[lugar + 1] } : TODAS[(TODAS.findIndex((x) => x.silaba === silaba) + 1) % TODAS.length];
  const marcarBien = () => { anotar(paso.es, "yo"); avanzar({ ...resultados, [paso.es]: ["micro", true].includes(resultados[paso.es]) ? resultados[paso.es] : "yo" }); };
  // «Suena igual»: el valle lo celebra y luego pasa solo al siguiente
  const suenaIgual = () => {
    if (fiesta) return;
    callar();
    if (!mia || quieto) return marcarBien();
    anotar(paso.es, "yo");
    sfx("ok");
    setFiesta(1);
    pasa.current = setTimeout(() => fin.current(), 2600);
  };
  const fin = React.useRef(null);
  const avanzar = (r = resultados) => {
    if (indice + 1 < total) return irA(indice + 1);
    const falta = pasos[indice] === extra ? pasos.findIndex((p) => p !== extra && r[p.es] === undefined) : -1; // de una palabra elegida aparte se vuelve al recorrido
    if (falta >= 0) return irA(falta);
    const v = pasos.map((p) => r[p.es]), bien = v.filter(Boolean).length, seguras = v.filter((x) => x === true || x === "micro").length;
    limpiar();
    if (bien / total >= 0.7) {
      const propia = seguras / total < 0.7;
      if (!propia) desapropiar(silaba.s);
      else if (!dominadas.has(silaba.s)) apropiar(silaba.s);
      dominar(silaba.s);
      sfx("win");
    }
    return setCumbre(true);
  };
  const siguiente = () => avanzar();
  fin.current = marcarBien;
  const abrir = (h) => { if (ocupado) mic.cancelar(), mic.setAviso(null); if (fiesta) clearTimeout(pasa.current), setFiesta(0); setHoja(h); };

  /* ---------- Marco: tapa la app entera; atajos de teclado ---------- */
  React.useEffect(() => {
    const html = document.documentElement, app = document.getElementById("root");
    html.classList.add("ve35-abierta");
    if (app) app.inert = true;
    return () => { html.classList.remove("ve35-abierta"); if (app) app.inert = false; };
  }, []);
  React.useEffect(() => { if (portada) import("../components/voz/3d/ObjetoBoca.jsx").catch(() => {}); }, []); // mientras se elige en el mapa, la cabeza se va descargando
  const atajos = React.useRef(null);
  atajos.current = (e) => {
    if (hoja || escribiendo(e) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
    const enBoton = e.target.closest?.("button, a"), k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    const accion = { l: () => escuchar(0.55), g: hablar, c: () => comparar(), "/": () => abrir("sonidos"), ArrowRight: () => !cumbre && avanzar(), ArrowLeft: () => indice && irA(indice - 1), ...(enBoton ? {} : { " ": () => escuchar(), Enter: hablar }) }[k];
    if (!accion) return;
    e.preventDefault();
    accion();
  };
  React.useEffect(() => {
    const f = (e) => atajos.current(e);
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  const micro = hayMicro(), tono = fiesta || oido?.ok ? "bien" : resultado?.logro ? "logro" : resultado?.tono || "", hecho = !!mia || resultados[paso.es];
  // un solo botón de oro: lo que toca ahora
  const toca = ocupado ? "hablar" : cumbre ? "" : !escuchado && !mia && !mic.aviso ? "escuchar" : !mia ? "hablar" : tono === "bien" ? "seguir" : resultado?.tono === "arregla" && comparado ? "hablar" : comparado ? "decidir" : "comparar";
  const salir = () => { callar(); if (window.history.state?.idx > 0) ir(-1); else ir("/ruta"); };
  const cerrarMapa = () => { setHoja(""); if (portada) setTimeout(salir, 350); }; // la hoja quita antes su entrada del historial
  const escuchadas = UNICAS.filter((s) => oidas.has(s)).length, totalDominadas = UNICAS.filter((s) => dominadas.has(s)).length;
  const suelto = paso.kind !== "silaba" && !cumbre; // al final vuelve la sílaba, tallada

  return createPortal(
    <div ref={raiz} className={`ve35 gm-no-adapt es-${cumbre ? "silaba" : paso.kind}${grabando ? " is-grabando" : ""}${hoja === "sonidos" || portada ? " en-mapa" : ""}${cumbre ? " es-final" : ""}${cumbre && aciertos / total >= 0.7 ? " es-noche" : ""}`} data-modo={modo} data-tono={tono || undefined}>
      <div className="ve35-cielo" aria-hidden="true" />
      <header className="ve35-viga">
        <button type="button" className="ve35-salir" onClick={salir} aria-label="Salir · 退出"><LogOutIcon size={21} aria-hidden="true" /> {!movil && <span>Salir <Zh>退出</Zh></span>}</button>
        <h1>{movil ? "Pronunciación" : "El valle del eco"} <Zh>{movil ? "发音" : "回音谷"}</Zh></h1>
        <button type="button" className="ve35-elige" onClick={() => abrir("sonidos")} aria-haspopup="dialog" aria-label={`Mapa de sonidos. Ahora: ${letraDe(familia)} · 发音地图`}>
          <b translate="no">{letraDe(familia)}</b> <span>{movil ? "Mapa" : <>Mapa de sonidos <Zh>地图</Zh></>}</span> <ChevronDownIcon size={18} aria-hidden="true" />
        </button>
        <div className="ve35-silabas" role="group" aria-label={`Sílabas de ${familia.titulo} · 音节`} onKeyDown={conFlechas}>
          {familia.silabas.map((s) => (
            <button key={s.s} type="button" aria-current={s === silaba || undefined} data-estado={dominadas.has(s.s) ? "dominada" : oidas.has(s.s) ? "oida" : undefined} onClick={() => elegir(familia, s)} aria-label={`${s.s} · ${dominadas.has(s.s) ? "dominada 已掌握" : oidas.has(s.s) ? "escuchada 已听" : "nueva 新"}`} translate="no">{s.s}</button>
          ))}
        </div>
        {modo === "pc" && <p className="ve35-cuenta"><b>{escuchadas}</b> de {UNICAS.length} escuchadas <Zh>已听</Zh><br /><b>{totalDominadas}</b> dominadas <Zh>已掌握</Zh></p>}
        <button type="button" className="ve35-mas" onClick={() => abrir("material")} aria-haspopup="dialog" aria-label="Más palabras, frases y textos · 更多练习"><BookOpenIcon size={20} aria-hidden="true" /> {!movil && <span>Más palabras <Zh>更多</Zh></span>}</button>
      </header>

      <main className="ve35-valle">
        <Escena modelo={modelo} mia={mia?.analisis || null} suena={suena} audioMio={audioMio} grabando={grabando} vivo={mic.vivo} tono={tono} senal={resultado?.senal} golpes={/^r/.test(familia.id)} una={paso.kind === "silaba" && !/^r/.test(familia.id)} quieto={quieto} luces={totalDominadas} mapa={hoja === "sonidos" || portada} cumbre={cumbre && aciertos / total >= 0.7} fuegos={dichos.current.size >= total / 2} pie={`Montañas de voz. ${modelo ? "La línea de oro es el modelo." : ""} ${mia ? "La roca es tu voz." : ""} · 声音山脉`} />
        <div className="ve35-cabeza">
          {!portada && <Boca3D familia={familia.id} silaba={silaba.s} texto={voz.texto} toma={voz.toma} plano={modo === "pc" ? "busto" : "boca"} entrada={yaEntro ? "nada" : undefined} onPulsar={verBoca} onSilaba={(d) => { const n = familia.silabas.length; elegir(familia, familia.silabas[(lugar + d + n) % n]); }} onMomento={setMomento} />}
        </div>
        <div className={`ve35-letra en-${momento}`}>
          {suelto ? (
            <h2 key={paso.es} style={{ "--n": Math.max(5, paso.es.length) }} lang="es" translate="no"><Resaltar texto={paso.kind === "palabra" ? cortable(paso.es) : paso.es} silaba={silaba.s} /></h2>
          ) : (
            <h2 key={cumbre ? "cumbre" : paso.es} className={familia.id === "vocales" ? "es-vocal" : undefined} style={{ "--l": anchoDe(silaba.s) }} lang="es" translate="no"><i className={/^h/.test(silaba.s) ? "is-muda" : ""}>{partes(silaba.s)[0]}</i><em>{partes(silaba.s)[1]}</em></h2>
          )}
          {suelto && <p lang="zh-Hans">{paso.zh}</p>}
          {dominadas.has(silaba.s) && !suelto && <Sello quieto={!cumbre} propio={propias.has(silaba.s)} />}
        </div>
        {(modelo || mia) && (
          <p className="ve35-leyenda" aria-hidden="true">
            {modelo && <span className="is-modelo">Modelo <Zh>示范</Zh></span>}
            {(mia || grabando) && <span className="is-mia">Tu voz <Zh>你的声音</Zh></span>}
            {resultado?.senal === "soplo" && tono === "arregla" && <span className="is-soplo">Soplo <Zh>送气</Zh></span>}
          </p>
        )}
        {cumbre ? (
          <Cumbre silaba={silaba} aciertos={aciertos} total={total} dominada={aciertos / total >= 0.7} propia={reconocidos < aciertos} siguiente={proxima.silaba.s} onSiguiente={() => elegir(proxima.familia, proxima.silaba)} onRepetir={() => (dichos.current.clear(), setResultados({}), irA(0))} />
        ) : (
          <Tablilla familia={familia} silaba={silaba} paso={paso} momento={momento} decide={toca === "decidir"} aviso={mic.aviso || (mudo ? MUDO : null)} sinVoz={!micro || negado} resultado={ocupado ? null : fiesta ? FIESTA : resultado} oido={oido} repasar={[true, "micro"].includes(resultados[paso.es])} onBoca={verBoca} onBien={suenaIgual} onEntiende={hayReconocimiento() && !reconoceALaVez() && !oido ? seMeEntiende : null} />
        )}
      </main>

      <footer className="ve35-mesa">
        <div className="ve35-manos">
          <div className="ve35-grupo">
            <button type="button" className={`ve35-placa${toca === "escuchar" ? " is-oro" : ""}`} disabled={ocupado} onClick={() => escuchar()}>
              {suena === "modelo" ? <SquareIcon size={20} fill="currentColor" aria-hidden="true" /> : <Volume2Icon size={23} aria-hidden="true" />}
              <span><b>1. Escucha</b> <Zh>听示范</Zh></span>
            </button>
            <button type="button" className="ve35-chica" disabled={ocupado} onClick={() => escuchar(0.55)}><SnailIcon size={20} aria-hidden="true" /> <span>Lento <Zh>慢速</Zh></span></button>
          </div>
          <button type="button" className={`ve35-tambor${toca === "hablar" ? " is-toca" : ""}`} disabled={!micro || mic.fase === "pensando"} onClick={hablar} aria-label={grabando ? "Parar · 停止" : mic.fase === "pidiendo" ? "Cancelar · 取消" : `Dilo: ${paso.es} · 跟读`}>
            <i aria-hidden="true">{grabando ? <SquareIcon size={30} fill="currentColor" /> : <MicIcon size={40} />}</i>
            <span role="status"><b>{grabando ? "Te escucho…" : mic.fase === "pidiendo" ? "Cancelar" : mic.fase === "pensando" ? "Mirando…" : mia ? "2. Otra vez" : "2. Dilo tú"}</b> <Zh>{grabando ? "正在听" : mic.fase === "pidiendo" ? "取消" : mic.fase === "pensando" ? "分析中" : mia ? "再说一次" : "跟读"}</Zh></span>
          </button>
          <div className="ve35-grupo">
            <button type="button" className={`ve35-placa${toca === "comparar" ? " is-oro" : ""}`} disabled={!mia || ocupado} onClick={() => comparar()}>
              {suena === "mia" ? <SquareIcon size={20} fill="currentColor" aria-hidden="true" /> : <RepeatIcon size={22} aria-hidden="true" />}
              <span><b>3. Compara</b> <Zh>对比听</Zh></span>
            </button>
            <button type="button" className="ve35-chica" disabled={!mia || ocupado} onClick={() => comparar(true)}><UserRoundIcon size={19} aria-hidden="true" /> <span>Mi voz <Zh>我的</Zh></span></button>
          </div>
        </div>
        <div className="ve35-seguir">
          <button type="button" className="ve35-chica" disabled={!indice} onClick={() => irA(indice - 1)} aria-label="Anterior · 上一个"><ArrowLeftIcon size={20} aria-hidden="true" /></button>
          <p className="ve35-donde" aria-hidden="true"><b>{indice + 1}</b> de {total} · <span lang="es" translate="no">{paso.es}</span></p>
          <button type="button" className={`ve35-placa${toca === "seguir" ? " is-oro" : ""}`} disabled={cumbre || ocupado} onClick={siguiente}>
            <span><b>{hecho ? "Siguiente" : "Saltar"}</b> <Zh>{hecho ? "下一个" : "跳过"}</Zh></span> <ArrowRightIcon size={20} aria-hidden="true" />
          </button>
        </div>
        <Repisa silaba={silaba} paso={paso} resultados={resultados} quieto={quieto} onElegir={practicar} />
      </footer>

      <HojaInferior className="vz34-pr mp35-hoja" abierta={hoja === "sonidos"} onCerrar={cerrarMapa} etiqueta="El mapa de los sonidos · 发音地图">
        <Tablero familia={familia} silaba={silaba} oidas={oidas} dominadas={dominadas} elegir={elegir} todas={TODAS} volver={cerrarMapa} portada={portada} decir={(t) => voz.hablar(t, 0.9)} callar={callar} />
      </HojaInferior>
      <HojaInferior className="vz34-pr vz34-pr-hoja ve35-hoja" abierta={hoja === "material"} onCerrar={() => setHoja("")} titulo={`Más con «${silaba.s}»`} subtitulo="单词 · 句子 · 短文">
        <Material familia={familia} silaba={silaba} voz={voz} perfectas={perfectas} conConsejo onPracticar={(item, kind) => (setHoja(""), practicar(item, kind))} />
      </HojaInferior>
    </div>,
    document.body,
  );
}
