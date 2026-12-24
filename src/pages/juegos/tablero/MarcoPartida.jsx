// v34 · Marco de los juegos de tablero: la partida ocupa toda la pantalla, como en una app (sin menú, sin scroll).
// Cabecera fina (salir, título, marcadores, sonido y acciones), el tablero en medio y, si hace falta, una bandeja abajo.
import * as React from "react";
import { createPortal } from "react-dom";
import { ArrowLeftIcon, Volume2Icon, VolumeXIcon, XIcon } from "lucide-react";
import { useSound } from "../../../lib/sound.jsx";
import { useModalAccesible } from "../../../lib/useModalAccesible.js";
import "../../../styles/v34-juegos-tablero-marco.css";

/**
 * <MarcoPartida titulo="Brisca" tituloZh="布里斯卡" unidad="U3 · A1" alSalir={…} marcadores={…} acciones={…} pie={…}>
 * - marcadores: nodos <Dato/>; acciones: nodos <BotonMarco/> (el de sonido ya viene) · tono: laca | noche | jade | tinta
 * - children ocupa todo el hueco (position: relative; sin scroll) · pie: bandeja inferior, a mano del pulgar
 */
export function MarcoPartida({ titulo, tituloZh, unidad, alSalir, salir = "Salir · 退出", marcadores, acciones, pie, tono = "laca", className = "", children, ...resto }) {
  const { soundEnabled, toggleSound } = useSound();
  React.useEffect(() => {
    const raiz = document.documentElement, antes = raiz.style.overflow;
    raiz.style.overflow = "hidden";
    raiz.classList.add("jt34-jugando");
    return () => { raiz.style.overflow = antes; raiz.classList.remove("jt34-jugando"); };
  }, []);
  return createPortal(
    <div className={`jt34 jt34--${tono} gm-no-adapt ${className}`} {...resto}>
      <header className="jt34-cab">
        <BotonMarco etiqueta={salir} onClick={alSalir}><ArrowLeftIcon size={20} aria-hidden="true" /></BotonMarco>
        <div className="jt34-titulo">
          <b>{titulo}</b>
          <span>{tituloZh}{unidad ? ` · ${unidad}` : ""}</span>
        </div>
        {marcadores && <div className="jt34-datos">{marcadores}</div>}
        <div className="jt34-acciones">
          {acciones}
          <BotonMarco etiqueta={soundEnabled ? "Silenciar el juego · 静音" : "Quitar el silencio · 取消静音"} aria-pressed={soundEnabled} onClick={toggleSound}>
            {soundEnabled ? <Volume2Icon size={20} aria-hidden="true" /> : <VolumeXIcon size={20} aria-hidden="true" />}
          </BotonMarco>
        </div>
      </header>
      <main className="jt34-tablero">{children}</main>
      {pie && <footer className="jt34-pie">{pie}</footer>}
    </div>,
    document.body,
  );
}

export function BotonMarco({ etiqueta, className = "", children, ...resto }) {
  return (
    <button type="button" className={`jt34-icono ${className}`} aria-label={etiqueta} title={etiqueta} {...resto}>
      {children}
    </button>
  );
}

/** Marcador de la cabecera: valor grande y rótulo bilingüe corto. */
export function Dato({ valor, es, zh, className = "" }) {
  return (
    <span className={`jt34-dato ${className}`}>
      <b key={String(valor)}>{valor}</b>
      <span><span className="jt34-dato__es">{es} </span>{zh}</span>
    </span>
  );
}

/** Botón de acción. tono: oro (la principal, una por pantalla) | papel | jade | hueco */
export function BotonPartida({ tono = "papel", className = "", children, ...resto }) {
  return <button type="button" className={`jt34-boton jt34-boton--${tono} ${className}`} {...resto}>{children}</button>;
}

/** Hoja que sube desde abajo (móvil) o se centra (tableta y PC): reglas, pausa, final… */
export function HojaPartida({ titulo, tituloZh, alCerrar, acciones, ancha = false, className = "", children }) {
  const caja = React.useRef(null);
  useModalAccesible(caja, { onEscape: alCerrar, enfocar: true });
  return createPortal(
    <div className="jt34-velo gm-no-adapt" onPointerDown={(e) => e.target === e.currentTarget && alCerrar?.()}>
      <section ref={caja} className={`jt34-hoja${ancha ? " jt34-hoja--ancha" : ""} ${className}`} role="dialog" aria-modal="true" aria-label={`${titulo} · ${tituloZh}`} tabIndex={-1}>
        <header>
          <h2>{titulo} <span>{tituloZh}</span></h2>
          {alCerrar && <BotonMarco etiqueta="Cerrar · 关闭" onClick={alCerrar}><XIcon size={20} aria-hidden="true" /></BotonMarco>}
        </header>
        <div className="jt34-hoja__cuerpo">{children}</div>
        {acciones && <footer>{acciones}</footer>}
      </section>
    </div>,
    document.body,
  );
}
