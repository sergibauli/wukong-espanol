// Capa nativa de la app Android (Capacitor 7). El APK lleva dentro el build de la app (npm run build:app,
// dist-app/) y el puente de Capacitor inyecta window.Capacitor con los plugins instalados en el proyecto
// nativo (android/): App, Haptics, Keyboard, SplashScreen, StatusBar, Share, LocalNotifications,
// Preferences y Network. Aquí no se importa nada de @capacitor/* (no engorda la web): todo va por
// window.Capacitor.Plugins y cada llamada está protegida (un APK antiguo puede no tener algún plugin).
//
// API para las pantallas (p. ej. Ajustes): compartir, programarRecordatorio, leerAjuste, guardarAjuste,
// useRed. En la web cada una tiene su alternativa (navigator.share, localStorage, navigator.onLine).
//
// Qué hace (solo dentro de la app; en la web no hace nada):
// - html.app-nativa para los estilos de app (también con ?nativa=1, ?app=1 o localStorage.forzar_nativa = "1",
//   para probarlo en el navegador del ordenador; ?nativa=0 o ?app=0 lo quita).
// - Botón «atrás» de Android: cierra la capa abierta o vuelve atrás; en la pantalla de inicio,
//   «Pulsa otra vez para salir» y la segunda pulsación en 2 s cierra la app.
// - Vibración con el motor háptico del móvil (vibrarNativo), teclado (html.escribiendo y --teclado),
//   pantalla de bienvenida hasta que se pinta la primera pantalla y barra de estado (oculta en los juegos).

import { useSyncExternalStore } from "react";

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
    // ?nativa=1 (o ?app=1) puede ir en la búsqueda o tras el hash (#/ruta?nativa=1)
    const consulta = new URLSearchParams(`${location.search.replace(/^\?/, "")}&${location.hash.split("?")[1] || ""}`);
    const valor = consulta.get("nativa") ?? consulta.get("app");
    if (valor === "1") localStorage.setItem("forzar_nativa", "1");
    if (valor === "0") localStorage.removeItem("forzar_nativa");
    return localStorage.getItem("forzar_nativa") === "1";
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
  const modoApp = nativa || pideModoNativa();
  if (modoApp) document.documentElement.classList.add("app-nativa");
  // Aviso «Sin conexión» abajo, sobre la barra de pestañas (en la app y en el modo app del navegador)
  if (modoApp) {
    try {
      iniciarAvisoRed();
    } catch {}
  }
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

// --- Compartir ------------------------------------------------------------------------------------
// compartir({ title, text, url }) → "nativo" | "web" | "copiado" | "cancelado" | "error"
// App: hoja de compartir de Android (WeChat, QQ…). Web: navigator.share y, si no hay, copia al portapapeles.
export async function compartir({ title = "Wukong Español", text = "", url = "" } = {}) {
  const share = esNativa() ? plugin("Share") : undefined;
  if (share?.share) {
    try {
      await share.share({ title, text, url: url || undefined, dialogTitle: title });
      return "nativo";
    } catch (error) {
      return /cancel/i.test(String(error?.message || error)) ? "cancelado" : "error";
    }
  }
  try {
    if (typeof navigator !== "undefined" && navigator.share) {
      await navigator.share({ title, text, url: url || undefined });
      return "web";
    }
  } catch (error) {
    if (error?.name === "AbortError") return "cancelado";
  }
  try {
    await navigator.clipboard.writeText([text, url].filter(Boolean).join(" "));
    return "copiado";
  } catch {
    return "error";
  }
}

// --- Ajustes (Preferences en la app, localStorage en la web) --------------------------------------
// Los valores se guardan como JSON. En la app van a las SharedPreferences de Android (no se borran al
// limpiar los datos de la WebView); se copian también a localStorage para poder leerlos sin esperar.
const PREFIJO_AJUSTE = "wk_ajuste_";
const leerLocal = (clave) => {
  try {
    const crudo = localStorage.getItem(PREFIJO_AJUSTE + clave);
    return crudo == null ? undefined : JSON.parse(crudo);
  } catch {
    return undefined;
  }
};
const guardarLocal = (clave, valor) => {
  try {
    if (valor === undefined || valor === null) localStorage.removeItem(PREFIJO_AJUSTE + clave);
    else localStorage.setItem(PREFIJO_AJUSTE + clave, JSON.stringify(valor));
  } catch {}
};

