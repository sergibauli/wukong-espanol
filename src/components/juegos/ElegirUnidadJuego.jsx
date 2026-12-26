// v34 · Antesala común de los juegos: el objeto 3D del juego ante la puerta de la luna (月洞门), por la que se ve
// el mundo de la unidad propuesta. Se juega con un toque; cambiar de unidad es una hoja (panel lateral en PC).
import * as React from "react";
import { Link } from "react-router";
import { ArrowLeftIcon, ChevronRightIcon, LayersIcon, PlayIcon, ShuffleIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import CATALOGO from "../../data/modulos/catalog.json";
import { ESCENAS } from "../dele/EscenasNivel.jsx";
import { ParticulasNivel } from "../ui/ParticulasNivel.jsx";
import { progresoUnidad } from "../../lib/clases.js";
import { getGame } from "../../lib/gamification.js";
import { cargarUnidadJuego } from "../../lib/unidadJuego.js";
import { useSound } from "../../lib/sound.jsx";
import { ObjetoJuego } from "./tres/index.jsx";
import { HojaUnidades } from "./HojaUnidades.jsx";
import "../../styles/v34-juegos-palabras-antesala.css";

const MUNDOS = {
  A1: ["Jardín de bambú", "竹林春晓"],
  A2: ["Festival de linternas", "元宵灯会"],
  B1: ["Montañas de tinta", "水墨山河"],
  B2: ["Ciudad Prohibida", "紫禁之巅"],
};
const CLAVE_ULTIMA = "wk_juegos_ultima_unidad"; // solo en este dispositivo: qué unidad se propone al volver
const reducido = () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

function progresoDeTodas() {
  const lecciones = getGame()?.lessons || {};
  const mapa = {};
  for (const u of CATALOGO) {
    try {
      mapa[u.numero] = progresoUnidad(u.numero, lecciones).pct || 0;
    } catch {
      mapa[u.numero] = 0;
    }
  }
  return mapa;
}

/** Unidad que se propone: la de la ruta, la última jugada, la que está a medias (o la siguiente a la última hecha) */
function proponer(actual, progreso, bloqueadas) {
  const vale = (n) => !!n && !bloqueadas?.has(n) && CATALOGO.some((u) => u.numero === n);
  if (vale(actual)) return { numero: actual, razon: "ruta" };
  let ultima = null;
  try {
    ultima = Number(localStorage.getItem(CLAVE_ULTIMA)) || null;
  } catch {}
  if (vale(ultima)) return { numero: ultima, razon: "ultima" };
  const empezadas = CATALOGO.filter((u) => progreso[u.numero] > 0 && progreso[u.numero] < 100 && vale(u.numero));
  if (empezadas.length) return { numero: empezadas[empezadas.length - 1].numero, razon: "curso" };
  const primera = CATALOGO.find((u) => !(progreso[u.numero] >= 100) && vale(u.numero)) || CATALOGO.find((u) => vale(u.numero));
  return { numero: primera?.numero ?? null, razon: "empezar" };
}
const RAZONES = {
  ruta: ["Tu unidad", "你的单元"],
  ultima: ["Última que jugaste", "上次玩的单元"],
  curso: ["La que estás estudiando", "正在学习"],
  empezar: ["Para empezar", "从这里开始"],
  elegida: ["Unidad elegida", "已选单元"],
};

/**
 * - `juego`: { titulo, tituloZh, sello (texto o nodo), desc, descZh, clave?, objeto? }
 *     · clave: objeto 3D propio (ruleta, ahorcado, memory…); sin ella sale la tablilla lacada con el `sello`
 *     · objeto: nodo que sustituye al objeto 3D (portada propia de un juego)
 *     · mundo: escena propia a pantalla completa (sustituye a la puerta de la luna, la pared y el objeto). La composición de cada
 *       juego se da en su CSS con `.jp34-ante--propia[data-juego="…"]`; debe verse y reconocerse también mientras carga
 *     · alJugar: función con promesa que se espera al pulsar «Jugar» (la despedida propia del juego); el menú se aparta entretanto
 *     · extra: nodo sobre el botón «Jugar» (p. ej. elegir modo)
 * - `onElegir(numero)`: jugar con esa unidad · `onTodas()` (opcional): jugar con todas
 * - `unidadActual` (opcional): unidad que llega en la ruta · `error` (opcional): aviso bilingüe ya montado
 * - `volver`: ruta del botón volver · `bloqueadas` (opcional): Map número → { es, zh } que este juego no puede usar
 * - `variasUnidades` (opcional): cuántas unidades se pueden mezclar como mucho. Sin él se elige una sola, como siempre.
 *     Con él, `onElegir(primera, lista)` recibe además la lista cuando hay más de una; `unidadesActuales`: las que llegan en la ruta
 */
export function ElegirUnidadJuego({ juego, onElegir, onTodas, unidadActual = null, error = "", volver = "/juegos", bloqueadas = null, variasUnidades = 0, unidadesActuales = null }) {
  const progreso = React.useMemo(progresoDeTodas, []);
  const [eleccion, setEleccion] = React.useState(() => proponer(Number(unidadActual) || null, progreso, bloqueadas));
  const [hoja, setHoja] = React.useState(false); // false · true (elegir una) · "varias"
  const [mezcla, setMezcla] = React.useState(() => (variasUnidades && unidadesActuales?.length > 1 ? unidadesActuales : [])); // dos o más unidades, o ninguna
  const [saliendo, setSaliendo] = React.useState(false), [despedida, setDespedida] = React.useState(false), vivo = React.useRef(true);
  React.useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  const { soundEnabled, toggleSound, playClick } = useSound();
  const reloj = React.useRef(0);
  const jugarRef = React.useRef(null);
  const unidad = CATALOGO.find((u) => u.numero === eleccion.numero) || null;
  const nivel = unidad?.nivel || "A1";
  const Escena = ESCENAS[nivel];
  const [mundo, mundoZh] = MUNDOS[nivel];
  const [razon, razonZh] = RAZONES[eleccion.razon];
  const conTexto = typeof juego.sello === "string";

  // Marca en <html>: el marco (barra superior, márgenes) cede toda la pantalla a la antesala
  React.useLayoutEffect(() => {
    document.documentElement.classList.add("jp34-antesala");
    return () => {
      document.documentElement.classList.remove("jp34-antesala");
      clearTimeout(reloj.current);
    };
  }, []);
  // La unidad propuesta se va descargando: el toque en «Jugar» no espera
  React.useEffect(() => {
    if (unidad) cargarUnidadJuego(unidad.numero);
    mezcla.forEach((n) => cargarUnidadJuego(n));
  }, [unidad, mezcla]);

  const arrancar = (fn) => {
    if (saliendo || despedida) return;
    playClick();
    if (juego.alJugar && !reducido()) {
      setDespedida(true);
      requestAnimationFrame(async () => {
        try { await juego.alJugar(); } catch {}
        await fn();
        if (vivo.current) setDespedida(false);
      });
      return;
    }
    if (reducido()) return fn();
    setSaliendo(true);
    reloj.current = setTimeout(() => {
      setSaliendo(false); // si la unidad no sirve para el juego, la antesala sigue aquí con el aviso
      fn();
    }, 340);
  };
  const jugar = () => {
    if (!unidad) return setHoja(true);
    try {
      localStorage.setItem(CLAVE_ULTIMA, String(unidad.numero));
    } catch {}
    arrancar(() => (mezcla.length ? onElegir(mezcla[0], mezcla) : onElegir(unidad.numero)));
  };
  const cerrarHoja = React.useCallback(() => setHoja(false), []);

  return (
    <div className={`jeu jp34-ante gm-no-adapt${juego.mundo ? " jp34-ante--propia" : ""}${saliendo ? " is-saliendo" : ""}${despedida ? " es-despedida" : ""}`} data-nivel={nivel} data-juego={juego.clave || "comun"}>
      <header className="jp34-ante__barra">
        <Link to={volver} className="jp34-redondo" aria-label="Volver a juegos · 返回游戏">
          <ArrowLeftIcon size={22} aria-hidden="true" />
        </Link>
        <button type="button" className="jp34-redondo" onClick={toggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? "Silenciar el juego · 静音" : "Quitar el silencio · 取消静音"}>
          {soundEnabled ? <Volume2Icon size={20} aria-hidden="true" /> : <VolumeXIcon size={20} aria-hidden="true" />}
        </button>
      </header>

      {juego.mundo ? <div className="jp34-ante__mundo">{juego.mundo}</div> : <div className="jp34-ante__escena">
        <div className="jp34-luna" aria-hidden="true">
          <div className="jp34-luna__vista" key={nivel}>
            <Escena />
            <ParticulasNivel nivel={nivel} />
          </div>
        </div>
        <div className="jp34-ante__objeto">
          {juego.objeto || (
            <ObjetoJuego juego={juego.clave || "sello"} valores={conTexto ? { modo: "demo", texto: juego.sello } : undefined} etiqueta={`${juego.titulo}: tócalo para verlo moverse · ${juego.tituloZh}：点击看看`}
              alternativa={<span className="jp34-ante__sello" translate="no">{juego.sello}</span>} />
          )}
        </div>
      </div>}

      <div className="jp34-ante__datos">
        <div className="jp34-ante__titulo">
          <h1 className="jp34-h1">{juego.titulo}</h1>
          <p className="jp34-ante__zh" translate="no">{juego.tituloZh}</p>
          {(juego.desc || juego.descZh) && (
            <p className="jp34-ante__desc">
              {juego.desc} {juego.descZh && <span>{juego.descZh}</span>}
            </p>
          )}
        </div>

        {error && <p className="jp34-aviso" role="alert">{error}</p>}

        <button type="button" className="jp34-unidad" onClick={() => { playClick(); setHoja(mezcla.length ? "varias" : true); }} aria-haspopup="dialog" aria-expanded={!!hoja}>
          {mezcla.length ? (
            <>
              <span className="jp34-unidad__sello es-mezcla" translate="no" aria-hidden="true">{mezcla.length}</span>
              <span className="jp34-unidad__txt">
                <small>Unidades mezcladas <span>混合单元</span></small>
                <b>{mezcla.map((n) => `U${n}`).join(" · ")}</b>
                <i translate="no">{mezcla.map((n) => CATALOGO.find((u) => u.numero === n)?.tituloChino.split(/\s[-–]\s/)[0]).join("、")}</i>
              </span>
            </>
          ) : unidad ? (
            <>
              <span className="jp34-unidad__sello" translate="no" aria-hidden="true">{unidad.numero}</span>
              <span className="jp34-unidad__txt">
                <small>{razon} <span>{razonZh}</span></small>
                <b>{unidad.titulo}</b>
                <i translate="no">{unidad.tituloChino}</i>
              </span>
            </>
          ) : (
            <span className="jp34-unidad__txt"><b>Elige una unidad</b><i>选择单元</i></span>
          )}
          <span className="jp34-unidad__cambiar"><span>Cambiar<i>更换</i></span><ChevronRightIcon size={18} aria-hidden="true" /></span>
        </button>
        {variasUnidades > 1 && (
          <button type="button" className="jp34-mezclar" onClick={() => { playClick(); setHoja(mezcla.length ? true : "varias"); }} aria-haspopup="dialog">
            <LayersIcon size={18} aria-hidden="true" />
            {mezcla.length ? <span>Jugar con una sola <i>只选一个单元</i></span> : <span>Mezclar unidades <i>混合多个单元</i></span>}
          </button>
        )}
        {unidad && !(variasUnidades > 1) && (
          <p className="jp34-ante__meta">
            <b>{nivel}</b> {mundo} <span translate="no">{mundoZh}</span> · {unidad.vocabularioCount || 0} palabras · {unidad.vocabularioCount || 0} 词{progreso[unidad.numero] ? ` · ${progreso[unidad.numero]} %` : ""}
          </p>
        )}

        {juego.extra}
        <div className="jp34-ante__acciones">
          <button type="button" ref={jugarRef} className="jp34-jugar" onClick={jugar}>
            <PlayIcon size={24} fill="currentColor" aria-hidden="true" />
            <span>Jugar <i>开始</i></span>
          </button>
          {onTodas && (
            <button type="button" className="jp34-todas" onClick={() => arrancar(onTodas)}>
              <ShuffleIcon size={18} aria-hidden="true" />
              <span>Mezclar todas <i>混合全部单元</i></span>
            </button>
          )}
        </div>
      </div>

      <HojaUnidades abierta={!!hoja} onCerrar={cerrarHoja} actual={unidad?.numero} progreso={progreso} bloqueadas={bloqueadas}
        varias={hoja === "varias" ? { max: variasUnidades, elegidas: mezcla.length ? mezcla : [unidad?.numero].filter(Boolean) } : null}
        onVarias={(lista) => {
          setEleccion({ numero: lista[0], razon: "elegida" });
          setMezcla(lista.length > 1 ? lista : []);
          setHoja(false);
          setTimeout(() => jugarRef.current?.focus({ preventScroll: true }), 220);
        }}
        onElegir={(n) => {
          setEleccion({ numero: n, razon: "elegida" });
          setMezcla([]);
          setHoja(false);
          setTimeout(() => jugarRef.current?.focus({ preventScroll: true }), 220);
        }} />
    </div>
  );
}
