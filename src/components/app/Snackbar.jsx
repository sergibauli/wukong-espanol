// Snackbar de Material 3: aviso breve abajo, encima de la barra de navegación, que se va solo a los 4 s.
// mostrarSnackbar("Ajustes guardados · 设置已保存", { accion: { texto: "Deshacer", alPulsar: () => … } })
// <SnackbarApp /> va montado una vez en el marco (LightShell); fuera del marco, el aviso se pinta igualmente.
import * as React from "react";
import { createPortal } from "react-dom";

const oyentes = new Set();
let actual = null;
let siguienteId = 1;
let temporizador = 0;

function avisar() {
  oyentes.forEach((fn) => fn(actual));
}

export function ocultarSnackbar() {
  clearTimeout(temporizador);
  if (!actual) return;
  actual = { ...actual, saliendo: true };
  avisar();
  const id = actual.id;
  setTimeout(() => {
    if (actual?.id === id) {
      actual = null;
      avisar();
    }
  }, 180);
}

export function mostrarSnackbar(texto, { accion, duracion = 4000 } = {}) {
  clearTimeout(temporizador);
  actual = { id: siguienteId++, texto, accion, saliendo: false };
  avisar();
  if (duracion > 0) temporizador = setTimeout(ocultarSnackbar, duracion);
  if (!oyentes.size) montarSuelto();
}

// Sin marco montado (p. ej. la portada), un host propio
let suelto = false;
function montarSuelto() {
  if (suelto || typeof document === "undefined") return;
  suelto = true;
  import("react-dom/client").then(({ createRoot }) => {
    const nodo = document.createElement("div");
    document.body.appendChild(nodo);
    createRoot(nodo).render(<SnackbarApp />);
  });
}

export function SnackbarApp() {
  const [aviso, setAviso] = React.useState(actual);
  React.useEffect(() => {
    oyentes.add(setAviso);
    setAviso(actual);
    return () => oyentes.delete(setAviso);
  }, []);
  if (!aviso) return null;
  return createPortal(
    <div className={`m3-snackbar ${aviso.saliendo ? "saliendo" : ""}`} role="status" aria-live="polite" key={aviso.id}>
      <span className="m3-snackbar__texto">{aviso.texto}</span>
      {aviso.accion && (
        <button
          type="button"
          className="m3-snackbar__accion"
          onClick={() => {
            try {
              aviso.accion.alPulsar?.();
            } finally {
              ocultarSnackbar();
            }
          }}
        >
          {aviso.accion.texto}
        </button>
      )}
    </div>,
    document.body,
  );
}
