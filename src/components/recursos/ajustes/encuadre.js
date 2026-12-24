// v34 · Encuadre que comparten el reloj 3D y su retrato: la distancia es fija y solo cambia el ángulo, así una imagen encaja sobre la otra.
export const CAMARA = { lejos: 17, alza: 0.15, giro: -0.1, y: 3.1 };
export const HUECO = { ancho: 7.15, alto: 6.8 }; // lo que siempre tiene que caber (unidades de la escena)
/** El lienzo sobresale de su caja (v34-recursos-ajustes.css) para que nada se corte cuando la cámara se acerca */
export const MARGEN = 1.16;
/** Píxeles por unidad en una caja de w × h */
export const escala = (w, h) => Math.min(w / HUECO.ancho, h / HUECO.alto);

/** Alturas de la carpintería (unidades) */
export const Y0 = 0.92;
export const ESFERA = { y: Y0 + 2.0, r: 0.78 };
export const CIELO = { y: Y0 + 2.88, r: 0.48 };
export const LATERAL = 2.12;

export const minutos = (hora) => { const [h, m] = (/^\d\d:\d\d/.test(hora || "") ? hora : "20:00").split(":").map(Number); return h * 60 + m; };

/** Dónde cae un punto de la escena, en unidades desde el centro de la imagen (y hacia abajo), y su tamaño aparente */
export function proyectar(x, y, z) {
  const { lejos, alza, giro } = CAMARA, sg = Math.sin(giro), cg = Math.cos(giro), sa = Math.sin(alza), ca = Math.cos(alza), h = y - CAMARA.y;
  const fondo = lejos - (x * sg * ca + h * sa + z * cg * ca), k = lejos / fondo;
  return [(x * cg - z * sg) * k, -(h * ca - (x * sg + z * cg) * sa) * k, k];
}
