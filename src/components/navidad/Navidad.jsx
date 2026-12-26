import * as React from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router";
import { XIcon, SnowflakeIcon } from "lucide-react";
import { pedirLatido, soltarLatido } from "../../lib/latido.js";
import { useMarcoApp, useRanura } from "../layout/marco.js";
import "../../styles/navidad.css";

// Decoración de Navidad (1 de diciembre – 7 de enero, día después de Reyes): nieve, guirnalda de luces
// (Guirnalda.jsx, dentro de la barra superior de LightShell),
// gorro en el emblema de Wukong y un aviso con los exámenes de Navidad. El alumno puede quitarla.
const CLAVE = "wk_navidad"; // "off" = sin decoración esta temporada
const CLAVE_AVISO = "wk_navidad_aviso"; // temporada en la que cerró el aviso

export function esNavidad(fecha = new Date()) {
  const mes = fecha.getMonth();
  const dia = fecha.getDate();
  return mes === 11 || (mes === 0 && dia <= 7);
}
const temporada = (fecha = new Date()) => (fecha.getMonth() === 0 ? fecha.getFullYear() - 1 : fecha.getFullYear());
const leer = (k) => {
  try {
    return localStorage.getItem(k);
  } catch {
    return null;
  }
};
const guardar = (k, v) => {
  try {
    localStorage.setItem(k, v);
  } catch {}
};

/** ¿Está puesta la decoración? En el teléfono, los exámenes de Navidad salen en components/dele/FilaNavidad.jsx. */
export const navidadActiva = () => esNavidad() && leer(CLAVE) !== `off-${temporada()}`;
export const AVISO_QUITAR = "wk-navidad-quitar"; // evento con el que esa fila pide quitar la decoración

// Rutas donde la nieve molestaría (juegos con lienzo propio, impresión)
const SIN_NIEVE = /^\/juegos\/./;

