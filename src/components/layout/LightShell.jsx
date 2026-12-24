import * as React from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { createPortal } from "react-dom";
import { NavIcon } from "../ui/NavIcon.jsx";
import { SelectorIdioma } from "../ui/SelectorIdioma.jsx";
import { EstadoGuardado } from "../ui/EstadoGuardado.jsx";
import { useAppAuth } from "../../lib/auth.jsx";
import { useGame } from "../../lib/gamification.js";
import { getStreak } from "../../lib/streak.js";
import { attachLightAdapter } from "./lightAdapter.js";
import "../../styles/v16-shell.css";
import "../../styles/v18-laca.css";
import { FondoV18, AdornosBarra, Emblema } from "./DecoV18.jsx";
import { precargar, precargarSecciones } from "../../lib/precarga.js";
import "../../styles/v21-app.css";
import "../../styles/v21-wukong.css";
import { BarraNavegacionApp, HojaMasApp, MenuDesbordamiento, TirarParaRecargar, BotonContinuar, SECCIONES_MAS, useElevacionBarra } from "../app/CapaApp.jsx";
import { mostrarSnackbar, SnackbarApp } from "../app/Snackbar.jsx";
import { iniciarOndaTactil } from "../app/ondaTactil.js";
import { useMarcoApp, useEstrecha, usePlegado, useSoloCarril, alternarPlegado, Ranura } from "./marco.js";
import { TITULO_RAIZ } from "./destinos.js";
import { MarcoLateral } from "./MarcoLateral.jsx";
import { MarcoBarra } from "./MarcoBarra.jsx";
import { SelloMarca } from "./Marcador.jsx";
import { BotonApiIA } from "../ui/EstadoIA.jsx";
import { DefsMarco, IconoMarco } from "./IconosMarco.jsx";
import { Guirnalda } from "../navidad/Guirnalda.jsx";
import "../../styles/v30-marco.css";
import "../../styles/v34-marco-app.css";
import "../../styles/v37-api-ia.css";
import { conReintento } from "../../lib/perezosa.js";

// Buscador rápido: se descarga al abrirlo (o en reposo al acercar el ratón), con el índice de unidades
const cargarPaleta = () => import("./PaletaComandos.jsx");
// Sin red, el buscador avisa y se cierra: no puede llevarse por delante la pantalla en la que está el alumno
function SinBuscador({ onCerrar }) {
  React.useEffect(() => {
    mostrarSnackbar("El buscador no ha cargado: revisa la conexión · 搜索加载失败，请检查网络");
    onCerrar();
  }, [onCerrar]);
  return null;
}
const PaletaComandos = React.lazy(() => conReintento(cargarPaleta).catch(() => ({ default: SinBuscador })));
// Partidas y modelos de examen: sin barra y con el menú en carril, para que toda la pantalla sea del ejercicio
const CONCENTRADO = /^\/(juegos\/[^/]+|oficial\/[^/]+\/[^/]+|examenes\/[^/]+\/[^/]+)/;

