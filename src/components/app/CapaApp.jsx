// Piezas de app en el teléfono, que monta el marco LightShell: barra de navegación, hoja «Más», menú ⋮ de la barra
// superior (estilos: styles/v34-marco-app.css), tirar para recargar y botón flotante «Continuar» (app-nativa.css, solo html.app-nativa).
import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import * as nativo from "../../lib/capacitorNativo.js";
import { precargar } from "../../lib/precarga.js";
import { IconoMaterial } from "./IconoMaterial.jsx";
import { HojaInferior, FilaLista, esModoApp } from "./HojaInferior.jsx";
import { mostrarSnackbar } from "./Snackbar.jsx";
import { HojaIdioma } from "./HojaIdioma.jsx";
import { IDIOMAS_AYUDA, useLanguage } from "../../lib/i18n.jsx";
import { useGame } from "../../lib/gamification.js";
import { getStreak } from "../../lib/streak.js";
import { IconoMarco } from "../layout/IconosMarco.jsx";
import { NubeKinton } from "../layout/NubeKinton.jsx";
import { AnilloMeta, Ficha } from "../layout/Marcador.jsx";
import { TarjetaInstalar } from "../layout/AvisosApp.jsx";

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

// ---------- Barra de navegación (80 px + zona del gesto; carril en horizontal) ----------
// Un solo componente para la app (.m3-nav) y para el navegador estrecho (.bottom-nav.in-barra): las pantallas a toda
// vista (lecciones, partidas, exámenes) la ocultan por esas clases. El dibujo es el mismo: .mk34-nav.
export const DESTINOS_APP = [
  { to: "/ruta", icono: "ruta", es: "Inicio", zh: "首页" },
  { to: "/modulos", icono: "unidades", es: "Unidades", zh: "单元" },
  { to: "/oficial", icono: "dele", es: "DELE", zh: "考试" },
  { to: "/juegos", icono: "juegos", es: "Juegos", zh: "游戏" },
];
// Lo que no cabe en la barra va en la hoja «Más»
export const SECCIONES_MAS = [
  { to: "/tv", icono: "tv", es: "TV", zh: "电视" },
  { to: "/diccionarios", icono: "diccionario", es: "Diccionario", zh: "词典" },
  { to: "/pronunciacion", icono: "pronunciacion", es: "Pronunciación", zh: "发音" },
  { to: "/memoria", icono: "repaso", es: "Repaso", zh: "复习" },
  { to: "/tutor-voz", icono: "tutor", es: "Tutor", zh: "导师" },
  { to: "/mi-dele", icono: "progreso", es: "Mi progreso", zh: "我的进度" },
];

const CARRIL = "(min-width: 768px), (max-height: 500px) and (orientation: landscape)";
function useCarril() {
  const mq = React.useMemo(() => window.matchMedia?.(CARRIL), []);
  return React.useSyncExternalStore(
    (f) => (mq?.addEventListener?.("change", f), () => mq?.removeEventListener?.("change", f)),
    () => esModoApp() && !!mq?.matches,
    () => false,
  );
}

export function BarraNavegacionApp({ activo, masActivo, masAbierto, onMas, onPestana }) {
  const carril = useCarril();
  // La hoja «Más» abierta manda: la nube vuela hasta ella y vuelve al cerrarla
  const clave = masAbierto ? "mas" : DESTINOS_APP.find((d) => activo(d.to))?.to || (masActivo ? "mas" : "");
  const contenido = (icono, es, zh) => (
    <>
      <span className="mk34-nav__pie" data-mk34-pie>
        <IconoMarco nombre={icono} tamano={28} />
      </span>
      <span className="mk34-nav__etiqueta">
        {es}
        <small lang="zh">{zh}</small>
      </span>
    </>
  );
  return (
    <nav className={`mk34-nav ${esModoApp() ? "m3-nav" : "bottom-nav in-barra"}`} aria-label="Navegación · 导航">
      <span className="mk34-ruyi" aria-hidden="true" />
      <NubeKinton clave={clave} vertical={carril} />
      {DESTINOS_APP.map((d) => (
        <Link
          key={d.to}
          to={d.to}
          className={`mk34-nav__destino ${clave === d.to ? "on" : ""}`}
          data-mk34-activo={clave === d.to ? 1 : undefined}
          aria-current={activo(d.to) ? "page" : undefined}
          onClick={onPestana(d.to)}
          onTouchStart={() => precargar(d.to)}
          onPointerEnter={() => precargar(d.to)}
        >
          {contenido(d.icono, d.es, d.zh)}
        </Link>
      ))}
      <button type="button" className={`mk34-nav__destino ${clave === "mas" ? "on" : ""}`} data-mk34-activo={clave === "mas" ? 1 : undefined} aria-haspopup="dialog" aria-expanded={masAbierto} onClick={onMas}>
        {contenido("mas", "Más", "更多")}
      </button>
    </nav>
  );
}

