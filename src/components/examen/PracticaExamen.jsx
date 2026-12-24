import * as React from "react";
import { ArrowRightIcon, CircleCheckIcon, EyeIcon, EyeOffIcon, PenLineIcon, RotateCcwIcon } from "lucide-react";
import { MiniReproductor, ReproductorAudio } from "./AudioPregunta.jsx";
import { MaterialLectura } from "./MaterialLectura.jsx";
import { PreguntaSX, TiraPreguntas } from "./SalaExamen.jsx";
import { AvisoPendientes, BotonMapa, MapaPreguntas, llevarAPregunta, usePreguntaALaVista } from "./MapaSala.jsx";
import { useDatoReproductor, useReproductorExamen } from "../../lib/reproductorExamen.js";
import { turnosPractica } from "../../lib/vocesDele.js";
import { cargarVocesDele } from "../../lib/vocesDeleApp.js";

// Lectura y audición de los exámenes de práctica, con las mismas piezas que la sala de los modelos oficiales.
// Aquí un solo texto o un solo audio sirve para todas las preguntas: se queda a la vista mientras se responden.

const sinLetra = (opcion) => String(opcion).replace(/^[a-dA-D][).\]]\s*/, "");
const comoItem = (p, i) => ({ num: i + 1, enunciado: p.question, opciones: p.options.map(sinLetra), correcta: p.correctAnswer, justificacion: p.explanation });
const respondida = (v) => v !== undefined && v !== null;

/** Navegación de una sección: pregunta actual, salto, mapa y barra del pulgar. preguntas: [{ key, num, estado }] */
function useNavegacion(prefijo, preguntas, corregida) {
  const [actual, setActual] = React.useState(null);
  const [hoja, setHoja] = React.useState(null); // "mapa" | "aviso" | null
  const caja = React.useRef(null);
  const saltando = React.useRef(0);
  const cerrar = React.useCallback(() => setHoja(null), []);
  usePreguntaALaVista(caja, true, setActual, saltando);
  React.useEffect(() => {
    caja.current = document.querySelector(".sx.de34s");
  }, []);
  const ir = (key) => {
    const conHoja = hoja !== null;
    setHoja(null);
    saltando.current = Date.now() + 300;
    setActual(key);
    window.setTimeout(() => {
      saltando.current = Date.now();
      llevarAPregunta(document.getElementById(`${prefijo}-${key}`));
    }, conHoja ? 260 : 20);
  };
  const busca = corregida ? (p) => p.estado === "ko" || p.estado === "nada" : (p) => !p.estado;
  const desde = preguntas.findIndex((p) => p.key === actual) + 1;
  const siguiente = [...preguntas.slice(desde), ...preguntas.slice(0, desde)].find((p) => busca(p) && p.key !== actual) || preguntas.find(busca);
  return { actual, setActual, ir, hoja, setHoja, cerrar, siguiente };
}

function Siguiente({ nav, corregida, clase = "" }) {
  if (!nav.siguiente) return null;
  return (
    <button type="button" className={`sx-btn sx-btn-laca ${clase}`} onClick={() => nav.ir(nav.siguiente.key)}>
      {corregida ? "Fallo" : `Pregunta ${nav.siguiente.num}`} <span lang="zh-CN">{corregida ? "下一错题" : `第${nav.siguiente.num}题`}</span> <ArrowRightIcon size={17} />
    </button>
  );
}

