import * as React from "react";
import { createPortal } from "react-dom";
import { Link, useLocation } from "react-router";
import { XIcon, SnowflakeIcon } from "lucide-react";
import "../../styles/navidad.css";

// Decoración de Navidad (1 de diciembre – 7 de enero, día después de Reyes): nieve, guirnalda de luces,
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

// Rutas donde la nieve molestaría (juegos con lienzo propio, impresión)
const SIN_NIEVE = /^\/juegos\/./;
const CON_AVISO = /^\/(ruta|dashboard|oficial)\/?$/;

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
    let marco = 0;
    let ultimo = performance.now();
    const pintar = (ahora) => {
      const dt = Math.min(50, ahora - ultimo) / 16.7;
      ultimo = ahora;
      ctx.clearRect(0, 0, ancho, alto);
      for (const c of copos) {
        c.y += c.v * dt;
        c.fase += 0.012 * dt;
        c.x += Math.sin(c.fase) * 0.35 * dt;
        if (c.y > alto + 6) {
          c.y = -6;
          c.x = Math.random() * ancho;
        }
        ctx.beginPath();
        ctx.fillStyle = `rgba(255,255,255,${c.a})`;
        ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
        ctx.fill();
      }
      marco = requestAnimationFrame(pintar);
    };
    const visibilidad = () => {
      cancelAnimationFrame(marco);
      if (!document.hidden) {
        ultimo = performance.now();
        marco = requestAnimationFrame(pintar);
      }
    };
    document.addEventListener("visibilitychange", visibilidad);
    marco = requestAnimationFrame(pintar);
    return () => {
      cancelAnimationFrame(marco);
      window.removeEventListener("resize", ajustar);
      document.removeEventListener("visibilitychange", visibilidad);
    };
  }, []);
  return <canvas ref={ref} className="nv-nieve" aria-hidden="true" />;
}

function Guirnalda() {
  const colores = ["#e0283f", "#f2c14e", "#2f8f52", "#3b82f6", "#f2c14e"];
  return (
    <div className="nv-guirnalda" aria-hidden="true">
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" className="nv-cable">
        <path d="M0 6 Q 60 30 120 6 T 240 6 T 360 6 T 480 6 T 600 6 T 720 6 T 840 6 T 960 6 T 1080 6 T 1200 6" fill="none" stroke="#1f3d26" strokeWidth="2.2" />
      </svg>
      {Array.from({ length: 20 }, (_, i) => (
        <span key={i} className="nv-bombilla" style={{ "--x": `${2.5 + i * 5}%`, "--y": `${i % 2 ? 12 : 26}px`, "--c": colores[i % colores.length], "--d": `${(i % 5) * 0.4}s` }} />
      ))}
    </div>
  );
}

function AvisoNavidad({ onCerrar, onQuitar }) {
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
          <Link to="/oficial/A1/24" onClick={onCerrar}>
            🎅 A1 · Navidad
          </Link>
          <Link to="/oficial/A1/25" onClick={onCerrar}>
            👑 A1 · Nochevieja y Reyes
          </Link>
          <Link to="/oficial/A2/25" onClick={onCerrar}>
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

export function DecoracionNavidad() {
  const { pathname } = useLocation();
  const [activa, setActiva] = React.useState(() => esNavidad() && leer(CLAVE) !== `off-${temporada()}`);
  const [avisoCerrado, setAvisoCerrado] = React.useState(() => leer(CLAVE_AVISO) === String(temporada()));
  const reducido = React.useMemo(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);

  React.useEffect(() => {
    document.documentElement.classList.toggle("wk-navidad", activa);
    return () => document.documentElement.classList.remove("wk-navidad");
  }, [activa]);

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
      {!SIN_NIEVE.test(pathname) && pathname !== "/" && <Guirnalda />}
      {!avisoCerrado && CON_AVISO.test(pathname) && <AvisoNavidad onCerrar={cerrarAviso} onQuitar={quitar} />}
    </>,
    document.body,
  );
}

export default DecoracionNavidad;
