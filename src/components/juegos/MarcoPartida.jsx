// v34 · Marco de partida de los juegos de palabras: ocupa toda la pantalla (en el teléfono se aparta la barra de la app),
// con una sola barra: salir, unidad (abre la hoja para cambiarla sin salir), marcador, sonido y acciones del juego.
import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeftIcon, ChevronDownIcon, Volume2Icon, VolumeXIcon } from "lucide-react";
import CATALOGO from "../../data/modulos/catalog.json";
import { useSound } from "../../lib/sound.jsx";
import { HojaUnidades } from "./HojaUnidades.jsx";
import { marcarEntradaJugada } from "./SelectorTemaJuego.jsx";
import "../../styles/v34-juegos-palabras-partida.css";

/** ¿Está la partida en pausa? (hoja de unidades o confirmación abiertas, o pestaña oculta). Los relojes de cada juego no avanzan. */
export const enPausa = () => document.hidden || document.documentElement.classList.contains("jp34-pausa");

/**
 * <MarcoPartida juego="ruleta" titulo="Ruleta de palabras" tituloZh="单词轮盘" onUnidad={(id) => empezar(id)}
 *   marcador={[{ icono, valor, es: "Puntos", zh: "分", tono: "oro", pulso }]} progreso={0.4}
 *   acciones={[{ icono, es: "Terminar", zh: "结束", onClick, disabled }]} fondo={<FondoMundo …/>}>…</MarcoPartida>
 * - acciones con `confirmar: true` preguntan antes («Terminar la partida» no se pierde por un toque)
 * - onUnidad(id | null): empieza otra partida con `modulo-N` (null = todas); el marco ya actualiza la ruta (?m=N)
 * - marcador: de 2 a 4 datos · progreso: 0–1, hilo de oro bajo la barra · fondo: capa detrás del juego
 * - soloUnidad: el juego necesita una unidad (la hoja no ofrece «Mezclar todas»)
 * El contenido va en .jp34-partida__campo (rejilla que llena lo que queda de pantalla; sin scroll en los tamaños habituales).
 */