/** Lectura: el texto a un lado y las preguntas al otro. Cada pregunta se comprueba por separado. */
export function LecturaPractica({ lectura, respuestas, comprobadas, onResponder, onComprobar, onReintentar, onSiguiente }) {
  const [zoom, setZoom] = React.useState(1);
  const hojaRef = React.useRef(null);
  const preguntas = lectura.questions || [];
  const estado = (p) => (comprobadas[p.id] ? (respuestas[p.id] === p.correctAnswer ? "ok" : respondida(respuestas[p.id]) ? "ko" : "nada") : respondida(respuestas[p.id]) ? "r" : "");
  const items = preguntas.map((p, i) => ({ key: String(p.id), num: i + 1, estado: estado(p) }));
  const corregida = preguntas.length > 0 && preguntas.every((p) => comprobadas[p.id]);
  const nav = useNavegacion("lec", items, corregida);
  const { actual, setActual, ir } = nav;
  const hechas = items.filter((p) => (corregida ? p.estado === "ok" : p.estado)).length;
  const enBlanco = items.some((p) => !p.estado);
  // Corregir = comprobar de una vez las que quedan
  const corregirYa = () => {
    nav.cerrar();
    preguntas.forEach((p) => onComprobar(p.id));
  };
  const corregir = (
    <button type="button" className={`sx-btn sx-btn-sm ${nav.siguiente ? "sx-btn-papel" : "sx-btn-laca"}`} onClick={() => (enBlanco ? nav.setHoja("aviso") : corregirYa())}>
      <CircleCheckIcon size={16} /> Corregir · 批改
    </button>
  );
  const rehacer = (
    <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { nav.cerrar(); onReintentar(); }}>
      <RotateCcwIcon size={16} /> Rehacer · 重做
    </button>
  );
  const porComprobar = preguntas.find((p) => String(p.id) === actual && respondida(respuestas[p.id]) && !comprobadas[p.id]);
  const material = React.useMemo(() => ({ texto: lectura.text, tituloTexto: lectura.title, genero: lectura.textType }), [lectura]);
  return (
    <>
      <TiraPreguntas actual={actual} onIr={ir} items={items} hechas={hechas} total={preguntas.length} corregida={corregida}>
        <Siguiente nav={nav} corregida={corregida} clase="sx-btn-sm" />
        {corregida ? rehacer : corregir}
      </TiraPreguntas>
      <div className="sx-split">
        <MaterialLectura tarea={material} zoom={zoom} setZoom={setZoom} hojaRef={hojaRef} />
        <div className="sx-qs">
          {preguntas.map((p, i) => (
            <PreguntaSX
              key={p.id}
              id={`lec-${p.id}`}
              item={comoItem(p, i)}
              valor={respuestas[p.id]}
              actual={actual === String(p.id)}
              onFoco={() => setActual(String(p.id))}
              onSelect={(opcion) => onResponder(p, opcion)}
              revelada={!!comprobadas[p.id]}
              onComprobar={() => respondida(respuestas[p.id]) && onComprobar(p.id)}
            />
          ))}
        </div>
      </div>
      <div className="sx-bnav de34s-barra gm-no-adapt">
        <BotonMapa hechas={hechas} total={preguntas.length} accion={!corregida && nav.siguiente ? ["Corregir", "批改"] : null} onClick={() => nav.setHoja("mapa")} />
        {porComprobar && (
          <button type="button" className="sx-btn sx-btn-papel" onClick={() => onComprobar(porComprobar.id)}>
            Comprobar <span lang="zh-CN">检查</span>
          </button>
        )}
        <Siguiente nav={nav} corregida={corregida} />
        {!nav.siguiente && !corregida && corregir}
        {!nav.siguiente && corregida && (
          <button type="button" className="sx-btn sx-btn-laca" onClick={onSiguiente}>
            Audición <span lang="zh-CN">听力</span> <ArrowRightIcon size={17} />
          </button>
        )}
      </div>
      <MapaPreguntas abierta={nav.hoja === "mapa"} onCerrar={nav.cerrar} titulo="Lectura" tituloZh="阅读" tareas={[{ num: 1, preguntas: items }]} actual={actual} corregida={corregida} onIr={ir}>
        {!corregida && corregir}
        {items.some((p) => p.estado) && rehacer}
      </MapaPreguntas>
      <AvisoPendientes abierta={nav.hoja === "aviso"} onCerrar={nav.cerrar} tareas={[{ num: 1, titulo: null, preguntas: items }]} onIr={ir} onCorregir={corregirYa} accion={["Corregir así", "直接批改"]} />
    </>
  );
}