// ---------- Hoja «Más»: el armario de laca del Rey Mono ----------
export function HojaMasApp({ abierta, onCerrar, activo, onSalir, onBuscar }) {
  const navigate = useNavigate();
  const juego = useGame();
  const racha = getStreak();
  const [idioma, setIdioma] = React.useState(false);
  const cerrarIdioma = React.useCallback(() => setIdioma(false), []);
  const { ayuda } = useLanguage();
  const lengua = IDIOMAS_AYUDA.find((l) => l.code === ayuda) || IDIOMAS_AYUDA[0];
  const ir = (to) => (e) => {
    e.preventDefault();
    // primero se navega (la entrada nueva sustituye a la de la capa) y luego se cierra la hoja
    navigate(to);
    onCerrar();
  };
  // Otra capa se abre cuando «atrás» ya ha quitado la de esta hoja del historial
  const luego = (f) => () => {
    onCerrar();
    setTimeout(f, 240);
  };
  const falta = Math.max(0, juego.goal - juego.dailyXp);
  return (
    <>
      <HojaInferior abierta={abierta} onCerrar={onCerrar} etiqueta="Más secciones · 更多" className="mk34-mas">
        <a href="#/mi-dele" onClick={ir("/mi-dele")} className="mk34-mas__hoy" draggable={false} aria-label={`Meta de hoy: ${juego.dailyXp} de ${juego.goal} XP. Racha ${racha}, nivel ${juego.level}, ${juego.hearts} vidas · 今日目标`}>
          <AnilloMeta tamano={68} />
          <span className="mk34-mas__meta">
            <b>
              Meta de hoy <span lang="zh">今日目标</span>
            </b>
            <span>
              {falta ? (
                <>
                  <span translate="no">
                    {juego.dailyXp}/{juego.goal} XP
                  </span>
                  <span lang="zh">还差 {falta} XP</span>
                </>
              ) : (
                <>
                  Cumplida <span lang="zh">已完成</span>
                </>
              )}
            </span>
          </span>
          <span className="mk34-mas__fichas">
            <Ficha clase="racha" icono="racha" valor={racha} tamano={22}>
              <small>
                {racha === 1 ? "día" : "días"} <i lang="zh">连续</i>
              </small>
            </Ficha>
            <Ficha clase="xp" icono="xp" valor={juego.xp} tamano={22}>
              <small>
                XP <i lang="zh">经验</i>
              </small>
            </Ficha>
            <Ficha clase="vidas" icono="vidas" valor={juego.hearts} tamano={22}>
              <small>
                vidas <i lang="zh">生命</i>
              </small>
            </Ficha>
          </span>
        </a>
        <button type="button" className="wkm-buscar mk34-mas__buscar" onClick={luego(onBuscar)} aria-haspopup="dialog">
          <span className="wkm-buscar__lupa">
            <IconoMarco nombre="buscar" tamano={18} />
          </span>
          <span className="wkm-buscar__texto">
            Unidad, juego o nivel <span lang="zh">搜索</span>
          </span>
        </button>
        <div className="mk34-mas__cajones">
          {SECCIONES_MAS.map((s) => (
            <a key={s.to} href={`#${s.to}`} className={`mk34-cajon ${activo(s.to) ? "on" : ""}`} aria-current={activo(s.to) ? "page" : undefined} onClick={ir(s.to)} onTouchStart={() => precargar(s.to)}>
              <IconoMarco nombre={s.icono} tamano={52} />
              <span className="mk34-cajon__rotulo">
                {s.es}
                <small lang="zh">{s.zh}</small>
              </span>
            </a>
          ))}
        </div>
        <TarjetaInstalar />
        <div className="mk34-mas__orden">
          <a href="#/ajustes" onClick={ir("/ajustes")} className={activo("/ajustes") ? "on" : ""}>
            <IconoMarco nombre="ajustes" />
            <span>
              Ajustes <small lang="zh">设置</small>
            </span>
          </a>
          <button type="button" onClick={luego(() => setIdioma(true))} aria-label={`Idioma de ayuda: ${lengua.nombre} · 辅助语言`}>
            <IconoMarco nombre="idioma" />
            <span>
              Idioma <small translate="no">{lengua.nombre}</small>
            </span>
          </button>
          <button type="button" onClick={() => compartirEnlace({ url: window.location.href.split("#")[0] })} aria-label="Compartir la app · 分享应用">
            <IconoMarco nombre="compartir" />
            <span>
              Compartir <small lang="zh">分享</small>
            </span>
          </button>
          <button type="button" onClick={onSalir} aria-label="Cerrar sesión · 退出登录">
            <IconoMarco nombre="salir" />
            <span>
              Salir <small lang="zh">退出</small>
            </span>
          </button>
        </div>
      </HojaInferior>
      <HojaIdioma abierta={idioma} onCerrar={cerrarIdioma} alElegir={() => mostrarSnackbar("Idioma de ayuda cambiado · 已更改辅助语言")} />
    </>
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