function Nieve() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const lienzo = ref.current;
    if (!lienzo) return;
    const ctx = lienzo.getContext("2d");
    let ancho = 0;
    let alto = 0;
    const ajustar = () => {
      ancho = lienzo.width = window.innerWidth;
      alto = lienzo.height = window.innerHeight;
    };
    ajustar();
    window.addEventListener("resize", ajustar);
    const total = window.innerWidth < 700 ? 34 : 70;
    const copos = Array.from({ length: total }, () => ({
      x: Math.random() * ancho,
      y: Math.random() * alto,
      r: 0.7 + Math.random() * 2.1,
      v: 0.35 + Math.random() * 0.9,
      fase: Math.random() * Math.PI * 2,
      a: 0.35 + Math.random() * 0.45,
    }));
    // los copos se apartan del ratón o del dedo; quietos = sin empuje
    const mano = { x: -999, y: -999, hasta: 0 };
    const mover = (e) => Object.assign(mano, { x: e.clientX, y: e.clientY, hasta: performance.now() + 700 });
    window.addEventListener("pointermove", mover, { passive: true });
    window.addEventListener("pointerdown", mover, { passive: true });
    let ultimo = performance.now();
    // Con el reloj común de los adornos (unas 30 imágenes por segundo): así la página entera no se compone a 60.
    // Tapada (sala de examen, ventana de una lección) no pinta. Lo avisa un observador: leer clientWidth en cada fotograma
    // obligaba a recalcular la página entera (en la Ruta, 0,3 s de la carga en un ordenador y más de 1 s en un móvil).
    let tapada = false;
    const ojo = new ResizeObserver(([e]) => {
      const antes = tapada;
      tapada = !e.contentRect.width;
      if (antes && !tapada) visibilidad();
    });
    ojo.observe(lienzo);
    const parar = () => soltarLatido(pintar);
    const pintar = (ahora) => {
      if (tapada) return;
      const dt = Math.min(120, ahora - ultimo) / 16.7;
      ultimo = ahora;
      ctx.clearRect(0, 0, ancho, alto);
      for (const c of copos) {
        c.y += c.v * dt;
        c.fase += 0.012 * dt;
        c.x += Math.sin(c.fase) * 0.35 * dt + (c.ex || 0) * dt;
        c.y += (c.ey || 0) * dt;
        const dx = c.x - mano.x, dy = c.y - mano.y, lejos = Math.hypot(dx, dy) || 1;
        const empuje = ahora < mano.hasta && lejos < 120 ? (1 - lejos / 120) * 0.55 : 0;
        c.ex = ((c.ex || 0) + (dx / lejos) * empuje * dt) * 0.94;
        c.ey = ((c.ey || 0) + (dy / lejos) * empuje * dt) * 0.94;
        if (c.y > alto + 6) {
          c.y = -6;
          c.x = Math.random() * ancho;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${c.a})`;
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      pedirLatido(pintar);
    };
    const visibilidad = () => {
      parar();
      if (!document.hidden) {
        ultimo = performance.now();
        pedirLatido(pintar);
      }
    };
    document.addEventListener("visibilitychange", visibilidad);
    pedirLatido(pintar);
    return () => {
      parar();
      ojo.disconnect();
      window.removeEventListener("resize", ajustar);
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerdown", mover);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, []);
  return <canvas ref={ref} className="nv-nieve" aria-hidden="true" />;
}

function AvisoNavidad({ onCerrar, onQuitar, onElegir = onCerrar }) {
  return (
    <aside className="nv-aviso gm-no-adapt" role="region" aria-label="Navidad · 圣诞节">
      <span className="nv-aviso-arbol" aria-hidden="true">
        🎄
      </span>
      <div className="nv-aviso-txt">
        <b>
          ¡Feliz Navidad! <span lang="zh-CN">· 圣诞快乐！</span>
        </b>
        <small>
          Practica con los exámenes de Navidad de A1 y A2. <span lang="zh-CN">来做圣诞主题的 A1 和 A2 模拟考试吧。</span>
        </small>
        <div className="nv-aviso-botones">
          <Link to="/oficial/A1/24" onClick={onElegir}>
            🎅 A1 · Navidad
          </Link>
          <Link to="/oficial/A1/25" onClick={onElegir}>
            👑 A1 · Nochevieja y Reyes
          </Link>
          <Link to="/oficial/A2/25" onClick={onElegir}>
            ✨ A2 · La Navidad en España
          </Link>
        </div>
      </div>
      <button type="button" className="nv-aviso-nieve" onClick={onQuitar} title="Quitar la decoración de Navidad · 关闭圣诞装饰">
        <SnowflakeIcon size={16} aria-hidden="true" /> Quitar decoración · 关闭
      </button>
      <button type="button" className="nv-aviso-cerrar" onClick={onCerrar} aria-label="Cerrar · 关闭">
        <XIcon size={18} />
      </button>
    </aside>
  );
}

// PC, Mac y tableta: un botón en la barra superior; el panel solo se abre al pulsarlo
function BotonNavidad({ nuevo, onVisto, onQuitar }) {
  const ranura = useRanura("temporada");
  const { pathname } = useLocation();
  const [abierto, setAbierto] = React.useState(false);
  const ref = React.useRef(null);
  React.useEffect(() => setAbierto(false), [pathname]);
  React.useEffect(() => {
    if (!abierto) return undefined;
    const fuera = (e) => !ref.current?.contains(e.target) && setAbierto(false);
    const esc = (e) => e.key === "Escape" && setAbierto(false);
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", esc);
    return () => (document.removeEventListener("pointerdown", fuera), document.removeEventListener("keydown", esc));
  }, [abierto]);
  if (!ranura) return null;
  return createPortal(
    <span className="nv-boton" ref={ref}>
      <button type="button" className={`wkm-boton ${nuevo ? "es-nuevo" : ""}`} aria-expanded={abierto} onClick={() => (setAbierto((v) => !v), onVisto())} aria-label="Navidad · 圣诞节" title="Navidad · 圣诞节">
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5 8.2 10h2.1L6.6 14.6h2.6L5 19h14l-4.2-4.4h2.6L13.7 10h2.1ZM12 19v2.5" />
          <path d="m12 1.2.8 1.6 1.7.2-1.3 1.2.4 1.8-1.6-.9-1.6.9.4-1.8L9.5 3l1.7-.2Z" fill="#f2c14e" stroke="none" />
        </svg>
      </button>
      {abierto && <AvisoNavidad onCerrar={() => setAbierto(false)} onQuitar={onQuitar} />}
    </span>,
    ranura,
  );
}

export function DecoracionNavidad() {
  const { pathname } = useLocation();
  const marcoApp = useMarcoApp();
  const [activa, setActiva] = React.useState(navidadActiva);
  const [avisoCerrado, setAvisoCerrado] = React.useState(() => leer(CLAVE_AVISO) === String(temporada()));
  const reducido = React.useMemo(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);

  React.useEffect(() => {
    document.documentElement.classList.toggle("wk-navidad", activa);
    return () => document.documentElement.classList.remove("wk-navidad");
  }, [activa]);

  React.useEffect(() => {
    const alQuitar = () => (guardar(CLAVE, `off-${temporada()}`), setActiva(false));
    window.addEventListener(AVISO_QUITAR, alQuitar);
    return () => window.removeEventListener(AVISO_QUITAR, alQuitar);
  }, []);

  if (!activa) return null;
  const cerrarAviso = () => {
    guardar(CLAVE_AVISO, String(temporada()));
    setAvisoCerrado(true);
  };
  const quitar = () => {
    guardar(CLAVE, `off-${temporada()}`);
    setActiva(false);
  };
  return createPortal(
    <>
      {!reducido && !SIN_NIEVE.test(pathname) && <Nieve />}
      {marcoApp && <BotonNavidad nuevo={!avisoCerrado} onVisto={() => !avisoCerrado && cerrarAviso()} onQuitar={quitar} />}
    </>,
    document.body,
  );
}

export default DecoracionNavidad;
