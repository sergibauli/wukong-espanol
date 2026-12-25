// Proporciones de la mesa según el hueco libre: elige la forma de la ficha (más alta o más ancha) para que la letra
// quepa y el tablero llene la pantalla. Lo usan la mesa 3D y la versión sin WebGL. 1 unidad = ancho de una ficha.
import { medidas } from "../../../../lib/mahjong.js";

export const GRUESO = 0.42;

export function medirMesa(posiciones, ancho, alto) {
  const { anchoMedias, altoMedias, capas } = medidas(posiciones);
  const cols = anchoMedias / 2, filas = altoMedias / 2;
  const chica = Math.min(ancho, alto) < 520; // móvil: cada píxel para las fichas
  const margen = chica ? 0.07 : 0.3; // agua alrededor de la figura
  const subida = (capas - 1) * GRUESO * 0.4; // lo que asoma hacia arriba la pila más alta
  const aire = chica ? 0.16 : 0; // que la primera fila no quede bajo la tarjeta
  const inclinacion = chica ? 9 : 14;
  const base = (r) => ({ ancho: cols + margen * 2, fondo: filas * r + margen * 2 + subida + aire });
  const objetivo = 128;
  let mejor = null;
  for (let r = 1.42; r >= (chica ? 0.54 : 0.7); r -= 0.02) {
    const b = base(r), px = Math.min(ancho / b.ancho, alto / b.fondo);
    if (!mejor || px > mejor.px + 0.3) mejor = { r, px };
    if (px >= objetivo) break;
  }
  const { r } = mejor, px = Math.min(mejor.px, 150), b = base(r); // en pantallas grandes la ficha no crece sin fin: queda agua a la vista
  const A = Math.max(b.ancho, ancho / px), F = Math.max(b.fondo, alto / px);
  const cx = 0, cz = (subida + aire) / 2;
  return {
    cols, filas, capas, r, px, ancho: A, fondo: F, margen, chica, inclinacion, subida,
    /** Centro de la ficha en la mesa */
    sitio: (f) => ({ x: (f.x + 1 - anchoMedias / 2) / 2 + cx, z: ((f.y + 1 - altoMedias / 2) / 2) * r + cz, y: f.z * GRUESO }),
    centro: [cx, cz],
  };
}

/** Letra más pequeña permitida (px de pantalla) según lo que mide la ficha. */
export const letraLegible = (pxFicha, chica) => (chica ? (pxFicha < 59 ? 13.5 : 15) : 16);
/** …y la que se usa de partida: en fichas grandes, algo mayor. */
export const letraMinima = (pxFicha, chica) => Math.max(letraLegible(pxFicha, chica), pxFicha * 0.16);