// Las frases van con su MP3 solo si están todas grabadas; si no, las lee la voz del navegador
function turnosConVoz(texto, reparto, claves) {
  const turnos = turnosPractica(texto, reparto);
  const completo = reparto && turnos.every((t) => !t.clave || claves.has(t.clave));
  return completo ? turnos : turnos.map((t) => ({ ...t, clave: null }));
}

/** Transcripción: sigue la frase que suena y deja tocar cualquiera para oírla desde ahí */
function TranscripcionFrases({ rep, pista }) {
  const [abierta, setAbierta] = React.useState(false);
  const turno = useDatoReproductor(rep, (e) => (e.pista?.id === pista.id && e.fase === "voz" ? e.turno : -1));
  const frases = React.useMemo(() => turnosPractica(pista.segmentos[0].texto, null).map((t) => t.frase), [pista]);
  const hoja = React.useRef(null);
  React.useEffect(() => {
    const caja = hoja.current;
    const frase = caja?.children[turno + 1];
    if (turno >= 0 && frase) caja.scrollTop = frase.offsetTop - caja.clientHeight / 2;
  }, [turno, abierta]);
  return (
    <div className="exa-transc">
      <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" aria-expanded={abierta} onClick={() => setAbierta((v) => !v)}>
        {abierta ? <EyeOffIcon size={15} /> : <EyeIcon size={15} />}
        {abierta ? "Ocultar transcripción · 隐藏原文" : "Ver transcripción · 查看原文"}
      </button>
      {abierta && (
        <div ref={hoja} className="exa-transc-hoja exa-frases">
          <p>
            Toca una frase para oírla desde ahí. <span lang="zh-CN">点击句子可从该处播放。</span>
          </p>
          {frases.map((frase, i) => (
            <button key={i} type="button" aria-current={turno === i ? "true" : undefined} onClick={() => rep.tocar(pista, 0, { turno: i, continuar: true })}>
              {frase}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const palabras = (texto) =>
  String(texto)
    .toLowerCase()
    .replace(/[^\wáéíóúñü\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

function Dictado({ texto }) {
  const [escrito, setEscrito] = React.useState("");
  const [nota, setNota] = React.useState(null);
  const comprobar = () => {
    const original = palabras(texto);
    const mias = new Set(palabras(escrito));
    setNota(original.length ? Math.round((original.filter((p) => mias.has(p)).length / original.length) * 100) : 0);
  };
  return (
    <details className="sx-plegable">
      <summary>
        <PenLineIcon size={16} /> Dictado · <span lang="zh-CN">听写</span>
      </summary>
      <div className="exa-dictado">
        <textarea value={escrito} onChange={(e) => setEscrito(e.target.value)} rows={5} spellCheck={false} aria-label="Escribe lo que oyes · 写下你听到的内容" placeholder="Escucha y escribe lo que oyes… · 听并写下你听到的内容…" />
        <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={comprobar} disabled={!escrito.trim()}>
          Comprobar · 检查
        </button>
        {nota !== null && (
          <>
            <p role="status">
              Palabras acertadas: <b>{nota}%</b> <span lang="zh-CN">准确率</span>
            </p>
            <blockquote>{texto}</blockquote>
          </>
        )}
      </div>
    </details>
  );
}

/** Audición: un audio para todas las preguntas, siempre a la vista. Se corrige todo junto, como hasta ahora. */
export function AudicionPractica({ audicion, claveVoces, respuestas, corregida, onResponder, onCorregir, onReintentar }) {
  const rep = useReproductorExamen();
  const preguntas = audicion.questions || [];
  const texto = audicion.transcription;
  const pista = React.useMemo(
    () => ({ id: `practica-${claveVoces}`, segmentos: [{ texto, turnosDe: (reparto, claves) => turnosConVoz(texto, reparto, claves) }], examenClave: claveVoces, modoExamen: false, nombre: () => ["Audio del examen", "考试录音"] }),
    [texto, claveVoces],
  );
  React.useEffect(() => {
    cargarVocesDele(); // el índice de voces ya está listo al primer toque
  }, []);
  const hechas = preguntas.filter((p) => respondida(respuestas[p.id])).length;
  const aciertos = preguntas.filter((p) => respuestas[p.id] === p.correctAnswer).length;
  const estado = (p) => (corregida ? (respuestas[p.id] === p.correctAnswer ? "ok" : respondida(respuestas[p.id]) ? "ko" : "nada") : respondida(respuestas[p.id]) ? "r" : "");
  const items = preguntas.map((p, i) => ({ key: String(p.id), num: i + 1, estado: estado(p) }));
  const nav = useNavegacion("aud", items, corregida);
  const { actual, setActual, ir } = nav;
  const corregirYa = () => {
    nav.cerrar();
    onCorregir();
  };
  // Con preguntas en blanco avisa y ofrece ir a ellas; no bloquea
  const corregir = (
    <button type="button" className={`sx-btn sx-btn-sm ${nav.siguiente ? "sx-btn-papel" : "sx-btn-laca"}`} onClick={() => (hechas < preguntas.length ? nav.setHoja("aviso") : corregirYa())}>
      <CircleCheckIcon size={16} /> Corregir · 批改
    </button>
  );
  const rehacer = (
    <button type="button" className="sx-btn sx-btn-papel sx-btn-sm" onClick={() => { nav.cerrar(); onReintentar(); }}>
      <RotateCcwIcon size={16} /> Rehacer · 重做
    </button>
  );
  return (
    <>
      <TiraPreguntas actual={actual} onIr={ir} items={items} hechas={corregida ? aciertos : hechas} total={preguntas.length} corregida={corregida}>
        <Siguiente nav={nav} corregida={corregida} clase="sx-btn-sm" />
        {corregida ? rehacer : corregir}
      </TiraPreguntas>
      <div className="exa-mesa exa-mesa-audio">
        <aside className="exa-lado" aria-label="Audio del examen · 考试录音">
          {audicion.title && <h2 className="exa-titulo">{audicion.title}</h2>}
          <div className="exa-fijo">
            <ReproductorAudio rep={rep} pista={pista} variante="grupo" />
          </div>
          <p className="exa-nota">
            Un solo audio para las {preguntas.length} preguntas.<span lang="zh-CN">{preguntas.length} 道题共用一段音频。</span>
          </p>
          <div className="exa-ayudas">
            <TranscripcionFrases rep={rep} pista={pista} />
            <Dictado texto={texto} />
          </div>
        </aside>
        <div className="sx-qs">
          {preguntas.map((p, i) => (
            <PreguntaSX
              key={p.id}
              id={`aud-${p.id}`}
              item={comoItem(p, i)}
              valor={respuestas[p.id]}
              actual={actual === String(p.id)}
              onFoco={() => setActual(String(p.id))}
              onSelect={(opcion) => onResponder(p, opcion)}
              revelada={corregida}
              modoExamen
            />
          ))}
          {!corregida && <div className="exa-final">{corregir}</div>}
        </div>
      </div>
      <div className="sx-bnav de34s-barra gm-no-adapt">
        <BotonMapa hechas={corregida ? aciertos : hechas} total={preguntas.length} accion={!corregida && nav.siguiente ? ["Corregir", "批改"] : null} onClick={() => nav.setHoja("mapa")} />
        <Siguiente nav={nav} corregida={corregida} />
        {!nav.siguiente && (corregida ? rehacer : corregir)}
      </div>
      <MapaPreguntas abierta={nav.hoja === "mapa"} onCerrar={nav.cerrar} titulo="Audición" tituloZh="听力" tareas={[{ num: 1, preguntas: items }]} actual={actual} corregida={corregida} onIr={ir}>
        {corregida ? rehacer : corregir}
      </MapaPreguntas>
      <AvisoPendientes abierta={nav.hoja === "aviso"} onCerrar={nav.cerrar} tareas={[{ num: 1, titulo: null, preguntas: items }]} onIr={ir} onCorregir={corregirYa} accion={["Corregir así", "直接批改"]} />
      <MiniReproductor rep={rep} />
    </>
  );
}