// ---- Barra de app nativa (html.app-nativa / app instalada): secciones raíz con la marca, el resto con «←» y título ----
const RAICES = new Set(["/ruta", "/dashboard", "/modulos", "/oficial", "/juegos", "/tv", "/diccionarios", "/pronunciacion", "/memoria", "/tutor-voz"]);
const esRaiz = (p) => RAICES.has(p.replace(/\/+$/, "") || "/");
// Pantalla a la que lleva «←» cuando no hay historial (se entró por un enlace directo o al abrir la app)
function rutaPadre(p) {
  if (/^\/modulos\/./.test(p)) return "/modulos";
  if (/^\/juegos\/./.test(p)) return "/juegos";
  if (/^\/(oficial|examenes|examenes-nivel|mi-dele|diagnostico|examinador-oral)(\/|$)/.test(p)) return "/oficial";
  if (/^\/pronunciacion\/./.test(p)) return "/pronunciacion";
  return "/ruta";
}
const TITULOS = [
  [/^\/modulos\/modulo-(\d+)/, (m) => [`Unidad ${m[1]}`, `第${m[1]}单元`]],
  [/^\/oficial\/(a1|a2|b1|b2)\/?$/i, (m) => [`DELE ${m[1].toUpperCase()}`, "考试"]],
  [/^\/mi-dele/, () => ["Mi progreso", "我的进度"]],
  [/^\/diagnostico/, () => ["Prueba de nivel", "水平测试"]],
  [/^\/examinador-oral/, () => ["Examinador oral", "口语考官"]],
  [/^\/audicion/, () => ["Audición", "听力"]],
  [/^\/examenes\/generador/, () => ["Generador de exámenes", "出题"]],
  [/^\/(examenes|examenes-nivel|oficial)/, () => ["Exámenes", "考试"]],
  [/^\/gramatica/, () => ["Gramática", "语法"]],
  [/^\/videos/, () => ["Vídeos", "视频"]],
  [/^\/consejos/, () => ["Consejos", "建议"]],
  [/^\/ayudas/, () => ["Escritura", "写作"]],
  [/^\/generador/, () => ["Examen a medida", "定制试卷"]],
  [/^\/pronunciacion\//, () => ["Pronunciación", "发音"]],
  [/^\/enjambre/, () => ["Enjambre", "词群"]],
  [/^\/ajustes/, () => ["Ajustes", "设置"]],
];
function tituloDeRuta(p) {
  for (const [re, fn] of TITULOS) {
    const m = p.match(re);
    if (m) return fn(m);
  }
  return null;
}
// Sin título conocido (p. ej. cada juego): el primer encabezado de la pantalla, sin la parte en chino
function useTituloPantalla(pathname, mainRef) {
  const fijo = tituloDeRuta(pathname);
  const [leido, setLeido] = React.useState(null);
  React.useEffect(() => {
    setLeido(null);
    if (fijo || esRaiz(pathname)) return undefined;
    const main = mainRef.current;
    if (!main) return undefined;
    const leer = () => {
      const h = main.querySelector("h1, h2");
      const texto = h?.textContent?.replace(/\s+/g, " ").trim();
      if (texto) {
        setLeido(texto.slice(0, 60));
        return true;
      }
      return false;
    };
    if (leer()) return undefined;
    const obs = new MutationObserver(() => leer() && obs.disconnect());
    obs.observe(main, { childList: true, subtree: true });
    const fin = setTimeout(() => obs.disconnect(), 4000);
    return () => {
      obs.disconnect();
      clearTimeout(fin);
    };
  }, [pathname, fijo, mainRef]);
  if (fijo) return fijo;
  if (leido) return [leido, ""];
  return /^\/juegos\//.test(pathname) ? ["Juego", "游戏"] : ["Wukong Español", "悟空西语"];
}

// Navegación de la experiencia de aprendizaje (tema claro, estilo app)
const MAIN = [
  { to: "/ruta", icon: "ruta", es: "Aprender", zh: "学习" },
  { to: "/modulos", icon: "unidades", es: "Unidades", zh: "单元" },
  // «Práctica» = exámenes por nivel; con doble clic (o doble toque) abre «Mi progreso» (/mi-dele, oculto en el menú)
  { to: "/oficial", icon: "dele", es: "Práctica", zh: "练习" },
  { to: "/juegos", icon: "juegos", es: "Juegos", zh: "游戏" },
  { to: "/tv", icon: "tv", es: "TV", zh: "电视" },
  { to: "/diccionarios", icon: "diccionario", es: "Diccionario", zh: "词典" },
  { to: "/pronunciacion", icon: "pronunciacion", es: "Pronunciación", zh: "发音" },
  { to: "/memoria", icon: "repaso", es: "Repaso", zh: "记忆" },
  { to: "/tutor-voz", icon: "tutor", es: "Tutor", zh: "导师" },
];
// Fuera del componente: el marco se vuelve a montar al cambiar de ruta y el primer clic no debe perderse
let ultimoClicPractica = 0;
let temporizadorPestana = 0;

// Ficha de «hoy» en el menú lateral: racha y anillo del objetivo diario de XP
function FichaHoy() {
  const juego = useGame();
  const racha = getStreak();
  const radio = 19;
  const circunferencia = 2 * Math.PI * radio;
  const cumplido = juego.goalPct >= 100;
  return (
    <Link to="/mi-dele" className={`in-hoy ${cumplido ? "is-cumplido" : ""}`}>
      <span className="in-hoy__anillo" aria-hidden="true">
        <svg viewBox="0 0 48 48" width="48" height="48">
          <circle cx="24" cy="24" r={radio} className="in-hoy__fondo" />
          <circle cx="24" cy="24" r={radio} className="in-hoy__valor" strokeDasharray={circunferencia} strokeDashoffset={circunferencia * (1 - juego.goalPct / 100)} />
        </svg>
        <b translate="no">{cumplido ? "✓" : `${juego.goalPct}%`}</b>
      </span>
      <span className="in-hoy__texto">
        <b>
          Meta de hoy <span lang="zh">今日目标</span>
        </b>
        <small>
          {juego.dailyXp}/{juego.goal} XP
        </small>
        <small className="in-hoy__racha">
          🔥 {racha} {racha === 1 ? "día" : "días"} · 连续{racha}天
        </small>
      </span>
    </Link>
  );
}

// Cielo según la hora de China (UTC+8): noche, amanecer/atardecer o día de pergamino
function skyNow() {
  try {
    const forced = localStorage.getItem("ai-espanol:cielo");
    if (forced) return forced;
  } catch {}
  const h = (new Date().getUTCHours() + 8) % 24;
  return h >= 20 || h < 5 ? "noche" : (h >= 5 && h < 8) || (h >= 17 && h < 20) ? "amanecer" : "dia";
}

// Cerrar sesión obliga a volver a entrar con Clerk (lento desde China): nunca con un toque accidental
const confirmarSalida = () => {
  try {
    return window.confirm("¿Cerrar sesión? · 确定要退出登录吗？");
  } catch {
    return true;
  }
};

// El marco lo monta App una sola vez; un <LightShell> dentro de otro (las páginas que ya lo llevaban) solo pinta su contenido
const DentroDelMarco = React.createContext(false);
export function LightShell(props) {
  return React.useContext(DentroDelMarco) ? <>{props.children}</> : <Marco {...props} />;
}

function Marco({ children, legacy = false, stage = false }) {
  React.useEffect(() => {
    const set = () => document.documentElement.setAttribute("data-cielo", skyNow());
    set();
    const iv = setInterval(set, 5 * 60 * 1000);
    return () => clearInterval(iv);
  }, []);
  const { pathname } = useLocation();
  const { logout } = useAppAuth();
  React.useEffect(precargarSecciones, []);
  const mainRef = React.useRef(null);
  const [masAppAbierto, setMasAppAbierto] = React.useState(false);
  const cerrarMasApp = React.useCallback(() => setMasAppAbierto(false), []);
  React.useEffect(() => setMasAppAbierto(false), [pathname]);
  React.useEffect(iniciarOndaTactil, []);
  useElevacionBarra();
  const adapt = legacy || ADAPT_ROUTES(pathname);
  // .con-juego en .light-page = «contiene main.game-bg» (sustituye a .light-page:not(:has(main.game-bg)) del CSS)
  const juego = pathname.startsWith("/juegos/");
  // Modo partida: en móvil la barra inferior se retira mientras se juega (no en la elección de unidad, .jeu)
  React.useEffect(() => {
    document.documentElement.classList.toggle("en-juego", juego);
    return () => document.documentElement.classList.remove("en-juego");
  }, [juego]);
  React.useEffect(() => (adapt ? attachLightAdapter(mainRef.current) : undefined), [adapt, pathname]);
  // Doble clic / doble toque en «Práctica» → «Mi progreso»
  const navigate = useNavigate();
  const alClicar = (to) => (e) => {
    // Cambiar de pestaña: fundido, no deslizamiento (app-nativa.css)
    if (e.currentTarget.closest?.(".bottom-nav, .m3-nav")) {
      const raizHtml = document.documentElement;
      raizHtml.dataset.nav = "pestana";
      clearTimeout(temporizadorPestana);
      temporizadorPestana = setTimeout(() => raizHtml.dataset.nav === "pestana" && delete raizHtml.dataset.nav, 600);
    }
    if (to !== "/oficial") return;
    const ahora = Date.now();
    if (ahora - ultimoClicPractica < 450) {
      e.preventDefault();
      ultimoClicPractica = 0;
      navigate("/mi-dele");
    } else ultimoClicPractica = ahora;
  };
  // Barra de app: «←» vuelve atrás en el historial; si se entró directamente, a la sección madre
  const raiz = esRaiz(pathname);
  const [tituloEs, tituloZh] = useTituloPantalla(pathname, mainRef);
  const volver = () => {
    // React Router guarda la posición en el historial (idx): 0 = primera pantalla de la app (sin «atrás» propio)
    if ((window.history.state?.idx ?? 0) > 0) navigate(-1);
    else {
      document.documentElement.dataset.nav = "atras";
      setTimeout(() => delete document.documentElement.dataset.nav, 600);
      navigate(rutaPadre(pathname), { replace: true });
    }
  };
  const salir = () => confirmarSalida() && logout();
  const active = (to) =>
    pathname === to ||
    (to !== "/ruta" && pathname.startsWith(to)) ||
    (to === "/ruta" && pathname === "/dashboard") ||
    (to === "/oficial" && /^\/(examenes|mi-dele)/.test(pathname));
  // ---- Marco de aplicación (PC, Mac y tableta, ≥ 768 px): styles/v30-marco.css ----
  const marcoApp = useMarcoApp();
  const plegado = usePlegado();
  const soloCarril = useSoloCarril();
  const estrecha = useEstrecha();
  const concentrado = CONCENTRADO.test(pathname);
  React.useLayoutEffect(() => {
    const clases = document.documentElement.classList;
    clases.toggle("marco-app", marcoApp);
    clases.toggle("marco-plegado", marcoApp && (plegado || concentrado || soloCarril));
    clases.toggle("marco-concentrado", marcoApp && concentrado);
    return () => clases.remove("marco-app", "marco-plegado", "marco-concentrado");
  }, [marcoApp, plegado, concentrado, soloCarril]);
  // Las herramientas de examen que se abren desde «Exámenes» dejan esa sección marcada
  const activoMarco = (to) => active(to) || (to === "/oficial" && /^\/(diagnostico|examinador-oral|audicion)/.test(pathname));
  const [paleta, setPaleta] = React.useState(false);
  const cerrarPaleta = React.useCallback(() => setPaleta(false), []);
  React.useEffect(() => {
    if (!marcoApp) return undefined;
    const teclas = (e) => {
      if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey) return;
      const tecla = e.key.toLowerCase();
      if (tecla !== "k" && tecla !== "b") return;
      const clases = document.documentElement.classList;
      // Con una lección o un aviso a pantalla completa abiertos no se cambia de pantalla
      if (clases.contains("hay-lp-root") || clases.contains("hay-pp-overlay")) return;
      e.preventDefault();
      if (tecla === "k") setPaleta((v) => !v);
      else if (!concentrado && !soloCarril) alternarPlegado();
    };
    document.addEventListener("keydown", teclas);
    return () => document.removeEventListener("keydown", teclas);
  }, [marcoApp, concentrado, soloCarril]);
  return (
    <div className={`light-page v18 ${legacy || adapt ? "light-legacy" : ""} ${stage ? "has-stage" : ""} ${juego ? "con-juego" : ""} ${raiz ? "es-raiz" : "es-subpagina"}`}>
      <span className="v18-fondo-base" aria-hidden="true" />
      <FondoV18 />
      <DefsMarco />
      {!marcoApp && (
      <div className="light-top">
        {!raiz && (
          <button type="button" className="light-atras" onClick={volver} aria-label="Atrás · 返回">
            <IconoMarco nombre="atras" tamano={24} />
          </button>
        )}
        {raiz ? (
          <Link to="/ruta" className="mk34-marca" aria-label="Wukong Español · Inicio 首页">
            <SelloMarca />
            <span className="mk34-marca__nombre" translate="no">
              <b>Wukong</b>
              <small>
                <span>Español</span> <i lang="zh-Hans">悟空西语</i>
              </small>
            </span>
          </Link>
        ) : (
          <p className="light-titulo" aria-live="polite">
            <b>{tituloEs}</b>
            {tituloZh && <small lang="zh">{tituloZh}</small>}
          </p>
        )}
        {raiz && <BotonApiIA />}
        <Ranura nombre="mono" />
        <MenuDesbordamiento />
        <Guirnalda />
      </div>
      )}
      <div className="light-shell">
        {marcoApp && <MarcoLateral activo={activoMarco} onClicar={alClicar} onSalir={salir} concentrado={concentrado} />}
        {marcoApp && !concentrado && <MarcoBarra titulo={TITULO_RAIZ[pathname] || [tituloEs, tituloZh]} raiz={raiz} onVolver={volver} plegado={plegado} onBuscar={() => setPaleta(true)} />}
        {!marcoApp && !estrecha && (
        <nav className="side-nav" aria-label="Navegación principal">
          <AdornosBarra />
          <Link to="/ruta" className="side-brand v18-marca" aria-label="Wukong Español · Inicio 首页">
            <Emblema tamano={132} />
            <span className="v21-nombre" translate="no">
              <b>Wukong</b>
              <span className="v21-nombre__cinta">
                Español <i lang="zh-Hans">悟空西语</i>
              </span>
            </span>
          </Link>
          {MAIN.map((m, indice) => (
            <Link key={m.to} to={m.to} style={{ "--i": indice }} className={`side-link ${active(m.to) ? "on" : ""}`} onClick={alClicar(m.to)} title={m.to === "/oficial" ? "Doble clic: Mi progreso · 双击：我的进度" : undefined} aria-current={active(m.to) ? "page" : undefined} onPointerEnter={() => precargar(m.to)} onFocus={() => precargar(m.to)}>
              <NavIcon name={m.icon} size={38} />
              <span>
                {m.es}
                <small>{m.zh}</small>
              </span>
            </Link>
          ))}
          <FichaHoy />
          <EstadoGuardado />
          <SelectorIdioma arriba />
          <a href="#/" className="side-exit" onClick={(e) => (e.preventDefault(), confirmarSalida() && logout())}>
            Salir · 退出
          </a>
        </nav>
        )}
        <main key={pathname} ref={mainRef} className={`app-pantalla ${juego ? "game-bg" : ""}`} style={{ minWidth: 0 }}>
          <DentroDelMarco.Provider value={true}>{stage ? <div className="app-stage">{children}</div> : children}</DentroDelMarco.Provider>
        </main>
      </div>
      {paleta && (
        <React.Suspense fallback={null}>
          <PaletaComandos onCerrar={cerrarPaleta} />
        </React.Suspense>
      )}
      {createPortal(
        marcoApp ? (
          <SnackbarApp />
        ) : (
        <>
          <BarraNavegacionApp activo={active} masAbierto={masAppAbierto} masActivo={SECCIONES_MAS.some((m) => m.to !== "/mi-dele" && active(m.to)) || active("/ajustes")} onMas={() => setMasAppAbierto(true)} onPestana={alClicar} />
          <HojaMasApp abierta={masAppAbierto} onCerrar={cerrarMasApp} activo={active} onSalir={salir} onBuscar={() => setPaleta(true)} />
          <TirarParaRecargar />
          <BotonContinuar />
          <SnackbarApp />
        </>
        ),
        document.body,
      )}
    </div>
  );
}