export async function leerAjuste(clave, porDefecto = null) {
  const prefs = esNativa() ? plugin("Preferences") : undefined;
  if (prefs?.get) {
    try {
      const { value } = (await prefs.get({ key: PREFIJO_AJUSTE + clave })) || {};
      if (value != null) return JSON.parse(value);
    } catch {}
  }
  const local = leerLocal(clave);
  return local === undefined ? porDefecto : local;
}

export async function guardarAjuste(clave, valor) {
  guardarLocal(clave, valor);
  const prefs = esNativa() ? plugin("Preferences") : undefined;
  if (!prefs) return;
  try {
    if (valor === undefined || valor === null) await prefs.remove({ key: PREFIJO_AJUSTE + clave });
    else await prefs.set({ key: PREFIJO_AJUSTE + clave, value: JSON.stringify(valor) });
  } catch {}
}

// --- Recordatorio diario de estudio ---------------------------------------------------------------
// programarRecordatorio("20:30") lo programa cada día a esa hora; programarRecordatorio(null) lo quita.
// Devuelve { ok, hora, motivo? }: motivo "permiso" (el alumno no dejó notificar), "web" (sin app: solo se
// guarda la hora), "hora" (formato no válido) o "error". La hora queda en el ajuste «recordatorio».
const ID_RECORDATORIO = 7301;
const CANAL_RECORDATORIO = "estudio";
export const TEXTO_RECORDATORIO = "¡Hora de estudiar español! · 该学西班牙语了！";

export async function programarRecordatorio(hora) {
  const valida = hora == null || hora === "" ? null : /^([01]?\d|2[0-3]):([0-5]\d)$/.exec(String(hora));
  if (hora != null && hora !== "" && !valida) return { ok: false, hora: null, motivo: "hora" };
  const texto = valida ? `${valida[1].padStart(2, "0")}:${valida[2]}` : null;
  const notis = esNativa() ? plugin("LocalNotifications") : undefined;
  if (!notis) {
    await guardarAjuste("recordatorio", texto);
    return { ok: false, hora: texto, motivo: "web" };
  }
  try {
    await notis.cancel({ notifications: [{ id: ID_RECORDATORIO }] }).catch(() => {});
    if (!texto) {
      await guardarAjuste("recordatorio", null);
      return { ok: true, hora: null };
    }
    // Android 13+: POST_NOTIFICATIONS se pide en tiempo de ejecución
    let permiso = (await notis.checkPermissions().catch(() => null))?.display;
    if (permiso !== "granted") permiso = (await notis.requestPermissions().catch(() => null))?.display;
    if (permiso !== "granted") {
      await guardarAjuste("recordatorio", null);
      return { ok: false, hora: null, motivo: "permiso" };
    }
    await notis
      .createChannel?.({ id: CANAL_RECORDATORIO, name: "Recordatorio de estudio · 学习提醒", importance: 4, visibility: 1, vibration: true })
      ?.catch?.(() => {});
    await notis.schedule({
      notifications: [
        {
          id: ID_RECORDATORIO,
          title: "Wukong Español",
          body: TEXTO_RECORDATORIO,
          channelId: CANAL_RECORDATORIO,
          smallIcon: "ic_stat_wukong",
          iconColor: "#8f0c21",
          schedule: { on: { hour: Number(valida[1]), minute: Number(valida[2]) }, allowWhileIdle: true },
        },
      ],
    });
    await guardarAjuste("recordatorio", texto);
    return { ok: true, hora: texto };
  } catch {
    return { ok: false, hora: null, motivo: "error" };
  }
}

