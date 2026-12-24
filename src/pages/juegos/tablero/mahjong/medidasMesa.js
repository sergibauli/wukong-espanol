// Proporciones de la mesa según el hueco libre: elige la forma de la ficha (más alta o más ancha) para que la letra
// quepa y el tablero llene la pantalla. Lo usan la mesa 3D y la versión sin WebGL. 1 unidad = ancho de una ficha.
import { medidas } from "../../../../lib/mahjong.js";

export const GRUESO = 0.42;

export function medirMesa(posiciones, ancho, alto) {
  const { anchoMedias, altoMedias, capas } = medidas(posiciones);
  const cols = anchoMedias / 2, filas = altoMedias / 2;
  const chica = Math.min(ancho, alto) < 520; // móvil: marco fino, cada píxel para las fichas
  const lateral = ancho > alto * 1.08; // bandeja de jade a la derecha; si no, abajo
  const borde = chica ? 0.08 : 0.2, margen = chica ? 0.06 : 0.15;
  const bandeja = lateral ? (chica ? 0.62 : 0.95) : chica ? (alto < 480 ? 0.38 : 0.46) : 0.62;
  const hueco = chica ? 0.08 : 0.16;
  const subida = (capas - 1) * GRUESO * 0.4; // lo que asoma hacia arriba la pila más alta
  const inclinacion = chica ? 9 : 13;
  const base = (r) => ({
    ancho: cols + margen * 2 + (lateral ? bandeja + hueco : 0),
    fondo: filas * r + margen * 2 + subida + (lateral ? 0 : bandeja + hueco),
  });
  const objetivo = 122;
  let mejor = null;
  for (let r = 1.42; r >= (chica ? 0.54 : 0.7); r -= 0.02) {
    const b = base(r);
    const px = Math.min(ancho / (b.ancho + borde * 2), alto / (b.fondo + borde * 2));
    if (!mejor || px > mejor.px + 0.3) mejor = { r, px };
    if (px >= objetivo) break;
  }
  const { r, px } = mejor;
  const b = base(r);
  // La mesa crece hasta la proporción de la pantalla: nada de vacío alrededor
  const A = Math.max(b.ancho, ancho / px - borde * 2), F = Math.max(b.fondo, alto / px - borde * 2);
  const extraA = A - b.ancho;
  const tray = lateral ? Math.min(bandeja + extraA * 0.2, bandeja * 1.35) : Math.min(bandeja + (F - b.fondo) * 0.2, bandeja * 1.35);
  const cx = lateral ? -(tray + hueco) / 2 : 0;
  const cz = (lateral ? 0 : -(tray + hueco) / 2) + subida / 2 + (F - b.fondo) * 0.1;
  return {
    cols, filas, capas, r, px, ancho: A, fondo: F, borde, margen, chica, lateral, inclinacion, subida,
    bandeja: lateral
      ? { x: A / 2 - margen - tray / 2, z: 0, ancho: tray, fondo: F - margen * 2 }
      : { x: 0, z: F / 2 - margen - tray / 2, ancho: A - margen * 2, fondo: tray },
    /** Centro de la ficha en la mesa */
    sitio: (f) => ({ x: (f.x + 1 - anchoMedias / 2) / 2 + cx, z: ((f.y + 1 - altoMedias / 2) / 2) * r + cz, y: f.z * GRUESO }),
    centro: [cx, cz],
  };
}

/** Letra más pequeña permitida (px de pantalla) según lo que mide la ficha. */
export const letraLegible = (pxFicha, chica) => (chica ? (pxFicha < 59 ? 13.5 : 15) : 16);
/** …y la que se usa de partida: en fichas grandes, algo mayor. */
export const letraMinima = (pxFicha, chica) => Math.max(letraLegible(pxFicha, chica), pxFicha * 0.16);

/** Huecos de la bandeja: rejilla con la pieza más grande que deja sitio a todas las parejas; en el móvil, montoncitos de cinco. */
export function huecosBandeja({ ancho, fondo }, r, total, monton = false) {
  if (monton) {
    const porLargo = fondo > ancho, columnas = Math.ceil(total / 5);
    const s = Math.min(porLargo ? (ancho - 0.1) / 1 : (fondo - 0.1) / r, 0.62, (porLargo ? (fondo - 1) / r : ancho - 2) / columnas / 1.12);
    return { escala: s, gr: 0.2, total, monton: true, hueco: (i) => {
      const c = Math.floor(i / 5), piso = i % 5;
      return porLargo ? { x: 0, z: -fondo / 2 + 0.08 + s * r * (0.5 + c * 1.12), piso } : { x: -ancho / 2 + 0.1 + s * (0.5 + c * 1.12), z: 0, piso };
    } };
  }
  for (let s = 0.95; s > 0.12; s -= 0.01) {
    const dx = s * 1.08, dz = s * r * 1.08;
    const nx = Math.floor((ancho - 0.1) / dx), nz = Math.floor((fondo - 0.1) / dz);
    if (nx * nz < total) continue;
    const porLargo = fondo > ancho;
    const cols = porLargo ? nx : Math.ceil(total / nz), filas = porLargo ? Math.ceil(total / nx) : nz;
    return {
      escala: s,
      gr: 0.5,
      total,
      hueco: (i) => {
        const c = porLargo ? i % cols : Math.floor(i / filas), f = porLargo ? Math.floor(i / cols) : i % filas;
        return { x: (c - (cols - 1) / 2) * dx, z: porLargo ? -fondo / 2 + 0.08 + dz * (f + 0.5) : (f - (filas - 1) / 2) * dz };
      },
    };
  }
  return { escala: 0.12, gr: 0.5, total, hueco: () => ({ x: 0, z: 0 }) };
}
