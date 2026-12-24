// v34 · Medidas que comparten el farol 3D y su versión plana: así una se convierte en la otra sin moverse.
export const CAMARA = { lejos: 8.2, y: 1.2, alza: 0.105, alto: 4.72, ancho: 4.85 }; // en unidades de la escena
export const FOTO = [1.76, 0.99]; // imagen de cada cara, 16:9
/** Franja del título, por encima del farol (px) */
export const franja = (w) => (w < 600 ? 56 : 60);
/** Dónde va el vídeo dentro del escenario (px) */
export function rectVideo(w, h) {
  const movil = w < 600, sup = franja(w), margen = movil ? 20 : 50, util = h - sup, aw = Math.min(w - margen * 2, ((util - (movil ? 36 : 80)) * 16) / 9), ah = (aw * 9) / 16;
  return { x: Math.round((w - aw) / 2), y: Math.round(sup + (util - ah) * 0.46), w: Math.round(aw), h: Math.round(ah) };
}
