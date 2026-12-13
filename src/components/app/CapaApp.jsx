// Piezas de app nativa (Material 3 con laca y oro) que el marco LightShell monta en modo app (html.app-nativa):
// barra de navegación inferior, hoja «Más», menú ⋮ de la barra superior, tirar para recargar y botón flotante «Continuar».
// Fuera del modo app no se ven (app-nativa.css): la web en el móvil y en el ordenador no cambia.
import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import * as nativo from "../../lib/capacitorNativo.js";
import { precargar } from "../../lib/precarga.js";
import { IconoMaterial } from "./IconoMaterial.jsx";
import { HojaInferior, FilaLista } from "./HojaInferior.jsx";
import { mostrarSnackbar } from "./Snackbar.jsx";
import { HojaIdioma } from "./HojaIdioma.jsx";
import { IDIOMAS_AYUDA, useLanguage } from "../../lib/i18n.jsx";

// ---------- Compartir (plugin nativo → Web Share → copiar el enlace) ----------
export async function compartirEnlace({ title = "Wukong Español · 悟空西语", text = "Aprende español y prepara el DELE · 学西语，备考DELE", url } = {}) {
  const enlace = url || window.location.href;
  try {
    if (typeof nativo.compartir === "function") {
      const r = await nativo.compartir({ title, text, url: enlace });
      if (r !== false) return true;
    }
  } catch {}
  try {
    if (navigator.share) {
      await navigator.share({ title, text, url: enlace });
      return true;
    }
  } catch (e) {
    if (e?.name === "AbortError") return false;
  }
  try {
    await navigator.clipboard.writeText(enlace);
    mostrarSnackbar("Enlace copiado · 链接已复制");
    return true;
  } catch {
    mostrarSnackbar("No se pudo compartir · 无法分享");
    return false;
  }
}

// ---------- Barra de navegación (Material 3: 80 dp + zona del gesto) ----------
export const DESTINOS_APP = [
  { to: "/ruta", icono: "home", es: "Inicio", zh: "首页" },
  { to: "/modulos", icono: "school", es: "Unidades", zh: "单元" },
  { to: "/oficial", icono: "emoji_events", es: "DELE", zh: "考试" },
  { to: "/juegos", icono: "sports_esports", es: "Juegos", zh: "游戏" },
];
// Lo que no cabe en la barra va en la hoja «Más»
export const SECCIONES_MAS = [
  { to: "/tv", icono: "live_tv", es: "TV en español", zh: "西语电视" },
  { to: "/diccionarios", icono: "book", es: "Diccionario", zh: "词典" },
  { to: "/pronunciacion", icono: "record_voice_over", es: "Pronunciación", zh: "发音" },
  { to: "/memoria", icono: "history", es: "Repaso", zh: "记忆复习" },
  { to: "/tutor-voz", icono: "forum", es: "Tutor", zh: "AI导师" },
  { to: "/mi-dele", icono: "person", es: "Mi progreso", zh: "我的进度" },
];

export function BarraNavegacionApp({ activo, masActivo, onMas, onPestana }) {
  return (
    <nav className="m3-nav" aria-label="Navegación · 导航">
      {DESTINOS_APP.map((d) => {
        const on = activo(d.to);
        return (
          <Link
            key={d.to}
            to={d.to}
            className={`m3-nav__destino ${on ? "on" : ""}`}
            aria-current={on ? "page" : undefined}
            onClick={onPestana(d.to)}
            onTouchStart={() => precargar(d.to)}
          >
            <span className="m3-nav__pildora">
              <IconoMaterial nombre={d.icono} relleno={on} tamano={24} />
            </span>
            <span className="m3-nav__etiqueta">
              {d.es}
              <small lang="zh">{d.zh}</small>
            </span>
          </Link>
        );
      })}
      <button type="button" className={`m3-nav__destino ${masActivo ? "on" : ""}`} aria-haspopup="dialog" onClick={onMas}>
        <span className="m3-nav__pildora">
          <IconoMaterial nombre="apps" tamano={24} />
        </span>
        <span className="m3-nav__etiqueta">
          Más
          <small lang="zh">更多</small>
        </span>
      </button>
    </nav>
  );
}

