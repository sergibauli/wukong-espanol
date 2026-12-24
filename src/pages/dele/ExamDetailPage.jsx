import * as React from "react";
import { ArrowRightIcon, CircleCheckIcon, FileDownIcon, LoaderCircleIcon, PenLineIcon, RotateCcwIcon, SparklesIcon, Trash2Icon } from "lucide-react";
import { useParams, useSearchParams } from "react-router";
import { recordAnswer } from "../../lib/progresoDele.js";
import { a as cargarExamen, l as listaExamenes } from "../../lib/exams-loader.js";
import { guardarFicha, idFicha, leerFicha, nombreExamen, resumenFicha } from "../../lib/practica.js";
import { pararAudioExamen } from "../../lib/audioExamen.jsx";
import { vozNavegador } from "../../lib/vozNavegador.js";
import { clavePractica, turnosPractica } from "../../lib/vocesDele.js";
import { cargarVocesDele } from "../../lib/vocesDeleApp.js";
import { useReproductorExamen } from "../../lib/reproductorExamen.js";
import { useOlvidarTextoAlSalir } from "../../lib/transcripcionViva.js";
import { useLanguage } from "../../lib/i18n.jsx";
import { GRAMMAR_TOPICS } from "../../data/gramatica.js";
import { u as useCorreccion, C as Correccion } from "../../components/CorrectionDisplay.jsx";
import { StarfieldBackground } from "../../components/fx/StarfieldBackground.jsx";
import { HojaInferior } from "../../components/app/HojaInferior.jsx";
import { CapaImpresion } from "../../components/impresion/BotonImprimir.jsx";
import { CuotaIA, diasParaRenovar, useCuotaIA } from "../../components/ui/CuotaIA.jsx";
import { EsperaSala } from "../../components/examen/EsperaSala.jsx";
import { ExamenNoExiste } from "../../components/examen/ExamenNoExiste.jsx";
import { AvisoBorrar, AvisoPendientes, MapaPreguntas } from "../../components/examen/MapaSala.jsx";
import { resaltarFrase } from "../../components/examen/SalaExamen.jsx";
import { BarraPulgar, CapaSala, ReyMono, Viga, Zh } from "../../components/examen/nueva/Marco.jsx";
import { Perla, useSalaAncha } from "../../components/examen/nueva/Perla.jsx";
import { PanelLectura, Pliego } from "../../components/examen/nueva/Pliego.jsx";
import { Pregunta } from "../../components/examen/nueva/Pregunta.jsx";
import { Gong, PergaminoVivo } from "../../components/examen/nueva/Gong.jsx";
import { Encargo, PergaminoEscrito, ReglaPalabras } from "../../components/examen/nueva/Escribania.jsx";
import { Oral } from "../../components/examen/nueva/Oral.jsx";
import { ORDEN, SECCIONES, seccionDe } from "../../components/examen/taller/secciones.js";
import { comoItems } from "../../components/examen/taller/preguntas.js";
import { aciertaPaso, contestado, pasosDe } from "../../components/examen/taller/piezas.js";
import { Riel } from "../../components/examen/taller/Riel.jsx";
import { Tablillas } from "../../components/examen/taller/Tablillas.jsx";
import { Piezas } from "../../components/examen/taller/Piezas.jsx";
import { Bambu } from "../../components/examen/taller/Bambu.jsx";
import { Balance } from "../../components/examen/taller/Balance.jsx";
import { Dictado } from "../../components/examen/taller/Dictado.jsx";
import { Frases, MarcoFoto, Turnos, useDictado } from "../../components/examen/taller/Habla.jsx";
import "../../styles/v14-fix-examenes.css";
import "../../styles/movil-dele.css";
import "../../styles/v36-practica-sala.css";

// Un examen de práctica (#/examenes/:nivel/:id?p=sección): una sala con el paisaje del nivel y, en cada destreza, su objeto.
// Sin reloj: todo se comprueba al momento. Lo hecho se guarda en lib/practica.js y se retoma donde se dejó.

const NIVELES = ["A1", "A2", "B1", "B2"];
const examenesDe = (nivel) => listaExamenes(nivel).then((lista) => lista.map((e) => ({ id: e.id, tema: e.theme || e.title })));
const palabrasDe = (t) => String(t || "").split(/\s+/).filter(Boolean).length;
const nuevaSemilla = () => Math.floor(Math.random() * 1e9);
const sin = (obj, clave) => Object.fromEntries(Object.entries(obj || {}).filter(([k]) => k !== clave));

// Cada respuesta se registra una sola vez (la primera elección) para la probabilidad DELE
const registradas = new Set();
function registrarUnaVez(skill, level, q, choice) {
  const k = `${skill}|${q.id}|${q.question}`;
  if (registradas.has(k)) return;
  registradas.add(k);
  recordAnswer({ skill, level, ok: choice === q.correctAnswer, src: "examen de práctica", error: { prompt: q.question, given: q.options?.[choice], correct: q.options?.[q.correctAnswer], explain: q.explanation, options: q.options, answer: q.correctAnswer, type: "choice" } });
}

/** Mínimo y máximo de palabras: «80-120 palabras» → [80, 120] */
function extension(op) {
  const m = String(op?.wordCount || "").match(/(\d+)\D+(\d+)/);
  return m ? [Number(m[1]), Number(m[2])] : [undefined, undefined];
}
const enunciado = (t) => [t?.title, t?.description].filter(Boolean).join(". ");

// Las frases van con su MP3 solo si están todas grabadas; si no, las lee la voz del navegador
function turnosConVoz(texto, reparto, claves) {
  const turnos = turnosPractica(texto, reparto);
  return reparto && turnos.every((t) => !t.clave || claves.has(t.clave)) ? turnos : turnos.map((t) => ({ ...t, clave: null }));
}

/** Audición: el gong, el texto del audio cuando se pide y la pregunta, en la misma pantalla */
function SalaAudio({ audicion, clave, texto, setTexto, perla, rep, children }) {
  const guion = audicion.transcription;
  const pista = React.useMemo(() => ({ id: `practica-${clave}`, segmentos: [{ texto: guion, turnosDe: (reparto, claves) => turnosConVoz(guion, reparto, claves) }], examenClave: clave, modoExamen: false, nombre: () => ["Audio", "录音"] }), [guion, clave]);
  React.useEffect(() => {
    cargarVocesDele(); // el índice de voces ya está listo al primer toque
  }, []);
  return (
    <>
      <Gong rep={rep} pista={pista} indice={0} cerrado={false} texto={texto} setTexto={setTexto} />
      <div className="de34n-centro">
        {texto && <PergaminoVivo rep={rep} pista={pista} indice={0} />}
        {texto && perla}
      </div>
      {children}
    </>
  );
}

