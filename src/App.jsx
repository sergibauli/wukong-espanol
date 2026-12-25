import * as React from "react";
import { DecoracionNavidad } from "./components/navidad/Navidad.jsx";
import { Navigate, useLocation, useNavigate, Routes, Route } from "react-router";
import { CursorTrail } from "./components/fx/CursorTrail.jsx";
import { MascotProvider } from "./components/Mascot.jsx";
import { alPedirApiIA } from "./lib/apiIA.js";
import { useAppAuth, AuthProvider } from "./lib/auth.jsx";
import { LanguageProvider } from "./lib/i18n.jsx";
import { CampusProvider } from "./lib/campus.jsx";
import { iniciarSesionSync, primeraSincronizacion } from "./lib/syncProgreso.js";
import { LIGHT_ROUTES, LEGACY_LIGHT, STAGE_ROUTES, LightShell } from "./components/layout/LightShell.jsx";
import WelcomePage from "./pages/WelcomePage.jsx";
import { SECCIONES } from "./lib/precarga.js";
import { perezosa } from "./lib/perezosa.js";
import { Barrera } from "./components/layout/Barrera.jsx";
import { Espera } from "./components/layout/Espera.jsx";
import { AvisoActualizacion } from "./components/layout/AvisosApp.jsx";
import { RouterApp } from "./components/layout/RouterApp.jsx";
import { GestorScroll } from "./components/layout/GestorScroll.jsx";
import { unidadJuegoCargada, cargarUnidadJuego } from "./lib/unidadJuego.js";
const VentanaApiIA = perezosa(() => import("./components/ui/VentanaApiIA.jsx"));
const Login = perezosa(() => import("./pages/Login.jsx"));
const SignInPage = perezosa(() => import("./pages/SignInPage.jsx"));
const DashboardPage = perezosa(SECCIONES["/ruta"]);
const ExamenesNivelPage = perezosa(() => import("./pages/dele/ExamenesNivelPage.jsx"));
const ExamDetailPage = perezosa(() => import("./pages/dele/ExamDetailPage.jsx"));
const OficialPage = perezosa(SECCIONES["/oficial"]);
const MiDelePage = perezosa(SECCIONES["/mi-dele"]);
const DiagnosticoPage = perezosa(() => import("./pages/DiagnosticoPage.jsx"));
const ExaminadorOralPage = perezosa(() => import("./pages/ExaminadorOralPage.jsx"));
const AudicionAcentosPage = perezosa(() => import("./pages/AudicionAcentosPage.jsx"));
const OficialNivelPage = perezosa(() => import("./pages/dele/OficialNivelPage.jsx"));
const OficialExamPage = perezosa(() => import("./pages/dele/OficialExamPage.jsx"));
const UnidadesPage = perezosa(SECCIONES["/modulos"]);
const PronunciacionNuevaPage = perezosa(SECCIONES["/pronunciacion"]);
const JuegosHubPage = perezosa(SECCIONES["/juegos"]);
const RuletaPage = perezosa(() => import("./pages/juegos/RuletaPage.jsx"));
const AhorcadoPage = perezosa(() => import("./pages/juegos/AhorcadoPage.jsx"));
const MemoryPage = perezosa(() => import("./pages/juegos/MemoryPage.jsx"));
const SopaPage = perezosa(() => import("./pages/juegos/SopaPage.jsx"));
const TornillosPage = perezosa(() => import("./pages/juegos/TornillosPage.jsx"));
const ScramblePage = perezosa(() => import("./pages/juegos/ScramblePage.jsx"));
const ConsejosPage = perezosa(() => import("./pages/ConsejosPage.jsx"));
const GramaticaPage = perezosa(() => import("./pages/GramaticaPage.jsx"));
const DiccionariosPage = perezosa(SECCIONES["/diccionarios"]);
const TvPage = perezosa(SECCIONES["/tv"]);
const ExamenesPage = perezosa(() => import("./pages/dele/PracticaHubPage.jsx"));
const AyudasPage = perezosa(() => import("./pages/AyudasPage.jsx"));
const MemoriaPage = perezosa(SECCIONES["/memoria"]);
const GeneradorPage = perezosa(() => import("./pages/GeneradorPage.jsx"));
const TutorVozPage = perezosa(SECCIONES["/tutor-voz"]);
const VideosPage = perezosa(() => import("./pages/VideosPage.jsx"));
const EnjambrePage = perezosa(() => import("./pages/juegos/EnjambrePage.jsx"));
const ClasePage = perezosa(() => import("./pages/ClasePage.jsx"));
const PromoPage = perezosa(() => import("./pages/PromoPage.jsx"));
const KahootPage = perezosa(() => import("./pages/juegos/KahootPage.jsx"));
const PalacioPalabrasPage = perezosa(() => import("./pages/juegos/PalacioPalabrasPage.jsx"));
const UnoPage = perezosa(() => import("./pages/juegos/UnoPage.jsx"));
const DragonJadePage = perezosa(() => import("./pages/juegos/DragonJadePage.jsx"));
const MahjongPage = perezosa(() => import("./pages/juegos/MahjongPage.jsx"));
const BriscaPage = perezosa(() => import("./pages/juegos/BriscaPage.jsx"));
const ViajeMonoPage = perezosa(() => import("./pages/juegos/ViajeMonoPage.jsx"));
const PincelPage = perezosa(() => import("./pages/juegos/PincelPage.jsx"));
const PinballDragonPage = perezosa(() => import("./pages/juegos/PinballDragonPage.jsx"));
const TurboKartPage = perezosa(() => import("./pages/juegos/TurboKartPage.jsx"));
const MapaMentalPage = perezosa(() => import("./pages/juegos/MapaMentalPage.jsx"));
const TeatroDialogosPage = perezosa(() => import("./pages/juegos/TeatroDialogosPage.jsx"));
const ExamGeneratorPage = perezosa(() => import("./pages/ExamGeneratorPage.jsx"));
const RutaPage = perezosa(SECCIONES["/ruta"]);