// ---------- Hoja «Más» ----------
export function HojaMasApp({ abierta, onCerrar, activo, onSalir }) {
  const navigate = useNavigate();
  const ir = (to) => (e) => {
    e.preventDefault();
    // primero se navega (la entrada nueva sustituye a la de la capa) y luego se cierra la hoja
    navigate(to);
    onCerrar();
  };
  return (
    <HojaInferior abierta={abierta} onCerrar={onCerrar} titulo="Más secciones" subtitulo="更多" className="m3-hoja--mas">
      <div className="m3-lista">
        {SECCIONES_MAS.map((s) => (
          <FilaLista
            key={s.to}
            href={`#${s.to}`}
            onClick={ir(s.to)}
            activa={activo(s.to)}
            icono={<IconoMaterial nombre={s.icono} relleno={activo(s.to)} />}
            titulo={s.es}
            subtitulo={<span lang="zh">{s.zh}</span>}
            final={<IconoMaterial nombre="chevron_right" />}
          />
        ))}
      </div>
      <div className="m3-divisor" role="separator" />
      <div className="m3-lista">
        <FilaLista href="#/ajustes" onClick={ir("/ajustes")} activa={activo("/ajustes")} icono={<IconoMaterial nombre="settings" relleno={activo("/ajustes")} />} titulo="Ajustes" subtitulo={<span lang="zh">设置</span>} final={<IconoMaterial nombre="chevron_right" />} />
        <FilaLista onClick={() => compartirEnlace({ url: window.location.href.split("#")[0] })} icono={<IconoMaterial nombre="share" />} titulo="Compartir la app" subtitulo={<span lang="zh">分享应用</span>} />
        <FilaLista onClick={onSalir} peligro icono={<IconoMaterial nombre="logout" />} titulo="Cerrar sesión" subtitulo={<span lang="zh">退出登录</span>} />
      </div>
    </HojaInferior>
  );
}

// ---------- Menú ⋮ de la barra superior ----------
export function MenuDesbordamiento() {
  const [abierto, setAbierto] = React.useState(false);
  const [idioma, setIdioma] = React.useState(false);
  const cerrar = React.useCallback(() => setAbierto(false), []);
  const cerrarIdioma = React.useCallback(() => setIdioma(false), []);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { ayuda } = useLanguage();
  const actual = IDIOMAS_AYUDA.find((l) => l.code === ayuda) || IDIOMAS_AYUDA[0];
  React.useEffect(() => (setAbierto(false), setIdioma(false)), [pathname]);
  return (
    <>
      <button type="button" className="light-menu" aria-label="Más opciones · 更多选项" aria-haspopup="dialog" aria-expanded={abierto} onClick={() => setAbierto(true)}>
        <IconoMaterial nombre="more_vert" />
      </button>
      <HojaInferior abierta={abierto} onCerrar={cerrar} etiqueta="Opciones · 选项" className="m3-hoja--menu">
        <div className="m3-lista">
          <FilaLista
            onClick={() => {
              cerrar();
              const h1 = document.querySelector("main h1, main h2")?.textContent?.replace(/\s+/g, " ").trim();
              compartirEnlace({ title: h1 ? `${h1} · Wukong Español` : undefined });
            }}
            icono={<IconoMaterial nombre="share" />}
            titulo="Compartir"
            subtitulo={<span lang="zh">分享</span>}
          />
          <FilaLista
            onClick={() => {
              cerrar();
              // la hoja del idioma se abre cuando «atrás» ya ha quitado la del menú del historial
              setTimeout(() => setIdioma(true), 240);
            }}
            icono={<IconoMaterial nombre="translate" />}
            titulo="Idioma de ayuda"
            subtitulo={
              <span translate="no">
                辅助语言 · {actual.bandera} {actual.nombre}
              </span>
            }
          />
          <FilaLista
            onClick={() => {
              navigate("/ajustes");
              cerrar();
            }}
            icono={<IconoMaterial nombre="settings" />}
            titulo="Ajustes"
            subtitulo={<span lang="zh">设置</span>}
          />
          <FilaLista onClick={() => (cerrar(), setTimeout(() => window.location.reload(), 60))} icono={<IconoMaterial nombre="refresh" />} titulo="Recargar" subtitulo={<span lang="zh">刷新</span>} />
        </div>
      </HojaInferior>
      <HojaIdioma abierta={idioma} onCerrar={cerrarIdioma} alElegir={() => mostrarSnackbar("Idioma de ayuda cambiado · 已更改辅助语言")} />
    </>
  );
}

// ---------- Elevación de la barra superior al desplazar ----------
export function useElevacionBarra() {
  React.useEffect(() => {
    const html = document.documentElement;
    let raf = 0;
    const leer = () => {
      raf = 0;
      const y = document.scrollingElement?.scrollTop || window.scrollY || 0;
      html.classList.toggle("barra-elevada", y > 4);
    };
    const alDesplazar = () => !raf && (raf = requestAnimationFrame(leer));
    window.addEventListener("scroll", alDesplazar, { passive: true });
    leer();
    return () => {
      window.removeEventListener("scroll", alDesplazar);
      cancelAnimationFrame(raf);
      html.classList.remove("barra-elevada");
    };
  }, []);
}

