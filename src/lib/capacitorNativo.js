// Capa nativa de la app Android (Capacitor 7). El APK abre la web publicada y el puente de Capacitor
// inyecta window.Capacitor con los plugins instalados en el proyecto nativo (android/): App, Haptics,
// Keyboard, SplashScreen y StatusBar. Aquí no se importa nada de @capacitor/* (no engorda la web):
// todo va por window.Capacitor.Plugins y cada llamada está protegida, porque un APK antiguo puede no
// tener alguno de los plugins.
//
// Qué hace (solo dentro de la app; en la web no hace nada):
// - html.app-nativa para los estilos de app (también en la web instalada o en un teléfono; ?nativa=1 / ?nativa=0 lo fuerzan,
//   y se recuerda en este dispositivo).
// - Botón «atrás» de Android: cierra la capa abierta o vuelve atrás; en la pantalla de inicio,
//   «Pulsa otra vez para salir» y la segunda pulsación en 2 s cierra la app.
// - Vibración con el motor háptico del móvil (vibrarNativo), teclado (html.escribiendo y --teclado),
//   pantalla de bienvenida hasta que se pinta la primera pantalla y barra de estado (oculta en los juegos).

const COLOR_BARRA = "#6f0918";
// Pantallas de inicio: «/» (portada; con sesión redirige a /ruta) y la ruta de estudio
const RUTAS_INICIO = new Set(["", "/", "/inicio", "/ruta", "/dashboard"]);
const ESPERA_SALIR = 2000;

const capacitor = () => (typeof window === "undefined" ? undefined : window.Capacitor);
const plugin = (nombre) => {
  try {
    return capacitor()?.Plugins?.[nombre];
  } catch {
    return undefined;
  }
};

export function esNativa() {
  try {
    return !!capacitor()?.isNativePlatform?.();
  } catch {
    return false;
  }
}

// Llama a un método de un plugin sin que nada pueda romper la web (ni excepciones ni promesas rechazadas)
function llamar(nombre, metodo, ...args) {
  try {
    const p = plugin(nombre);
    if (!p || typeof p[metodo] !== "function") return undefined;
    const r = p[metodo](...args);
    if (r && typeof r.catch === "function") r.catch(() => {});
    return r;
  } catch {
    return undefined;
  }
}

// --- Vibración háptica ---------------------------------------------------------------------------
// tipo: "toque" (impacto suave), "ok" (acierto) o "error". Devuelve true si la ha hecho el motor nativo.
export function vibrarNativo(tipo = "toque") {
  if (!esNativa() || !plugin("Haptics")) return false;
  if (tipo === "ok") llamar("Haptics", "notification", { type: "SUCCESS" });
  else if (tipo === "error") llamar("Haptics", "notification", { type: "ERROR" });
  else llamar("Haptics", "impact", { style: "LIGHT" });
  return true;
}

// --- Modo app (html.app-nativa) ------------------------------------------------------------------
function pideModoNativa() {
  try {
    // ?nativa=1 puede ir en la búsqueda o tras el hash (#/ruta?nativa=1)
    const consulta = `${location.search}&${location.hash.split("?")[1] || ""}`;
    const valor = new URLSearchParams(consulta.replace(/^\?/, "")).get("nativa");
    if (valor === "1") localStorage.setItem("forzar_nativa", "1");
    if (valor === "0") localStorage.setItem("forzar_nativa", "0");
    const forzado = localStorage.getItem("forzar_nativa");
    if (forzado === "1") return true;
    if (forzado === "0") return false; // ?nativa=0 vuelve a la web clásica en este dispositivo
  } catch {}
  return webComoApp();
}