export default function ExamDetailPage() {
  const { level, examId } = useParams();
  const nivel = (level || "A2").toUpperCase();
  const [examen, setExamen] = React.useState(null);
  const [estado, setEstado] = React.useState("cargando"); // "cargando" | "listo" | "no" | "error"
  const [intento, setIntento] = React.useState(0);
  React.useEffect(() => {
    let vivo = true;
    setEstado("cargando");
    cargarExamen(nivel, Number(examId))
      .then((e) => {
        if (!vivo) return;
        setExamen(e || null);
        if (e) sessionStorage.setItem(`de34-rollo-${nivel}`, e.id); // al salir, la lista del nivel se abre por este
        setEstado(e ? "listo" : "no");
      })
      .catch((e) => {
        console.error("No se ha podido cargar el examen:", e);
        if (vivo) setEstado("error");
      });
    return () => {
      vivo = false;
    };
  }, [nivel, examId, intento]);
  if (estado === "cargando") return <EsperaSala tipo="examenes" nivel={nivel} numero={examId} />;
  if (estado !== "listo") {
    return (
      <StarfieldBackground>
        <ExamenNoExiste
          numero={examId}
          nivel={nivel}
          nivelValido={NIVELES.includes(nivel)}
          cargar={examenesDe}
          rutaExamen={(id) => `/examenes/${nivel}/${id}`}
          rutaNivel={(n) => `/examenes-nivel/${n}`}
          onReintentar={estado === "error" ? () => setIntento((v) => v + 1) : undefined}
        />
      </StarfieldBackground>
    );
  }
  return <SalaPractica key={`${nivel}-${examId}-${intento}`} examen={examen} nivel={nivel} onDeCero={() => setIntento((v) => v + 1)} />;
}