// ---------- Tirar para recargar ----------
const UMBRAL = 72;
const BLOQUEAN = "html.en-juego, html.lp-abierta, html.hoja-abierta, html.escribiendo";
export function TirarParaRecargar() {
  const ref = React.useRef(null);
  React.useEffect(() => {
    const html = document.documentElement;
    const indicador = ref.current;
    if (!indicador) return undefined;
    let inicio = null;
    let distancia = 0;
    let recargando = false;
    const arriba = (el) => {
      if ((document.scrollingElement?.scrollTop || 0) > 0) return false;
      // ningún contenedor desplazable entre el dedo y la página puede estar bajado
      for (let n = el; n && n !== document.body; n = n.parentElement) if (n.scrollTop > 0) return false;
      return true;
    };
    const pintar = (d, animar) => {
      const p = Math.min(1, d / UMBRAL);
      indicador.style.transition = animar ? "transform 200ms cubic-bezier(.2,.8,.2,1), opacity 200ms" : "none";
      indicador.style.transform = `translate3d(-50%, ${Math.min(d, 120) - 8}px, 0) rotate(${d * 3}deg)`;
      indicador.style.opacity = d > 4 ? String(Math.min(1, 0.3 + p)) : "0";
      indicador.style.setProperty("--progreso", String(p));
      indicador.classList.toggle("listo", p >= 1);
    };
    const alEmpezar = (e) => {
      if (recargando || e.touches.length !== 1 || !html.classList.contains("app-nativa") || html.matches(BLOQUEAN)) return;
      const t = e.target;
      if (!(t instanceof Element) || t.closest("[role='dialog'], [aria-modal='true'], input, textarea, select, canvas, .m3-nav, .bottom-nav, [data-sin-recarga]")) return;
      if (!arriba(t)) return;
      inicio = { x: e.touches[0].clientX, y: e.touches[0].clientY, activo: false };
    };
    const alMover = (e) => {
      if (!inicio) return;
      const dx = e.touches[0].clientX - inicio.x;
      const dy = e.touches[0].clientY - inicio.y;
      if (!inicio.activo) {
        if (Math.abs(dx) > Math.abs(dy) || dy < 0) {
          if (Math.abs(dx) > 10 || dy < -6) inicio = null;
          return;
        }
        if (dy < 10) return;
        if ((document.scrollingElement?.scrollTop || 0) > 0) {
          inicio = null;
          return;
        }
        inicio.activo = true;
      }
      // resistencia: el indicador baja algo más de la mitad de lo que baja el dedo
      distancia = Math.max(0, (dy - 10) * 0.6);
      pintar(distancia, false);
    };
    const alSoltar = () => {
      if (!inicio) return;
      const activo = inicio.activo;
      inicio = null;
      if (!activo) return;
      if (distancia >= UMBRAL) {
        recargando = true;
        indicador.classList.add("girando");
        pintar(UMBRAL, true);
        setTimeout(() => window.location.reload(), 420);
      } else pintar(0, true);
      distancia = 0;
    };
    window.addEventListener("touchstart", alEmpezar, { passive: true });
    window.addEventListener("touchmove", alMover, { passive: true });
    window.addEventListener("touchend", alSoltar, { passive: true });
    window.addEventListener("touchcancel", alSoltar, { passive: true });
    return () => {
      window.removeEventListener("touchstart", alEmpezar);
      window.removeEventListener("touchmove", alMover);
      window.removeEventListener("touchend", alSoltar);
      window.removeEventListener("touchcancel", alSoltar);
    };
  }, []);
  return (
    <div className="m3-recarga" ref={ref} aria-hidden="true">
      <svg viewBox="0 0 40 40" width="40" height="40">
        <circle className="m3-recarga__arco" cx="20" cy="20" r="9" pathLength="100" />
        <path className="m3-recarga__punta" d="M27.5 13.5l2.2 4.6-5-0.6z" />
      </svg>
    </div>
  );
}

// ---------- Botón flotante «Continuar» (Inicio y Unidades) ----------
// No calcula el progreso: refleja el botón principal que ya pinta la pantalla («Empezar» del camino,
// «Continuar / Siguiente» del mundo de unidades) y lo pulsa.
const OBJETIVO_FAB = { "/ruta": ".rp-empezar", "/dashboard": ".rp-empezar", "/modulos": ".u19-mundo__seguir" };
export function BotonContinuar() {
  const { pathname } = useLocation();
  const selector = OBJETIVO_FAB[pathname];
  const [hay, setHay] = React.useState(false);
  React.useEffect(() => {
    setHay(false);
    if (!selector) return undefined;
    const mirar = () => setHay(!!document.querySelector(selector));
    mirar();
    const obs = new MutationObserver(mirar);
    obs.observe(document.body, { childList: true, subtree: true });
    return () => obs.disconnect();
  }, [selector]);
  if (!selector || !hay) return null;
  const pulsar = () => {
    const destino = document.querySelector(selector);
    if (!destino) return;
    const r = destino.getBoundingClientRect();
    const visible = r.top > 72 && r.bottom < window.innerHeight - 96;
    if (!visible) destino.scrollIntoView({ block: "center", behavior: "smooth" });
    setTimeout(() => destino.click(), visible ? 0 : 380);
  };
  return (
    <button type="button" className="m3-fab" onClick={pulsar} aria-label="Continuar · 继续">
      <IconoMaterial nombre="play_arrow" tamano={24} />
      <span className="m3-fab__texto">
        Continuar <small lang="zh">继续</small>
      </span>
    </button>
  );
}
