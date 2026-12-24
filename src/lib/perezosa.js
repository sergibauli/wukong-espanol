// React.lazy que aguanta la red mala y las versiones nuevas. Úsalo siempre en vez de React.lazy.
// Un fallo suelto de red se reintenta; si el fichero ya no existe (se ha publicado una versión nueva con la app abierta),
// se recarga la página una sola vez para coger la actual. Antes, cualquiera de los dos casos tiraba toda la app.
import * as React from "react";

const ESPERAS = [500, 1800];
const CLAVE = "wk_recarga_trozo";
const dormir = (ms) => new Promise((r) => setTimeout(r, ms));

export async function conReintento(cargar) {
  for (const ms of ESPERAS) {
    try {
      return await cargar();
    } catch {
      await dormir(ms);
    }
  }
  return cargar();
}

/** Recarga como mucho una vez por minuto y solo con red; devuelve si se va a recargar. */
function recargarUnaVez() {
  try {
    if (navigator.onLine === false || Date.now() - Number(sessionStorage.getItem(CLAVE) || 0) < 60e3) return false;
    sessionStorage.setItem(CLAVE, String(Date.now()));
  } catch {
    return false; // sin sessionStorage no hay forma de evitar un bucle de recargas
  }
  location.reload();
  return true;
}

const nunca = new Promise(() => {});

/** Pantallas y contenido: reintenta, recarga una vez y, si tampoco, el fallo llega a <Barrera>. */
export const perezosa = (cargar) =>
  React.lazy(() =>
    conReintento(cargar).catch((error) => {
      if (recargarUnaVez()) return nunca; // sigue la espera hasta que se recarga
      throw error;
    }),
  );

/** Adornos y piezas 3D: si no llegan, se queda puesta la foto o alternativa del <Suspense>. */
export const perezosaAdorno = (cargar) => React.lazy(() => conReintento(cargar).catch(() => nunca));