function SalaPractica({ examen, nivel, onDeCero }) {
  const { t: decirIdioma } = useLanguage();
  useOlvidarTextoAlSalir();
  const ancha = useSalaAncha();
  const rep = useReproductorExamen();
  const { correctText, isCorrecting } = useCorreccion();
  const cuota = useCuotaIA();
  const [ficha, setFicha] = React.useState(() => ({ s: nuevaSemilla(), ...(leerFicha(nivel, idFicha(examen)) || {}) }));
  const [consulta, setConsulta] = useSearchParams();
  const existe = {
    vocabulario: examen.vocabulary?.length > 0, lectura: examen.reading?.questions?.length > 0, audicion: examen.listening?.questions?.length > 0,
    ejercicios: true, gramatica: true, escritura: !!examen.writing, monologo: !!(examen.monologue || examen.interaction || examen.photoDescription),
  };
  // La sección abierta es la de la dirección (?p=lectura). Sin ella, donde se quedó el alumno.
  const pedida = consulta.get("p");
  const guardada = React.useRef(ficha.p).current;
  const p = seccionDe(pedida) ? pedida : seccionDe(guardada) ? guardada : "vocabulario";
  const seccion = existe[seccionDe(p)] === false ? "vocabulario" : seccionDe(p);

  const [hoja, setHoja] = React.useState(null); // "mapa" | "aviso" | "opciones" | "pruebas" | "encargo" | "correccion" | "dictado" | "conectores" | "limite"
  const cerrarHoja = React.useCallback(() => setHoja(null), []);
  const [borrar, setBorrar] = React.useState(null);
  const cerrarBorrar = React.useCallback(() => setBorrar(null), []);
  const [imprimir, setImprimir] = React.useState(false);
  const [zoom, setZoom] = React.useState(1);
  const [largo, setLargo] = React.useState(false);
  const [textoAudio, setTextoAudio] = React.useState(false);
  const [actuales, setActuales] = React.useState({}); // { sección: pregunta o posición }
  const [ordenVoc, setOrdenVoc] = React.useState(() => (examen.vocabulary || []).map((_x, i) => i));
  const [alReves, setAlReves] = React.useState(false);
  const [comparar, setComparar] = React.useState(false);
  const [prep, setPrep] = React.useState({ restantes: 60, enMarcha: false });
  const [habla, setHabla] = React.useState({});
  const [fallo, setFallo] = React.useState(false);
  const hojaRef = React.useRef(null);
  const teclasRef = React.useRef(null);

  // ----- Guardar: a los 0,5 s y, si se cierra o se sale antes, en ese momento
  const porGuardar = React.useRef(null);
  const tocada = React.useRef(false);
  const cambiar = React.useCallback((f) => {
    tocada.current = true;
    setFicha((v) => ({ ...v, ...f(v) }));
  }, []);
  const preguntas = React.useMemo(
    () => ({ lectura: comoItems(examen.reading?.questions, examen.reading?.text || "", ficha.s), audicion: comoItems(examen.listening?.questions, examen.listening?.transcription || "", ficha.s + 101) }),
    [examen, ficha.s],
  );
  const pasos = React.useMemo(() => pasosDe(examen, ficha.se ?? ficha.s), [examen, ficha.se, ficha.s]);
  const DADAS = { lectura: ["lec", "lecC"], audicion: ["aud", "audC"] };
  const valorDe = (sec, it) => {
    const v = ficha[DADAS[sec][0]]?.[it.id];
    return v === undefined ? undefined : it.orden.indexOf(v);
  };
  const vista = (sec, it) => !!ficha[DADAS[sec][1]]?.[it.id];
  const estadoDe = (sec, it) => {
    const v = valorDe(sec, it);
    return vista(sec, it) ? (v === undefined ? "nada" : v === it.correcta ? "ok" : "ko") : v === undefined ? "" : "r";
  };
  const bienDe = (sec) => preguntas[sec].filter((it) => estadoDe(sec, it) === "ok").length;
  const completa = { ...ficha, p, tot: { vocabulario: new Set((examen.vocabulary || []).map((x) => x.word)).size, monologo: [examen.photoDescription && "foto", examen.monologue && "mono0", examen.interaction && "inter"].filter(Boolean), min: { escA: extension(examen.writing?.optionA)[0], escB: extension(examen.writing?.optionB)[0] }, lectura: preguntas.lectura.length, audicion: preguntas.audicion.length }, bien: { lectura: bienDe("lectura"), audicion: bienDe("audicion") } };
  const ultima = React.useRef(completa);
  ultima.current = completa;
  React.useEffect(() => {
    if (!tocada.current) return undefined; // abrir un examen y mirarlo no lo da por empezado
    porGuardar.current = () => {
      porGuardar.current = null;
      guardarFicha(nivel, idFicha(examen), ultima.current);
    };
    const reloj = window.setTimeout(() => porGuardar.current?.(), 500);
    return () => window.clearTimeout(reloj);
  }, [ficha, p, nivel, examen]);
  React.useEffect(() => {
    const ya = () => porGuardar.current?.();
    const oculta = () => document.visibilityState === "hidden" && ya();
    window.addEventListener("pagehide", ya);
    document.addEventListener("visibilitychange", oculta);
    return () => {
      window.removeEventListener("pagehide", ya);
      document.removeEventListener("visibilitychange", oculta);
      ya();
    };
  }, []);

  // ----- Moverse
  const { grabando, empezar, parar } = useDictado((clave, texto) => cambiar((f) => ({ txt: { ...f.txt, [clave]: texto } })));
  const callar = () => {
    rep.parar();
    vozNavegador()?.cancel();
    pararAudioExamen();
    parar();
    if (window.CSS?.highlights) CSS.highlights.delete("sx-frase");
  };
  const callarRef = React.useRef(callar);
  callarRef.current = callar;
  React.useEffect(() => () => callarRef.current(), [p]); // también con «atrás» o al salir
  const irA = (id, clave) => {
    setHoja(null);
    setLargo(false);
    if (clave !== undefined) setActuales((a) => ({ ...a, [id]: clave }));
    if (id === p) return;
    setConsulta((antes) => {
      const nueva = new URLSearchParams(antes);
      nueva.set("p", id);
      return nueva;
    }, { replace: true });
  };
  React.useEffect(() => {
    const alPulsar = (e) => teclasRef.current?.(e);
    window.addEventListener("keydown", alPulsar);
    return () => window.removeEventListener("keydown", alPulsar);
  }, []);
  // Preparación del oral y segundos hablados
  const quedaPrep = prep.restantes > 0;
  React.useEffect(() => {
    if (!prep.enMarcha || !quedaPrep) return undefined;
    const reloj = window.setInterval(() => setPrep((x) => ({ restantes: Math.max(0, x.restantes - 1), enMarcha: x.restantes > 1 })), 1000);
    return () => window.clearInterval(reloj);
  }, [prep.enMarcha, quedaPrep]);
  React.useEffect(() => {
    if (!grabando) return undefined;
    const reloj = window.setInterval(() => setHabla((h) => ({ ...h, [grabando]: (h[grabando] || 0) + 1 })), 1000);
    return () => window.clearInterval(reloj);
  }, [grabando]);

  const partes = resumenFicha(completa)
    .filter((x) => existe[x.id])
    .map((x) => (DADAS[x.id] ? { ...x, fallos: preguntas[x.id].map((it) => ({ key: it.id, num: it.num, estado: estadoDe(x.id, it) })).filter((q) => q.estado === "ko" || q.estado === "nada") } : { ...x, bien: undefined }));
  const hechaEje = pasos.length > 0 && pasos.every((x) => ficha.eje?.[x.clave]?.c);
  const hecha = (id) => (id === "ejercicios" ? hechaEje : partes.find((x) => x.id === id)?.estado === "hecha");
  const disponibles = ORDEN.filter((id) => existe[id]);
  const despuesDe = (id) => disponibles[disponibles.indexOf(id) + 1] || "resultado";
  const pasoA = (id) => ({ es: SECCIONES[id].es, zh: SECCIONES[id].zh, onClick: () => irA(id) });

  // ----- Lectura y audición: una pregunta cada vez
  const esTest = seccion === "lectura" || seccion === "audicion";
  const items = esTest ? preguntas[seccion] : [];
  const item = esTest ? items.find((it) => it.id === actuales[seccion]) || items.find((it) => !estadoDe(seccion, it)) || items[0] : null;
  const lugar = items.indexOf(item);
  const revelada = !!item && vista(seccion, item);
  const valor = item ? valorDe(seccion, item) : undefined;
  const corregida = esTest && items.every((it) => vista(seccion, it));
  const contestadas = items.filter((it) => valorDe(seccion, it) !== undefined).length;
  const [kDada, kVista] = DADAS[seccion] || [];
  const elegir = (i) => {
    if (!item || revelada) return;
    const original = item.orden[i];
    setActuales((a) => ({ ...a, [seccion]: item.id }));
    cambiar((f) => ({ [kDada]: { ...f[kDada], [item.id]: original } }));
  };
  // En las estadísticas y el cuaderno de errores cuenta lo que se comprueba, no el primer toque
  const registrar = (it) => registrarUnaVez(seccion, nivel, examen[seccion === "lectura" ? "reading" : "listening"].questions[it.num - 1], it.orden[valorDe(seccion, it)]);
  const comprobar = () => {
    if (!item || revelada || valor === undefined) return;
    registrar(item);
    setActuales((a) => ({ ...a, [seccion]: item.id }));
    cambiar((f) => ({ [kVista]: { ...f[kVista], [item.id]: 1 } }));
  };
  const corregirTodo = () => {
    setHoja(null);
    rep.parar();
    items.filter((it) => !vista(seccion, it) && valorDe(seccion, it) !== undefined).forEach(registrar);
    cambiar(() => ({ [kVista]: Object.fromEntries(items.map((it) => [it.id, 1])) }));
    irA("resultado");
  };
  const corregir = () => (contestadas < items.length ? setHoja("aviso") : corregirTodo());
  const rehacer = () => {
    setHoja(null);
    setActuales((a) => sin(a, seccion));
    cambiar(() => ({ [kDada]: {}, [kVista]: {} }));
  };
  const irPregunta = (id) => {
    setHoja(null);
    setLargo(false);
    if (window.CSS?.highlights) CSS.highlights.delete("sx-frase");
    setActuales((a) => ({ ...a, [seccion]: id }));
  };
  const previa = items[lugar - 1];
  const proxima = items[lugar + 1];
  const otroFallo = corregida ? [...items.slice(lugar + 1), ...items.slice(0, lugar)].find((it) => ["ko", "nada"].includes(estadoDe(seccion, it))) : null;
  const pendiente = !proxima && !corregida ? items.find((it) => it !== item && !vista(seccion, it)) : null;
  const anterior = { fin: !previa, onClick: () => previa && irPregunta(previa.id) };
  const siguiente = proxima
    ? { es: "Siguiente", zh: "下一题", onClick: () => irPregunta(proxima.id) }
    : pendiente
      ? { es: `Pregunta ${pendiente.num}`, zh: `第${pendiente.num}题`, onClick: () => irPregunta(pendiente.id) }
      : pasoA(despuesDe(seccion));
  // El dorado es de lo que toca: comprobar lo contestado o pasar a la siguiente
  const porComprobar = !!item && !revelada && valor !== undefined;
  siguiente.madera = !revelada;
  const progreso = esTest ? contestadas / Math.max(1, items.length) : null;
  const pregunta = item && (
    <Pregunta
      key={`${seccion}-${item.id}`}
      item={item}
      num={item.num}
      de={items.length}
      valor={valor}
      revelada={revelada}
      modoExamen={false}
      onElegir={elegir}
      onComprobar={comprobar}
      onReintentar={() => cambiar((f) => ({ [kDada]: sin(f[kDada], item.id), [kVista]: sin(f[kVista], item.id) }))}
      onVerTexto={seccion === "lectura" ? (frase) => resaltarFrase(hojaRef.current, frase) : undefined}
      onVerGuion={seccion === "audicion" && !textoAudio ? () => setTextoAudio(true) : undefined}
      onSiguienteFallo={otroFallo ? () => irPregunta(otroFallo.id) : undefined}
      anterior={anterior}
      siguiente={siguiente}
    />
  );
  const tareaLectura = React.useMemo(() => ({ num: `practica-${nivel}-${examen.id}`, instrucciones: "Lee el texto y contesta. Puedes comprobar cada pregunta al momento. 阅读短文并答题，每题可立即检查。", texto: examen.reading?.text, tituloTexto: examen.reading?.title, tipo: "opcion" }), [examen, nivel]);
  const fichas = items.map((it) => ({ key: it.id, num: it.num, estado: estadoDe(seccion, it), letra: valorDe(seccion, it) === undefined ? null : "ABCDEF"[valorDe(seccion, it)], leido: `Pregunta ${it.num}: ${{ ok: "correcta · 正确", ko: "incorrecta · 错误", nada: "sin responder · 未答", r: "respondida · 已答" }[estadoDe(seccion, it)] || "sin responder · 未答"}` }));

  // ----- Vocabulario
  const palabras = examen.vocabulary || [];
  const lugarVoc = Math.min(actuales.vocabulario ?? Math.max(0, ordenVoc.findIndex((i) => !ficha.voc?.[palabras[i]?.word])), Math.max(0, palabras.length - 1));
  const irVoc = (n) => setActuales((a) => ({ ...a, vocabulario: n }));
  const estadosVoc = palabras.map((x) => ficha.voc?.[x.word]);
  const marcarVoc = (i, sabe) => {
    cambiar((f) => ({ voc: { ...f.voc, [palabras[i].word]: sabe ? 1 : 0 } }));
    const n = palabras.length;
    const cola = Array.from({ length: n - 1 }, (_x, k) => (lugarVoc + 1 + k) % n);
    const nuevas = cola.find((k) => estadosVoc[ordenVoc[k]] === undefined);
    const flojas = cola.find((k) => !estadosVoc[ordenVoc[k]]);
    irVoc(nuevas ?? flojas ?? lugarVoc);
  };

  // ----- Ejercicios
  const lugarEje = Math.min(actuales.ejercicios ?? Math.max(0, pasos.findIndex((x) => !ficha.eje?.[x.clave]?.c)), Math.max(0, pasos.length - 1));
  const irEje = (n) => setActuales((a) => ({ ...a, ejercicios: n }));
  const paso = pasos[lugarEje];
  const comprobarEje = (x) => { irEje(lugarEje); cambiar((f) => ({ eje: { ...f.eje, [x.clave]: { ...f.eje?.[x.clave], c: 1 } } })); };
  const otroEje = [...pasos.keys()].slice(lugarEje + 1).concat([...pasos.keys()].slice(0, lugarEje)).find((k) => !ficha.eje?.[pasos[k].clave]?.c);

  // ----- Gramática
  const temas = React.useMemo(() => {
    const suyos = GRAMMAR_TOPICS.filter((g) => g.level === nivel);
    return suyos.length ? suyos : GRAMMAR_TOPICS;
  }, [nivel]);
  const lugarGra = Math.min(actuales.gramatica ?? (examen.id - 1) % temas.length, temas.length - 1);

  // ----- Escritura
  const letra = ficha.op === "B" && examen.writing?.optionB ? "B" : "A";
  const opcion = examen.writing?.[`option${letra}`];
  const [minimo, maximo] = extension(opcion);
  const puntosEsc = Object.values(opcion?.structure || {}).filter(Boolean);

  // ----- Oral
  const oral = p === "interaccion" ? "interaccion" : p === "monologo" ? "monologo" : "descripcion-fotografia";
  const temasMono = [examen.monologue?.topic1, examen.monologue?.topic2].filter(Boolean);
  const tema = Math.min(ficha.tema || 0, Math.max(0, temasMono.length - 1));
  const mono = temasMono[tema];
  const claveTexto = seccion === "escritura" ? `esc${letra}` : seccion === "monologo" ? { "descripcion-fotografia": "foto", monologo: `mono${tema}`, interaccion: "inter" }[oral] : null;
  const texto = (claveTexto && ficha.txt?.[claveTexto]) || "";
  const ponerTexto = (v) => cambiar((f) => ({ txt: { ...f.txt, [claveTexto]: v } }));
  const correccion = claveTexto && ficha.corr?.[claveTexto];
  const corregirTexto = async () => {
    if (!texto.trim() || isCorrecting) return;
    if (!cuota.restantes) return setHoja("limite");
    const clave = claveTexto;
    const [tipo, tarea, contexto] = {
      escA: ["escritura", enunciado(opcion), { nivel, puntosGuia: puntosEsc, minPalabras: minimo, maxPalabras: maximo }],
      foto: ["monologo", "Descripción de fotografía"],
      mono0: ["monologo", enunciado(mono), { nivel, puntosGuia: (mono?.guideQuestions || []).slice(0, 5) }],
      inter: ["interaccion", examen.interaction?.situation],
    }[{ escB: "escA", mono1: "mono0" }[clave] || clave];
    setFallo(false);
    const r = await correctText(texto, tipo, nivel, tarea, contexto);
    if (r.limitReached) return setHoja("limite");
    const datos = r.data ?? null;
    setFallo(!datos || !!datos.fallo);
    if (datos && !datos.fallo) cambiar((f) => ({ corr: { ...f.corr, [clave]: datos }, nota: typeof datos.puntuacion === "number" ? { ...f.nota, [clave]: datos.puntuacion } : f.nota || {} }));
    setHoja("correccion");
  };
  const escrito = palabrasDe(texto);
  const bastante = minimo ? escrito >= minimo : escrito > 0;
  const TAREAS = [
    examen.photoDescription && { id: "descripcion-fotografia", num: 1, nombre: "Fotografía", titulo: "Describe la fotografía", claves: ["foto"] },
    mono && { id: "monologo", num: 2, nombre: "Monólogo", titulo: mono.title, claves: ["mono0", "mono1"] },
    examen.interaction && { id: "interaccion", num: 3, nombre: "Interacción", titulo: "Habla con otra persona", claves: ["inter"] },
  ].filter(Boolean);
  const lugarOral = Math.max(0, TAREAS.findIndex((t) => t.id === oral));
  const cualOral = TAREAS[lugarOral];
  const tareaOral = cualOral && {
    ...cualOral,
    ...{
      "descripcion-fotografia": { instrucciones: "Mira la foto y descríbela en voz alta.", puntosGuia: comparar ? [] : ["El lugar y el momento: ¿dónde es?, ¿es de día o de noche?", "Lo que se ve: personas, objetos, paisaje, colores", "Tu opinión: ¿qué te hace pensar o sentir?"] },
      monologo: { instrucciones: "Elige un tema y habla tú solo.", situacion: mono?.description, puntosGuia: mono?.guideQuestions || [], opciones: temasMono.length > 1 ? temasMono.map((t) => t.title) : [] },
      interaccion: { instrucciones: "Escucha cada pregunta y contesta en voz alta.", situacion: examen.interaction?.situation, puntosGuia: [] },
    }[cualOral.id],
  };
  const examinador = tareaOral && `#/examinador-oral?nivel=${encodeURIComponent(nivel)}&tema=${encodeURIComponent(tareaOral.titulo)}&tarea=${encodeURIComponent(tareaOral.situacion || tareaOral.instrucciones)}&puntos=${encodeURIComponent(JSON.stringify(cualOral.id === "interaccion" ? examen.interaction.questions.map((q) => q.question) : tareaOral.puntosGuia))}`;
  const otraOral = TAREAS[lugarOral + 1];
  const pasoOral = otraOral ? { es: otraOral.nombre, zh: { monologo: "独白", interaccion: "互动" }[otraOral.id], onClick: () => irA(otraOral.id) } : pasoA("resultado");

  // ----- Teclado en las preguntas y los ejercicios (el vocabulario lleva el suyo)
  teclasRef.current = (e) => {
    if (hoja || borrar || imprimir || e.ctrlKey || e.metaKey || e.altKey || e.target.closest?.("textarea, input, [role=dialog]")) return;
    const flecha = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    const enBoton = e.target.closest?.("button:not([role=radio]):not([data-pieza]), a");
    if (item) {
      if (flecha) {
        const otra = flecha > 0 ? proxima : previa;
        if (otra) irPregunta(otra.id);
      } else if (e.key === "Enter" && !enBoton) {
        if (valor === undefined) return;
        if (revelada) siguiente.onClick();
        else comprobar();
      } else {
        const i = /^[1-9]$/.test(e.key) ? Number(e.key) - 1 : /^[a-f]$/i.test(e.key) ? e.key.toUpperCase().charCodeAt(0) - 65 : -1;
        if (i < 0 || i >= item.opciones.length || revelada) return;
        elegir(i);
        document.querySelector(`.de34n-op[data-opcion="${i}"]`)?.focus({ preventScroll: true });
      }
      e.preventDefault();
    } else if (seccion === "ejercicios" && paso) {
      const r = ficha.eje?.[paso.clave] || {};
      if (flecha) irEje(Math.max(0, Math.min(pasos.length - 1, lugarEje + flecha)));
      else if (e.key === "Enter" && !enBoton && contestado(paso, r.v)) {
        if (!r.c) comprobarEje(paso);
        else if (otroEje !== undefined) irEje(otroEje);
      } else if (/^[1-9]$/.test(e.key) && !r.c) document.querySelectorAll(".pr36-bandeja > *")[Number(e.key) - 1]?.click?.();
      else return;
      e.preventDefault();
    }
  };

  const encargo = opcion && (
    <Encargo tarea={{ instrucciones: opcion.title, proposito: opcion.description, puntosGuia: puntosEsc }} marcados={(i) => !!ficha.gui?.[`${letra}${i}`]} onMarcar={(i) => cambiar((f) => ({ gui: { ...f.gui, [`${letra}${i}`]: !f.gui?.[`${letra}${i}`] } }))} />
  );
  const siguienteEsc = pasoA(despuesDe("escritura"));
  const accion = esTest && !corregida ? { es: "Corregir", zh: "批改", oro: contestadas === items.length, onClick: corregir } : seccion === "resultado" ? null : { es: "Resultado", zh: "成绩", onClick: () => irA("resultado") };
  const titulo = `${nivel} · ${nombreExamen(examen.id)[0]} ${nombreExamen(examen.id)[2]}`;
  const cabecera = disponibles.map((id) => ({ id, hecho: hecha(id) }));
  const perla = <Perla key={`perla-${seccion}`} progreso={progreso ?? (minimo ? Math.min(1, Math.floor((escrito / minimo) * 12) / 12) : null)} />;
  const irSeccion = (id) => irA(id === "monologo" ? TAREAS.find((t) => !t.claves.some((k) => ficha.txt?.[k]?.trim()))?.id || TAREAS[0].id : id);
  const empezarDeCero = () => {
    setHoja(null);
    setBorrar({
      titulo: "¿Empezar de cero?", tituloZh: "全部重来？", texto: "Se borra todo lo que has hecho en este examen.", textoZh: "本套练习的所有作答将被清除。", accion: "Borrar y empezar", accionZh: "清除并重来",
      aceptar: () => {
        tocada.current = false;
        porGuardar.current = null;
        guardarFicha(nivel, idFicha(examen), { s: nuevaSemilla() });
        irA(disponibles[0]);
        onDeCero();
      },
    });
  };
  const pulgar = {
    vocabulario: { anterior: { fin: lugarVoc === 0, onClick: () => irVoc(lugarVoc - 1) }, principal: { ...(hecha("vocabulario") ? pasoA(despuesDe("vocabulario")) : { es: "Siguiente", zh: "下一词", madera: true, onClick: () => irVoc((lugarVoc + 1) % palabras.length) }) } },
    lectura: { anterior, principal: siguiente }, audicion: { anterior, principal: siguiente },
    ejercicios: paso && { anterior: { fin: lugarEje === 0, onClick: () => irEje(lugarEje - 1) }, principal: otroEje !== undefined ? { es: "Siguiente", zh: "下一题", madera: !ficha.eje?.[paso.clave]?.c, onClick: () => irEje(otroEje) } : { ...pasoA(despuesDe("ejercicios")), madera: !ficha.eje?.[paso.clave]?.c } },
    gramatica: { anterior: { fin: lugarGra === 0, onClick: () => setActuales((a) => ({ ...a, gramatica: lugarGra - 1 })) }, principal: lugarGra < temas.length - 1 ? { es: "Otro tema", zh: "下一个", onClick: () => setActuales((a) => ({ ...a, gramatica: lugarGra + 1 })) } : pasoA(despuesDe("gramatica")) },
    escritura: { principal: { ...siguienteEsc, madera: !correccion } },
    monologo: { anterior: { fin: lugarOral === 0, onClick: () => irA(TAREAS[lugarOral - 1].id) }, principal: { ...pasoOral, madera: !texto.trim() } },
    resultado: {},
  }[seccion] || {};
  const rEje = paso && ficha.eje?.[paso.clave];
  const orillaIA = { es: isCorrecting ? "Corrigiendo" : correccion ? "Corrección" : "Corregir", zh: isCorrecting ? "批改中" : correccion ? "批改结果" : "批改", fin: isCorrecting || !texto.trim(), manda: !correccion && (seccion === "monologo" ? !!texto.trim() && !grabando : bastante), onClick: correccion ? () => setHoja("correccion") : corregirTexto };
  const oro = esTest
    ? revelada ? null : { es: "Comprobar", zh: "检查", fin: !porComprobar, manda: porComprobar, onClick: comprobar }
    : seccion === "ejercicios" && paso
      ? rEje?.c ? null : { es: "Comprobar", zh: "检查", fin: !contestado(paso, rEje?.v), manda: contestado(paso, rEje?.v), onClick: () => comprobarEje(paso) }
      : claveTexto
        ? orillaIA
        : null;
  const sabidas = estadosVoc.filter(Boolean).length;
  const paginas = [...cabecera, { id: "resultado", hecho: false }];

  return (
    <>
      <CapaSala nivel={nivel} prueba={SECCIONES[seccion].capa} data-practica={seccion} data-comprobar={porComprobar || (seccion === "ejercicios" && contestado(paso || {}, rEje?.v) && !rEje?.c) || undefined} data-largo={seccion === "lectura" && largo ? "" : undefined} data-texto={seccion === "audicion" && textoAudio ? "" : undefined} data-entrada="lista" style={{ "--avance": progreso || 0 }}>
        <Viga nivel={nivel} volverA={`/examenes-nivel/${nivel}`} nombres={SECCIONES} rotulo={[titulo, examen.theme || "", `${titulo}${examen.theme ? ` · ${examen.theme}` : ""}`]} prueba={seccion} pruebas={cabecera} onPrueba={irSeccion} accion={accion} onMenu={() => setHoja("opciones")} />
        <main className="de34n-escena">
          {seccion === "vocabulario" && palabras.length > 0 && (
            <Tablillas palabras={palabras} orden={ordenVoc} actual={lugarVoc} onIr={irVoc} estados={estadosVoc} onMarcar={marcarVoc} alReves={alReves} setAlReves={setAlReves} onBarajar={() => { setOrdenVoc((o) => [...o].sort(() => Math.random() - 0.5)); irVoc(0); }} origen={`Práctica ${nivel}-${examen.id}`} nivel={nivel} onSeguir={() => irA(despuesDe("vocabulario"))} siguiente={SECCIONES[despuesDe("vocabulario")]} />
          )}
          {seccion === "lectura" && (
            <>
              {ancha && <PanelLectura zoom={zoom} setZoom={setZoom} />}
              <div className="de34n-centro">
                <Pliego tarea={tareaLectura} zoom={zoom} setZoom={setZoom} hojaRef={hojaRef} actual={item.id} onIr={irPregunta} largo={largo} setLargo={setLargo} />
                {perla}
              </div>
              {pregunta}
            </>
          )}
          {seccion === "audicion" && (
            <SalaAudio audicion={examen.listening} clave={clavePractica(nivel, examen.id)} texto={textoAudio} setTexto={setTextoAudio} perla={perla} rep={rep}>
              {pregunta}
            </SalaAudio>
          )}
          {seccion === "ejercicios" &&
            (paso ? (
              <Piezas
                pasos={pasos}
                actual={lugarEje}
                onIr={irEje}
                respuestas={ficha.eje || {}}
                onValor={(clave, v) => cambiar((f) => ({ eje: { ...f.eje, [clave]: { v } } }))}
                onComprobar={comprobarEje}
                onRepetir={(clave) => cambiar((f) => ({ eje: sin(f.eje, clave) }))}
                onOtros={examen.exercises && Object.keys(examen.exercises).length ? undefined : () => { cambiar(() => ({ se: nuevaSemilla(), eje: {} })); irEje(0); }}
                onSeguir={() => irA(despuesDe("ejercicios"))}
              />
            ) : (
              <p className="de34n-aviso pr36-vacio">Este examen no trae ejercicios. <Zh>此试卷暂无附加练习。</Zh></p>
            ))}
          {seccion === "gramatica" && <Bambu temas={temas} actual={lugarGra} onIr={(n) => setActuales((a) => ({ ...a, gramatica: n }))} />}
          {seccion === "escritura" && opcion && (
            <>
              {ancha && <div className="de34n-lado"><ReyMono /></div>}
              <div className="de34n-centro">
                <PergaminoEscrito
                  key={letra}
                  tareas={["A", "B"].filter((x) => examen.writing[`option${x}`]).map((x) => ({ num: x, nombre: `Opción ${x}`, hecha: !!ficha.corr?.[`esc${x}`] }))}
                  activa={letra === "A" ? 0 : 1}
                  onTarea={(i) => cambiar(() => ({ op: "AB"[i] }))}
                  valor={texto}
                  onValor={ponerTexto}
                  etiqueta={`Tu texto, opción ${letra} · 你的作文`}
                  onEncargo={() => setHoja("encargo")}
                  puntos={puntosEsc.length}
                  hechos={puntosEsc.filter((_x, i) => ficha.gui?.[`${letra}${i}`]).length}
                  conectores={(opcion.connectors || []).map((c) => [c])}
                />
                {perla}
              </div>
              <section className="de34n-col" aria-label="Qué tienes que escribir · 写作要求">
                <div key={letra} className="de34n-col-corre">{encargo}</div>
              </section>
            </>
          )}
          {seccion === "monologo" && tareaOral && (
            <Oral
              key={claveTexto}
              tarea={tareaOral}
              tareas={TAREAS.map((t) => {
                const con = t.claves.some((k) => ficha.corr?.[k] || typeof ficha.nota?.[k] === "number");
                return { num: t.num, nombre: t.nombre, titulo: t.titulo, hecha: con, estado: con ? ["Corregida", "已批改"] : t.claves.some((k) => ficha.txt?.[k]?.trim()) ? ["Sin corregir", "待批改"] : ["Pendiente", "未做"] };
              })}
              activa={lugarOral}
              onTarea={(i) => irA(TAREAS[i].id)}
              prep={{ ...prep, total: 60 }}
              onPrep={() => setPrep((x) => (x.restantes > 0 ? { ...x, enMarcha: !x.enMarcha } : { restantes: 60, enMarcha: true }))}
              segundos={habla[claveTexto] || 0}
              grabando={grabando === claveTexto}
              onMic={() => {
                if (grabando) return parar();
                setHabla((h) => ({ ...h, [claveTexto]: 0 }));
                if (!empezar(claveTexto, texto)) alert(decirIdioma("Tu navegador no soporta reconocimiento de voz.", "你的浏览器不支持语音识别。"));
                return undefined;
              }}
              texto={texto}
              onTexto={ponerTexto}
              palabras={escrito}
              tema={tema}
              onTema={(i) => cambiar(() => ({ tema: i }))}
              cajones={oral === "monologo" && mono?.connectors?.length ? [["conectores", "Conectores", "连接词"]] : []}
              onHoja={setHoja}
              examinador={examinador}
              corrigiendo={isCorrecting}
              onCorregir={corregirTexto}
              corregida={!!correccion}
            >
              {oral === "descripcion-fotografia" && <MarcoFoto semilla={ficha.foto ?? ficha.s % 10000} url={ficha.foto === undefined && !comparar ? examen.photoDescription?.imageUrl : null} nivel={nivel} onOtra={() => cambiar(() => ({ foto: nuevaSemilla() % 10000 }))} comparar={comparar} onComparar={() => setComparar((v) => !v)} />}
              {oral === "interaccion" && <Turnos preguntas={(examen.interaction?.questions || []).map((q) => ({ es: q.question, ayuda: q.help, frases: q.usefulPhrases }))} />}
            </Oral>
          )}
          {seccion === "resultado" && <Balance titulo={titulo} tema={examen.theme} partes={partes} onIr={(id, clave) => (id === "monologo" ? irSeccion(id) : irA(id, clave))} onRehacer={empezarDeCero} volverA={`/examenes-nivel/${nivel}`} />}
        </main>
        {seccion === "vocabulario" && (
          <Riel etiqueta="Palabras · 单词" cuenta={[`${sabidas} de ${palabras.length}`, "sabidas", "已掌握"]} actual={lugarVoc} onIr={irVoc} items={ordenVoc.map((i, n) => ({ key: n, num: n + 1, estado: estadosVoc[i] === 1 ? "ok" : estadosVoc[i] === 0 ? "r" : "", leido: `Palabra ${n + 1}, ${palabras[i].word}: ${estadosVoc[i] === 1 ? "sabida · 已掌握" : estadosVoc[i] === 0 ? "otra vez · 再练" : "por ver · 未看"}` }))} />
        )}
        {esTest && (
          <Riel etiqueta="Hoja de respuestas · 答题卡" cuenta={corregida ? [`${bienDe(seccion)} de ${items.length}`, "aciertos", "答对"] : [`${contestadas} de ${items.length}`, "", "答题卡"]} onCuenta={() => setHoja("mapa")} actual={item.id} onIr={irPregunta} items={fichas}>
            {seccion === "audicion" && <button type="button" className="de34n-lac negra pr36-extra" onClick={() => setHoja("dictado")}><PenLineIcon size={18} aria-hidden="true" /> <span>Dictado <Zh>听写</Zh></span></button>}
            {corregida && <button type="button" className="de34n-lac negra pr36-extra" onClick={rehacer}><RotateCcwIcon size={18} aria-hidden="true" /> <span>Rehacer <Zh>重做</Zh></span></button>}
          </Riel>
        )}
        {seccion === "ejercicios" && paso && (
          <Riel etiqueta="Ejercicios · 练习" cuenta={[`${pasos.filter((x) => ficha.eje?.[x.clave]?.c && aciertaPaso(x, ficha.eje[x.clave].v)).length} de ${pasos.length}`, "bien", "做对"]} actual={lugarEje} onIr={irEje} items={pasos.map((x, n) => { const r = ficha.eje?.[x.clave]; const e = r?.c ? (aciertaPaso(x, r.v) ? "ok" : "ko") : contestado(x, r?.v) ? "r" : ""; return { key: n, num: n + 1, estado: e, leido: `Ejercicio ${n + 1}, ${x.titulo[0]}: ${{ ok: "bien · 正确", ko: "mal · 错误", r: "sin comprobar · 未检查" }[e] || "por hacer · 未做"}` }; })} />
        )}
        {seccion === "escritura" && (
          <ReglaPalabras palabras={escrito} minimo={minimo} maximo={maximo}>
            {correccion && <button type="button" className="de34n-lac negra" onClick={() => setHoja("correccion")}><span>Ver corrección <Zh>批改结果</Zh></span></button>}
            <button type="button" className={`de34n-lac de34n-corr ${bastante && !correccion ? "oro" : "negra"}`} onClick={corregirTexto} disabled={isCorrecting || !texto.trim()}>
              {isCorrecting ? <LoaderCircleIcon size={19} className="animate-spin" /> : <SparklesIcon size={19} />}
              <span>{isCorrecting ? "Corrigiendo…" : correccion ? "Otra vez" : "Corregir"} <Zh>{isCorrecting ? "批改中" : "批改"}</Zh></span>
            </button>
            <button type="button" className={`de34n-lac de34n-sig ${correccion ? "oro" : "negra"}`} onClick={siguienteEsc.onClick}><span>{siguienteEsc.es} <Zh>{siguienteEsc.zh}</Zh></span> <ArrowRightIcon size={19} /></button>
          </ReglaPalabras>
        )}
        <BarraPulgar prueba={seccion} nombres={SECCIONES} onPruebas={() => setHoja("pruebas")} onMaterial={seccion === "monologo" && oral === "monologo" && mono?.connectors?.length ? () => setHoja("conectores") : undefined} {...pulgar} oro={oro} />
      </CapaSala>

      <HojaInferior abierta={hoja === "pruebas"} onCerrar={cerrarHoja} titulo="Cambiar de parte" subtitulo="切换部分" className="de34s-hoja">
        <div className="de34n-lista-pruebas">
          {paginas.map((x) => (
            <button key={x.id} type="button" className="de34s-btn" aria-current={x.id === seccion ? "page" : undefined} onClick={() => { setHoja(null); irSeccion(x.id); }}>
              {SECCIONES[x.id].es} <Zh>{SECCIONES[x.id].zh}</Zh> {x.hecho && <CircleCheckIcon size={18} aria-label="hecha · 已完成" />}
            </button>
          ))}
        </div>
      </HojaInferior>
      <HojaInferior abierta={hoja === "opciones"} onCerrar={cerrarHoja} titulo={`${titulo}${examen.theme ? ` · ${examen.theme}` : ""}`} subtitulo="更多选项" className="de34s-hoja">
        <p className="de34s-hoja-texto">Se guarda solo en este aparato: puedes salir y seguir luego. <Zh>进度自动保存在本设备，可随时继续。</Zh></p>
        <div className="de34n-lista-pruebas">
          {seccion !== "resultado" && <button type="button" className="de34s-btn" onClick={() => irA("resultado")}>Ver el resultado <Zh>查看成绩</Zh></button>}
          {seccion === "audicion" && <button type="button" className="de34s-btn" onClick={() => setHoja("dictado")}><PenLineIcon size={18} /> Dictado <Zh>听写</Zh></button>}
          {esTest && contestadas > 0 && <button type="button" className="de34s-btn" onClick={rehacer}><RotateCcwIcon size={18} /> Rehacer esta parte <Zh>重做本部分</Zh></button>}
          <button type="button" className="de34s-btn" onClick={() => { setHoja(null); setImprimir(true); }}><FileDownIcon size={18} /> Imprimir / PDF <Zh>打印</Zh></button>
          <button type="button" className="de34s-btn" onClick={empezarDeCero}><Trash2Icon size={18} /> Empezar de cero <Zh>全部重来</Zh></button>
        </div>
      </HojaInferior>
      <HojaInferior abierta={hoja === "encargo"} onCerrar={cerrarHoja} titulo="Qué tienes que escribir" subtitulo="写作要求" className="de34s-hoja de34n-hoja-encargo">{encargo}</HojaInferior>
      <HojaInferior abierta={hoja === "conectores"} onCerrar={cerrarHoja} titulo="Conectores para tu monólogo" subtitulo="连接词" className="de34s-hoja"><Frases frases={mono?.connectors} /></HojaInferior>
      <HojaInferior abierta={hoja === "dictado"} onCerrar={cerrarHoja} titulo="Dictado" subtitulo="听写" className="de34s-hoja de34n-hoja-ancha">
        {examen.listening && <Dictado texto={examen.listening.transcription} />}
      </HojaInferior>
      <HojaInferior abierta={hoja === "limite"} onCerrar={cerrarHoja} titulo="Has usado tus correcciones" subtitulo="批改次数已用完" className="de34s-hoja">
        <p className="de34s-hoja-texto">Tu texto está guardado. Tendrás más correcciones en {diasParaRenovar(cuota)} {diasParaRenovar(cuota) === 1 ? "día" : "días"}. <Zh>内容已保存，{diasParaRenovar(cuota)}天后可再次批改。</Zh></p>
        <CuotaIA />
      </HojaInferior>
      <HojaInferior abierta={hoja === "correccion"} onCerrar={cerrarHoja} titulo="Corrección" subtitulo="批改结果" className="de34s-hoja de34n-hoja-ancha">
        {fallo && <p className="de34s-hoja-texto">No se ha podido corregir. Tu texto sigue guardado. <Zh>批改未成功，内容已保存。</Zh></p>}
        {correccion && <div className="light-page light-legacy" style={{ display: "contents" }}><div className="sx sx-veredicto"><Correccion data={correccion} /></div></div>}
        <div className="de34s-hoja-acciones">
          <button type="button" className="sx-btn sx-btn-laca" onClick={corregirTexto} disabled={isCorrecting || !texto.trim()}>
            {isCorrecting ? <LoaderCircleIcon size={16} className="animate-spin" /> : <SparklesIcon size={16} />} {isCorrecting ? "Corrigiendo… · 批改中" : "Corregir otra vez · 重新批改"}
          </button>
        </div>
      </HojaInferior>
      {esTest && (
        <>
          <MapaPreguntas abierta={hoja === "mapa"} onCerrar={cerrarHoja} titulo={SECCIONES[seccion].es} tituloZh={SECCIONES[seccion].zh} tareas={[{ num: 1, preguntas: fichas }]} actual={item.id} corregida={corregida} onIr={irPregunta}>
            {!corregida && <button type="button" className="sx-btn sx-btn-laca sx-btn-sm" onClick={corregir}><CircleCheckIcon size={16} /> Corregir · 批改</button>}
            {contestadas > 0 && <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={rehacer}><RotateCcwIcon size={16} /> Rehacer · 重做</button>}
          </MapaPreguntas>
          <AvisoPendientes abierta={hoja === "aviso"} onCerrar={cerrarHoja} tareas={[{ num: 1, titulo: null, preguntas: fichas }]} onIr={irPregunta} onCorregir={corregirTodo} accion={["Corregir así", "直接批改"]} />
        </>
      )}
      <AvisoBorrar aviso={borrar} onCerrar={cerrarBorrar} />
      {imprimir && <CapaImpresion fuente={{ tipo: "practica", examen }} onCerrar={() => setImprimir(false)} />}
    </>
  );
}
