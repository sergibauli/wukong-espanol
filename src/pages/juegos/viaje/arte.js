/* global __ARTE_VIAJE__ */
// La web guarda las imágenes en el móvil meses y sin preguntar (CacheFirst en vite.config.js). Si una lámina cambiaba sin cambiar de nombre, se mezclaban la vieja y la nueva:
// el dragón de hielo salía con dos cabezas. Con la huella del contenido en la dirección, cada versión es otra imagen.
const HUELLAS = typeof __ARTE_VIAJE__ === "undefined" ? {} : __ARTE_VIAJE__;
/** La dirección de una imagen de public/juegos/viaje con su huella. TODAS se piden por aquí (o desde el CSS con url(/juegos/viaje/…), que la lleva al compilar). */
export const arte = (url) => { const h = HUELLAS[url.split("juegos/viaje/")[1]]; return h ? `${url}?v=${h}` : url; };
