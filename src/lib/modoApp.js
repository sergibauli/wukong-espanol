// ¿Estamos dentro de la app (APK Android, o forzada con ?nativa=1 / localStorage.forzar_nativa)?
// capacitorNativo.js pone html.app-nativa antes del primer render, así que se puede leer al pintar.
// Las pantallas rediseñadas para la app (components/pantallas-app/, styles/app-pantallas.css) solo se
// pintan con esto: la web de escritorio y la web en el móvil no cambian.
export const esModoApp = () => typeof document !== "undefined" && document.documentElement.classList.contains("app-nativa");