export const LIGHT_ROUTES = (p) => ["/ruta", "/dashboard", "/mi-dele", "/diagnostico", "/examinador-oral", "/audicion", "/modulos", "/juegos", "/examenes/generador", "/oficial", "/tutor-voz", "/enjambre", "/diccionarios", "/pronunciacion", "/examenes", "/tv", "/ajustes"].includes(p) || /^\/modulos\/[^/]+/.test(p) || NIVEL_DELE(p);

// Páginas antiguas que se muestran dentro del marco claro con la capa de traducción de colores
export const LEGACY_LIGHT = (p) => /^\/(gramatica|memoria|videos|consejos|ayudas|generador|examenes|examenes-nivel|oficial)(\/|$)/.test(p) && p !== "/oficial" && p !== "/examenes" && p !== "/examenes/generador" && !NIVEL_DELE(p);
// Páginas de cada nivel DELE (/oficial/A1…): diseño propio a pantalla completa dentro del marco
export const NIVEL_DELE = (p) => /^\/oficial\/(a1|a2|b1|b2)\/?$/i.test(p);

// Páginas inmersivas (DELE oficial, pronunciación, karaoke, juegos): marco de app con su contenido en una "pantalla"
export const STAGE_ROUTES = (p) => /^\/pronunciacion\/templo/.test(p) || /^\/juegos\/.+/.test(p);
export const ADAPT_ROUTES = (p) => /^\/(pronunciacion\/templo|juegos\/.+)/.test(p);