export function MarcoPartida({ juego, titulo, tituloZh, marcador = [], progreso = null, acciones = [], onUnidad, fondo = null, soloUnidad = false, className = "", children, ...resto }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { soundEnabled, toggleSound, playClick } = useSound();
  const [hoja, setHoja] = React.useState(false);
  const numero = Number(new URLSearchParams(location.search).get("m")) || null;
  const unidad = numero ? CATALOGO.find((u) => u.numero === numero) : null;
  const cerrar = React.useCallback(() => setHoja(false), []);
  const [duda, setDuda] = React.useState(null); // acción pendiente de confirmar
  const pausa = hoja || !!duda;
  React.useLayoutEffect(() => {
    document.documentElement.classList.toggle("jp34-pausa", pausa);
    return () => document.documentElement.classList.remove("jp34-pausa");
  }, [pausa]);

  React.useLayoutEffect(() => {
    const raiz = document.documentElement.classList;
    raiz.add("jp34-jugando");
    window.scrollTo(0, 0);
    return () => raiz.remove("jp34-jugando");
  }, []);
  // Esta ruta ya se está jugando: si se vuelve a la antesala no arranca sola
  React.useLayoutEffect(() => marcarEntradaJugada(location), [location]);

  const cambiar = (n) => {
    playClick();
    setHoja(false);
    navigate(n ? `${location.pathname}?m=${n}` : location.pathname, { replace: true });
    onUnidad(n ? `modulo-${n}` : null);
  };

  return (
    <div className={`jp34-partida gm-no-adapt ${className}`} data-juego={juego} data-nivel={unidad?.nivel || "A1"} {...resto}>
      <div className="jp34-partida__fondo" aria-hidden="true" translate="no">{fondo}</div>
      <header className="jp34-hud">
        <Link to="/juegos" className="jp34-hud__boton" aria-label="Salir a juegos · 返回游戏" onClick={() => playClick()}>
          <ArrowLeftIcon size={22} aria-hidden="true" />
        </Link>
        <button type="button" className="jp34-hud__unidad" onClick={() => { playClick(); setHoja(true); }} disabled={!onUnidad} aria-haspopup="dialog" aria-expanded={hoja} aria-label={`${titulo}. ${unidad ? `Unidad ${numero}: ${unidad.titulo}` : "Todas las unidades"}. Cambiar de unidad · 更换单元`}>
          <h1 className="jp34-h1">{titulo} <span translate="no">{tituloZh}</span></h1>
          <small>
            {unidad ? <><b translate="no">{unidad.nivel} · {numero}</b> <span>{unidad.titulo}</span></> : <span>Todas las unidades · 全部单元</span>}
            <ChevronDownIcon size={16} aria-hidden="true" />
          </small>
        </button>
        <dl className="jp34-hud__marcador" style={{ "--n": marcador.length }}>
          {marcador.map((m) => (
            <div key={m.es} data-tono={m.tono || "oro"} className={m.pulso ? "is-pulso" : undefined}>
              <dt><span className="jp34-hud__icono" aria-hidden="true">{m.icono}</span><span>{m.es} <i>{m.zh}</i></span></dt>
              <dd key={String(m.valor)}>{m.valor}</dd>
            </div>
          ))}
        </dl>
        <div className="jp34-hud__acciones">
          {acciones.map((a) => (
            <button key={a.es} type="button" className="jp34-hud__boton" onClick={a.confirmar ? () => (playClick(), setDuda(a)) : a.onClick} disabled={a.disabled} aria-pressed={a.activa} aria-label={`${a.es} · ${a.zh}`} title={`${a.es} · ${a.zh}`}>{a.icono}</button>
          ))}
          <button type="button" className="jp34-hud__boton" onClick={toggleSound} aria-pressed={soundEnabled} aria-label={soundEnabled ? "Silenciar el juego · 静音" : "Quitar el silencio · 取消静音"}>
            {soundEnabled ? <Volume2Icon size={20} aria-hidden="true" /> : <VolumeXIcon size={20} aria-hidden="true" />}
          </button>
        </div>
        {progreso !== null && <span className="jp34-hud__hilo" aria-hidden="true"><i style={{ transform: `scaleX(${Math.max(0, Math.min(1, progreso))})` }} /></span>}
      </header>
      <div className="jp34-partida__campo">{children}</div>
      {onUnidad && <HojaUnidades abierta={hoja} onCerrar={cerrar} actual={numero} onElegir={cambiar} onTodas={soloUnidad ? undefined : () => cambiar(null)} />}
      {duda && <Confirmar accion={duda} onCerrar={() => setDuda(null)} />}
    </div>
  );
}

function Confirmar({ accion, onCerrar }) {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const antes = document.activeElement;
    ref.current?.showModal();
    return () => antes?.isConnected && antes.focus?.({ preventScroll: true });
  }, []);
  return (
    <dialog ref={ref} className="jp34-duda gm-no-adapt" aria-labelledby="jp34-duda-t" onCancel={(e) => (e.preventDefault(), onCerrar())} onClick={(e) => e.target === ref.current && onCerrar()} onKeyDown={(e) => e.stopPropagation()}>
      <div>
        <h2 id="jp34-duda-t">¿{accion.es}? <span>{accion.zh}？</span></h2>
        <p>Verás el resultado y las palabras de esta partida. <span>你会看到成绩和本局单词。</span></p>
        <button type="button" className="jp34-duda__seguir" onClick={onCerrar}>Seguir jugando · 继续玩</button>
        <button type="button" className="jp34-duda__si" onClick={() => (onCerrar(), accion.onClick())}>Terminar · 结束</button>
      </div>
    </dialog>
  );
}

/** Siguiente unidad del catálogo a la que se está jugando (para «Siguiente unidad» en la pantalla final), o null */
export function useSiguienteUnidad(onUnidad) {
  const location = useLocation();
  const navigate = useNavigate();
  const numero = Number(new URLSearchParams(location.search).get("m")) || null;
  const i = numero ? CATALOGO.findIndex((u) => u.numero === numero) : -1;
  const sig = i >= 0 ? CATALOGO[i + 1] : null;
  if (!sig) return null;
  return { ...sig, jugar: () => { navigate(`${location.pathname}?m=${sig.numero}`, { replace: true }); onUnidad(`modulo-${sig.numero}`); } };
}