// La web también se muestra como la app del teléfono: instalada (PWA) o en el navegador, si la pantalla es de teléfono.
// Tabletas (lado corto ≥ 768 px) y ordenadores, instalada o no, usan el marco de escritorio (v30-marco.css).
function webComoApp() {
  try {
    const instalada = matchMedia("(display-mode: standalone)").matches || matchMedia("(display-mode: fullscreen)").matches || navigator.standalone === true;
    const pantallaPequena = Math.min(screen.width, screen.height) < 768;
    return pantallaPequena && (instalada || matchMedia("(pointer: coarse)").matches);
  } catch {
    return false;
  }
}

// --- Aviso «Pulsa otra vez para salir» -----------------------------------------------------------
function ponerEstilosToast() {
  if (document.getElementById("estilos-toast-salir")) return;
  const estilo = document.createElement("style");
  estilo.id = "estilos-toast-salir";
  estilo.textContent = `
    .toast-salir {
      position: fixed; left: 50%; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); z-index: 2147483000;
      transform: translate(-50%, 12px); opacity: 0; pointer-events: none;
      max-width: calc(100vw - 48px); padding: 10px 18px; border-radius: 22px;
      background: rgba(32, 20, 22, .92); color: #fff; box-shadow: 0 4px 14px rgba(0, 0, 0, .3);
      font: 500 14px/1.35 system-ui, -apple-system, Roboto, "PingFang SC", "Noto Sans SC", sans-serif;
      text-align: center; white-space: nowrap; transition: opacity .18s ease, transform .18s ease;
    }
    .toast-salir.visible { opacity: 1; transform: translate(-50%, 0); }
    html.en-juego .toast-salir { bottom: calc(24px + env(safe-area-inset-bottom, 0px)); }
  `;
  document.head.appendChild(estilo);
}

let toastTemporizador;
function mostrarToastSalir() {
  ponerEstilosToast();
  let toast = document.querySelector(".toast-salir");
  if (!toast) {
    toast = document.createElement("div");
    toast.className = "toast-salir";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    toast.setAttribute("translate", "no");
    toast.textContent = "Pulsa otra vez para salir · 再按一次退出";
    document.body.appendChild(toast);
  }
  // Fuerza el estilo inicial antes de animar la entrada
  void toast.offsetWidth;
  toast.classList.add("visible");
  clearTimeout(toastTemporizador);
  toastTemporizador = setTimeout(() => {
    toast.classList.remove("visible");
    setTimeout(() => !toast.classList.contains("visible") && toast.remove(), 250);
  }, ESPERA_SALIR);
}

