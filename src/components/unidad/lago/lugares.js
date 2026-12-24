// v36 · Los seis pabellones del lago (public/theme/unidades/lago, hechos con scripts/lago-arte/lago.py; medidas en scripts/lago-arte/sitios.json), en % de la imagen y en las dos tomas.
// `caja`: el edificio [izquierda, arriba, ancho, alto] · `puerta`: el hueco por el que entra la cámara · `nombre`: dónde va el letrero [centro, arriba] · `orilla`: el horizonte (0 a 1)
export const LUGARES = {
  ancho: {
    orilla: 0.42,
    guia: { caja: [5.15, 50.85, 14.41, 35.65], puerta: [10.85, 75.33, 2.4, 5.16], nombre: [10.5, 87.3] },
    palabras: { caja: [21.0, 57.84, 13.0, 20.66], puerta: [24.95, 68.1, 4.58, 5.59], nombre: [26.5, 79.3] },
    lecciones: { caja: [36.65, 51.15, 12.31, 21.35], puerta: [41.75, 63.24, 2.13, 3.99], nombre: [42.5, 73.3] },
    dialogos: { caja: [51.43, 54.4, 13.39, 24.6], puerta: [55.83, 65.62, 4.69, 6.77], nombre: [58.5, 79.8] },
    practica: { caja: [66.06, 59.22, 14.56, 27.78], puerta: [71.98, 75.08, 3.2, 5.69], nombre: [74.5, 87.8] },
    examen: { caja: [81.18, 49.8, 13.23, 26.7], puerta: [87.0, 66.89, 2.09, 5.15], nombre: [89.5, 77.3] },
  },
  alto: {
    orilla: 0.22,
    guia: { caja: [6.46, 64.23, 29.65, 29.77], puerta: [18.44, 82.97, 4.96, 3.6], nombre: [19, 92.6] },
    palabras: { caja: [59.32, 64.67, 29.53, 20.33], puerta: [69.33, 74.38, 10.48, 4.33], nombre: [77, 85.6] },
    lecciones: { caja: [18.53, 56.06, 25.48, 18.14], puerta: [29.12, 65.16, 4.42, 2.78], nombre: [47.5, 69.4] },
    dialogos: { caja: [63.53, 49.58, 23.75, 16.92], puerta: [71.44, 57.02, 8.33, 4.06], nombre: [76, 61.2] },
    practica: { caja: [14.87, 42.62, 20.97, 14.58], puerta: [22.77, 50.77, 4.61, 2.77], nombre: [39, 53.2] },
    examen: { caja: [59.87, 36.66, 18.43, 13.34], puerta: [67.76, 44.98, 2.91, 2.42], nombre: [72, 46.2] },
  },
};
/** Dónde queda la imagen del lago dentro de la entrada, en píxeles: siempre entera a lo ancho y apoyada abajo; lo que sobra arriba es cielo. */
export function encaja(W, H) {
  const alto = window.innerWidth < 1024, w = W, h = alto ? (W / 0.6) * (W < 700 ? 1 : 0.8) : Math.max(Math.min((W * 9) / 16, H * 1.09), (W * 9) / 16 * 0.84);
  return { alto, w, h };
}