// --- Estado de la red -----------------------------------------------------------------------------
// useRed() → { conectado }. App: plugin Network; web: navigator.onLine y los eventos online/offline.
let red = { conectado: typeof navigator === "undefined" ? true : navigator.onLine !== false };
const oyentesRed = new Set();
let redVigilada = false;
function ponerRed(conectado) {
  if (red.conectado === !!conectado) return;
  red = { conectado: !!conectado };
  oyentesRed.forEach((oyente) => oyente());
}
function vigilarRed() {
  if (redVigilada || typeof window === "undefined") return;
  redVigilada = true;
  const net = esNativa() ? plugin("Network") : undefined;
  if (net?.getStatus) {
    net.getStatus().then((estado) => ponerRed(estado?.connected !== false)).catch(() => {});
    llamar("Network", "addListener", "networkStatusChange", (estado) => ponerRed(estado?.connected !== false));
  } else {
    window.addEventListener("online", () => ponerRed(true));
    window.addEventListener("offline", () => ponerRed(false));
  }
}
const suscribirRed = (oyente) => {
  vigilarRed();
  oyentesRed.add(oyente);
  return () => oyentesRed.delete(oyente);
};
export const estadoRed = () => red;
export function useRed() {
  return useSyncExternalStore(suscribirRed, estadoRed, estadoRed);
}

// Aviso tipo «snackbar» de Android cuando se pierde la conexión (se va solo al volver)
function ponerEstilosRed() {
  if (document.getElementById("estilos-snack-red")) return;
  const estilo = document.createElement("style");
  estilo.id = "estilos-snack-red";
  estilo.textContent = `
    .snack-red {
      position: fixed; left: 12px; right: 12px; z-index: 2147482000;
      bottom: var(--snack-red-abajo, calc(16px + env(safe-area-inset-bottom, 0px)));
      display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 10px 16px;
      max-width: 560px; margin: 0 auto; border-radius: 8px;
      background: #323232; color: #fff; box-shadow: 0 3px 10px rgba(0, 0, 0, .35);
      font: 500 14px/1.35 system-ui, -apple-system, Roboto, "PingFang SC", "Noto Sans SC", sans-serif;
      transform: translateY(16px); opacity: 0; pointer-events: none;
      transition: opacity .2s ease, transform .2s cubic-bezier(.2, .8, .2, 1);
    }
    .snack-red.visible { opacity: 1; transform: none; }
    .snack-red__punto { flex: none; width: 10px; height: 10px; border-radius: 50%; background: #f2c14e; }
    .snack-red__texto { flex: 1; }
    html.escribiendo .snack-red { display: none; }
  `;
  document.head.appendChild(estilo);
}

// Distancia al borde inferior para quedar 10 px por encima de la barra de pestañas; null si no se ve
function alturaBarraInferior() {
  const barra = document.querySelector(".bottom-nav");
  if (!barra) return null;
  const caja = barra.getBoundingClientRect();
  const estilo = getComputedStyle(barra);
  if (estilo.display === "none" || estilo.visibility === "hidden" || caja.height === 0 || caja.top >= window.innerHeight) return null;
  return Math.round(window.innerHeight - caja.top + 10);
}

let snackRed = null;
function mostrarAvisoRed(sinRed) {
  ponerEstilosRed();
  if (!snackRed) {
    snackRed = document.createElement("div");
    snackRed.className = "snack-red";
    snackRed.setAttribute("role", "status");
    snackRed.setAttribute("aria-live", "polite");
    snackRed.setAttribute("translate", "no");
    snackRed.innerHTML = '<span class="snack-red__punto" aria-hidden="true"></span><span class="snack-red__texto">Sin conexión · 无网络连接</span>';
    document.body.appendChild(snackRed);
  }
  // Sobre la barra de pestañas si se ve (su altura ya incluye la zona segura); si no, 16 px + zona segura
  const abajo = alturaBarraInferior();
  if (abajo == null) snackRed.style.removeProperty("--snack-red-abajo");
  else snackRed.style.setProperty("--snack-red-abajo", `${abajo}px`);
  void snackRed.offsetWidth;
  snackRed.classList.toggle("visible", sinRed);
}

function iniciarAvisoRed() {
  const actualizar = () => mostrarAvisoRed(!red.conectado);
  suscribirRed(actualizar);
  if (!red.conectado) {
    if (document.body) actualizar();
    else document.addEventListener("DOMContentLoaded", actualizar, { once: true });
  }
}