// --- Botón «atrás» de Android --------------------------------------------------------------------
const rutaActual = () => {
  const ruta = (location.hash || "").replace(/^#/, "").split("?")[0];
  return ruta.length > 1 ? ruta.replace(/\/+$/, "") : ruta;
};

let ultimaPulsacionAtras = 0;
// Exportada para las pruebas. `puedeVolver` es el canGoBack que manda el plugin App.
export function manejarAtras({ canGoBack } = {}) {
  // 1) Hay una capa abierta (lección, hoja «Más»…): useCapaAtras puso una entrada en el historial
  if (window.history.state?.capa) {
    window.history.back();
    return "atras";
  }
  // 2) Fuera de la pantalla de inicio: atrás; si no hay historial (se entró directamente), al inicio
  if (!RUTAS_INICIO.has(rutaActual())) {
    if (canGoBack === false || window.history.length <= 1) {
      location.hash = "#/";
      return "inicio";
    }
    window.history.back();
    return "atras";
  }
  // 3) En el inicio: primera pulsación avisa; la segunda en 2 s cierra la app
  const ahora = Date.now();
  if (ahora - ultimaPulsacionAtras < ESPERA_SALIR) {
    ultimaPulsacionAtras = 0;
    llamar("App", "exitApp");
    return "salir";
  }
  ultimaPulsacionAtras = ahora;
  mostrarToastSalir();
  vibrarNativo("toque");
  return "aviso";
}

// --- Pantalla de bienvenida ----------------------------------------------------------------------
// Se oculta cuando la primera pantalla real está pintada (App quita #initial-loader), con un respaldo de 4 s.
function ocultarBienvenidaAlPintar() {
  let hecho = false;
  const ocultar = () => {
    if (hecho) return;
    hecho = true;
    observador?.disconnect();
    requestAnimationFrame(() => requestAnimationFrame(() => llamar("SplashScreen", "hide", { fadeOutDuration: 250 })));
  };
  const listo = () => {
    const cargador = document.getElementById("initial-loader");
    return !cargador || cargador.classList.contains("hidden");
  };
  let observador;
  if (document.getElementById("initial-loader") && typeof MutationObserver !== "undefined") {
    observador = new MutationObserver(() => listo() && ocultar());
    observador.observe(document.body || document.documentElement, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  } else {
    // Sin cargador: basta con que React haya montado algo en #root
    const raiz = document.getElementById("root");
    if (raiz && typeof MutationObserver !== "undefined") {
      observador = new MutationObserver(() => raiz.childElementCount > 0 && ocultar());
      observador.observe(raiz, { childList: true });
    }
  }
  setTimeout(ocultar, 4000);
}

// --- Barra de estado -----------------------------------------------------------------------------
function configurarBarraEstado() {
  if (!plugin("StatusBar")) return;
  const aplicar = (enJuego) => {
    if (enJuego) {
      llamar("StatusBar", "hide", { animation: "FADE" });
    } else {
      llamar("StatusBar", "show", { animation: "FADE" });
      llamar("StatusBar", "setOverlaysWebView", { overlay: false });
      llamar("StatusBar", "setBackgroundColor", { color: COLOR_BARRA });
      llamar("StatusBar", "setStyle", { style: "DARK" }); // DARK = iconos claros sobre fondo oscuro
    }
  };
  const raiz = document.documentElement;
  let enJuego = raiz.classList.contains("en-juego");
  aplicar(enJuego);
  if (typeof MutationObserver === "undefined") return;
  // LightShell pone html.en-juego en las partidas a pantalla completa
  new MutationObserver(() => {
    const ahora = raiz.classList.contains("en-juego");
    if (ahora === enJuego) return;
    enJuego = ahora;
    aplicar(enJuego);
  }).observe(raiz, { attributes: true, attributeFilter: ["class"] });
}

// --- Teclado -------------------------------------------------------------------------------------
function configurarTeclado() {
  if (!plugin("Keyboard")) return;
  const raiz = document.documentElement;
  const mostrar = (info) => {
    raiz.classList.add("escribiendo");
    raiz.style.setProperty("--teclado", `${Math.max(0, Number(info?.keyboardHeight) || 0)}px`);
  };
  const ocultar = () => {
    raiz.classList.remove("escribiendo");
    raiz.style.setProperty("--teclado", "0px");
  };
  raiz.style.setProperty("--teclado", "0px");
  llamar("Keyboard", "addListener", "keyboardWillShow", mostrar);
  llamar("Keyboard", "addListener", "keyboardWillHide", ocultar);
  // keyboardDidHide por si el sistema no manda el «will» (algunos teclados de Android)
  llamar("Keyboard", "addListener", "keyboardDidHide", ocultar);
}

let iniciada = false;
export function iniciarCapacitor() {
  if (iniciada || typeof window === "undefined" || typeof document === "undefined") return;
  iniciada = true;
  const nativa = esNativa();
  if (nativa || pideModoNativa()) document.documentElement.classList.add("app-nativa");
  if (!nativa) return;
  document.documentElement.classList.add("app-android");

  try {
    ocultarBienvenidaAlPintar();
  } catch {}
  try {
    configurarBarraEstado();
  } catch {}
  try {
    configurarTeclado();
  } catch {}
  // Al registrar el oyente, Capacitor deja de hacer su «atrás» por defecto: lo decide manejarAtras
  llamar("App", "addListener", "backButton", (evento) => {
    try {
      manejarAtras(evento);
    } catch {
      try {
        window.history.back();
      } catch {}
    }
  });
}
