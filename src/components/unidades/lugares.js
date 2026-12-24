// v34 · Los seis pabellones del lago (public/theme/unidades/lago, hechos con scripts/unidades-arte/lago.py), en % de la imagen y en las dos tomas.
// `caja`: el edificio [izquierda, arriba, ancho, alto] · `puerta`: el hueco por el que entra la cámara · `nombre`: dónde va el letrero [centro, arriba] · `orilla`: el horizonte (0 a 1)
export const LUGARES = {
  ancho: {
    orilla: 0.42,
    guia: {caja: [5.15, 50.85, 14.41, 35.65], puerta: [10.85, 75.33, 2.4, 5.16], nombre: [10.5, 87.3]},
    palabras: {caja: [21.0, 57.84, 13.0, 20.66], puerta: [24.95, 68.1, 4.58, 5.59], nombre: [26.5, 79.3]},
    lecciones: {caja: [36.65, 51.15, 12.31, 21.35], puerta: [41.75, 63.24, 2.13, 3.99], nombre: [42.5, 73.3]},
    dialogos: {caja: [51.43, 54.4, 13.39, 24.6], puerta: [55.83, 65.62, 4.69, 6.77], nombre: [58.5, 79.8]},
    practica: {caja: [66.06, 59.22, 14.56, 27.78], puerta: [71.98, 75.08, 3.2, 5.69], nombre: [74.5, 87.8]},
    examen: {caja: [81.18, 49.8, 13.23, 26.7], puerta: [87.0, 66.89, 2.09, 5.15], nombre: [89.5, 77.3]},
  },
  alto: {
    orilla: 0.22,
    guia: {caja: [10.27, 62.4, 31.54, 31.6], puerta: [23.07, 82.26, 5.28, 3.83], nombre: [24, 92.6]},
    palabras: {caja: [58.29, 64.09, 29.72, 20.41], puerta: [68.34, 73.84, 10.55, 4.35], nombre: [77, 85]},
    lecciones: {caja: [15.34, 55.75, 26.33, 18.75], puerta: [26.3, 65.14, 4.56, 2.87], nombre: [47.5, 69.5]},
    dialogos: {caja: [60.51, 48.88, 24.1, 17.12], puerta: [68.52, 56.41, 8.45, 4.11], nombre: [75, 60.8]},
    practica: {caja: [19.39, 42.29, 21.46, 14.91], puerta: [27.53, 50.62, 4.72, 2.83], nombre: [47, 52.6]},
    examen: {caja: [59.47, 36.63, 19.15, 13.87], puerta: [67.68, 45.27, 3.02, 2.51], nombre: [72, 46.6]},
  },
};
/** Dónde queda la imagen del lago dentro de la entrada, en píxeles: siempre entera a lo ancho y apoyada abajo; lo que sobra arriba es cielo. */
export function encaja(W, H) {
  const alto = W < 1024, w = W, h = alto ? (W / 0.6) * (W < 700 ? 1 : 0.8) : Math.max(Math.min((W * 9) / 16, H * 1.09), (W * 9) / 16 * 0.84);
  return { alto, w, h };
}
