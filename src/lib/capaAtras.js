// «Atrás» cierra primero lo que está abierto (lección, hoja «Más», ficha de clase…), como en una app nativa.
// Sin esto, el botón atrás del móvil (o el del sistema en la app Android) cambiaba de pantalla con la capa abierta
// y el alumno perdía, por ejemplo, la lección a medias.
//
// Al abrir la capa se añade una entrada al historial con la misma URL; «atrás» la quita y llama a `cerrar()`.
// Si `cerrar()` devuelve false (p. ej. el alumno cancela «¿Salir de la lección?»), la entrada se vuelve a poner.
// Si la capa se cierra por su botón, la entrada sobrante se quita con history.back().
import * as React from "react";

let contador = 0;

export function useCapaAtras(abierta, cerrar) {
  const cerrarRef = React.useRef(cerrar);
  cerrarRef.current = cerrar;
  React.useEffect(() => {
    if (!abierta || typeof window === "undefined") return undefined;
    const marca = `capa-${++contador}`;
    const poner = () => window.history.pushState({ ...(window.history.state || {}), capa: marca }, "", window.location.href);
    poner();
    let cerradaPorAtras = false;
    const alVolver = () => {
      if (window.history.state?.capa === marca) return; // se ha vuelto a esta misma capa (adelante)
      if (cerrarRef.current() === false) poner();
      else cerradaPorAtras = true;
    };
    window.addEventListener("popstate", alVolver);
    return () => {
      window.removeEventListener("popstate", alVolver);
      // Cerrada por su botón: se quita la entrada que pusimos (si seguimos en ella; si se navegó a otra pantalla, no)
      if (!cerradaPorAtras && window.history.state?.capa === marca) window.history.back();
    };
  }, [abierta]);
}
