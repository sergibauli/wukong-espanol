// v34 · El encuadre del globo, común al 3D y a su versión plana: así el relevo entre los dos no se nota.
const G = Math.PI / 180;
export const VISION = 24, ALZA = 0.235; // ángulo de visión (grados) y altura de la cámara (radianes)
export const ATLANTICO = [-44, 12];
/** Giro del globo que pone un punto delante, algo por encima del centro. */
export const mira = ([lon, lat]) => ({ y: -(lon + 90) * G, x: (lat - 22) * 0.72 * G });

/** Distancia, altura a la que se mira y desplazamiento lateral (en píxeles) para que quepa el instrumento entero. */
export function encuadrar(W, H) {
  const asp = W / H, corto = asp > 1.12, tg = Math.tan((VISION * G) / 2);
  const alto = corto ? 3.98 : 4.35;
  return {
    d: Math.max(alto / 2 / tg, 4.1 / 2 / tg / asp) + 0.9, y: corto ? -0.27 : -0.18, corto,
    lado: corto && W < 520 ? W * 0.21 : 0, // en el móvil el título va a la izquierda y el globo se aparta
  };
}

/** Proyecta puntos del mundo a píxeles con la misma cámara que la escena. Devuelve [x, y, hondura]. */
export function proyector(W, H, cerca = 1) {
  const { d: d0, y: y0, lado } = encuadrar(W, H), d = d0 * cerca, s = Math.sin(ALZA), c = Math.cos(ALZA), k = H / 2 / Math.tan((VISION * G) / 2);
  const P = ([x, y, z]) => { const v = y - y0, h = d - (v * s + z * c), u = v * c - z * s; return [W / 2 + lado + (x / h) * k, H / 2 - (u / h) * k, h]; };
  P.radio = k / Math.sqrt(d * d + y0 * y0 - 1 || 1); // silueta de la bola de radio 1
  return P;
}