const UnitPage = perezosa(() => import("./pages/UnitPage.jsx"));
const AjustesPage = perezosa(() => import("./pages/AjustesPage.jsx"));
// Paneles flotantes: se cargan aparte, cuando hacen falta, para que la primera pantalla pese menos
const FavoritesPanel = perezosa(() => import("./components/FavoritesPanel.jsx").then((m) => ({ default: m.FavoritesPanel })));
const Pizarra = perezosa(() => import("./components/Pizarra.jsx").then((m) => ({ default: m.Pizarra })));
const TutorChat = perezosa(() => import("./components/TutorChat.jsx").then((m) => ({ default: m.TutorChat })));
const PUERTA = /^\/(login|sign-in)?$/; // portada y acceso
// Quita el cargador de index.html cuando la primera pantalla real ya está pintada (si aún se comprueba la sesión, sigue puesto)
function QuitaCargadorInicial() {
  const { isLoading } = useAppAuth();
  const { pathname } = useLocation();
  const falta = isLoading && !PUERTA.test(pathname);
  React.useEffect(() => {
    const t = document.getElementById("initial-loader");
    if (!t || falta) return;
    requestAnimationFrame(() => {
      t.classList.add("hidden");
      setTimeout(() => t.remove(), 320);
    });
  }, [falta]);
  return null;
}
// Juegos que leen la unidad completa (teoría, diálogos, ejercicios) con contenidoJuego(): antes de pintarlos
// con ?m=N se descarga solo esa unidad (antes bajaban las 90 unidades al abrir el juego).
const JUEGOS_UNIDAD_COMPLETA = /^\/juegos\/(brisca|dragon-jade|fichas-palacio|mapa-mental|palacio-palabras|pincel-magico|teatro|viaje-mono)\/?$/;
function ConUnidadJuego({ children }) {
  const { pathname, search } = useLocation();
  const numero = JUEGOS_UNIDAD_COMPLETA.test(pathname) ? Number(new URLSearchParams(search).get("m")) || null : null;
  const lista = !numero || unidadJuegoCargada(numero);
  const [, refrescar] = React.useState(0);
  React.useEffect(() => {
    if (lista) return undefined;
    let vigente = true;
    cargarUnidadJuego(numero).then(() => vigente && refrescar((v) => v + 1));
    return () => {
      vigente = false;
    };
  }, [numero, lista]);
  return lista ? children : <Espera />;
}
// El antiguo juego de tablero de letras ahora es «Palacio de las palabras» (conserva ?m=N)
function RedirigePalacio() {
  const { search } = useLocation();
  return <Navigate to={`/juegos/palacio-palabras${search}`} replace />;
}
// Mientras se comprueba la sesión. Si el servicio de cuentas no llega (redes de China), a los 12 s se dice y se ofrece
// salida en vez de «Cargando» para siempre; si llega más tarde, la pantalla se abre sola.
function EsperaSesion() {
  const [tarda, setTarda] = React.useState(false);
  React.useEffect(() => {
    const reloj = setTimeout(() => setTarda(true), 12000);
    return () => clearTimeout(reloj);
  }, []);
  if (!tarda) return <Espera />;
  return (
    <div className="wk-barrera" role="alert">
      <img src="./theme/espera-mono.webp" alt="" width="104" height="104" />
      <h1>No hemos podido comprobar tu sesión</h1>
      <p lang="zh-CN">无法验证登录状态，请检查网络</p>
      <p>
        Tu progreso está guardado. <span lang="zh-CN">你的学习进度已保存。</span>
      </p>
      <div className="wk-barrera__botones">
        <button type="button" onClick={() => location.reload()}>
          Reintentar · <span lang="zh-CN">重试</span>
        </button>
        <a href="#/">
          Ir a la portada · <span lang="zh-CN">返回首页</span>
        </a>
      </div>
    </div>
  );
}
function RequireAuth({ children }) {
  const { isAuthenticated, isLoading } = useAppAuth();
  if (isLoading) return <EsperaSesion />;
  if (isAuthenticated) {
    return <>{children}</>;
  }
  return <Navigate to="/" replace />;
}
// Marco de las rutas de juego. El selector de temática (SelectorTemaJuego) ya arranca solo con ?m=N&clase=K.
function PageTransition({ children }) {
  return (
    <MascotProvider>
      <div className="game-route-shell">
        {children}
      </div>
    </MascotProvider>
  );
}
// Deslizar a izquierda/derecha recorre las secciones en el mismo orden que la barra inferior móvil
const SWIPE_SECTIONS = ["/ruta", "/modulos", "/oficial", "/juegos", "/tv"];
const SWIPE_ALIAS = { "/dashboard": "/ruta" };
function SwipeNavigation() {
  const i = useLocation();
  const t = useNavigate();
  const cRef = React.useRef(null);
  const [u, setU] = React.useState(null);
  React.useEffect(() => {
    const d = SWIPE_SECTIONS.indexOf(SWIPE_ALIAS[i.pathname] || i.pathname);
    if (d < 0) {
      return;
    }
    const m = (v) => {
      if (v.touches.length !== 1) {
        return;
      }
      const v_target = v.target;
      if (
        v_target instanceof Element &&
        v_target.closest("input,textarea,select,button,a,canvas,[data-no-section-swipe]")
      ) {
        return;
      }
      // Dentro de una fila que se desliza en horizontal (pestañas, carruseles) el gesto es de la fila
      for (let el = v_target instanceof Element ? v_target : null; el && el !== document.body; el = el.parentElement) {
        if (el.scrollWidth > el.clientWidth + 4 && /(auto|scroll)/.test(getComputedStyle(el).overflowX)) return;
      }
      const E = v.touches[0];
      cRef.current = {
        x: E.clientX,
        y: E.clientY,
        target: v_target,
      };
    };
    const g = (v) => {
      const cRef_current = cRef.current;
      cRef.current = null;
      if (!cRef_current || v.changedTouches.length !== 1) {
        return;
      }
      const E = v.changedTouches[0];
      const j = E.clientX - cRef_current.x;
      const _ = E.clientY - cRef_current.y;
      if (Math.abs(j) < 78 || Math.abs(_) > Math.abs(j) * 0.58) {
        return;
      }
      const A = j < 0 ? d + 1 : d - 1;
      if (A < 0 || A >= SWIPE_SECTIONS.length) {
        return;
      }
      const w = j < 0 ? "next" : "previous";
      setU(w);
      window.setTimeout(() => {
        t(SWIPE_SECTIONS[A]);
        setU(null);
      }, 120);
    };
    window.addEventListener("touchstart", m, {
      passive: true,
    });
    window.addEventListener("touchend", g, {
      passive: true,
    });
    return () => {
      window.removeEventListener("touchstart", m);
      window.removeEventListener("touchend", g);
    };
  }, [i.pathname, t]);
  if (u) {
    return (
      <div className={`mobile-swipe-cue is-${u}`} aria-hidden="true">
        <span>{u === "next" ? "→" : "←"}</span>
      </div>
    );
  }
  return null;
}
// Ventana «API IA» (la clave de DeepSeek del alumno): se descarga la primera vez que se pide
function ApiIA() {
  const [peticion, setPeticion] = React.useState(null); // { n, motivo, abierta }
  React.useEffect(() => alPedirApiIA((motivo) => setPeticion((p) => ({ n: (p?.n || 0) + (p?.abierta ? 0 : 1), motivo, abierta: true }))), []);
  const cerrar = React.useCallback(() => setPeticion((p) => p && { ...p, abierta: false }), []);
  return (
    peticion && (
      <React.Suspense fallback={null}>
        <VentanaApiIA key={peticion.n} abierta={peticion.abierta} motivo={peticion.motivo} onCerrar={cerrar} />
      </React.Suspense>
    )
  );
}
function AppRoutes() {
  const { isAuthenticated } = useAppAuth();
  const pathname = useLocation().pathname;
  React.useEffect(() => {
    const s = () => document.documentElement.classList.toggle("app-is-hidden", document.hidden);
    s();
    document.addEventListener("visibilitychange", s);
    return () => {
      document.removeEventListener("visibilitychange", s);
      document.documentElement.classList.remove("app-is-hidden");
    };
  }, []);
  const legacyLight = isAuthenticated && LEGACY_LIGHT(pathname);
  const stage = isAuthenticated && STAGE_ROUTES(pathname);
  const light = LIGHT_ROUTES(pathname) || legacyLight || stage;
  const conMarco = isAuthenticated && light;
  const u = pathname === "/login" || pathname === "/" || pathname === "/sign-in" || pathname === "/clase" || pathname.startsWith("/juegos") || light;
  return (
    <>
      <GestorScroll />
      <CursorTrail />
      <SwipeNavigation />
      <AvisoActualizacion />
      <React.Suspense fallback={<Espera />}>
      <QuitaCargadorInicial />
      {(() => {
        const routes = (
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/sign-in" element={<SignInPage />} />
          <Route path="/profesores" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/examenes/generador"
            element={
              <RequireAuth>
                <ExamGeneratorPage />
              </RequireAuth>
            }
          />
          <Route
            path="/ruta"
            element={
              <RequireAuth>
                <RutaPage />
              </RequireAuth>
            }
          />
          <Route path="/campus" element={<Navigate to="/dashboard" replace />} />
          <Route
            path="/dashboard"
            element={
              <RequireAuth>
                <DashboardPage />
              </RequireAuth>
            }
          />
          <Route
            path="/examenes-nivel/:level"
            element={
              <RequireAuth>
                <ExamenesNivelPage />
              </RequireAuth>
            }
          />
          <Route
            path="/examenes/:level/:examId"
            element={
              <RequireAuth>
                <ExamDetailPage />
              </RequireAuth>
            }
          />
          <Route
            path="/mi-dele"
            element={
              <RequireAuth>
                <MiDelePage />
              </RequireAuth>
            }
          />
          <Route
            path="/audicion"
            element={
              <RequireAuth>
                <AudicionAcentosPage />
              </RequireAuth>
            }
          />
          <Route
            path="/examinador-oral"
            element={
              <RequireAuth>
                <ExaminadorOralPage />
              </RequireAuth>
            }
          />
          <Route
            path="/diagnostico"
            element={
              <RequireAuth>
                <DiagnosticoPage />
              </RequireAuth>
            }
          />
          <Route
            path="/oficial"
            element={
              <RequireAuth>
                <OficialPage />
              </RequireAuth>
            }
          />
          <Route
            path="/oficial/:level"
            element={
              <RequireAuth>
                <OficialNivelPage />
              </RequireAuth>
            }
          />
          <Route
            path="/oficial/:level/:examId"
            element={
              <RequireAuth>
                <OficialExamPage />
              </RequireAuth>
            }
          />
          <Route
            path="/modulos"
            element={
              <RequireAuth>
                <UnidadesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/modulos/:moduloId"
            element={
              <RequireAuth>
                <UnitPage />
              </RequireAuth>
            }
          />
          <Route
            path="/pronunciacion"
            element={
              <RequireAuth>
                <PronunciacionNuevaPage />
              </RequireAuth>
            }
          />
          <Route
            path="/pronunciacion/templo"
            element={<Navigate to="/pronunciacion" replace />}
          />
          <Route
            path="/juegos"
            element={
              <RequireAuth>
                <JuegosHubPage />
              </RequireAuth>
            }
          />
          <Route
            path="/juegos/ruleta"
            element={
              <RequireAuth>
                <PageTransition>
                  <RuletaPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route
            path="/juegos/ahorcado"
            element={
              <RequireAuth>
                <PageTransition>
                  <AhorcadoPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route
            path="/juegos/memory"
            element={
              <RequireAuth>
                <PageTransition>
                  <MemoryPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route path="/juegos/crucigrama" element={<Navigate to="/juegos" replace />} />
          <Route
            path="/juegos/sopa"
            element={
              <RequireAuth>
                <PageTransition>
                  <SopaPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route path="/juegos/tornillos" element={<RequireAuth><PageTransition><TornillosPage /></PageTransition></RequireAuth>} />
          <Route path="/juegos/dragon-jade" element={<RequireAuth><DragonJadePage /></RequireAuth>} />
          <Route path="/juegos/escape-palacio" element={<Navigate to="/juegos/turbo-kart" replace />} />
          <Route path="/juegos/fichas-palacio" element={<RequireAuth><MahjongPage /></RequireAuth>} />
          <Route path="/juegos/brisca" element={<RequireAuth><BriscaPage /></RequireAuth>} />
          <Route path="/juegos/viaje-mono" element={<RequireAuth><ViajeMonoPage /></RequireAuth>} />
          <Route path="/juegos/pincel-magico" element={<RequireAuth><PincelPage /></RequireAuth>} />
          <Route path="/juegos/pinball-dragon" element={<RequireAuth><PinballDragonPage /></RequireAuth>} />
          <Route path="/juegos/turbo-kart" element={<RequireAuth><TurboKartPage /></RequireAuth>} />
          <Route
            path="/juegos/scramble"
            element={
              <RequireAuth>
                <PageTransition>
                  <ScramblePage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route
            path="/consejos"
            element={
              <RequireAuth>
                <ConsejosPage />
              </RequireAuth>
            }
          />
          <Route
            path="/gramatica"
            element={
              <RequireAuth>
                <GramaticaPage />
              </RequireAuth>
            }
          />
          <Route
            path="/tv"
            element={
              <RequireAuth>
                <TvPage />
              </RequireAuth>
            }
          />
          <Route
            path="/diccionarios"
            element={
              <RequireAuth>
                <DiccionariosPage />
              </RequireAuth>
            }
          />
          <Route
            path="/examenes"
            element={
              <RequireAuth>
                <ExamenesPage />
              </RequireAuth>
            }
          />
          <Route
            path="/ayudas"
            element={
              <RequireAuth>
                <AyudasPage />
              </RequireAuth>
            }
          />
          <Route path="/karaoke" element={<Navigate to="/ruta" replace />} />
          <Route
            path="/memoria"
            element={
              <RequireAuth>
                <MemoriaPage />
              </RequireAuth>
            }
          />
          <Route
            path="/generador"
            element={
              <RequireAuth>
                <GeneradorPage />
              </RequireAuth>
            }
          />
          <Route
            path="/tutor-voz"
            element={
              <RequireAuth>
                <TutorVozPage />
              </RequireAuth>
            }
          />
          <Route
            path="/videos"
            element={
              <RequireAuth>
                <VideosPage />
              </RequireAuth>
            }
          />
          <Route
            path="/enjambre"
            element={
              <RequireAuth>
                <EnjambrePage />
              </RequireAuth>
            }
          />
          <Route path="/juegos/mapa-mental" element={<RequireAuth><MapaMentalPage /></RequireAuth>} />
          <Route path="/juegos/teatro" element={<RequireAuth><TeatroDialogosPage /></RequireAuth>} />
          <Route path="/clases" element={<Navigate to="/dashboard" replace />} />
          <Route path="/clase" element={<ClasePage />} />
          <Route path="/promo" element={<PromoPage />} />
          <Route
            path="/juegos/kahoot"
            element={
              <RequireAuth>
                <PageTransition>
                  <KahootPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route path="/juegos/flashcards" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/typing-race" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-snake" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/vocab-blast" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-quiz" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/fill-blanks" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-pairs" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-tower" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/spell-it" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-maze" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-dash" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-puzzle" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-drop" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-rush" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-pop" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-orbit" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-fusion" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-grid" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-storm" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-stack" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-cipher" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-trivia" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-pinball" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-tetris" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-pacman" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-shooter" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-match-3d" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-racer" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-defender" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-slinger" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-ninja" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-quest" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-archer" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/word-candy" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/palacio-palabras" element={<RequireAuth><PalacioPalabrasPage /></RequireAuth>} />
          <Route path="/juegos/apalabrados" element={<RedirigePalacio />} />
          <Route path="/juegos/word-chain" element={<Navigate to="/juegos" replace />} />
          <Route path="/juegos/tic-tac-toe" element={<Navigate to="/juegos" replace />} />
          <Route
            path="/juegos/uno"
            element={
              <RequireAuth>
                <PageTransition>
                  <UnoPage />
                </PageTransition>
              </RequireAuth>
            }
          />
          <Route
            path="/ajustes"
            element={
              <RequireAuth>
                <AjustesPage />
              </RequireAuth>
            }
          />
          <Route path="/" element={<WelcomePage />} />
          {/* Enlace roto o antiguo: en vez de una pantalla vacía con el tema viejo, a «Aprender» (o a la portada sin sesión) */}
          <Route path="*" element={<Navigate to="/ruta" replace />} />
        </Routes>
        );
        if (!conMarco) return <Barrera clave={pathname}>{routes}</Barrera>;
        // El marco se monta una sola vez y sigue en pantalla mientras llega la sección: solo cambia el contenido.
        // Las páginas que se envuelven en <LightShell> se pintan tal cual dentro de él (LightShell lo detecta).
        return (
          <LightShell legacy={legacyLight} stage={stage}>
            <React.Suspense fallback={<Espera />}>
              <Barrera clave={pathname}>{stage ? <ConUnidadJuego>{routes}</ConUnidadJuego> : routes}</Barrera>
            </React.Suspense>
          </LightShell>
        );
      })()}
      </React.Suspense>
      <React.Suspense fallback={null}>
        <Barrera muda clave={pathname}>
          {!u && <Pizarra />}
          {!u && <FavoritesPanel />}
        </Barrera>
      </React.Suspense>
      {isAuthenticated && <ApiIA />}
      {isAuthenticated && !pathname.startsWith("/juegos") && pathname !== "/tutor-voz" && !PUERTA.test(pathname) && (
                  <React.Suspense fallback={null}>
            <Barrera muda clave={pathname}>
              <TutorChat />
            </Barrera>
          </React.Suspense>
      )}
    </>
  );
}
// Progreso con la cuenta: al entrar (o cambiar de alumno) descarga y fusiona; si llegan datos o cambia
// el alumno, vuelve a montar las páginas para que lean el progreso ya fusionado (solo pasa al entrar).
function SincronizadorProgreso({ children }) {
  const { user, isAdminLogin, getToken, isLoading } = useAppAuth();
  const [version, setVersion] = React.useState(0);
  const tokenRef = React.useRef(getToken);
  tokenRef.current = getToken;
  const userId = user?.id || null;
  React.useEffect(() => {
    if (isLoading) return undefined;
    const esClerk = Boolean(userId && !isAdminLogin);
    const cambio = iniciarSesionSync({ userId, esClerk, getToken: tokenRef.current ? () => tokenRef.current() : null });
    if (cambio) setVersion((v) => v + 1);
    let vigente = true;
    primeraSincronizacion().then((llegaron) => {
      if (vigente && llegaron) setVersion((v) => v + 1);
    });
    return () => {
      vigente = false;
    };
  }, [userId, isAdminLogin, isLoading]);
  // En la portada y el acceso no se vuelve a montar: cortaría la celebración y enseñaría otra vez el formulario
  const enPuerta = PUERTA.test(useLocation().pathname);
  const montada = React.useRef(version);
  if (!enPuerta) montada.current = version;
  return <React.Fragment key={montada.current}>{children}</React.Fragment>;
}
function App() {
  return (
    <RouterApp>
      <AuthProvider>
        <LanguageProvider>
          <CampusProvider>
            <SincronizadorProgreso>
              <AppRoutes />
              <DecoracionNavidad />
            </SincronizadorProgreso>
          </CampusProvider>
        </LanguageProvider>
      </AuthProvider>
    </RouterApp>
  );
}
// Última red, por fuera de todo (main.jsx)
const ErrorBoundary = Barrera;
export { ErrorBoundary, App };
