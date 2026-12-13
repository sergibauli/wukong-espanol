// Ruta de los ficheros multimedia pesados (audios, episodios de TV, vídeo promocional).
//
// En la web (npm run build) no cambia nada: urlMedia devuelve la misma ruta relativa de siempre.
// En la app Android (npm run build:app, VITE_APP=1) el código va dentro del APK, pero estos ficheros
// (~830 MB) no caben: se piden a la web publicada. scripts/copiar-publico-app.mjs usa la misma lista
// para dejarlos fuera de dist-app/, así que lo que no está en el APK siempre se pide fuera.

export const ORIGEN_REMOTO = "https://sergibauli.github.io/wukong-espanol/";

// Prefijos (relativos a public/) que en la app se sirven desde ORIGEN_REMOTO
export const PREFIJOS_REMOTOS = ["audio/", "tv/", "video/promo-"];

const env = (() => {
  try {
    return import.meta.env || {};
  } catch {
    return {};
  }
})();
export const ES_APP = env.VITE_APP === "1" || env.VITE_APP === "true";

// "./audio/x.mp3", "audio/x.mp3", "/audio/x.mp3" o `${BASE_URL}audio/x.mp3` → "audio/x.mp3"
const relativa = (ruta) => String(ruta).replace(/^(\.\/|\/)+/, "");

export function esRemota(ruta) {
  if (!ruta || /^[a-z][a-z0-9+.-]*:/i.test(ruta)) return false; // https:, data:, blob:…
  const r = relativa(ruta);
  return PREFIJOS_REMOTOS.some((p) => r.startsWith(p));
}

export function urlMedia(ruta, { app = ES_APP } = {}) {
  if (!app || !esRemota(ruta)) return ruta;
  return ORIGEN_REMOTO + relativa(ruta);
}

// Enlace para compartir con otra persona (p. ej. «#/examenes/generador?c=…»). En la app, location.origin es
// https://localhost (el APK), que no sirve fuera del móvil: se usa la web publicada.
export function urlPublica(hash = "#/", { app = ES_APP } = {}) {
  const ancla = hash.startsWith("#") ? hash : `#${hash.startsWith("/") ? "" : "/"}${hash}`;
  if (app || typeof location === "undefined") return ORIGEN_REMOTO + ancla;
  return `${location.origin}${location.pathname}${ancla}`;
}
