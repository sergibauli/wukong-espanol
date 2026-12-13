import { ClerkProvider } from "@clerk/clerk-react";
// Solo el español (el índice del paquete arrastra todos los idiomas)
import { esES } from "@clerk/localizations/es-ES";
import * as ReactDOM from "react-dom/client";
// Primero: engancha localStorage para sincronizar el progreso con la cuenta (antes de que nada escriba)
import "./lib/syncProgreso.js";
import { ErrorBoundary, App } from "./App.jsx";
import "./styles/app.css";
import "./styles/overrides.css";
import "./styles/modern.css";
import "./styles/fun.css";
import "./styles/parchment.css";
import "./styles/espectacular.css";
import "./styles/v12-inicio.css";
import "./styles/v12-unidad.css";
import "./styles/v12-tutor-portada.css";
import "./styles/v14-fix-nav.css";
import "./styles/v20-fluidez.css";
import "./styles/v13-pergamino.css";
import "./styles/movil-marco.css";
import "./styles/usabilidad.css";
// La última: aspecto de app nativa (APK y app instalada)
import "./styles/app-nativa.css";
import { iniciarFluidez } from "./lib/fluidez.js";
import { iniciarAppNativo } from "./lib/appNativo.js";
import { iniciarCapacitor } from "./lib/capacitorNativo.js";
import { iniciarClasesRaiz } from "./lib/clasesRaiz.js";
import { iniciarPrecargaLcp } from "./lib/precargaLcp.js";
// En producción define VITE_CLERK_PUBLISHABLE_KEY (pk_live_…); la clave de desarrollo queda como respaldo
const CLERK_PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || "pk_test_Y29tcG9zZWQta2l0dGVuLTcwLmNsZXJrLmFjY291bnRzLmRldiQ";
iniciarPrecargaLcp();
iniciarFluidez();
iniciarClasesRaiz();
iniciarAppNativo();
// App Android (Capacitor): atrás, vibración, teclado, pantalla de bienvenida y barra de estado
iniciarCapacitor();
const ev = document.getElementById("root");
if (!ev) {
  document.body.innerHTML =
    '<div style="color:red;padding:20px;text-align:center;font-family:sans-serif;"><h2>Error: No se encontró el elemento root</h2></div>';
} else {
  // Solo para pruebas locales sin acceso a Clerk (VITE_SIN_CLERK=1 npm run dev): entra con la sesión de admin
  const sinClerk = import.meta.env.DEV && import.meta.env.VITE_SIN_CLERK === "1";
  ReactDOM.createRoot(ev).render(
    sinClerk ? (
      <ErrorBoundary>
        <App />
      </ErrorBoundary>
    ) : (
    <ErrorBoundary>
      <ClerkProvider
        publishableKey={CLERK_PUBLISHABLE_KEY}
        localization={esES}
        // Sin registro libre: se oculta «¿No tienes cuenta? Regístrate» en el inicio de sesión.
        // En la app Android (VITE_APP) solo correo y contraseña: los botones de Google/Apple… llevarían a
        // una página de OAuth que Google bloquea dentro de una WebView y que Capacitor abriría fuera de la app.
        appearance={{
          elements: import.meta.env.VITE_APP
            ? { footerAction: { display: "none" }, socialButtonsRoot: { display: "none" }, socialButtons: { display: "none" }, dividerRow: { display: "none" } }
            : { footerAction: { display: "none" } },
        }}
        afterSignOutUrl={`${location.origin + location.pathname}#/`}
        signInForceRedirectUrl={`${location.origin + location.pathname}#/dashboard`}
        signUpForceRedirectUrl={`${location.origin + location.pathname}#/dashboard`}
        signInFallbackRedirectUrl={`${location.origin + location.pathname}#/dashboard`}
        signUpFallbackRedirectUrl={`${location.origin + location.pathname}#/dashboard`}
      >
        <App />
      </ClerkProvider>
    </ErrorBoundary>
    ),
  );
  // Respaldo: si la primera pantalla tarda, el cargador de index.html se quita igualmente (lo normal es que lo quite App)
  setTimeout(() => {
    const t = document.getElementById("initial-loader");
    if (t) {
      t.classList.add("hidden");
      setTimeout(() => t.remove(), 320);
    }
  }, 6000);
}
